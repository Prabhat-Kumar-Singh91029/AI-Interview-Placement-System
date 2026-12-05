const fs = require('fs');
const path = require('path');
const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const { analyzeResume } = require('../utils/resumeAnalyzer');
const {
  extractTextFromPDFBuffer,
  parseResumeDetails,
  compareResumeToJobDescription,
  PRESET_JOB_DESCRIPTIONS,
} = require('../utils/resumeExtractor');

// @desc    Get current student's full profile
// @route   GET /api/profile
// @access  Private
const getProfile = async (req, res, next) => {
  try {
    const profile = await StudentProfile.findOne({ userId: req.user._id }).populate(
      'userId',
      'name email role createdAt'
    );

    if (!profile) {
      res.status(404);
      return next(new Error('Student profile not found.'));
    }

    res.status(200).json({
      success: true,
      profile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update student profile details
// @route   PUT /api/profile
// @access  Private
const updateProfile = async (req, res, next) => {
  try {
    const {
      name,
      college,
      degree,
      graduationYear,
      phone,
      targetRole,
      skills,
      programmingLanguages,
      webTechnologies,
      databaseTechnologies,
      experienceLevel,
      careerObjective,
    } = req.body;

    // If user's name is being updated
    if (name) {
      await User.findByIdAndUpdate(req.user._id, { name });
    }

    let profile = await StudentProfile.findOne({ userId: req.user._id });

    if (!profile) {
      profile = new StudentProfile({ userId: req.user._id });
    }

    if (college !== undefined) profile.college = college;
    if (degree !== undefined) profile.degree = degree;
    if (graduationYear !== undefined) profile.graduationYear = Number(graduationYear);
    if (phone !== undefined) profile.phone = phone;
    if (targetRole !== undefined) profile.targetRole = targetRole;
    if (skills !== undefined) profile.skills = Array.isArray(skills) ? skills : skills.split(',').map((s) => s.trim());
    if (programmingLanguages !== undefined) {
      profile.programmingLanguages = Array.isArray(programmingLanguages)
        ? programmingLanguages
        : programmingLanguages.split(',').map((s) => s.trim());
    }
    if (webTechnologies !== undefined) {
      profile.webTechnologies = Array.isArray(webTechnologies)
        ? webTechnologies
        : webTechnologies.split(',').map((s) => s.trim());
    }
    if (databaseTechnologies !== undefined) {
      profile.databaseTechnologies = Array.isArray(databaseTechnologies)
        ? databaseTechnologies
        : databaseTechnologies.split(',').map((s) => s.trim());
    }
    if (experienceLevel !== undefined) profile.experienceLevel = experienceLevel;
    if (careerObjective !== undefined) profile.careerObjective = careerObjective;

    // Automatically re-evaluate resume match if skills or target role changed
    if (profile.resume && profile.resume.fileName) {
      const allSkills = [
        ...new Set([
          ...(profile.skills || []),
          ...(profile.programmingLanguages || []),
          ...(profile.webTechnologies || []),
          ...(profile.databaseTechnologies || []),
        ]),
      ];
      profile.resume.analysis = analyzeResume(
        allSkills,
        profile.targetRole,
        profile.resume.fileName
      );
    }

    await profile.save();

    const updatedProfile = await StudentProfile.findOne({ userId: req.user._id }).populate(
      'userId',
      'name email role'
    );

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      profile: updatedProfile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload student PDF resume and run initial analysis
// @route   POST /api/profile/resume
// @access  Private
const uploadResumeFile = async (req, res, next) => {
  try {
    if (!req.file) {
      res.status(400);
      return next(new Error('Please select a valid PDF file to upload.'));
    }

    let profile = await StudentProfile.findOne({ userId: req.user._id });
    if (!profile) {
      profile = new StudentProfile({ userId: req.user._id });
    }

    // If an old resume exists on disk, safely delete it
    if (profile.resume && profile.resume.filePath) {
      const oldPath = path.join(__dirname, '..', profile.resume.filePath);
      if (fs.existsSync(oldPath)) {
        try {
          fs.unlinkSync(oldPath);
        } catch (e) {
          console.warn('Could not remove previous resume file:', e.message);
        }
      }
    }

    const relativeFilePath = `uploads/resumes/${req.file.filename}`;
    const absoluteFilePath = path.join(__dirname, '..', relativeFilePath);

    // Read uploaded PDF buffer and extract text tokens natively
    let extractedText = '';
    let parsedInfo = { skills: [], education: [], projectClues: [] };
    if (fs.existsSync(absoluteFilePath)) {
      try {
        const fileBuffer = fs.readFileSync(absoluteFilePath);
        extractedText = extractTextFromPDFBuffer(fileBuffer);
        parsedInfo = parseResumeDetails(extractedText, profile.skills || []);
      } catch (err) {
        console.warn('PDF buffer parsing notice:', err.message);
      }
    }

    const allSkills = [
      ...new Set([
        ...(profile.skills || []),
        ...(profile.programmingLanguages || []),
        ...(profile.webTechnologies || []),
        ...(profile.databaseTechnologies || []),
        ...(parsedInfo.skills || []),
      ]),
    ];

    // If new skills were discovered from the PDF, update profile skills
    if (parsedInfo.skills && parsedInfo.skills.length > 0) {
      profile.skills = allSkills;
    }

    const analysis = analyzeResume(allSkills, profile.targetRole, req.file.originalname);
    if (parsedInfo.education && parsedInfo.education.length > 0) {
      analysis.detectedEducation = parsedInfo.education;
    }

    profile.resume = {
      fileName: req.file.originalname,
      filePath: relativeFilePath,
      fileSize: req.file.size,
      uploadedAt: new Date(),
      parsedSkills: allSkills,
      analysis,
    };

    await profile.save();

    res.status(200).json({
      success: true,
      message: 'Resume uploaded and analyzed successfully',
      resume: profile.resume,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Compare student resume against a Job Description
// @route   POST /api/profile/resume/compare-jd
// @access  Private
const compareResumeWithJD = async (req, res, next) => {
  try {
    const { jobDescription, templateId } = req.body;

    const profile = await StudentProfile.findOne({ userId: req.user._id });
    if (!profile) {
      res.status(404);
      return next(new Error('Profile not found.'));
    }

    let jdText = jobDescription || '';
    if (templateId && PRESET_JOB_DESCRIPTIONS[templateId]) {
      jdText = PRESET_JOB_DESCRIPTIONS[templateId].description;
    }

    if (!jdText.trim()) {
      res.status(400);
      return next(new Error('Please provide a job description or choose a standard template.'));
    }

    // Try reading resume text from uploaded PDF if exists
    let resumeText = '';
    if (profile.resume && profile.resume.filePath) {
      const fullPath = path.join(__dirname, '..', profile.resume.filePath);
      if (fs.existsSync(fullPath)) {
        try {
          const buffer = fs.readFileSync(fullPath);
          resumeText = extractTextFromPDFBuffer(buffer);
        } catch (e) {
          console.warn('Could not read existing resume file:', e.message);
        }
      }
    }

    const allSkills = [
      ...new Set([
        ...(profile.skills || []),
        ...(profile.programmingLanguages || []),
        ...(profile.webTechnologies || []),
        ...(profile.databaseTechnologies || []),
      ]),
    ];

    const comparisonResult = compareResumeToJobDescription({
      resumeText,
      userSkills: allSkills,
      jobDescription: jdText,
      targetRole: profile.targetRole,
    });

    res.status(200).json({
      success: true,
      comparison: comparisonResult,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get preset job description templates
// @route   GET /api/profile/resume/templates
// @access  Private
const getJdTemplates = (req, res) => {
  res.status(200).json({
    success: true,
    templates: PRESET_JOB_DESCRIPTIONS,
  });
};

// @desc    Delete uploaded resume
// @route   DELETE /api/profile/resume
// @access  Private
const deleteResumeFile = async (req, res, next) => {
  try {
    const profile = await StudentProfile.findOne({ userId: req.user._id });

    if (!profile || !profile.resume || !profile.resume.filePath) {
      res.status(404);
      return next(new Error('No uploaded resume found to delete.'));
    }

    const absolutePath = path.join(__dirname, '..', profile.resume.filePath);
    if (fs.existsSync(absolutePath)) {
      try {
        fs.unlinkSync(absolutePath);
      } catch (e) {
        console.warn('Could not delete physical resume file:', e.message);
      }
    }

    profile.resume = {
      fileName: null,
      filePath: null,
      fileSize: 0,
      uploadedAt: null,
      parsedSkills: [],
      analysis: {
        matchScore: 0,
        matchedSkills: [],
        missingSkills: [],
        strengths: [],
        suggestions: [],
      },
    };

    await profile.save();

    res.status(200).json({
      success: true,
      message: 'Resume deleted successfully',
      resume: profile.resume,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProfile,
  updateProfile,
  uploadResumeFile,
  deleteResumeFile,
  compareResumeWithJD,
  getJdTemplates,
};
