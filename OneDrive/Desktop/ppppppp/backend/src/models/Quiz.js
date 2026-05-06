import mongoose from 'mongoose';

const quizSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Quiz title is required'],
      trim: true,
    },
    description: String,
    category: {
      type: String,
      enum: ['aptitude', 'reasoning', 'coding', 'technical', 'mixed'],
      required: true,
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard', 'mixed'],
      required: true,
    },
    type: {
      type: String,
      enum: ['practice', 'mock_test', 'interview_simulation'],
      default: 'practice',
    },

    // Question references (use references due to unbounded array potential)
    questionIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Question',
      },
    ],
    totalQuestions: {
      type: Number,
      required: true,
    },

    // Quiz configuration
    timeLimit: {
      type: Number, // in minutes
    },
    passingPercentage: {
      type: Number,
      default: 50,
      min: 0,
      max: 100,
    },
    showAnswersAfterSubmission: {
      type: Boolean,
      default: true,
    },
    isNegativeMarkingAllowed: {
      type: Boolean,
      default: false,
    },
    negativeMarkingValue: {
      type: Number,
      default: 0,
    },

    // Optional group challenge
    groupChallengeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'GroupChallenge',
    },

    // Company-specific quiz
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
    },

    // Embedded difficulty breakdown
    difficultyDistribution: {
      easy: Number,
      medium: Number,
      hard: Number,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    isPublished: {
      type: Boolean,
      default: false,
    },

    // Engagement metrics
    totalAttempts: {
      type: Number,
      default: 0,
    },
    averageScore: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
quizSchema.index({ category: 1 });
quizSchema.index({ type: 1 });
quizSchema.index({ companyId: 1 });
quizSchema.index({ createdBy: 1 });

export default mongoose.model('Quiz', quizSchema);
