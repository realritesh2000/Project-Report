import mongoose from 'mongoose';

const discussionSchema = new mongoose.Schema(
  {
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
    },
    quizId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quiz',
    },

    topic: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },

    // Original poster
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // Embedded replies (bounded array)
    replies: [
      {
        userId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
          required: true,
        },
        content: {
          type: String,
          required: true,
        },
        isMarkedAsCorrect: {
          type: Boolean,
          default: false,
        },
        upvotes: {
          type: Number,
          default: 0,
        },
        downvotes: {
          type: Number,
          default: 0,
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
        updatedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    tags: [String],
    isPinned: {
      type: Boolean,
      default: false,
    },

    // Counters (denormalized)
    replyCount: {
      type: Number,
      default: 0,
    },
    viewCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
discussionSchema.index({ questionId: 1 });
discussionSchema.index({ quizId: 1 });
discussionSchema.index({ createdBy: 1 });
discussionSchema.index({ isPinned: 1 });

export default mongoose.model('Discussion', discussionSchema);
