import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    text: { type: String, required: true },
  },
  { timestamps: true }
);

const timelineSchema = new mongoose.Schema(
  {
    action: { type: String, required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    details: String,
    fromStatus: String,
    toStatus: String,
  },
  { timestamps: true }
);

const requestSchema = new mongoose.Schema(
  {
    requestId: { type: String, unique: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    type: { type: String, enum: ['Support', 'Project'], required: true },
    priority: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Medium' },
    status: {
      type: String,
      enum: ['Pending', 'In Progress', 'Waiting Review', 'Resolved', 'Closed'],
      default: 'Pending',
    },
    department: { type: String, required: true },
    progress: { type: Number, default: 0, min: 0, max: 100 },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    source: { type: String, enum: ['portal', 'chatbot', 'email', 'api'], default: 'portal' },
    sourceReference: String,
    conversationHistory: [
      {
        speaker: { type: String, enum: ['user', 'bot'] },
        message: String,
        timestamp: Date,
      },
    ],
    attachments: [{ filename: String, path: String, mimetype: String, size: Number }],
    comments: [commentSchema],
    timeline: [timelineSchema],
    dueDate: Date,
    aiSummary: String,
    aiClassification: String,
    aiSuggestedPriority: String,
    resolvedAt: Date,
  },
  { timestamps: true }
);

requestSchema.pre('save', async function (next) {
  if (!this.requestId) {
    const count = await mongoose.model('Request').countDocuments();
    this.requestId = `REQ-${String(count + 1).padStart(5, '0')}`;
  }
  next();
});

export default mongoose.model('Request', requestSchema);
