import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Question title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Question description is required'],
    },
    category: {
      type: String,
      enum: ['aptitude', 'reasoning', 'coding', 'technical'],
      required: true,
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      required: true,
    },
    type: {
      type: String,
      enum: ['mcq', 'subjective', 'voice'],
      required: true,
    },

    // Company association (for company-specific questions)
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
    },

    // MCQ-specific fields
    options: [
      {
        text: String,
        isCorrect: Boolean,
      },
    ],

    // Subjective/Voice-specific fields
    expectedKeywords: [String],
    evaluationGuidelines: String,
    sampleAnswers: [String],

    // Common fields
    difficultyLevel: {
      type: Number,
      min: 1,
      max: 10,
    },
    timeLimit: {
      type: Number, // in seconds
    },
    tags: [String],

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    approvalStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },

    // Performance metrics (denormalized)
    stats: {
      timesAsked: {
        type: Number,
        default: 0,
      },
      correctPercentage: {
        type: Number,
        default: 0,
      },
      averageTimeSpent: {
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
questionSchema.index({ category: 1 });
questionSchema.index({ difficulty: 1 });
questionSchema.index({ companyId: 1 });
questionSchema.index({ approvalStatus: 1 });

export default mongoose.model('Question', questionSchema);
