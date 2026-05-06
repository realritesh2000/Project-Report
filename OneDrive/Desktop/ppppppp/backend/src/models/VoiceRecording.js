import mongoose from 'mongoose';

const voiceRecordingSchema = new mongoose.Schema(
  {
    responseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'QuizResponse',
      required: true,
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: true,
    },

    // Audio metadata
    audioUrl: {
      type: String,
      required: true,
    }, // S3 URL
    duration: Number, // seconds
    fileSize: Number, // bytes
    mimeType: String,

    // Transcription
    transcript: String,
    confidence: Number, // 0-1
    language: {
      type: String,
      default: 'en-US',
    },

    // Voice analysis
    fluencyScore: Number, // 0-100
    clarityScore: Number, // 0-100
    paceScore: Number, // 0-100
    fillerWords: Number,
    pauseDuration: Number, // total seconds

    // Processing status
    processingStatus: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed'],
      default: 'pending',
    },
    processingError: String,
  },
  {
    timestamps: true,
  }
);

// Indexes
voiceRecordingSchema.index({ responseId: 1 });
voiceRecordingSchema.index({ studentId: 1 });
voiceRecordingSchema.index({ questionId: 1 });

export default mongoose.model('VoiceRecording', voiceRecordingSchema);
