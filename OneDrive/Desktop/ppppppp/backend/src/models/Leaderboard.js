import mongoose from 'mongoose';

const leaderboardSchema = new mongoose.Schema(
  {
    period: {
      type: String,
      enum: ['daily', 'weekly', 'monthly', 'all_time'],
      required: true,
    },

    // Leaderboard entries
    rankings: [
      {
        rank: Number,
        studentId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        studentName: String,
        score: Number,
        quizzesTaken: Number,
        accuracy: Number,
        streakDays: Number,
        badges: Number,
      },
    ],

    // Metric this leaderboard represents
    metric: {
      type: String,
      enum: ['score', 'accuracy', 'consistency', 'speediest'],
      required: true,
    },

    lastUpdated: Date,
  },
  {
    timestamps: true,
  }
);

// Indexes
leaderboardSchema.index({ period: 1, metric: 1 });

export default mongoose.model('Leaderboard', leaderboardSchema);
