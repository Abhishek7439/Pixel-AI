import mongoose from 'mongoose';

const imageSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    originalUrl: { type: String, required: true },
    originalPublicId: { type: String, required: true },
    processedUrl: { type: String, default: '' },
    processedPublicId: { type: String, default: '' },
    tool: {
      type: String,
      enum: ['bg-remove', 'resize', 'compress', 'filter', 'convert'],
    },
    params: { type: mongoose.Schema.Types.Mixed, default: {} },
    originalSize: { type: Number, default: 0 },
    processedSize: { type: Number, default: 0 },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export default mongoose.model('Image', imageSchema);
