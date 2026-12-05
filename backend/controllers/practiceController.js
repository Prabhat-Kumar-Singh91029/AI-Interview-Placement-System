const Question = require('../models/Question');
const PracticeAttempt = require('../models/PracticeAttempt');
const Performance = require('../models/Performance');

// @desc    Start a practice test session with randomized questions
// @route   POST /api/practice/start
// @access  Private
const startPracticeSession = async (req, res, next) => {
  try {
    const { category, topic, difficulty, count = 10 } = req.body;

    if (!category) {
      res.status(400);
      return next(new Error('Category is required to start a practice session.'));
    }

    const query = { category };
    if (topic && topic !== 'All Topics') {
      query.topic = topic;
    }
    if (difficulty && difficulty !== 'All') {
      query.difficulty = difficulty;
    }

    const questionCount = Math.min(Math.max(parseInt(count) || 5, 1), 30);

    // Fetch randomized questions matching the filter
    const questions = await Question.aggregate([
      { $match: query },
      { $sample: { size: questionCount } },
      {
        $project: {
          question: 1,
          category: 1,
          topic: 1,
          difficulty: 1,
          options: 1,
          tags: 1,
          // Hide correctAnswer and explanation during test to prevent client tampering
        },
      },
    ]);

    if (!questions.length) {
      res.status(404);
      return next(new Error(`No questions found matching Category: ${category}, Topic: ${topic || 'All'}.`));
    }

    res.status(200).json({
      success: true,
      count: questions.length,
      questions,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit answers for evaluation and record practice attempt
// @route   POST /api/practice/submit
// @access  Private
const submitPracticeSession = async (req, res, next) => {
  try {
    const { category, topic, difficulty, durationSeconds, answers } = req.body;

    if (!answers || !Array.isArray(answers) || answers.length === 0) {
      res.status(400);
      return next(new Error('Submission must include an array of answered questions.'));
    }

    const questionIds = answers.map((a) => a.questionId);
    const dbQuestions = await Question.find({ _id: { $in: questionIds } });
    const questionMap = new Map(dbQuestions.map((q) => [q._id.toString(), q]));

    let correctCount = 0;
    const evaluatedDetails = [];

    answers.forEach((ans) => {
      const q = questionMap.get(ans.questionId.toString());
      if (q) {
        const isCorrect = (ans.selectedAnswer || '').trim() === (q.correctAnswer || '').trim();
        if (isCorrect) correctCount++;

        evaluatedDetails.push({
          questionId: q._id,
          questionText: q.question,
          selectedAnswer: ans.selectedAnswer || 'Not answered',
          correctAnswer: q.correctAnswer,
          isCorrect,
          explanation: q.explanation || 'No detailed explanation provided for this question.',
        });
      }
    });

    const totalQuestions = evaluatedDetails.length;
    const incorrectCount = totalQuestions - correctCount;
    const scorePercentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

    // Record the practice attempt
    const practiceAttempt = await PracticeAttempt.create({
      userId: req.user._id,
      category: category || 'General',
      topic: topic || 'Mixed Topics',
      difficulty: difficulty || 'Mixed',
      totalQuestions,
      correctAnswers: correctCount,
      incorrectAnswers: incorrectCount,
      scorePercentage,
      durationSeconds: durationSeconds || 0,
      details: evaluatedDetails,
    });

    // Update or Upsert aggregate Performance for the student on this topic
    const primaryTopic = topic && topic !== 'All Topics' ? topic : (evaluatedDetails[0]?.topic || 'General');
    const existingPerf = await Performance.findOne({
      userId: req.user._id,
      category: category || 'Technical',
      topic: primaryTopic,
    });

    if (existingPerf) {
      existingPerf.totalAttempts += 1;
      existingPerf.totalQuestions += totalQuestions;
      existingPerf.correctAnswers += correctCount;
      existingPerf.averageScore = Math.round(
        (existingPerf.correctAnswers / existingPerf.totalQuestions) * 100
      );
      existingPerf.lastAttemptedAt = new Date();
      await existingPerf.save();
    } else {
      await Performance.create({
        userId: req.user._id,
        category: category || 'Technical',
        topic: primaryTopic,
        totalAttempts: 1,
        totalQuestions,
        correctAnswers: correctCount,
        averageScore: scorePercentage,
        lastAttemptedAt: new Date(),
      });
    }

    res.status(200).json({
      success: true,
      message: 'Practice test evaluated successfully',
      result: {
        attemptId: practiceAttempt._id,
        totalQuestions,
        correctAnswers: correctCount,
        incorrectAnswers: incorrectCount,
        scorePercentage,
        durationSeconds: durationSeconds || 0,
        details: evaluatedDetails,
        attemptedAt: practiceAttempt.attemptedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current student's practice history
// @route   GET /api/practice/history
// @access  Private
const getPracticeHistory = async (req, res, next) => {
  try {
    const attempts = await PracticeAttempt.find({ userId: req.user._id })
      .sort({ attemptedAt: -1 })
      .limit(30);

    res.status(200).json({
      success: true,
      count: attempts.length,
      attempts,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  startPracticeSession,
  submitPracticeSession,
  getPracticeHistory,
};
