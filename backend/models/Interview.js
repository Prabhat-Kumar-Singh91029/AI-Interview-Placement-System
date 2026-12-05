const mongoose = require('mongoose');

const interviewSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    targetRole: {
      type: String,
      required: true,
    },
    company: {
      type: String,
      default: null, // Optional company-specific interview mode (e.g., 'Infosys', 'TCS')
    },
    interviewType: {
      type: String,
      enum: ['Technical', 'HR', 'Mixed', 'Role-specific', 'Company-specific'],
      default: 'Mixed',
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Medium',
    },
    adaptiveMode: {
      type: Boolean,
      default: true,
    },
    currentDifficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Medium',
    },
    totalQuestions: {
      type: Number,
      default: 5,
    },
    status: {
      type: String,
      enum: ['in-progress', 'completed', 'abandoned'],
      default: 'in-progress',
    },
    questions: [
      {
        questionNumber: Number,
        question: String,
        category: String,
        expectedAnswer: String,
        topic: String,
        difficulty: {
          type: String,
          enum: ['Easy', 'Medium', 'Hard'],
          default: 'Medium',
        },
        isFollowUp: {
          type: Boolean,
          default: false,
        },
        adaptationReason: {
          type: String,
          default: '',
        },
      },
    ],
    difficultyHistory: [
      {
        questionNumber: Number,
        difficulty: String,
        score: Number,
        answerStatus: String,
      },
    ],
    overallScore: {
      type: Number,
      default: 0, // 0 - 100
    },
    metrics: {
      technicalScore: { type: Number, default: 0 },
      problemSolvingScore: { type: Number, default: 0 },
      communicationScore: { type: Number, default: 0 },
      relevanceScore: { type: Number, default: 0 },
      completenessScore: { type: Number, default: 0 },
    },
    strengths: {
      type: [String],
      default: [],
    },
    weaknesses: {
      type: [String],
      default: [],
    },
    improvementPlan: [
      {
        day: Number,
        title: String,
        tasks: [String],
      },
    ],
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Interview', interviewSchema);
