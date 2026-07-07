import Attendance from '../models/Attendance.js';

export const clockIn = async (req, res, next) => {
  try {
    const existingActive = await Attendance.findOne({ userId: req.user._id, status: 'Active' }).sort('-clockInTime');
    if (existingActive) {
      return res.status(400).json({ message: 'You already have an active session.' });
    }

    const session = await Attendance.create({
      userId: req.user._id,
      activity: req.body.activity,
      clockInTime: new Date(),
      status: 'Active',
    });

    res.status(201).json(session);
  } catch (error) {
    next(error);
  }
};

export const clockOut = async (req, res, next) => {
  try {
    const session = await Attendance.findOne({ userId: req.user._id, status: 'Active' }).sort('-clockInTime');
    if (!session) {
      return res.status(404).json({ message: 'No active session found.' });
    }

    const clockOutTime = new Date();
    const totalDuration = Math.max(0, Math.floor((clockOutTime - session.clockInTime) / 1000));

    session.clockOutTime = clockOutTime;
    session.totalDuration = totalDuration;
    session.status = 'Completed';
    await session.save();

    res.json(session);
  } catch (error) {
    next(error);
  }
};

export const getCurrentSession = async (req, res, next) => {
  try {
    const session = await Attendance.findOne({ userId: req.user._id, status: 'Active' }).sort('-clockInTime');
    res.json(session);
  } catch (error) {
    next(error);
  }
};

export const getHistory = async (req, res, next) => {
  try {
    const sessions = await Attendance.find({ userId: req.user._id }).sort('-clockInTime').limit(20);
    res.json(sessions);
  } catch (error) {
    next(error);
  }
};
