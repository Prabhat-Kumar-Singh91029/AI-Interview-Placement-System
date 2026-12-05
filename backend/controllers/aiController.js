const { generateAIQuestion, evaluateAIAnswer } = require('../services/aiService');
const StudentProfile = require('../models/StudentProfile');

// @desc    Generate a single AI question based on student profile and selected parameters
// @route   POST /api/ai/generate-question
// @access  Private
const generateQuestion = async (req, res, next) => {
  try {
    const { category = 'Technical', topic = 'JavaScript', difficulty = 'Medium', company = null } = req.body;

    const profile = await StudentProfile.findOne({ userId: req.user._id });
    const targetRole = profile?.targetRole || 'Full Stack Developer';

    const aiQuestion = await generateAIQuestion({
      category,
      topic,
      difficulty,
      targetRole,
      company,
      studentWeakTopics: [],
    });

    res.status(200).json({
      success: true,
      question: aiQuestion,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Evaluate student answer using AI service + Smart Answer Improvement
// @route   POST /api/ai/evaluate-answer
// @access  Private
const evaluateAnswer = async (req, res, next) => {
  try {
    const { question, studentAnswer, expectedAnswer, difficulty, category, topic } = req.body;

    if (!question || !studentAnswer) {
      res.status(400);
      return next(new Error('Question and student answer are required for evaluation.'));
    }

    const profile = await StudentProfile.findOne({ userId: req.user._id });
    const targetRole = profile?.targetRole || 'Full Stack Developer';

    const evaluation = await evaluateAIAnswer({
      question,
      studentAnswer,
      expectedAnswer,
      targetRole,
      difficulty,
      category,
      topic,
    });

    res.status(200).json({
      success: true,
      originalAnswer: studentAnswer,
      evaluation,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  generateQuestion,
  evaluateAnswer,
};
