const Interview = require('../models/Interview');
const InterviewAnswer = require('../models/InterviewAnswer');
const Performance = require('../models/Performance');
const StudentProfile = require('../models/StudentProfile');
const CompanyPrep = require('../models/CompanyPrep');
const {
  generateAIQuestion,
  generateAdaptiveNextQuestion,
  evaluateAIAnswer,
  generateAIInterviewReport,
} = require('../services/aiService');

// Helper to step difficulty up or down
const computeNextDifficulty = (currentDifficulty, answerStatus, score) => {
  const levels = ['Easy', 'Medium', 'Hard'];
  const idx = Math.max(0, levels.indexOf(currentDifficulty || 'Medium'));

  if (answerStatus === 'Correct' || score >= 8) {
    return levels[Math.min(2, idx + 1)];
  }
  if (answerStatus === 'Incorrect' || score <= 4) {
    return levels[Math.max(0, idx - 1)];
  }
  return levels[idx];
};

// @desc    Start a new AI Adaptive Mock Interview session
// @route   POST /api/interviews/start
// @access  Private
const startInterview = async (req, res, next) => {
  try {
    const {
      targetRole,
      company = null,
      interviewType = 'Mixed',
      difficulty = 'Easy',
      totalQuestions = 5,
      adaptiveMode = true,
    } = req.body;

    const profile = await StudentProfile.findOne({ userId: req.user._id });
    const studentRole = targetRole || profile?.targetRole || 'Full Stack Developer';

    // Fetch student's past weak topics from Performance to personalize question focus
    const pastPerformances = await Performance.find({ userId: req.user._id });
    const studentWeakTopics = pastPerformances
      .filter((p) => p.averageScore < 70 && p.totalAttempts > 0)
      .map((p) => p.topic);

    const count = Math.min(Math.max(parseInt(totalQuestions) || 5, 3), 10);
    const startDifficulty = adaptiveMode ? (difficulty || 'Easy') : (difficulty || 'Medium');

    let companyDoc = null;
    if (company) {
      companyDoc = await CompanyPrep.findOne({
        $or: [{ slug: company.toLowerCase() }, { name: new RegExp(`^${company}$`, 'i') }],
      });
    }

    const firstCategory = interviewType === 'HR' ? 'HR' : 'Technical';
    let firstTopic = firstCategory === 'HR' ? 'Behavioral & Introduction' : studentRole;

    if (companyDoc && companyDoc.keyFocusTopics?.length > 0 && firstCategory === 'Technical') {
      firstTopic = companyDoc.keyFocusTopics[0];
    }

    const questions = [];

    if (adaptiveMode) {
      // Adaptive Engine: generate Question 1 first; subsequent questions adapt dynamically after each answer
      let firstQuestion = null;
      if (companyDoc && companyDoc.sampleQuestions?.length > 0) {
        const matchingSample =
          companyDoc.sampleQuestions.find((q) => q.category === firstCategory) ||
          companyDoc.sampleQuestions[0];
        if (matchingSample) {
          firstQuestion = {
            questionNumber: 1,
            question: matchingSample.question,
            category: matchingSample.category === 'Coding' ? 'Technical' : matchingSample.category,
            topic: matchingSample.topic || firstTopic,
            difficulty: matchingSample.difficulty || startDifficulty,
            expectedAnswer: matchingSample.expectedAnswer || 'Clear conceptual explanation with practical example.',
            isFollowUp: false,
            adaptationReason: `Calibrated initial ${companyDoc.name} interview question.`,
          };
        }
      }

      if (!firstQuestion) {
        const aiQ = await generateAIQuestion({
          category: firstCategory,
          topic: firstTopic,
          difficulty: startDifficulty,
          targetRole: studentRole,
          company: companyDoc?.name || company,
          studentWeakTopics,
        });

        firstQuestion = {
          questionNumber: 1,
          question: aiQ.question,
          category: aiQ.category || firstCategory,
          topic: aiQ.topic || firstTopic,
          difficulty: aiQ.difficulty || startDifficulty,
          expectedAnswer: aiQ.expectedAnswer || 'Clear understanding of concepts with concrete examples.',
          isFollowUp: false,
          adaptationReason: `Initial ${startDifficulty}-level question tailored for ${studentRole}.`,
        };
      }

      questions.push(firstQuestion);
    } else {
      // Non-adaptive legacy mode: pre-generate all questions
      for (let i = 1; i <= count; i++) {
        let category = 'Technical';
        if (interviewType === 'HR') category = 'HR';
        else if (interviewType === 'Mixed') category = i === count || i === 1 ? 'HR' : 'Technical';

        const aiQ = await generateAIQuestion({
          category,
          topic: category === 'HR' ? 'Behavioral & Leadership' : studentRole,
          difficulty: startDifficulty,
          targetRole: studentRole,
          company: companyDoc?.name || company,
          studentWeakTopics,
          previousQuestions: questions.map((q) => q.question),
        });

        questions.push({
          questionNumber: i,
          question: aiQ.question,
          category: aiQ.category || category,
          topic: aiQ.topic || (category === 'HR' ? 'HR' : 'Technical'),
          difficulty: aiQ.difficulty || startDifficulty,
          expectedAnswer: aiQ.expectedAnswer || 'Clear understanding of concepts with concrete examples.',
          isFollowUp: false,
          adaptationReason: '',
        });
      }
    }

    const interview = await Interview.create({
      userId: req.user._id,
      targetRole: studentRole,
      company: companyDoc?.name || company || null,
      interviewType: companyDoc ? 'Company-specific' : interviewType,
      difficulty: startDifficulty,
      adaptiveMode: Boolean(adaptiveMode),
      currentDifficulty: startDifficulty,
      totalQuestions: count,
      questions,
      status: 'in-progress',
    });

    res.status(201).json({
      success: true,
      message: 'Adaptive interview session created successfully',
      interview: {
        id: interview._id,
        _id: interview._id,
        targetRole: interview.targetRole,
        company: interview.company,
        interviewType: interview.interviewType,
        difficulty: interview.difficulty,
        currentDifficulty: interview.currentDifficulty,
        adaptiveMode: interview.adaptiveMode,
        totalQuestions: interview.totalQuestions,
        status: interview.status,
        questions: interview.questions.map((q) => ({
          questionNumber: q.questionNumber,
          question: q.question,
          category: q.category,
          topic: q.topic,
          difficulty: q.difficulty,
          isFollowUp: q.isFollowUp,
          adaptationReason: q.adaptationReason,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit an answer, evaluate with Smart Improvement, and adaptively generate next question
// @route   POST /api/interviews/:id/answer
// @access  Private
const submitInterviewAnswer = async (req, res, next) => {
  try {
    // Support both { questionNumber, studentAnswer } and { questionIndex, answer }
    const rawNumber =
      req.body.questionNumber !== undefined
        ? Number(req.body.questionNumber)
        : req.body.questionIndex !== undefined
        ? Number(req.body.questionIndex) + 1
        : 1;
    const studentAnswer = (req.body.studentAnswer || req.body.answer || '').trim();
    const inputMode = req.body.inputMode === 'voice' ? 'voice' : 'text';

    if (!studentAnswer) {
      res.status(400);
      return next(new Error('Please provide an answer before submitting.'));
    }

    const interview = await Interview.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!interview) {
      res.status(404);
      return next(new Error('Interview session not found.'));
    }

    if (interview.status === 'completed') {
      res.status(400);
      return next(new Error('This interview has already been completed.'));
    }

    const qItem = interview.questions.find((q) => q.questionNumber === rawNumber);

    if (!qItem) {
      res.status(400);
      return next(new Error(`Question number ${rawNumber} does not exist in this interview.`));
    }

    // Evaluate answer + generate Smart Answer Improvement
    const evaluation = await evaluateAIAnswer({
      question: qItem.question,
      studentAnswer,
      expectedAnswer: qItem.expectedAnswer,
      targetRole: interview.targetRole,
      difficulty: qItem.difficulty || interview.currentDifficulty || interview.difficulty,
      category: qItem.category,
      topic: qItem.topic,
    });

    // Save or update InterviewAnswer record
    let answerRecord = await InterviewAnswer.findOne({
      interviewId: interview._id,
      questionNumber: rawNumber,
    });

    if (answerRecord) {
      answerRecord.studentAnswer = studentAnswer;
      answerRecord.inputMode = inputMode;
      answerRecord.evaluation = evaluation;
      await answerRecord.save();
    } else {
      answerRecord = await InterviewAnswer.create({
        interviewId: interview._id,
        userId: req.user._id,
        questionNumber: rawNumber,
        question: qItem.question,
        category: qItem.category,
        topic: qItem.topic || qItem.category || 'General',
        difficulty: qItem.difficulty || interview.currentDifficulty || 'Medium',
        isFollowUp: Boolean(qItem.isFollowUp),
        studentAnswer,
        inputMode,
        expectedAnswer: qItem.expectedAnswer,
        evaluation,
      });
    }

    // Update topic-level Performance in DB from this interview answer
    const topicName = qItem.topic || qItem.category || 'General';
    const perfCategory = qItem.category === 'HR' ? 'HR' : 'Technical';
    const scorePercent = Math.round((evaluation.score || 5) * 10);

    const existingTopicPerf = await Performance.findOne({
      userId: req.user._id,
      category: perfCategory,
      topic: topicName,
    });

    if (existingTopicPerf) {
      existingTopicPerf.totalAttempts += 1;
      existingTopicPerf.totalQuestions += 1;
      if ((evaluation.score || 0) >= 7) {
        existingTopicPerf.correctAnswers += 1;
      }
      // Running weighted average across real attempts
      const prevTotal = existingTopicPerf.averageScore * (existingTopicPerf.totalAttempts - 1);
      existingTopicPerf.averageScore = Math.round(
        (prevTotal + scorePercent) / existingTopicPerf.totalAttempts
      );
      existingTopicPerf.lastAttemptedAt = new Date();
      await existingTopicPerf.save();
    } else {
      await Performance.create({
        userId: req.user._id,
        category: perfCategory,
        topic: topicName,
        totalAttempts: 1,
        totalQuestions: 1,
        correctAnswers: (evaluation.score || 0) >= 7 ? 1 : 0,
        averageScore: scorePercent,
        lastAttemptedAt: new Date(),
      });
    }

    // Record difficulty progression
    interview.difficultyHistory = [
      ...(interview.difficultyHistory || []).filter((h) => h.questionNumber !== rawNumber),
      {
        questionNumber: rawNumber,
        difficulty: qItem.difficulty || interview.currentDifficulty,
        score: evaluation.score,
        answerStatus: evaluation.answerStatus,
      },
    ];

    // Adaptive Next-Question Generation if more questions remain and not already generated
    let nextQuestion = null;
    let adaptationInfo = null;
    const nextNumber = rawNumber + 1;

    if (interview.adaptiveMode && nextNumber <= interview.totalQuestions) {
      const existingNext = interview.questions.find((q) => q.questionNumber === nextNumber);
      if (!existingNext) {
        const nextDifficulty = computeNextDifficulty(
          qItem.difficulty || interview.currentDifficulty,
          evaluation.answerStatus,
          evaluation.score
        );

        // Determine category for next question (for Mixed / Company-specific, wrap up with HR on last question)
        let nextCategory = qItem.category;
        if (interview.interviewType === 'Mixed' || interview.interviewType === 'Company-specific') {
          nextCategory = nextNumber === interview.totalQuestions ? 'HR' : 'Technical';
        } else if (interview.interviewType === 'HR') {
          nextCategory = 'HR';
        } else {
          nextCategory = 'Technical';
        }

        // Ask a follow-up if previous was partially correct, or very strong technical answer and not already a follow-up
        const shouldFollowUp =
          nextCategory === qItem.category &&
          !qItem.isFollowUp &&
          (evaluation.answerStatus === 'Partially Correct' || evaluation.answerStatus === 'Correct');

        const generatedNext = await generateAdaptiveNextQuestion({
          targetRole: interview.targetRole,
          company: interview.company,
          previousQuestion: qItem.question,
          previousTopic: qItem.topic || 'Core Concepts',
          previousCategory: nextCategory,
          studentAnswer,
          evaluation,
          nextDifficulty,
          isFollowUp: shouldFollowUp,
          previousQuestions: interview.questions.map((q) => q.question),
        });

        nextQuestion = {
          questionNumber: nextNumber,
          question: generatedNext.question,
          category: generatedNext.category || nextCategory,
          topic: generatedNext.topic || qItem.topic,
          difficulty: generatedNext.difficulty || nextDifficulty,
          expectedAnswer: generatedNext.expectedAnswer || '',
          isFollowUp: Boolean(generatedNext.isFollowUp),
          adaptationReason: generatedNext.adaptationReason || '',
        };

        interview.questions.push(nextQuestion);
        interview.currentDifficulty = nextQuestion.difficulty;

        adaptationInfo = {
          previousDifficulty: qItem.difficulty || interview.difficulty,
          newDifficulty: nextQuestion.difficulty,
          isFollowUp: nextQuestion.isFollowUp,
          reason: nextQuestion.adaptationReason,
        };
      } else {
        nextQuestion = existingNext;
      }
    }

    await interview.save();

    res.status(200).json({
      success: true,
      message: 'Answer evaluated successfully',
      answer: answerRecord,
      answerRecord,
      evaluation,
      nextQuestion: nextQuestion
        ? {
            questionNumber: nextQuestion.questionNumber,
            question: nextQuestion.question,
            category: nextQuestion.category,
            topic: nextQuestion.topic,
            difficulty: nextQuestion.difficulty,
            isFollowUp: nextQuestion.isFollowUp,
            adaptationReason: nextQuestion.adaptationReason,
          }
        : null,
      adaptationInfo,
      updatedQuestions: interview.questions.map((q) => ({
        questionNumber: q.questionNumber,
        question: q.question,
        category: q.category,
        topic: q.topic,
        difficulty: q.difficulty,
        isFollowUp: q.isFollowUp,
        adaptationReason: q.adaptationReason,
      })),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Complete interview session, generate final report and 5-day plan
// @route   POST /api/interviews/:id/complete
// @access  Private
const completeInterview = async (req, res, next) => {
  try {
    const interview = await Interview.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!interview) {
      res.status(404);
      return next(new Error('Interview session not found.'));
    }

    const answers = await InterviewAnswer.find({ interviewId: interview._id }).sort({ questionNumber: 1 });

    if (answers.length === 0) {
      res.status(400);
      return next(new Error('Please answer at least one question before completing the interview.'));
    }

    // Synthesize final interview report using AI service (or real metric aggregation)
    const report = await generateAIInterviewReport({
      targetRole: interview.targetRole,
      company: interview.company,
      answersWithEvals: answers,
    });

    interview.status = 'completed';
    interview.overallScore = report.overallScore;
    interview.metrics = {
      technicalScore: report.technicalScore,
      problemSolvingScore: report.problemSolvingScore || report.technicalScore,
      communicationScore: report.communicationScore,
      relevanceScore: report.relevanceScore,
      completenessScore: report.completenessScore,
    };
    interview.strengths = report.strengths;
    interview.weaknesses = report.weaknesses;
    interview.improvementPlan = report.improvementPlan;
    interview.completedAt = new Date();

    await interview.save();

    // Update student's overall Interview performance record
    const existingPerf = await Performance.findOne({
      userId: req.user._id,
      category: 'Interview',
      topic: `${interview.targetRole} Mock`,
    });

    if (existingPerf) {
      existingPerf.totalAttempts += 1;
      existingPerf.totalQuestions += answers.length;
      const prevSum = (existingPerf.averageScore || 0) * (existingPerf.totalAttempts - 1);
      existingPerf.averageScore = Math.round((prevSum + report.overallScore) / existingPerf.totalAttempts);
      existingPerf.lastAttemptedAt = new Date();
      await existingPerf.save();
    } else {
      await Performance.create({
        userId: req.user._id,
        category: 'Interview',
        topic: `${interview.targetRole} Mock`,
        totalAttempts: 1,
        totalQuestions: answers.length,
        correctAnswers: answers.filter((a) => (a.evaluation?.score || 0) >= 7).length,
        averageScore: report.overallScore,
        lastAttemptedAt: new Date(),
      });
    }

    res.status(200).json({
      success: true,
      message: 'Interview completed and evaluation report generated',
      interview,
      answers,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user's past interviews history
// @route   GET /api/interviews/history
// @access  Private
const getInterviewHistory = async (req, res, next) => {
  try {
    const interviews = await Interview.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(20);

    res.status(200).json({
      success: true,
      count: interviews.length,
      interviews,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single interview details and all recorded answers
// @route   GET /api/interviews/:id
// @access  Private
const getInterviewById = async (req, res, next) => {
  try {
    const interview = await Interview.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!interview) {
      res.status(404);
      return next(new Error('Interview not found.'));
    }

    const answers = await InterviewAnswer.find({ interviewId: interview._id }).sort({ questionNumber: 1 });

    res.status(200).json({
      success: true,
      interview,
      answers,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  startInterview,
  submitInterviewAnswer,
  completeInterview,
  getInterviewHistory,
  getInterviewById,
};
