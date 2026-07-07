import User from '../models/User.js';
import Request from '../models/Request.js';

/** Seed demo data when the database is empty (e.g. in-memory dev DB). */
export const ensureSeed = async () => {
  const userCount = await User.countDocuments();
  if (userCount > 0) return;

  console.log('Empty database — seeding demo accounts...');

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
  ]);

  await Request.insertMany([
    {
      requestId: 'REQ-00001',
      title: 'VPN access for remote staff',
      description: 'Need VPN profiles for remote employees.',
      type: 'Support',
      priority: 'High',
      status: 'In Progress',
      department: 'Finance',
      progress: 50,
      createdBy: users[0]._id,
      assignedTo: admin._id,
      timeline: [{ action: 'created', user: users[0]._id, details: 'Request submitted' }],
    },
    {
      requestId: 'REQ-00002',
      title: 'Sample project request',
      description: 'Example project intake for demo.',
      type: 'Project',
      priority: 'Medium',
      status: 'Pending',
      department: 'Engineering',
      progress: 10,
      createdBy: users[1]._id,
      timeline: [{ action: 'created', user: users[1]._id, details: 'Request submitted' }],
    },
  ]);

  console.log('Demo accounts: admin@supportops.com / Admin123! | jane@supportops.com / User123!');
};
