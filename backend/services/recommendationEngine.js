const { ROLE_SKILL_BENCHMARKS } = require('../utils/resumeAnalyzer');

/**
 * Configurable multi-factor recommendation engine.
 * Computes topic priority score:
 * PriorityScore = (100 - CurrentScore) * RoleTopicWeight + MissingResumeBonus
 */
const computePersonalizedRecommendations = ({
  targetRole = 'Full Stack Developer',
  performances = [],
  resumeSkills = [],
  missingResumeSkills = [],
}) => {
  const rolePrerequisites = ROLE_SKILL_BENCHMARKS[targetRole] || ROLE_SKILL_BENCHMARKS['Full Stack Developer'];

  // Map user's existing performance records
  const topicScoreMap = new Map();
  performances.forEach((p) => {
    topicScoreMap.set(p.topic.toLowerCase(), {
      topic: p.topic,
      category: p.category,
      averageScore: p.averageScore,
      attempts: p.totalAttempts,
    });
  });

  const candidates = [];

  // Check each prerequisite for the target role
  rolePrerequisites.forEach((skill) => {
    const key = skill.toLowerCase();
    const existing = topicScoreMap.get(key);

    let score = existing ? existing.averageScore : 50; // Default 50 if unattempted
    let attempts = existing ? existing.attempts : 0;
    let isMissingOnResume = missingResumeSkills.some((s) => s.toLowerCase() === key);

    // Multi-factor formula:
    // 1. Lower performance score -> Higher urgency (100 - score)
    // 2. Unattempted penalty/boost to encourage exploration
    // 3. Resume gap penalty (+30 points if missing from candidate resume)
    let priorityWeight = (100 - score) * 0.7;
    if (attempts === 0) priorityWeight += 20; // Needs initial assessment
    if (isMissingOnResume) priorityWeight += 30; // High placement vulnerability

    let reason = '';
    const actionItems = [];

    if (isMissingOnResume) {
      reason = `Crucial skill for ${targetRole} currently missing from your resume profile.`;
      actionItems.push(`Practice 10 ${skill} foundational questions.`);
      actionItems.push(`Build a small project module highlighting ${skill} to add to your resume.`);
    } else if (existing && existing.averageScore < 70) {
      reason = `Recent practice accuracy in ${skill} is ${existing.averageScore}%, which is below the placement threshold (75%).`;
      actionItems.push(`Attempt 10 medium-difficulty ${skill} questions.`);
      actionItems.push(`Review core ${skill} interview theory and common edge cases.`);
    } else if (attempts === 0) {
      reason = `Required competency for ${targetRole} with no recorded practice sessions yet.`;
      actionItems.push(`Take an initial 5-question diagnostic practice test on ${skill}.`);
    } else {
      reason = `Good performance (${score}%), but consistent practice ensures retention.`;
      actionItems.push(`Take a timed hard-level quiz in ${skill}.`);
    }

    candidates.push({
      topic: skill,
      currentScore: score,
      attempts,
      priorityWeight: Math.round(priorityWeight),
      reason,
      actionItems,
    });
  });

  // Sort descending by priority weight
  candidates.sort((a, b) => b.priorityWeight - a.priorityWeight);

  // Return prioritized list with ranked indices
  return candidates.map((item, index) => ({
    priority: index + 1,
    topic: item.topic,
    currentScore: item.currentScore,
    reason: item.reason,
    actionItems: item.actionItems,
  }));
};

module.exports = {
  computePersonalizedRecommendations,
};
