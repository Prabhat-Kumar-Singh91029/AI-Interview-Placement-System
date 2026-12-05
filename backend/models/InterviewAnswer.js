const mongoose = require('mongoose');

const interviewAnswerSchema = new mongoose.Schema(
  {
    interviewId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Interview',
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    questionNumber: {
      type: Number,
      required: true,
    },
    question: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      default: 'Technical',
    },
    topic: {
      type: String,
      default: 'General',
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Medium',
    },
    isFollowUp: {
      type: Boolean,
      default: false,
    },
    studentAnswer: {
      type: String,
      required: true,
      trim: true,
    },
    inputMode: {
      type: String,
      enum: ['text', 'voice'],
      default: 'text',
    },
    expectedAnswer: {
      type: String,
      default: '',
    },
    evaluation: {
      score: { type: Number, default: 7 }, // 1 - 10
      correctness: { type: Number, default: 7 },
      problemSolving: { type: Number, default: 7 },
      relevance: { type: Number, default: 7 },
      clarity: { type: Number, default: 7 },
      completeness: { type: Number, default: 7 },
      answerStatus: {
        type: String,
        enum: ['Correct', 'Partially Correct', 'Incorrect'],
        default: 'Partially Correct',
      },
      strengths: { type: [String], default: [] },
      weaknesses: { type: [String], default: [] },
      feedback: { type: String, default: '' },
      suggestions: { type: [String], default: [] },
      // Feature 4: Smart Answer Improvement fields
      missingPoints: { type: [String], default: [] },
      improvedAnswer: { type: String, default: '' },
      whyBetter: { type: String, default: '' },
      importantKeywords: { type: [String], default: [] },
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('InterviewAnswer', interviewAnswerSchema);
