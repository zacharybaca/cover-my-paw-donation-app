import mongoose from 'mongoose';

const donationSchema = new mongoose.Schema(
  {
    campaignId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Campaign',
      required: true,
    },
    donorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    donorName: {
      type: String,
      default: 'Kind Supporter',
      trim: true,
    },
    donorEmail: {
      type: String,
      lowercase: true,
      trim: true,
      default: '',
    },
    amount: {
      type: Number,
      required: true,
      min: [1, 'Donation amount must be at least $1'],
    },
    stripePaymentIntentId: {
      type: String,
      required: true,
      unique: true,
    },
    status: {
      type: String,
      enum: ['pending', 'succeeded', 'failed', 'refunded'],
      default: 'pending',
    },
    message: {
      type: String,
      maxlength: 280,
      default: '',
      trim: true,
    },
    isAnonymous: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    collection: 'donations',
  }
);

// Fast lookup for recent campaign donations and webhook reconciliation
donationSchema.index({ campaignId: 1, createdAt: -1 });
donationSchema.index({ stripePaymentIntentId: 1 });

const Donation = mongoose.model('Donation', donationSchema);

export default Donation;
