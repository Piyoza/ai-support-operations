import ActivityLog from '../models/ActivityLog.js';

export const logActivity = async ({ user, action, entityType, entityId, details, ipAddress }) => {
  try {
    await ActivityLog.create({ user, action, entityType, entityId, details, ipAddress });
  } catch (err) {
    console.error('Activity log error:', err.message);
  }
};
