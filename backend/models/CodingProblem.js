const mongoose = require('mongoose');

const codingProblemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: ['Java', 'Python', 'SQL', 'JavaScript'],
    },
    difficulty: {
      type: String,
      required: true,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
    },
    topic: {
      type: String,
      required: true,
      trim: true,
    },
    problemStatement: {
      type: String,
      required: true,
    },
    inputFormat: {
      type: String,
      default: '',
    },
    outputFormat: {
      type: String,
      default: '',
    },
    constraints: {
      type: [String],
      default: [],
    },
    sampleInput: {
      type: String,
      default: '',
    },
    sampleOutput: {
      type: String,
      default: '',
    },
    starterCode: {
      Java: { type: String, default: '' },
      Python: { type: String, default: '' },
      SQL: { type: String, default: '' },
      JavaScript: { type: String, default: '' },
    },
    testCases: [
      {
        input: String,
        expectedOutput: String,
        isHidden: { type: Boolean, default: false },
        explanation: { type: String, default: '' },
      },
    ],
    solutionExplanation: {
      type: String,
      default: '',
    },
    solutionReference: {
      Java: { type: String, default: '' },
      Python: { type: String, default: '' },
      SQL: { type: String, default: '' },
      JavaScript: { type: String, default: '' },
    },
    companyTags: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

codingProblemSchema.index({ category: 1, difficulty: 1 });

module.exports = mongoose.model('CodingProblem', codingProblemSchema);
