import Request from '../models/Request.js';
import User from '../models/User.js';
import { logActivity } from '../utils/activityLogger.js';
import { createNotification } from '../services/notificationService.js';

const prompts = {
  name: 'What is your name?',
  email: 'What email should we use for this ticket?',
  department: 'Which department is impacted? (IT Operations, Finance, Engineering, HR, Marketing, General)',
  description: 'Please describe the issue in a few sentences.',
  priority: 'How urgent is this issue? (Low, Medium, High, Critical)',
};

const normalizePriority = (text = '') => {
  const lower = text.toLowerCase();
  if (lower.includes('critical')) return 'Critical';
  if (lower.includes('high') || lower.includes('urgent')) return 'High';
  if (lower.includes('medium') || lower.includes('normal')) return 'Medium';
  if (lower.includes('low') || lower.includes('minor')) return 'Low';
  return undefined;
};

const normalizeDepartment = (text = '') => {
  const lower = text.toLowerCase();
  if (lower.includes('it')) return 'IT Operations';
  if (lower.includes('finance')) return 'Finance';
  if (lower.includes('engin')) return 'Engineering';
  if (lower.includes('hr')) return 'HR';
  if (lower.includes('market')) return 'Marketing';
  if (lower.includes('general') || lower.includes('other')) return 'General';
  return undefined;
};

const validateEmail = (value) => /^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/.test(value.trim());

const requiredKeys = ['name', 'email', 'department', 'description', 'priority'];

export const chatbotMessage = async (req, res, next) => {
  try {
    const { message = '', fields = {} } = req.body;
    const current = { ...fields };

    if (current.email && !validateEmail(current.email)) {
      return res.status(400).json({ message: 'Please provide a valid email address.' });
    }

    if (current.priority) {
      current.priority = normalizePriority(current.priority) || current.priority;
    }
    if (current.department) {
      current.department = normalizeDepartment(current.department) || current.department;
    }

    if (message.trim()) {
      const unanswered = requiredKeys.find((key) => !current[key]);
      if (unanswered) {
        const value = message.trim();
        if (unanswered === 'priority') {
          current.priority = normalizePriority(value) || value;
        } else if (unanswered === 'department') {
          current.department = normalizeDepartment(value) || value;
        } else {
          current[unanswered] = value;
        }
      }
    }

    const nextField = requiredKeys.find((key) => !current[key]);
    if (!nextField) {
      return res.json({
        complete: true,
        nextQuestion: 'Thank you! I have all the details. I can now create your ticket.',
        fields: current,
      });
    }

    res.json({
      complete: false,
      nextQuestion: prompts[nextField],
      fields: current,
    });
  } catch (err) {
    next(err);
  }
};

export const createTicket = async (req, res, next) => {
  try {
    const { name, email, department, description, priority, conversationHistory = [], sourceReference } = req.body;

    if (!name || !email || !department || !description || !priority) {
      return res.status(400).json({ message: 'Missing required ticket fields.' });
    }
    if (!validateEmail(email)) {
      return res.status(400).json({ message: 'Please provide a valid email address.' });
    }

    const request = await Request.create({
      title: `Chatbot ticket from ${name}`,
      description,
      type: 'Support',
      priority,
      department,
      createdBy: req.user._id,
      source: 'chatbot',
      sourceReference: sourceReference || email,
      conversationHistory: Array.isArray(conversationHistory)
        ? conversationHistory.map((item) => ({
            speaker: item.speaker,
            message: item.message,
            timestamp: item.timestamp ? new Date(item.timestamp) : new Date(),
          }))
        : [],
      timeline: [{ action: 'created', user: req.user._id, details: 'Chatbot ticket created' }],
    });

    const populated = await Request.findById(request._id)
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email');

    const admins = await User.find({ role: 'admin', isActive: true });
    const io = req.app.get('io');
    for (const admin of admins) {
      await createNotification(io, {
        userId: admin._id,
        title: 'New chatbot ticket created',
        message: `${request.requestId}: ${request.title}`,
        type: 'info',
        link: `/admin/requests/${request._id}`,
      });
    }

    await logActivity({
      user: req.user._id,
      action: 'CHATBOT_TICKET_CREATED',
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

export const getHistory = async (req, res, next) => {
  try {
    const request = await Request.findById(req.params.ticketId)
      .populate('createdBy', 'name email department')
      .populate('assignedTo', 'name email');

    if (!request) return res.status(404).json({ message: 'Ticket not found' });
    if (req.user.role !== 'admin' && request.createdBy._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({
      requestId: request.requestId,
      source: request.source,
      sourceReference: request.sourceReference,
      conversationHistory: request.conversationHistory || [],
    });
  } catch (err) {
    next(err);
  }
};
