import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: [
        'quiz_result',
        'badge_unlock',
        'discussion_reply',
        'challenge_update',
        'admin_message',
        'system_alert',
      ],
      required: true,
    },

    title: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },

    relatedId: mongoose.Schema.Types.ObjectId, // quiz/discussion/challenge ID
    relatedType: String, // 'quiz', 'discussion', 'challenge', etc.

    isRead: {
      type: Boolean,
      default: false,
    },
    readAt: Date,

    // Auto-delete after 30 days
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
notificationSchema.index({ userId: 1 });
notificationSchema.index({ isRead: 1 });
notificationSchema.index({ createdAt: 1 });

// TTL Index for auto-cleanup
notificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model('Notification', notificationSchema);
