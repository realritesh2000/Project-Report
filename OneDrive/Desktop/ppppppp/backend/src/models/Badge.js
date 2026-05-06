import mongoose from 'mongoose';

const badgeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Badge name is required'],
      unique: true,
      trim: true,
    },
    description: String,
    icon: String, // S3 URL
    category: {
      type: String,
      enum: ['streak', 'achievement', 'challenge', 'skill'],
      required: true,
    },

    // Unlock conditions
    criteria: {
      type: {
        type: String,
        enum: ['quiz_score', 'streak', 'correct_answers', 'challenge_win'],
      },
      threshold: Number,
      requiredQuizzes: Number,
    },

    rarity: {
      type: String,
      enum: ['common', 'rare', 'epic', 'legendary'],
      default: 'common',
    },
    pointsAwarded: {
      type: Number,
      default: 10,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model('Badge', badgeSchema);
