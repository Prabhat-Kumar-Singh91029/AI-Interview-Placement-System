const mongoose = require('mongoose');

const codingSubmissionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    problemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CodingProblem',
      required: true,
      index: true,
    },
    language: {
      type: String,
      required: true,
      enum: ['Java', 'Python', 'SQL', 'JavaScript'],
    },
    code: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      required: true,
      enum: ['Accepted', 'Wrong Answer', 'Time Limit Exceeded', 'Runtime Error', 'Compilation Error'],
      default: 'Wrong Answer',
    },
    passedTestCases: {
      type: Number,
      required: true,
      default: 0,
    },
    totalTestCases: {
      type: Number,
      required: true,
      default: 0,
    },
    scorePercentage: {
      type: Number,
      default: 0,
    },
    executionTimeMs: {
      type: Number,
      default: 12,
    },
    memoryKb: {
      type: Number,
      default: 3200,
    },
    testResults: [
      {
        testCaseIndex: Number,
        input: String,
        expectedOutput: String,
        actualOutput: String,
        passed: Boolean,
        isHidden: Boolean,
        errorMessage: String,
      },
    ],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('CodingSubmission', codingSubmissionSchema);
