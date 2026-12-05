const mongoose = require('mongoose');

const companyQuestionSchema = new mongoose.Schema({
  question: {
    type: String,
    required: true,
    trim: true,
  },
  category: {
    type: String,
    enum: ['Technical', 'HR', 'Aptitude', 'Coding'],
    default: 'Technical',
  },
  topic: {
    type: String,
    default: 'General',
    trim: true,
  },
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    default: 'Medium',
  },
  expectedAnswer: {
    type: String,
    default: '',
  },
  tips: {
    type: String,
    default: '',
  },
});

const companyPrepSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Company name is required'],
      unique: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    category: {
      type: String,
      enum: ['Service-Based', 'Product-Based', 'Consulting', 'FinTech', 'Startup'],
      default: 'Service-Based',
    },
    tagline: {
      type: String,
      default: '',
    },
    description: {
      type: String,
      default: '',
    },
    rolesOffered: {
      type: [String],
      default: [],
    },
    hiringProcess: [
      {
        roundNumber: Number,
        roundName: String,
        duration: String,
        focus: String,
      },
    ],
    keyFocusTopics: {
      type: [String],
      default: [],
    },
    difficultyLevel: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Medium',
    },
    sampleQuestions: [companyQuestionSchema],
    preparationTips: {
      type: [String],
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('CompanyPrep', companyPrepSchema);
