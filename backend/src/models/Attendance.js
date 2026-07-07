import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    activity: { type: String, required: true },
    clockInTime: { type: Date },
    clockOutTime: { type: Date },
    totalDuration: { type: Number, default: 0 },
    status: { type: String, enum: ['Active', 'Completed'], default: 'Completed' },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model('Attendance', attendanceSchema);
