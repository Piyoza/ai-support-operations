import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema(
  {
    generatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    reportType: {
      type: String,
      enum: [
        'activity_summary',
        'completed_work',
        'handover',
        'operational',
        'productivity',
        'project_summary',
      ],
      required: true,
    },
    title: String,
    reportData: { type: mongoose.Schema.Types.Mixed, required: true },
    requestIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Request' }],
  },
  { timestamps: true }
);

export default mongoose.model('Report', reportSchema);
