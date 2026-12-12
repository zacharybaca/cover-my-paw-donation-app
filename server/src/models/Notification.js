import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    recipientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      trim: true,
      default: '',
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: [
        'verification_needed', // Admin: new vet bill uploaded for review
        'verification_approved', // Pet Owner: campaign verified & now active
        'verification_rejected', // Pet Owner: bill rejected with adminNotes
        'donation_received', // Pet Owner: new Stripe donation succeeded
        'donation_receipt', // Donor: payment confirmed / receipt ready
        'campaign_milestone', // Pet Owner / Donor: e.g., 50% or 75% funded
        'campaign_funded', // Pet Owner / Donor: 100% goal reached
        'campaign_update', // Donor: pet owner posted a medical update
        'payout_update', // Pet Owner: Stripe Connect onboarding/payout status
      ],
      required: true,
    },
    referenceModel: {
      type: String,
      enum: ['Campaign', 'Donation', 'Verification'],
    },
    referenceId: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: 'referenceModel',
    },
    link: {
      type: String,
      trim: true,
      default: '',
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    readAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// Fast lookup for a user's unread count and newest-first notification feed
notificationSchema.index({ recipientId: 1, isRead: 1, createdAt: -1 });

const Notification = mongoose.model('Notification', notificationSchema);

export default Notification;
