import nodemailer from 'nodemailer';

let transporter = null;

const getTransporter = () => {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) return null;

  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587', 10),
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  return transporter;
};

export const sendEmail = async ({ to, subject, html }) => {
  const transport = getTransporter();

  if (!transport) {
    console.log(`[Email skipped] To: ${to} | ${subject}`);
    return { sent: false, reason: 'SMTP not configured' };
  }

  await transport.sendMail({
    from: process.env.EMAIL_FROM || 'noreply@supportops.local',
    to,
    subject,
    html,
  });

  return { sent: true };
};

export const notifyAssignment = async (user, request) => {
  return sendEmail({
    to: user.email,
    subject: `Request assigned: ${request.requestId}`,
    html: `<p>Hello ${user.name},</p>
           <p>You have been assigned to request <strong>${request.requestId}</strong>: ${request.title}</p>`,
  });
};