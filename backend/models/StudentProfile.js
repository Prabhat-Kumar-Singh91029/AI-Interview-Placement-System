const mongoose = require('mongoose');

const studentProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    college: {
      type: String,
      default: '',
      trim: true,
    },
    degree: {
      type: String,
      default: '',
      trim: true,
    },
    graduationYear: {
      type: Number,
      default: new Date().getFullYear(),
    },
    phone: {
      type: String,
      default: '',
      trim: true,
    },
    profilePicture: {
      type: String,
      default: '',
    },
    targetRole: {
      type: String,
      enum: [
        'MERN Developer',
        'Full Stack Developer',
        'Frontend Developer',
        'Backend Developer',
        'Java Developer',
        'Python Developer',
        'Software Engineer',
        'Data Analyst',
      ],
      default: 'Full Stack Developer',
    },
    skills: {
      type: [String],
      default: [],
    },
    programmingLanguages: {
      type: [String],
      default: [],
    },
    webTechnologies: {
      type: [String],
      default: [],
    },
    databaseTechnologies: {
      type: [String],
      default: [],
    },
    experienceLevel: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
    },
    careerObjective: {
      type: String,
      default: '',
    },
    resume: {
      fileName: { type: String, default: null },
      filePath: { type: String, default: null },
      fileSize: { type: Number, default: 0 },
      uploadedAt: { type: Date, default: null },
      parsedSkills: { type: [String], default: [] },
      analysis: {
        matchScore: { type: Number, default: 0 },
        matchedSkills: { type: [String], default: [] },
        missingSkills: { type: [String], default: [] },
        strengths: { type: [String], default: [] },
        suggestions: { type: [String], default: [] },
      },
    },
  },
  {
    timestamps: true,
  }
);

// Virtual to calculate profile completion percentage
studentProfileSchema.virtual('completionPercentage').get(function () {
  let score = 0;
  if (this.college) score += 15;
  if (this.degree) score += 15;
  if (this.graduationYear) score += 10;
  if (this.targetRole) score += 15;
  if (this.skills && this.skills.length > 0) score += 20;
  if (this.resume && this.resume.filePath) score += 15;
  if (this.careerObjective) score += 10;
  return Math.min(score, 100);
});

studentProfileSchema.set('toJSON', { virtuals: true });
studentProfileSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('StudentProfile', studentProfileSchema);
