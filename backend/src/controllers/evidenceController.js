import Evidence from '../models/Evidence.js';
import Request from '../models/Request.js';
import { logActivity } from '../utils/activityLogger.js';

export const uploadEvidence = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    const request = await Request.findById(req.body.requestId);
    if (!request) return res.status(404).json({ message: 'Request not found' });
    if (req.user.role !== 'admin' && request.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const evidence = await Evidence.create({
      requestId: req.body.requestId,
      uploadedBy: req.user._id,
      filename: req.file.originalname,
      fileUrl: `/uploads/${req.file.filename}`,
      fileType: req.file.mimetype,
      fileSize: req.file.size,
      description: req.body.description,
    });

    const populated = await Evidence.findById(evidence._id)
      .populate('uploadedBy', 'name email')
      .populate('requestId', 'requestId title');

    await logActivity({
      user: req.user._id,
      action: 'EVIDENCE_UPLOADED',
      entityType: 'Evidence',
      entityId: evidence._id,
      ipAddress: req.ip,
    });

    res.status(201).json(populated);
  } catch (err) {
    next(err);
  }
};

export const getEvidence = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.requestId) filter.requestId = req.query.requestId;
    if (req.user.role !== 'admin') {
      const userRequests = await Request.find({ createdBy: req.user._id }).select('_id');
      filter.requestId = { $in: userRequests.map((r) => r._id) };
    }

    const evidence = await Evidence.find(filter)
      .populate('uploadedBy', 'name email')
      .populate('requestId', 'requestId title')
      .sort('-createdAt');

    res.json(evidence);
  } catch (err) {
    next(err);
  }
};
