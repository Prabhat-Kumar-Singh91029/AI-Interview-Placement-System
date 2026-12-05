const mongoose = require('mongoose');

const performanceSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    category: {
      type: String,
      required: true,
      enum: ['Technical', 'HR', 'Aptitude', 'Interview'],
    },
    topic: {
      type: String,
      required: true,
      trim: true,
    },
    totalAttempts: {
      type: Number,
      default: 0,
    },
    totalQuestions: {
      type: Number,
      default: 0,
    },
    correctAnswers: {
      type: Number,
      default: 0,
    },
    averageScore: {
      type: Number,
      default: 0, // In percentage (0-100)
    },
    lastAttemptedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

performanceSchema.index({ userId: 1, category: 1, topic: 1 }, { unique: true });

module.exports = mongoose.model('Performance', performanceSchema);
