import Notification from '../models/Notification.js';
import { sendEmail } from './emailService.js';

export const createNotification = async (io, { userId, title, message, type = 'info', link }) => {
  const notification = await Notification.create({
    user: userId,
    title,
    message,
    type,
    link,
  });
  if (io) {
    io.to(`user:${userId}`).emit('notification', notification);
  }
  return notification;
};

export const sendResetEmail = async (
  userEmail,
  userName,
  resetLink
) => {
  try {
    await sendEmail({
      to: userEmail,
      subject: "Password Reset Request",
      html: `
        <h2>Hello ${userName},</h2>
        <p>You requested to reset your password.</p>
        <p>
          Click the link below to reset it:
        </p>
        <a href="${resetLink}">
          Reset Password
        </a>
        <p>If you didn't request this, please ignore this email.</p>
      `,
    });

    console.log("Reset email sent successfully.");
  } catch (error) {
    console.error("Failed to send email:", error);
    throw error;
  }
};