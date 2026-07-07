import crypto from 'crypto';
import User from '../models/User.js';
import { generateToken } from '../utils/generateToken.js';
import { logActivity } from '../utils/activityLogger.js';

const resolveRegistrationRole = (body) => {
  if (body.role !== 'admin') return 'user';

  const expected = process.env.ADMIN_REGISTRATION_CODE || 'AdminSetup2024!';
  if (body.adminCode !== expected) {
    const err = new Error('Invalid admin setup code');
    err.statusCode = 403;
    throw err;
  }
  return 'admin';
};

export const register = async (req, res, next) => {
  try {
    const { name, email, password, department } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email already registered' });

    const role = resolveRegistrationRole(req.body);

    const user = await User.create({
      name,
      email,
      password,
      department: department || (role === 'admin' ? 'IT Operations' : 'General'),
      role,
    });

    await logActivity({
      user: user._id,
      action: 'USER_REGISTERED',
      entityType: 'Auth',
      entityId: user._id,
      ipAddress: req.ip,
    });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      token: generateToken(user._id),
    });
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ message: err.message });
    }
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password, portal } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    if (!user.isActive) {
      return res.status(401).json({ message: 'Account deactivated' });
    }
    if (portal === 'admin' && user.role !== 'admin') {
      return res.status(403).json({
        message: 'This account is not an admin. Use User Portal login or register as admin.',
      });
    }

    await logActivity({
      user: user._id,
      action: 'USER_LOGIN',
      entityType: 'Auth',
      entityId: user._id,
      ipAddress: req.ip,
    });

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      token: generateToken(user._id),
    });
  } catch (err) {
    next(err);
  }
};

export const forgotPassword = async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) {
      return res.json({ message: 'If that email exists, a reset link was sent' });
    }
    const resetToken = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.resetPasswordExpire = Date.now() + 3600000;
    await user.save({ validateBeforeSave: false });
    // In production, email the token link
    res.json({
      message: 'If that email exists, a reset link was sent',
      resetToken: process.env.NODE_ENV === 'development' ? resetToken : undefined,
    });
  } catch (err) {
    next(err);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const hashed = crypto.createHash('sha256').update(req.body.token).digest('hex');
    const user = await User.findOne({
      resetPasswordToken: hashed,
      resetPasswordExpire: { $gt: Date.now() },
    });
    if (!user) return res.status(400).json({ message: 'Invalid or expired token' });
    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();
    res.json({ message: 'Password updated', token: generateToken(user._id) });
  } catch (err) {
    next(err);
  }
};

export const getMe = async (req, res) => {
  res.json(req.user);
};

export const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    user.name = req.body.name || user.name;
    user.department = req.body.department || user.department;
    if (req.body.password) user.password = req.body.password;
    await user.save();
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
    });
  } catch (err) {
    next(err);
  }
};
