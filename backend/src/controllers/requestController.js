import Request from '../models/Request.js';
import User from '../models/User.js';
import { logActivity } from '../utils/activityLogger.js';
import { summarizeRequest } from '../services/aiService.js';
import { createNotification } from '../services/notificationService.js';
import { notifyAssignment } from '../services/emailService.js';

const statusProgress = {
  Pending: 10,
  'In Progress': 50,
  'Waiting Review': 75,
  Resolved: 90,
  Closed: 100,
};

const addTimeline = (request, action, user, details, fromStatus, toStatus) => {
  request.timeline.push({ action, user, details, fromStatus, toStatus });
};

export const createRequest = async (req, res, next) => {
  try {
    const attachments = (req.files || []).map((f) => ({
      filename: f.originalname,
      path: `/uploads/${f.filename}`,
      mimetype: f.mimetype,
      size: f.size,
    }));

    const ai = await summarizeRequest(req.body.title, req.body.description);

    const request = await Request.create({
      title: req.body.title,
      description: req.body.description,
      type: req.body.type,
      priority: req.body.priority || ai.suggestedPriority || 'Medium',
      department: req.body.department,
      dueDate: req.body.dueDate,
      createdBy: req.user._id,
      source: req.body.source || 'portal',
      sourceReference: req.body.sourceReference || '',
      conversationHistory: req.body.conversationHistory || [],
      attachments,
      aiSummary: ai.summary,
      aiClassification: ai.classification,
      aiSuggestedPriority: ai.suggestedPriority,
      timeline: [{ action: 'created', user: req.user._id, details: 'Request submitted' }],
    });

    const populated = await Request.findById(request._id)
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email');

    const admins = await User.find({ role: 'admin', isActive: true });
    const io = req.app.get('io');
    for (const admin of admins) {
      await createNotification(io, {
        userId: admin._id,
        title: 'New request submitted',
        message: `${request.requestId}: ${request.title}`,
        type: 'info',
        link: `/admin/requests/${request._id}`,
      });
    }

    await logActivity({
      user: req.user._id,
      action: 'REQUEST_CREATED',
      entityType: 'Request',
      entityId: request._id,
      details: { requestId: request.requestId },
      ipAddress: req.ip,
    });

    res.status(201).json(populated);
  } catch (err) {
    next(err);
  }
};

export const getRequests = async (req, res, next) => {
  try {
    const { search, status, priority, type, source, sort = '-createdAt', page = 1, limit = 10, scope } = req.query;
    const filter = {};

    if (req.user.role !== 'admin') {
      if (scope === 'assigned') {
        filter.assignedTo = req.user._id;
      } else if (scope === 'all') {
        filter.$or = [{ createdBy: req.user._id }, { assignedTo: req.user._id }];
      } else {
        filter.createdBy = req.user._id;
      }
    }
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (type) filter.type = type;
    if (source) filter.source = source;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { requestId: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const [requests, total] = await Promise.all([
      Request.find(filter)
        .populate('createdBy', 'name email department')
        .populate('assignedTo', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit, 10)),
      Request.countDocuments(filter),
    ]);

    res.json({ requests, total, page: parseInt(page, 10), pages: Math.ceil(total / parseInt(limit, 10)) });
  } catch (err) {
    next(err);
  }
};

export const getRequestById = async (req, res, next) => {
  try {
    const request = await Request.findById(req.params.id)
      .populate('createdBy', 'name email department')
      .populate('assignedTo', 'name email')
      .populate('comments.user', 'name email role')
      .populate('timeline.user', 'name email');

    if (!request) return res.status(404).json({ message: 'Request not found' });
    if (req.user.role !== 'admin' && request.createdBy._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }
    res.json(request);
  } catch (err) {
    next(err);
  }
};

export const updateRequest = async (req, res, next) => {
  try {
    const request = await Request.findById(req.params.id);
    if (!request) return res.status(404).json({ message: 'Request not found' });

    const prevStatus = request.status;
    const fields = ['title', 'description', 'priority', 'department', 'dueDate', 'progress'];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) request[f] = req.body[f];
    });

    if (req.body.status) {
      request.status = req.body.status;
      request.progress = statusProgress[req.body.status] ?? request.progress;
      if (['Resolved', 'Closed'].includes(req.body.status)) {
        request.resolvedAt = new Date();
      }
      addTimeline(request, 'status_changed', req.user._id, `Status updated to ${req.body.status}`, prevStatus, req.body.status);
    }

    if (req.body.assignedTo) {
      request.assignedTo = req.body.assignedTo;
      addTimeline(request, 'assigned', req.user._id, 'Request assigned');
      const assignee = await User.findById(req.body.assignedTo);
      const io = req.app.get('io');
      await createNotification(io, {
        userId: req.body.assignedTo,
        title: 'Request assigned to you',
        message: `${request.requestId}: ${request.title}`,
        type: 'assignment',
        link: `/requests/${request._id}`,
      });
      if (assignee) await notifyAssignment(assignee, request);
    }

    await request.save();
    const populated = await Request.findById(request._id)
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email');

    await logActivity({
      user: req.user._id,
      action: 'REQUEST_UPDATED',
      entityType: 'Request',
      entityId: request._id,
      details: req.body,
      ipAddress: req.ip,
    });

    res.json(populated);
  } catch (err) {
    next(err);
  }
};

export const addComment = async (req, res, next) => {
  try {
    const request = await Request.findById(req.params.id);
    if (!request) return res.status(404).json({ message: 'Request not found' });

    request.comments.push({ user: req.user._id, text: req.body.text });
    addTimeline(request, 'comment_added', req.user._id, 'Comment added');
    await request.save();

    const populated = await Request.findById(request._id).populate('comments.user', 'name email role');
    res.json(populated);
  } catch (err) {
    next(err);
  }
};

export const getDashboardStats = async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { createdBy: req.user._id };

    const [total, pending, inProgress, resolved, byDepartment, byPriority, monthly, bySource] = await Promise.all([
      Request.countDocuments(filter),
      Request.countDocuments({ ...filter, status: 'Pending' }),
      Request.countDocuments({ ...filter, status: 'In Progress' }),
      Request.countDocuments({ ...filter, status: { $in: ['Resolved', 'Closed'] } }),
      Request.aggregate([
        { $match: filter },
        { $group: { _id: '$department', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Request.aggregate([
        { $match: filter },
        { $group: { _id: '$priority', count: { $sum: 1 } } },
      ]),
      Request.aggregate([
        { $match: filter },
        {
          $group: {
            _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
        { $limit: 12 },
      ]),
      Request.aggregate([
        { $match: filter },
        { $group: { _id: '$source', count: { $sum: 1 } } },
      ]),
    ]);

    const resolutionTimes = await Request.aggregate([
      { $match: { ...filter, resolvedAt: { $exists: true } } },
      {
        $project: {
          days: {
            $divide: [{ $subtract: ['$resolvedAt', '$createdAt'] }, 1000 * 60 * 60 * 24],
          },
        },
      },
      { $group: { _id: null, avgDays: { $avg: '$days' } } },
    ]);

    const openCount = await Request.countDocuments({ ...filter, status: { $nin: ['Resolved', 'Closed'] } });
    const closedCount = await Request.countDocuments({ ...filter, status: { $in: ['Resolved', 'Closed'] } });

    res.json({
      total,
      pending,
      inProgress,
      resolved,
      byDepartment: byDepartment.map((d) => ({ name: d._id || 'Unknown', value: d.count })),
      byPriority: byPriority.map((p) => ({ name: p._id, value: p.count })),
      bySource: bySource.map((s) => ({ name: s._id || 'portal', value: s.count })),
      openClosed: [
        { name: 'Open', value: openCount },
        { name: 'Closed', value: closedCount },
      ],
      chatbotCount: bySource.find((item) => item._id === 'chatbot')?.count || 0,
      monthly: monthly.map((m) => ({
        name: `${m._id.year}-${String(m._id.month).padStart(2, '0')}`,
        value: m.count,
      })),
      avgResolutionDays: resolutionTimes[0]?.avgDays?.toFixed(1) || 0,
    });
  } catch (err) {
    next(err);
  }
};
