const StudentProfile = require('../models/StudentProfile');
const Performance = require('../models/Performance');
const { computePersonalizedRecommendations } = require('../services/recommendationEngine');
const { generateAILearningRecommendations } = require('../services/aiService');
const { analyzePersonalWeaknesses } = require('../services/weaknessDetector');

// @desc    Get personalized improvement recommendations based on real weakness detection
// @route   GET /api/recommendations
// @access  Private
const getRecommendations = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [profile, performances, weaknessReport] = await Promise.all([
      StudentProfile.findOne({ userId }),
      Performance.find({ userId }),
      analyzePersonalWeaknesses(userId),
    ]);

    const targetRole = profile?.targetRole || 'Full Stack Developer';
    const resumeSkills = profile?.skills || [];
    const missingResumeSkills = profile?.resume?.analysis?.missingSkills || [];

    // Algorithmic multi-factor prioritization
    const rankedRecommendations = computePersonalizedRecommendations({
      targetRole,
      performances,
      resumeSkills,
      missingResumeSkills,
    });

    const weakTopics = (weaknessReport.weakSubjects || []).map((w) => w.subject);

    // AI synthesis
    const aiInsight = await generateAILearningRecommendations({
      targetRole,
      weakTopics,
      averageScores: performances.reduce((acc, p) => ({ ...acc, [p.topic]: p.averageScore }), {}),
      resumeSkills,
    });

    res.status(200).json({
      success: true,
      targetRole,
      overallAdvice: aiInsight.overallAdvice,
      priorityRecommendations: rankedRecommendations.slice(0, 5),
      weaknessReport,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getRecommendations,
};
