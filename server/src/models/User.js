import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { v2 as cloudinary } from 'cloudinary';
import crypto from 'crypto';

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true,
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // Prevents password hash from being returned in queries by default
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [500, 'Bio cannot exceed 500 characters'],
      default: '',
    },
    role: {
      type: String,
      enum: ['pet_owner', 'donor', 'admin'],
      default: 'pet_owner',
    },
    avatar: {
      type: String,
      default: '',
    },
    avatarPublicId: {
      type: String,
      default: '',
    },

    // Crowdfunding & Engagement
    savedCampaigns: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Campaign',
      },
    ],

    // Stripe Connect (for Pet Owners receiving disbursements)
    stripeAccountId: {
      type: String,
      default: null,
    },
    connectOnboardingComplete: {
      type: Boolean,
      default: false,
    },
    payoutsEnabled: {
      type: Boolean,
      default: false,
    },

    // Transactional Email Preferences
    notificationPreferences: {
      donationAlerts: { type: Boolean, default: true },
      campaignMilestones: { type: Boolean, default: true },
      receiptEmails: { type: Boolean, default: true },
    },

    // Account Status & Moderation
    isVerified: {
      type: Boolean,
      default: false,
    },
    isSuspended: {
      type: Boolean,
      default: false,
    },
    suspensionReason: {
      type: String,
      default: '',
    },

    // Auth Tokens
    verificationToken: String,
    verificationExpire: Date,
    resetPasswordToken: String,
    resetPasswordExpire: Date,
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual for full name
userSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

// Encrypt password before saving (12 salt rounds per CoverMyPaw security spec)
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare entered password with hashed password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Generate email verification token
userSchema.methods.getVerificationToken = function () {
  const token = crypto.randomBytes(20).toString('hex');
  this.verificationToken = crypto.createHash('sha256').update(token).digest('hex');
  this.verificationExpire = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
  return token;
};

// Generate password reset token
userSchema.methods.getResetPasswordToken = function () {
  const resetToken = crypto.randomBytes(20).toString('hex');
  this.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  this.resetPasswordExpire = Date.now() + 10 * 60 * 1000; // 10 minutes
  return resetToken;
};

// Indexes
userSchema.index({ role: 1 });
userSchema.index({ stripeAccountId: 1 }, { sparse: true });

/**
 * PRE-DELETE MIDDLEWARE
 * Triggers on user.deleteOne()
 * Handles Cloudinary avatar removal.
 */
userSchema.pre('deleteOne', { document: true, query: false }, async function (next) {
  try {
    if (this.avatarPublicId) {
      await cloudinary.uploader.destroy(this.avatarPublicId);
      console.log(`✅ Cloudinary avatar removed: ${this.avatarPublicId}`);
    }
    next();
  } catch (error) {
    console.error('❌ Middleware Cleanup Error:', error);
    next();
  }
});

const User = mongoose.model('User', userSchema);

export default User;
