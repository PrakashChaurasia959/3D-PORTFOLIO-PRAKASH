import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
    passwordHash: { type: String, required: true, select: false },
    passwordResetTokenHash: { type: String, select: false },
    passwordResetExpiresAt: { type: Date, select: false },
  },
  { timestamps: true, versionKey: false },
);

const contactMessageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, maxlength: 100 },
    email: { type: String, required: true, maxlength: 254 },
    subject: { type: String, maxlength: 160, default: '' },
    message: { type: String, required: true, maxlength: 5000 },
    notificationStatus: {
      type: String,
      enum: ['pending', 'sent', 'failed', 'not_configured'],
      default: 'pending',
    },
  },
  { timestamps: true, versionKey: false },
);
contactMessageSchema.index({ createdAt: -1 });

export function getModels() {
  return {
    User: mongoose.models.User || mongoose.model('User', userSchema),
    ContactMessage:
      mongoose.models.ContactMessage || mongoose.model('ContactMessage', contactMessageSchema),
  };
}
