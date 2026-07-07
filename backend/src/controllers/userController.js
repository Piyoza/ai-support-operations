import User from '../models/User.js';
import { logActivity } from '../utils/activityLogger.js';

export const getUsers = async (req, res, next) => {
  try {
    const { search, role, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }
    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const [users, total] = await Promise.all([
      User.find(filter).select('-password').sort('-createdAt').skip(skip).limit(parseInt(limit, 10)),
      User.countDocuments(filter),
    ]);
    res.json({ users, total, page: parseInt(page, 10), pages: Math.ceil(total / parseInt(limit, 10)) });
  } catch (err) {
    next(err);
  }
};

export const createUser = async (req, res, next) => {
  try {
    const exists = await User.findOne({ email: req.body.email });
    if (exists) return res.status(400).json({ message: 'Email already exists' });

    const user = await User.create(req.body);
    await logActivity({
      user: req.user._id,
      action: 'USER_CREATED',
      entityType: 'User',
      entityId: user._id,
      ipAddress: req.ip,
    });
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      isActive: user.isActive,
    });
  } catch (err) {
    next(err);
  }
};

export const updateUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    ['name', 'email', 'role', 'department', 'isActive'].forEach((f) => {
      if (req.body[f] !== undefined) user[f] = req.body[f];
    });
    if (req.body.password) user.password = req.body.password;
    await user.save();

    await logActivity({
      user: req.user._id,
      action: 'USER_UPDATED',
      entityType: 'User',
      entityId: user._id,
      details: { role: user.role, isActive: user.isActive },
      ipAddress: req.ip,
    });

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      isActive: user.isActive,
    });
  } catch (err) {
    next(err);
  }
};

export const getAssignees = async (req, res, next) => {
  try {
    const users = await User.find({ isActive: true }).select('name email role department');
    res.json(users);
  } catch (err) {
    next(err);
  }
};
