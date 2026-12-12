import mongoose from 'mongoose';
import { v2 as cloudinary } from 'cloudinary';

const verificationSchema = new mongoose.Schema(
  {
    campaignId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Campaign',
      required: true,
      unique: true,
    },
    documentUrl: {
      type: String,
      required: true,
    },
    publicId: {
      type: String,
      required: true, // Cloudinary asset ID
    },
    fileType: {
      type: String,
      enum: ['pdf', 'jpg', 'jpeg', 'png'],
      required: true,
    },
    billedAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    clinicName: {
      type: String,
      required: true,
      trim: true,
    },
    clinicPhone: {
      type: String,
      required: true,
      trim: true,
    },
    invoiceNumber: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    adminNotes: {
      type: String,
      default: '',
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: 'verifications',
  }
);

verificationSchema.index({ status: 1 });

// Cleanup Cloudinary bill document if verification record is deleted
verificationSchema.pre('deleteOne', { document: true, query: false }, async function (next) {
  try {
    if (this.publicId) {
      const resourceType = this.fileType === 'pdf' ? 'raw' : 'image';
      await cloudinary.uploader.destroy(this.publicId, { resource_type: resourceType });
    }
    next();
  } catch (error) {
    console.error('❌ Verification Cloudinary cleanup error:', error);
    next();
  }
});

const Verification = mongoose.model('Verification', verificationSchema);

export default Verification;
