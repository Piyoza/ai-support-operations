import mongoose from 'mongoose';

const evidenceSchema = new mongoose.Schema(
  {
    requestId: { type: mongoose.Schema.Types.ObjectId, ref: 'Request', required: true },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    filename: { type: String, required: true },
    fileUrl: { type: String, required: true },
    fileType: { type: String, required: true },
    fileSize: Number,
    description: String,
  },
  { timestamps: true }
);

export default mongoose.model('Evidence', evidenceSchema);
