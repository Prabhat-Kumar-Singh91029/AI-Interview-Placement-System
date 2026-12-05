const Question = require('../models/Question');

// @desc    Get questions with filtering, search, and pagination
// @route   GET /api/questions
// @access  Public (or Private)
const getQuestions = async (req, res, next) => {
  try {
    const { category, topic, difficulty, search, limit = 50, page = 1 } = req.query;

    const query = {};
    if (category) query.category = category;
    if (topic) query.topic = topic;
    if (difficulty) query.difficulty = difficulty;
    if (search) {
      query.$or = [
        { question: { $regex: search, $options: 'i' } },
        { topic: { $regex: search, $options: 'i' } },
        { tags: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Question.countDocuments(query);
    const questions = await Question.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      count: questions.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      questions,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get question taxonomy (distinct categories and topics)
// @route   GET /api/questions/taxonomy
// @access  Public
const getTaxonomy = async (req, res, next) => {
  try {
    const categories = ['Technical', 'HR', 'Aptitude'];
    const technicalTopics = await Question.find({ category: 'Technical' }).distinct('topic');
    const hrTopics = await Question.find({ category: 'HR' }).distinct('topic');
    const aptitudeTopics = await Question.find({ category: 'Aptitude' }).distinct('topic');

    res.status(200).json({
      success: true,
      categories,
      topicsByCategory: {
        Technical: technicalTopics.length ? technicalTopics : [
          'JavaScript', 'React', 'Node.js', 'Express.js', 'MongoDB', 'SQL',
          'DBMS', 'Operating System', 'Computer Networks', 'OOP', 'DSA', 'HTML', 'CSS', 'Java'
        ],
        HR: hrTopics.length ? hrTopics : [
          'Tell me about yourself', 'Strengths', 'Weaknesses', 'Why should we hire you?',
          'Career goals', 'Teamwork', 'Conflict management', 'Leadership'
        ],
        Aptitude: aptitudeTopics.length ? aptitudeTopics : [
          'Percentage', 'Profit and Loss', 'Ratio', 'Time and Work', 'Time Speed Distance',
          'Probability', 'HCF and LCM', 'Number System', 'Logical Reasoning'
        ],
      },
      difficulties: ['Easy', 'Medium', 'Hard'],
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single question by ID
// @route   GET /api/questions/:id
// @access  Public
const getQuestionById = async (req, res, next) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) {
      res.status(404);
      return next(new Error('Question not found.'));
    }

    res.status(200).json({
      success: true,
      question,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new question (Admin only)
// @route   POST /api/questions
// @access  Private/Admin
const createQuestion = async (req, res, next) => {
  try {
    const { question, category, topic, difficulty, options, correctAnswer, explanation, tags } = req.body;

    if (!question || !category || !topic || !correctAnswer) {
      res.status(400);
      return next(new Error('Please provide question, category, topic, and correctAnswer.'));
    }

    const newQuestion = await Question.create({
      question,
      category,
      topic,
      difficulty: difficulty || 'Medium',
      options: options || [],
      correctAnswer,
      explanation: explanation || '',
      tags: tags || [],
      createdBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: 'Question created successfully',
      question: newQuestion,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an existing question (Admin only)
// @route   PUT /api/questions/:id
// @access  Private/Admin
const updateQuestion = async (req, res, next) => {
  try {
    let question = await Question.findById(req.params.id);
    if (!question) {
      res.status(404);
      return next(new Error('Question not found.'));
    }

    question = await Question.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: 'Question updated successfully',
      question,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a question (Admin only)
// @route   DELETE /api/questions/:id
// @access  Private/Admin
const deleteQuestion = async (req, res, next) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) {
      res.status(404);
      return next(new Error('Question not found.'));
    }

    await Question.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Question deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getQuestions,
  getTaxonomy,
  getQuestionById,
  createQuestion,
  updateQuestion,
  deleteQuestion,
};
