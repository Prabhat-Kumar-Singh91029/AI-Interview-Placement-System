const Interview = require('../models/Interview');
const InterviewAnswer = require('../models/InterviewAnswer');
const PracticeAttempt = require('../models/PracticeAttempt');
const Performance = require('../models/Performance');
const CodingSubmission = require('../models/CodingSubmission');
const CodingProblem = require('../models/CodingProblem');

/**
 * Personal Weakness Detection System
 * Computes subject strengths, weaknesses, and frequently missed concepts
 * strictly from real database records (never hardcoded).
 */
const analyzePersonalWeaknesses = async (userId) => {
  const [interviews, practiceAttempts, performances, codingSubmissions] = await Promise.all([
    Interview.find({ userId }).sort({ createdAt: -1 }),
    PracticeAttempt.find({ userId }).sort({ attemptedAt: -1 }),
    Performance.find({ userId }),
    CodingSubmission.find({ userId }).populate('problemId', 'title topic category'),
  ]);

  const interviewIds = interviews.map((i) => i._id);
  const interviewAnswers = interviewIds.length
    ? await InterviewAnswer.find({ interviewId: { $in: interviewIds } }).sort({ createdAt: -1 })
    : [];

  const hasData =
    interviews.length > 0 ||
    practiceAttempts.length > 0 ||
    performances.length > 0 ||
    codingSubmissions.length > 0;

  if (!hasData) {
    return {
      hasData: false,
      subjectPerformance: [],
      strongSubjects: [],
      moderateSubjects: [],
      weakSubjects: [],
      frequentlyIncorrect: [],
      strengths: [],
      weaknesses: [],
      improvementPlan: [],
    };
  }

  // Aggregate scores per subject/topic across real sources
  const subjectStats = new Map();

  const recordSubjectScore = (rawSubject, scorePercent, isCorrectFlag, sourceLabel) => {
    const subject = (rawSubject || 'General').trim();
    if (!subject || subject.toLowerCase().endsWith('mock')) return;

    const current = subjectStats.get(subject) || {
      subject,
      totalScore: 0,
      attempts: 0,
      incorrectCount: 0,
      sources: new Set(),
    };

    current.totalScore += scorePercent;
    current.attempts += 1;
    if (!isCorrectFlag) current.incorrectCount += 1;
    current.sources.add(sourceLabel);
    subjectStats.set(subject, current);
  };

  // 1. From actual Interview Answers
  interviewAnswers.forEach((ans) => {
    const subject = ans.topic && ans.topic !== 'General' ? ans.topic : ans.category || 'Technical';
    const scorePercent = Math.round((ans.evaluation?.score ?? 5) * 10);
    const isOk = ans.evaluation?.answerStatus === 'Correct' || (ans.evaluation?.score ?? 0) >= 7;
    recordSubjectScore(subject, scorePercent, isOk, 'Interview');
  });

  // 2. From actual Practice Attempts (MCQ quizzes)
  practiceAttempts.forEach((att) => {
    const subject = att.topic && att.topic !== 'Mixed Topics' ? att.topic : att.category;
    if (subject) {
      recordSubjectScore(
        subject,
        att.scorePercentage || 0,
        (att.scorePercentage || 0) >= 70,
        'Practice Quiz'
      );
    }
  });

  // 3. From Coding Submissions
  codingSubmissions.forEach((sub) => {
    const subject = sub.problemId?.topic || sub.language || 'Coding';
    const isAccepted = sub.status === 'Accepted';
    recordSubjectScore(subject, isAccepted ? 100 : 35, isAccepted, 'Coding');
  });

  // 4. Fallback merge with Performance collection if any tracked topics weren't covered above
  performances.forEach((perf) => {
    if (perf.category !== 'Interview' && !subjectStats.has(perf.topic) && perf.totalAttempts > 0) {
      recordSubjectScore(
        perf.topic,
        perf.averageScore,
        perf.averageScore >= 70,
        perf.category
      );
    }
  });

  // Classify each subject into Strong / Moderate / Needs Improvement
  const subjectPerformance = Array.from(subjectStats.values())
    .map((entry) => {
      const averageScore = Math.round(entry.totalScore / entry.attempts);
      let status = 'Needs Improvement';
      if (averageScore >= 75) status = 'Strong';
      else if (averageScore >= 55) status = 'Moderate';

      return {
        subject: entry.subject,
        averageScore,
        attempts: entry.attempts,
        incorrectCount: entry.incorrectCount,
        status,
        sources: Array.from(entry.sources),
      };
    })
    .sort((a, b) => a.averageScore - b.averageScore);

  const strongSubjects = subjectPerformance.filter((s) => s.status === 'Strong');
  const moderateSubjects = subjectPerformance.filter((s) => s.status === 'Moderate');
  const weakSubjects = subjectPerformance.filter((s) => s.status === 'Needs Improvement');

  // Identify frequently incorrect answers from Interviews and Practice Quizzes
  const incorrectMap = new Map();

  interviewAnswers.forEach((ans) => {
    const status = ans.evaluation?.answerStatus;
    const score = ans.evaluation?.score ?? 10;
    if (status === 'Incorrect' || status === 'Partially Correct' || score < 7) {
      const key = ans.question;
      const existing = incorrectMap.get(key) || {
        question: ans.question,
        topic: ans.topic || ans.category || 'Technical',
        source: 'AI Mock Interview',
        missCount: 0,
        lastScore: `${score}/10`,
        status: status || 'Needs Review',
        missingPoints: ans.evaluation?.missingPoints || ans.evaluation?.weaknesses || [],
      };
      existing.missCount += 1;
      incorrectMap.set(key, existing);
    }
  });

  practiceAttempts.forEach((att) => {
    (att.details || []).forEach((det) => {
      if (!det.isCorrect && det.questionText) {
        const key = det.questionText;
        const existing = incorrectMap.get(key) || {
          question: det.questionText,
          topic: att.topic || att.category || 'Practice',
          source: 'Practice Test',
          missCount: 0,
          lastScore: 'Incorrect',
          status: 'Incorrect',
          missingPoints: det.explanation ? [det.explanation] : [],
        };
        existing.missCount += 1;
        incorrectMap.set(key, existing);
      }
    });
  });

  const frequentlyIncorrect = Array.from(incorrectMap.values())
    .sort((a, b) => b.missCount - a.missCount)
    .slice(0, 8);

  // Real calculated strengths & weaknesses
  const strengths = strongSubjects.map(
    (s) => `${s.subject}: Strong (${s.averageScore}% average across ${s.attempts} evaluation${s.attempts > 1 ? 's' : ''})`
  );
  if (strengths.length === 0 && moderateSubjects.length > 0) {
    strengths.push(
      `${moderateSubjects[0].subject}: Developing steadily at ${moderateSubjects[0].averageScore}%`
    );
  }

  const weaknesses = weakSubjects.map(
    (w) => `${w.subject}: Needs Improvement (${w.averageScore}% average, ${w.incorrectCount} low-scoring attempt${w.incorrectCount !== 1 ? 's' : ''})`
  );
  if (weaknesses.length === 0 && moderateSubjects.length > 0) {
    weaknesses.push(
      `${moderateSubjects[0].subject}: Moderate (${moderateSubjects[0].averageScore}%) — push above 75% for placement readiness`
    );
  }

  // Personalized Improvement Plan derived strictly from weak & moderate topics
  const priorityTargets = [...weakSubjects, ...moderateSubjects].slice(0, 4);
  const improvementPlan = priorityTargets.map((item, idx) => ({
    priority: idx + 1,
    subject: item.subject,
    currentScore: item.averageScore,
    status: item.status,
    recommendedAction:
      item.status === 'Needs Improvement'
        ? `Revise core ${item.subject} fundamentals, review Smart Answer Improvements on missed questions, and take a 5-question diagnostic quiz.`
        : `Solve medium-difficulty ${item.subject} interview & coding problems to cross the 75% placement threshold.`,
    suggestedRoute: item.sources.includes('Coding') ? '/coding' : '/practice',
  }));

  return {
    hasData: true,
    subjectPerformance,
    strongSubjects,
    moderateSubjects,
    weakSubjects,
    frequentlyIncorrect,
    strengths,
    weaknesses,
    improvementPlan,
  };
};

module.exports = {
  analyzePersonalWeaknesses,
};
