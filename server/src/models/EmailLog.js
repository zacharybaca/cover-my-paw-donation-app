import mongoose from 'mongoose';

const emailLogSchema = new mongoose.Schema(
  {
    recipientEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    recipientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    subject: {
      type: String,
      required: true,
      trim: true,
    },
    template: {
      type: String,
      enum: [
        'donor_receipt',
        'owner_donation_alert',
        'campaign_milestone',
        'verification_approved',
        'verification_rejected',
        'verify_email',
        'password_reset',
      ],
      required: true,
    },
    status: {
      type: String,
      enum: ['queued', 'sent', 'failed'],
      default: 'queued',
    },
    providerMessageId: {
      type: String,
      default: '',
    },
    errorMessage: {
      type: String,
      default: '',
    },
    // Optional idempotency key (e.g., `event:${event.id}:receipt`) to prevent duplicate emails
    idempotencyKey: {
      type: String,
      unique: true,
      sparse: true,
    },
    referenceModel: {
      type: String,
      enum: ['Campaign', 'Donation', 'Verification'],
    },
    referenceId: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: 'referenceModel',
    },
  },
  {
    timestamps: true,
    collection: 'email_logs', // Explicitly maps to MongoDB's `email_logs` collection
  }
);

emailLogSchema.index({ recipientEmail: 1, createdAt: -1 });
emailLogSchema.index({ status: 1, createdAt: -1 });

const EmailLog = mongoose.model('EmailLog', emailLogSchema);

export default EmailLog;
