import mongoose from 'mongoose';

const performanceSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    date: {
      type: Date,
      default: () => new Date(new Date().setHours(0, 0, 0, 0)),
    },

    // Daily metrics
    dailyStats: {
      quizzesTaken: {
        type: Number,
        default: 0,
      },
      totalScore: {
        type: Number,
        default: 0,
      },
      averagePercentage: {
        type: Number,
        default: 0,
      },
      topicWisePerformance: {
        aptitude: Number,
        reasoning: Number,
        coding: Number,
        technical: Number,
      },
    },

    // Cumulative metrics
    cumulativeStats: {
      totalQuestionsAnswered: Number,
      totalCorrect: Number,
      overallAccuracy: Number,
      completedQuizzes: Number,
      placementReadinessScore: Number,
    },

    // Trend analysis
    trendMetrics: {
      speedImprovement: Number,
      accuracyImprovement: Number,
      consistencyScore: Number,
    },

    // Company-specific performance
    companySpecificScores: [
      {
        companyId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Company',
        },
        score: Number,
        attemptCount: Number,
        bestScore: Number,
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Indexes
performanceSchema.index({ studentId: 1 });
performanceSchema.index({ date: -1 });
performanceSchema.index({ createdAt: -1 });

// TTL Index for archiving old data (keep for 1 year)
performanceSchema.index({ createdAt: 1 }, { expireAfterSeconds: 31536000 });

export default mongoose.model('Performance', performanceSchema);
