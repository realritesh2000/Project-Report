import mongoose from 'mongoose';

const companySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Company name is required'],
      unique: true,
      trim: true,
    },
    logo: String, // S3 URL
    industry: String,
    description: String,
    website: String,

    hrContact: {
      name: String,
      email: String,
      phone: String,
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    },

    // Embedded recruiting info
    recruitingInfo: {
      isActive: {
        type: Boolean,
        default: true,
      },
      rolesHiring: [String],
      jobDescriptionLink: String,
      interviewProcess: String,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
companySchema.index({ name: 1 });

export default mongoose.model('Company', companySchema);
