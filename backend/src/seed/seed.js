import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Request from '../models/Request.js';
import Evidence from '../models/Evidence.js';
import Report from '../models/Report.js';
import { connectDB } from '../config/db.js';

const seed = async () => {
  await connectDB();

  await Promise.all([User.deleteMany(), Request.deleteMany(), Evidence.deleteMany(), Report.deleteMany()]);

  const admin = await User.create({
    name: 'System Admin',
    email: 'admin@supportops.com',
    password: 'Admin123!',
    role: 'admin',
    department: 'IT Operations',
  });

  const users = await User.insertMany([
    { name: 'Jane Cooper', email: 'jane@supportops.com', password: 'User123!', role: 'user', department: 'Finance' },
    { name: 'Marcus Lee', email: 'marcus@supportops.com', password: 'User123!', role: 'user', department: 'Engineering' },
    { name: 'Aisha Patel', email: 'aisha@supportops.com', password: 'User123!', role: 'user', department: 'HR' },
  ]);

  const requests = await Request.insertMany([
    {
      requestId: 'REQ-00001',
      title: 'VPN access for remote staff',
      description: 'Need VPN profiles for 15 remote employees in Finance.',
      type: 'Support',
      priority: 'High',
      status: 'In Progress',
      department: 'Finance',
      progress: 50,
      createdBy: users[0]._id,
      assignedTo: admin._id,
      dueDate: new Date(Date.now() + 7 * 86400000),
      aiSummary: 'VPN rollout for remote finance team.',
      aiClassification: 'Infrastructure',
      timeline: [{ action: 'created', user: users[0]._id, details: 'Request submitted' }],
    },
    {
      requestId: 'REQ-00002',
      title: 'AI chatbot integration project',
      description: 'Integrate OpenAI-powered support bot into internal portal.',
      type: 'Project',
      priority: 'Critical',
      status: 'Pending',
      department: 'Engineering',
      progress: 10,
      createdBy: users[1]._id,
      dueDate: new Date(Date.now() + 30 * 86400000),
      aiClassification: 'AI/ML',
      timeline: [{ action: 'created', user: users[1]._id, details: 'Request submitted' }],
    },
    {
      requestId: 'REQ-00003',
      title: 'Payroll system timeout errors',
      description: 'Users report timeouts when generating monthly payroll reports.',
      type: 'Support',
      priority: 'Medium',
      status: 'Resolved',
      department: 'HR',
      progress: 100,
      createdBy: users[2]._id,
      assignedTo: admin._id,
      resolvedAt: new Date(),
      aiSummary: 'Payroll report performance issue resolved.',
      timeline: [{ action: 'created', user: users[2]._id, details: 'Request submitted' }],
    },
  ]);

  await Evidence.create({
    requestId: requests[0]._id,
    uploadedBy: users[0]._id,
    filename: 'vpn-error-screenshot.png',
    fileUrl: '/uploads/sample-screenshot.png',
    fileType: 'image/png',
    description: 'Error screenshot from VPN client',
  });

  await Report.create({
    generatedBy: admin._id,
    reportType: 'operational',
    title: 'Weekly Operations Summary',
    reportData: {
      requests: requests.map((r) => ({
        requestId: r.requestId,
        title: r.title,
        status: r.status,
        priority: r.priority,
      })),
    },
  });

  console.log('Seed completed.');
  console.log('Admin: admin@supportops.com / Admin123!');
  console.log('Users: jane@supportops.com, marcus@supportops.com, aisha@supportops.com / User123!');
  process.exit(0);
};

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
