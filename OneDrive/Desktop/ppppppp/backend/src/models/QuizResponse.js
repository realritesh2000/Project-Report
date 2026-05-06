import mongoose from 'mongoose';

const quizResponseSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    quizId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quiz',
      required: true,
    },

    // Response timing
    startedAt: {
      type: Date,
      default: Date.now,
    },
    submittedAt: Date,
    timeSpentSeconds: Number,

    // Answer tracking
    answers: [
      {
        questionId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Question',
          required: true,
        },
        studentAnswer: String, // MCQ option or text
        isCorrect: Boolean,
        timeSpentSeconds: Number,

        // For voice/subjective
        voiceTranscript: String,
        voiceUrl: String, // S3 URL
        confidenceScore: Number,
        keywordsMatched: [String],

        // For manual evaluation
        evaluationStatus: {
          type: String,
          enum: ['auto_graded', 'pending_manual', 'manually_graded'],
          default: 'auto_graded',
        },
        evaluatedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        evaluatedAt: Date,
        evaluationFeedback: String,
        manualScore: Number,
      },
    ],

    // Summary scores
    totalScore: {
      type: Number,
      default: 0,
    },
    obtainedScore: {
      type: Number,
      default: 0,
    },
    percentage: {
      type: Number,
      default: 0,
    },
    rank: Number,

    // Feedback
    feedback: String,
    strengths: [String],
    weaknesses: [String],

    // Performance indicators
    speedMetric: Number, // questions per minute
    accuracyMetric: Number,

    // Status
    status: {
      type: String,
      enum: ['in_progress', 'submitted', 'graded'],
      default: 'submitted',
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
quizResponseSchema.index({ studentId: 1 });
quizResponseSchema.index({ quizId: 1 });
quizResponseSchema.index({ submittedAt: -1 });
quizResponseSchema.index({ 'answers.evaluationStatus': 1 });

export default mongoose.model('QuizResponse', quizResponseSchema);
