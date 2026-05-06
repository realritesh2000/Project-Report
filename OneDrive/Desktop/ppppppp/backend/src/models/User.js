import mongoose from 'mongoose';
import bcryptjs from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // Don't return password by default
    },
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
    phone: {
      type: String,
      match: [/^\+?[1-9]\d{1,14}$/, 'Please provide a valid phone number'],
    },
    avatar: String,
    role: {
      type: String,
      enum: ['student', 'admin', 'super_admin', 'hr'],
      default: 'student',
    },

    // Student-specific fields
    enrollmentDate: Date,
    college: String,
    gradYear: Number,
    targetRole: String,
    resume: String, // S3 URL
    linkedin: String,

    // Admin/HR-specific fields
    department: String,
    companyName: String,
    permissions: [String],

    isActive: {
      type: Boolean,
      default: true,
    },
    lastLogin: Date,

    // Embedded gamification (bounded array - max 100 badges)
    badges: [
      {
        badgeId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Badge',
        },
        unlockedAt: Date,
        count: {
          type: Number,
          default: 1,
        },
      },
    ],

    // Embedded performance summary (denormalized)
    performanceSummary: {
      totalQuizzesTaken: {
        type: Number,
        default: 0,
      },
      averageScore: {
        type: Number,
        default: 0,
      },
      placementReadinessScore: {
        type: Number,
        default: 0,
        min: 0,
        max: 100,
      },
      totalStreakDays: {
        type: Number,
        default: 0,
      },
      currentStreak: {
        type: Number,
        default: 0,
      },
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
userSchema.index({ email: 1 });
userSchema.index({ role: 1 });
userSchema.index({ createdAt: -1 });

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();

  try {
    const salt = await bcryptjs.genSalt(10);
    this.password = await bcryptjs.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare passwords
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcryptjs.compare(candidatePassword, this.password);
};

// Remove password from response
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

export default mongoose.model('User', userSchema);
