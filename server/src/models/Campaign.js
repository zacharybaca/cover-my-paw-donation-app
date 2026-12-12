import mongoose from 'mongoose';
import { v2 as cloudinary } from 'cloudinary';

const campaignSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Campaign title is required'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    petName: {
      type: String,
      required: [true, 'Pet name is required'],
      trim: true,
    },
    petSpecies: {
      type: String,
      required: [true, 'Pet species is required'],
      enum: ['dog', 'cat', 'bird', 'rabbit', 'other'],
    },
    petAge: {
      type: String,
      trim: true,
      default: '',
    },
    medicalCondition: {
      type: String,
      required: [true, 'Medical condition is required'],
      trim: true,
    },
    story: {
      type: String,
      required: [true, 'Campaign story is required'],
      minlength: [50, 'Story must be at least 50 characters'],
    },
    targetAmount: {
      type: Number,
      required: [true, 'Target amount is required'],
      min: [25, 'Target amount must be at least $25'],
    },
    raisedAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    coverImageUrl: {
      type: String,
      default: '',
    },
    coverImagePublicId: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['draft', 'pending_review', 'active', 'funded', 'closed'],
      default: 'draft',
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    vetClinic: {
      name: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true },
      address: { type: String, trim: true, default: '' },
    },
    urgencyLevel: {
      type: String,
      enum: ['standard', 'urgent', 'critical'],
      default: 'standard',
    },
  },
  {
    timestamps: true,
    collection: 'campaigns',
  }
);

// Compound indexes for public feed filtering and owner dashboard lookups
campaignSchema.index({ status: 1, createdAt: -1 });
campaignSchema.index({ ownerId: 1, createdAt: -1 });

// Cleanup Cloudinary cover image if campaign document is deleted
campaignSchema.pre('deleteOne', { document: true, query: false }, async function (next) {
  try {
    if (this.coverImagePublicId) {
      await cloudinary.uploader.destroy(this.coverImagePublicId);
    }
    next();
  } catch (error) {
    console.error('❌ Campaign Cloudinary cleanup error:', error);
    next();
  }
});

const Campaign = mongoose.model('Campaign', campaignSchema);

export default Campaign;
