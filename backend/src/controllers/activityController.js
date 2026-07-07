import ActivityLog from '../models/ActivityLog.js';

export const getActivityLogs = async (req, res, next) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const [logs, total] = await Promise.all([
      ActivityLog.find()
        .populate('user', 'name email role')
        .sort('-createdAt')
        .skip(skip)
        .limit(parseInt(limit, 10)),
      ActivityLog.countDocuments(),
    ]);
    res.json({ logs, total, page: parseInt(page, 10), pages: Math.ceil(total / parseInt(limit, 10)) });
  } catch (err) {
    next(err);
  }
};
