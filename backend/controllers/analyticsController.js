const Performance = require('../models/Performance');
const PracticeAttempt = require('../models/PracticeAttempt');
const Interview = require('../models/Interview');
const InterviewAnswer = require('../models/InterviewAnswer');
const StudentProfile = require('../models/StudentProfile');
const CodingSubmission = require('../models/CodingSubmission');
const CodingProblem = require('../models/CodingProblem');
const LearningRoadmap = require('../models/LearningRoadmap');
const { analyzePersonalWeaknesses } = require('../services/weaknessDetector');

// @desc    Get overall student performance metrics strictly from real database records
// @route   GET /api/performance
// @access  Private
const getPerformanceMetrics = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const performances = await Performance.find({ userId });
    const practiceAttempts = await PracticeAttempt.find({ userId });
    const interviews = await Interview.find({ userId, status: 'completed' });
    const profile = await StudentProfile.findOne({ userId });

    // Aggregate category scores strictly from actual student attempts
    const categoryTotals = {
      Technical: { totalScore: 0, count: 0 },
      HR: { totalScore: 0, count: 0 },
      Aptitude: { totalScore: 0, count: 0 },
    };

    performances.forEach((p) => {
      if (categoryTotals[p.category] && p.totalAttempts > 0) {
        categoryTotals[p.category].totalScore += p.averageScore;
        categoryTotals[p.category].count += 1;
      }
    });

    const categoryAverages = {
      Technical:
        categoryTotals.Technical.count > 0
          ? Math.round(categoryTotals.Technical.totalScore / categoryTotals.Technical.count)
          : 0,
      HR:
        categoryTotals.HR.count > 0
          ? Math.round(categoryTotals.HR.totalScore / categoryTotals.HR.count)
          : 0,
      Aptitude:
        categoryTotals.Aptitude.count > 0
          ? Math.round(categoryTotals.Aptitude.totalScore / categoryTotals.Aptitude.count)
          : 0,
      Interview:
        interviews.length > 0
          ? Math.round(
              interviews.reduce((acc, curr) => acc + (curr.overallScore || 0), 0) / interviews.length
            )
          : 0,
    };

    // Calculate overall average only across categories that have been actually attempted
    const attemptedCategories = Object.entries(categoryAverages).filter(([_, score]) => score > 0);
    const overallScore =
      attemptedCategories.length > 0
        ? Math.round(
            attemptedCategories.reduce((acc, [_, score]) => acc + score, 0) /
              attemptedCategories.length
          )
        : 0;

    // Calculate total statistics strictly
    const totalQuestionsAttempted = practiceAttempts.reduce(
      (acc, curr) => acc + (curr.totalQuestions || 0),
      0
    );
    const totalQuestionsCorrect = practiceAttempts.reduce(
      (acc, curr) => acc + (curr.correctAnswers || 0),
      0
    );
    const totalInterviewsCompleted = interviews.length;

    // Calculate active learning days
    const dates = new Set();
    practiceAttempts.forEach((p) => dates.add(new Date(p.attemptedAt).toDateString()));
    interviews.forEach((i) => dates.add(new Date(i.completedAt || i.createdAt).toDateString()));
    const learningStreak = dates.size;

    res.status(200).json({
      success: true,
      metrics: {
        overallScore,
        categoryAverages,
        statistics: {
          totalQuestionsAttempted,
          totalQuestionsCorrect,
          totalInterviewsCompleted,
          accuracyRate:
            totalQuestionsAttempted > 0
              ? Math.round((totalQuestionsCorrect / totalQuestionsAttempted) * 100)
              : 0,
          learningStreak,
        },
        profileSummary: {
          targetRole: profile?.targetRole || 'Not Selected',
          completionPercentage: profile?.completionPercentage || 0,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get topic-level accuracy, strong topics, and weak topics
// @route   GET /api/performance/topics
// @access  Private
const getTopicBreakdown = async (req, res, next) => {
  try {
    const performances = await Performance.find({ userId: req.user._id });

    const strongTopics = performances.filter((p) => p.averageScore >= 75 && p.totalAttempts > 0);
    const weakTopics = performances.filter((p) => p.averageScore < 70 && p.totalAttempts > 0);

    res.status(200).json({
      success: true,
      totalTrackedTopics: performances.length,
      topics: performances,
      strongTopics,
      weakTopics,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Feature 2: Personal Weakness Detection System endpoint
// @route   GET /api/performance/weaknesses
// @access  Private
const getPersonalWeaknessReport = async (req, res, next) => {
  try {
    const analysis = await analyzePersonalWeaknesses(req.user._id);
    res.status(200).json({
      success: true,
      ...analysis,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get timeline history for score progression charts
// @route   GET /api/performance/history
// @access  Private
const getProgressHistory = async (req, res, next) => {
  try {
    const practiceHistory = await PracticeAttempt.find({ userId: req.user._id })
      .sort({ attemptedAt: 1 })
      .limit(15)
      .select('scorePercentage category topic attemptedAt');

    const interviewHistory = await Interview.find({ userId: req.user._id, status: 'completed' })
      .sort({ completedAt: 1 })
      .limit(10)
      .select('overallScore targetRole company interviewType completedAt metrics');

    res.status(200).json({
      success: true,
      practiceHistory,
      interviewHistory,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Feature 5: Advanced Interview Performance Analytics across multiple attempts
// @route   GET /api/performance/interview-comparison
// @access  Private
const getInterviewComparison = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const interviews = await Interview.find({ userId, status: 'completed' }).sort({
      completedAt: 1,
    });

    if (interviews.length === 0) {
      return res.status(200).json({
        success: true,
        hasInterviews: false,
        message:
          'No completed interviews yet. Take your first AI Mock Interview to unlock multi-attempt analytics.',
        attempts: [],
        repeatedWeaknesses: [],
        subjectPerformance: [],
        communicationAvailability: {
          hasVoiceInput: false,
          hasTextClarity: false,
          note: 'Complete an interview using text or voice input to measure communication clarity.',
        },
        summary: {
          totalAttempts: 0,
          averageScore: 0,
          technicalAvg: 0,
          problemSolvingAvg: 0,
          communicationAvg: 0,
          highestScore: 0,
          improvementRate: 0,
        },
      });
    }

    const interviewIds = interviews.map((i) => i._id);
    const allAnswers = await InterviewAnswer.find({ interviewId: { $in: interviewIds } });

    const voiceCount = allAnswers.filter((a) => a.inputMode === 'voice').length;

    // Map attempts progression strictly from DB
    const attempts = interviews.map((item, index) => {
      const itemAnswers = allAnswers.filter(
        (a) => a.interviewId.toString() === item._id.toString()
      );
      const computedProblemSolving =
        item.metrics?.problemSolvingScore ||
        (itemAnswers.length > 0
          ? Math.round(
              (itemAnswers.reduce(
                (acc, a) => acc + (a.evaluation?.problemSolving || a.evaluation?.correctness || 0),
                0
              ) /
                itemAnswers.length) *
                10
            )
          : item.metrics?.technicalScore || 0);

      return {
        attemptNumber: index + 1,
        interviewId: item._id,
        targetRole: item.targetRole,
        company: item.company || null,
        interviewType: item.interviewType,
        difficulty: item.difficulty,
        completedAt: item.completedAt || item.createdAt,
        overallScore: item.overallScore,
        technicalScore: item.metrics?.technicalScore || 0,
        problemSolvingScore: computedProblemSolving,
        communicationScore: item.metrics?.communicationScore || 0,
        relevanceScore: item.metrics?.relevanceScore || 0,
        completenessScore: item.metrics?.completenessScore || 0,
        strengths: item.strengths || [],
        weaknesses: item.weaknesses || [],
      };
    });

    // Detect Repeated Weaknesses across all interviews
    const weaknessFreqMap = {};
    interviews.forEach((item) => {
      (item.weaknesses || []).forEach((w) => {
        const clean = w.trim();
        if (clean) {
          let normalized = clean;
          if (/complexity|big\s*o|time\s*complexity|space/i.test(clean)) {
            normalized = 'Time & Space Complexity Analysis';
          } else if (/edge\s*case|boundary|null|overflow/i.test(clean)) {
            normalized = 'Handling Edge Cases & Input Validation';
          } else if (/brief|detail|elaboration|shallow|too\s*short/i.test(clean)) {
            normalized = 'Answer Depth & Explanation Elaboration';
          } else if (/communication|structure|star\s*method|clarity/i.test(clean)) {
            normalized = 'Structured Communication (STAR Methodology)';
          } else if (/system\s*design|scalab|caching|architecture/i.test(clean)) {
            normalized = 'System Architecture & Scalability';
          } else if (/sql|query|join|indexing|dbms/i.test(clean)) {
            normalized = 'SQL Query Optimization & DBMS Internals';
          }

          weaknessFreqMap[normalized] = (weaknessFreqMap[normalized] || 0) + 1;
        }
      });
    });

    const repeatedWeaknesses = Object.entries(weaknessFreqMap)
      .map(([weakness, count]) => ({
        weakness,
        count,
        severity: count >= 3 ? 'Critical Repeat' : count === 2 ? 'Recurring' : 'Observed Once',
        actionTip: `Focus on ${weakness} in your next mock interview and learning roadmap tasks.`,
      }))
      .sort((a, b) => b.count - a.count);

    // Subject-wise performance strictly from interview answers
    const subjectMap = new Map();
    allAnswers.forEach((ans) => {
      const subj = ans.topic && ans.topic !== 'General' ? ans.topic : ans.category || 'Technical';
      const entry = subjectMap.get(subj) || { subject: subj, total: 0, count: 0 };
      entry.total += Math.round((ans.evaluation?.score || 0) * 10);
      entry.count += 1;
      subjectMap.set(subj, entry);
    });

    const subjectPerformance = Array.from(subjectMap.values()).map((e) => {
      const avg = Math.round(e.total / e.count);
      return {
        subject: e.subject,
        averageScore: avg,
        attempts: e.count,
        status: avg >= 75 ? 'Strong' : avg >= 55 ? 'Moderate' : 'Needs Improvement',
      };
    });

    // Compute longitudinal averages
    const scores = attempts.map((a) => a.overallScore);
    const firstScore = scores[0];
    const latestScore = scores[scores.length - 1];
    const highestScore = Math.max(...scores);
    const averageScore = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    const technicalAvg = Math.round(
      attempts.reduce((a, b) => a + b.technicalScore, 0) / attempts.length
    );
    const problemSolvingAvg = Math.round(
      attempts.reduce((a, b) => a + b.problemSolvingScore, 0) / attempts.length
    );
    const communicationAvg = Math.round(
      attempts.reduce((a, b) => a + b.communicationScore, 0) / attempts.length
    );
    const improvementRate =
      firstScore > 0 ? Math.round(((latestScore - firstScore) / firstScore) * 100) : 0;

    let longitudinalFeedback = '';
    if (scores.length === 1) {
      longitudinalFeedback = `Baseline recorded at ${firstScore}%. Complete 2 more mock interviews to establish a statistically validated performance trend.`;
    } else if (latestScore > firstScore) {
      longitudinalFeedback = `Positive progress detected: Your overall score increased from ${firstScore}% to ${latestScore}% (+${improvementRate}%).`;
    } else if (latestScore === firstScore) {
      longitudinalFeedback = `Performance is steady at ${latestScore}%. Address your top repeated weakness (${repeatedWeaknesses[0]?.weakness || 'Answer Depth'}) to push past 80%.`;
    } else {
      longitudinalFeedback = `Recent attempt dropped (${firstScore}% → ${latestScore}%). Review Smart Answer Improvements on ${repeatedWeaknesses[0]?.weakness || 'missed topics'} before retaking.`;
    }

    res.status(200).json({
      success: true,
      hasInterviews: true,
      attempts,
      repeatedWeaknesses,
      subjectPerformance,
      communicationAvailability: {
        hasVoiceInput: voiceCount > 0,
        hasTextClarity: allAnswers.length > 0,
        voiceAnswersCount: voiceCount,
        totalAnswersCount: allAnswers.length,
        note:
          voiceCount > 0
            ? `Calculated from ${voiceCount} voice and ${allAnswers.length - voiceCount} text responses.`
            : 'Calculated from written answer structure and clarity (use Voice Input in Mock Interview to practice spoken delivery).',
      },
      summary: {
        totalAttempts: interviews.length,
        averageScore,
        technicalAvg,
        problemSolvingAvg,
        communicationAvg,
        highestScore,
        firstScore,
        latestScore,
        improvementRate,
        longitudinalFeedback,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Placement Readiness Dashboard - Honest composite calculated strictly from database
// @route   GET /api/performance/readiness
// @access  Private
const getPlacementReadiness = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [profile, practiceAttempts, codingSubmissions, interviews, roadmap, totalCodingProblems] =
      await Promise.all([
        StudentProfile.findOne({ userId }),
        PracticeAttempt.find({ userId }),
        CodingSubmission.find({ userId }),
        Interview.find({ userId, status: 'completed' }),
        LearningRoadmap.findOne({ userId }),
        CodingProblem.countDocuments(),
      ]);

    let profileScore = 0;
    if (profile) {
      profileScore = Math.round(
        (profile.completionPercentage || 0) * 0.5 +
          (profile.resume?.analysis?.matchScore || 0) * 0.5
      );
    }

    let practiceScore = 0;
    const totalMCQs = practiceAttempts.reduce((acc, curr) => acc + (curr.totalQuestions || 0), 0);
    const totalCorrectMCQs = practiceAttempts.reduce(
      (acc, curr) => acc + (curr.correctAnswers || 0),
      0
    );
    if (totalMCQs > 0) {
      const accuracy = (totalCorrectMCQs / totalMCQs) * 100;
      const volumeFactor = Math.min(totalMCQs / 20, 1);
      practiceScore = Math.round(accuracy * volumeFactor);
    }

    let codingScore = 0;
    const acceptedProblemIds = new Set(
      codingSubmissions
        .filter((s) => s.status === 'Accepted' && s.problemId)
        .map((s) => s.problemId.toString())
    );
    const solvedCount = acceptedProblemIds.size;
    if (totalCodingProblems > 0 && solvedCount > 0) {
      const solveTarget = Math.min(totalCodingProblems, 6);
      const completionRate = Math.min(solvedCount / solveTarget, 1) * 100;
      codingScore = Math.round(completionRate);
    }

    let interviewScore = 0;
    if (interviews.length > 0) {
      const avgScore =
        interviews.reduce((acc, curr) => acc + (curr.overallScore || 0), 0) / interviews.length;
      const interviewVolumeFactor = Math.min(interviews.length / 2, 1);
      interviewScore = Math.round(avgScore * interviewVolumeFactor);
    }

    let roadmapScore = 0;
    if (roadmap && roadmap.totalTasks > 0) {
      roadmapScore = roadmap.progressPercentage || 0;
    }

    const compositeScore = Math.round(
      profileScore * 0.2 +
        practiceScore * 0.2 +
        codingScore * 0.2 +
        interviewScore * 0.25 +
        roadmapScore * 0.15
    );

    let tier = 'Preparation Phase';
    let tierDescription =
      'Begin with technical practice quizzes, upload a resume, and take your first mock interview.';
    let tierColor = 'text-slate-700';

    if (compositeScore >= 80) {
      tier = 'Campus Placement Ready';
      tierDescription =
        'Strong readiness across resume, coding problem solving, and mock interviews.';
      tierColor = 'text-emerald-700';
    } else if (compositeScore >= 60) {
      tier = 'Interview Candidate';
      tierDescription =
        'Good foundation. Polish your repeated interview weaknesses and advanced coding problems.';
      tierColor = 'text-blue-700';
    } else if (compositeScore >= 35) {
      tier = 'Foundation Developing';
      tierDescription =
        'Active progress detected. Complete scheduled roadmap tasks and solve more coding test cases.';
      tierColor = 'text-amber-700';
    }

    const pillars = [
      {
        name: 'Profile & Resume Match',
        score: profileScore,
        weight: '20%',
        status: profileScore >= 75 ? 'Strong' : profileScore >= 50 ? 'Moderate' : 'Needs Attention',
        metricDetail: `${profile?.completionPercentage || 0}% profile complete, ${profile?.resume?.analysis?.matchScore || 0}% ATS match`,
        actionLink: '/resume',
      },
      {
        name: 'Technical MCQs & Aptitude',
        score: practiceScore,
        weight: '20%',
        status:
          practiceScore >= 75 ? 'Strong' : practiceScore >= 50 ? 'Moderate' : 'Needs Attention',
        metricDetail: `${totalMCQs} questions attempted, ${totalMCQs > 0 ? Math.round((totalCorrectMCQs / totalMCQs) * 100) : 0}% accuracy`,
        actionLink: '/practice',
      },
      {
        name: 'Coding & Algorithmic Practice',
        score: codingScore,
        weight: '20%',
        status: codingScore >= 75 ? 'Strong' : codingScore >= 50 ? 'Moderate' : 'Needs Attention',
        metricDetail: `${solvedCount} coding problems solved out of ${totalCodingProblems} available`,
        actionLink: '/coding',
      },
      {
        name: 'AI Mock Interview Performance',
        score: interviewScore,
        weight: '25%',
        status:
          interviewScore >= 75 ? 'Strong' : interviewScore >= 50 ? 'Moderate' : 'Needs Attention',
        metricDetail: `${interviews.length} completed interviews (Avg: ${interviews.length > 0 ? Math.round(interviews.reduce((a, b) => a + b.overallScore, 0) / interviews.length) : 0}%)`,
        actionLink: '/interview',
      },
      {
        name: 'Roadmap Milestone Progress',
        score: roadmapScore,
        weight: '15%',
        status: roadmapScore >= 75 ? 'Strong' : roadmapScore >= 50 ? 'Moderate' : 'Needs Attention',
        metricDetail: `${roadmap?.completedTasks || 0} of ${roadmap?.totalTasks || 0} daily tasks completed (${roadmapScore}%)`,
        actionLink: '/roadmap',
      },
    ];

    const sortedPillars = [...pillars].sort((a, b) => a.score - b.score);
    const primaryWeaknessPillar = sortedPillars[0];

    const actionableSteps = [];
    if (primaryWeaknessPillar.name.includes('Interview')) {
      actionableSteps.push(
        'Take an Adaptive AI Mock Interview to receive objective scoring and Smart Answer Improvements.'
      );
    }
    if (primaryWeaknessPillar.name.includes('Coding')) {
      actionableSteps.push(
        'Solve at least 2 coding problems in Java/Python/SQL to build practical coding mastery.'
      );
    }
    if (primaryWeaknessPillar.name.includes('Resume')) {
      actionableSteps.push(
        'Upload an updated PDF resume and scan it against target role benchmarks.'
      );
    }
    if (primaryWeaknessPillar.name.includes('MCQs')) {
      actionableSteps.push(
        'Practice 10-15 technical questions in your weak topics to boost core accuracy.'
      );
    }
    if (primaryWeaknessPillar.name.includes('Roadmap')) {
      actionableSteps.push(
        'Check off pending daily tasks in your personalized 7/15/30-day learning roadmap.'
      );
    }

    res.status(200).json({
      success: true,
      readiness: {
        compositeScore,
        tier,
        tierDescription,
        tierColor,
        pillars,
        targetRole: profile?.targetRole || 'Full Stack Developer',
        primaryWeakness: primaryWeaknessPillar.name,
        actionableSteps,
        computedAt: new Date(),
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPerformanceMetrics,
  getTopicBreakdown,
  getPersonalWeaknessReport,
  getProgressHistory,
  getInterviewComparison,
  getPlacementReadiness,
};
