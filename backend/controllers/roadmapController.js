const LearningRoadmap = require('../models/LearningRoadmap');
const StudentProfile = require('../models/StudentProfile');
const CodingProblem = require('../models/CodingProblem');
const { ROLE_COMPETENCY_MATRIX } = require('./skillGapController');
const { analyzePersonalWeaknesses } = require('../services/weaknessDetector');

/**
 * Generates a personalized 7-day, 15-day, or 30-day learning roadmap
 * prioritizing the student's actual detected weak areas alongside target role skills.
 */
const buildPersonalizedRoadmapWeeks = async ({ userId, targetRole, durationDays = 30 }) => {
  const validDuration = [7, 15, 30].includes(Number(durationDays)) ? Number(durationDays) : 30;
  const roleData = ROLE_COMPETENCY_MATRIX[targetRole] || ROLE_COMPETENCY_MATRIX['Full Stack Developer'];
  const roleSkills = roleData.expectedSkills.map((s) => s.name);

  // Pull real weak subjects & coding problems from database
  const [weaknessReport, codingProblems] = await Promise.all([
    analyzePersonalWeaknesses(userId),
    CodingProblem.find().select('title slug category topic difficulty').limit(15),
  ]);

  const weakSubjects = [
    ...(weaknessReport.weakSubjects || []).map((w) => w.subject),
    ...(weaknessReport.moderateSubjects || []).map((m) => m.subject),
  ];

  // Prioritize weak subjects first, then fill with target role skills
  const priorityTopics = [...new Set([...weakSubjects, ...roleSkills])];
  const primaryWeak = priorityTopics[0] || roleSkills[0] || 'JavaScript';
  const secondaryWeak = priorityTopics[1] || roleSkills[1] || 'DSA';
  const thirdTopic = priorityTopics[2] || roleSkills[2] || 'SQL';
  const fourthTopic = priorityTopics[3] || roleSkills[3] || 'OOP';

  const pickCodingTitle = (idx, fallback) => {
    if (!codingProblems.length) return fallback;
    const p = codingProblems[idx % codingProblems.length];
    return `Solve "${p.title}" (${p.category} - ${p.difficulty})`;
  };

  // Build daily task pool for up to 30 days
  const dailyTemplates = [
    {
      title: `Revise core ${primaryWeak} concepts & solve 5 baseline MCQs`,
      category: 'Technical Theory',
      topic: primaryWeak,
      isWeakAreaTask: weakSubjects.includes(primaryWeak),
      difficulty: 'Beginner',
      estimatedMinutes: 45,
      actionLink: '/practice',
    },
    {
      title: pickCodingTitle(0, `Solve 2 ${primaryWeak} foundational coding problems`),
      category: 'Coding Practice',
      topic: primaryWeak,
      isWeakAreaTask: weakSubjects.includes(primaryWeak),
      difficulty: 'Beginner',
      estimatedMinutes: 50,
      actionLink: '/coding',
    },
    {
      title: `Deep-dive into ${secondaryWeak} & attempt 10 practice questions`,
      category: 'Technical Theory',
      topic: secondaryWeak,
      isWeakAreaTask: weakSubjects.includes(secondaryWeak),
      difficulty: 'Intermediate',
      estimatedMinutes: 45,
      actionLink: '/practice',
    },
    {
      title: pickCodingTitle(1, `Practice ${secondaryWeak} & String/Array logic problems`),
      category: 'Coding Practice',
      topic: secondaryWeak,
      isWeakAreaTask: weakSubjects.includes(secondaryWeak),
      difficulty: 'Intermediate',
      estimatedMinutes: 60,
      actionLink: '/coding',
    },
    {
      title: `SQL & Database drill: ${thirdTopic} queries, Joins & Indexing`,
      category: 'Coding Practice',
      topic: thirdTopic,
      isWeakAreaTask: weakSubjects.includes(thirdTopic),
      difficulty: 'Intermediate',
      estimatedMinutes: 50,
      actionLink: '/coding',
    },
    {
      title: `Aptitude & Quantitative Speed Test (Percentages, Ratio, Time & Work)`,
      category: 'Aptitude',
      topic: 'Quantitative Aptitude',
      isWeakAreaTask: false,
      difficulty: 'Beginner',
      estimatedMinutes: 35,
      actionLink: '/practice',
    },
    {
      title: `Take an Adaptive AI Mock Interview (${targetRole}) & review Smart Answer Improvements`,
      category: 'Mock Interview',
      topic: targetRole,
      isWeakAreaTask: true,
      difficulty: 'Intermediate',
      estimatedMinutes: 35,
      actionLink: '/interview',
    },
    // Days 8-15
    {
      title: `Review Smart Answer Improvements & missing keywords on ${primaryWeak}`,
      category: 'Technical Theory',
      topic: primaryWeak,
      isWeakAreaTask: weakSubjects.includes(primaryWeak),
      difficulty: 'Intermediate',
      estimatedMinutes: 40,
      actionLink: '/performance',
    },
    {
      title: pickCodingTitle(2, `Solve 2 HashMap / Two-Pointer algorithmic problems`),
      category: 'Coding Practice',
      topic: 'DSA',
      isWeakAreaTask: weakSubjects.includes('DSA'),
      difficulty: 'Intermediate',
      estimatedMinutes: 60,
      actionLink: '/coding',
    },
    {
      title: `Master ${fourthTopic}: Design patterns, clean code & edge cases`,
      category: 'Technical Theory',
      topic: fourthTopic,
      isWeakAreaTask: weakSubjects.includes(fourthTopic),
      difficulty: 'Intermediate',
      estimatedMinutes: 45,
      actionLink: '/practice',
    },
    {
      title: `Company-Specific Prep: Review TCS / Infosys / Wipro hiring rounds & questions`,
      category: 'Company Prep',
      topic: 'Company Placements',
      isWeakAreaTask: false,
      difficulty: 'Intermediate',
      estimatedMinutes: 40,
      actionLink: '/companies',
    },
    {
      title: pickCodingTitle(3, `Solve SQL Aggregation & Ranking coding challenge`),
      category: 'Coding Practice',
      topic: 'SQL',
      isWeakAreaTask: weakSubjects.includes('SQL'),
      difficulty: 'Intermediate',
      estimatedMinutes: 50,
      actionLink: '/coding',
    },
    {
      title: `Audit Resume against ${targetRole} requirements in Skill Gap Analyzer`,
      category: 'Project & Resume',
      topic: 'Resume & Skills',
      isWeakAreaTask: false,
      difficulty: 'Beginner',
      estimatedMinutes: 30,
      actionLink: '/skills',
    },
    {
      title: `HR & Behavioral STAR Method Drill (Conflict, Leadership, Strengths)`,
      category: 'Mock Interview',
      topic: 'HR',
      isWeakAreaTask: false,
      difficulty: 'Intermediate',
      estimatedMinutes: 30,
      actionLink: '/interview',
    },
    {
      title: `Mid-Plan Adaptive Mock Interview Benchmark (${targetRole})`,
      category: 'Mock Interview',
      topic: targetRole,
      isWeakAreaTask: true,
      difficulty: 'Intermediate',
      estimatedMinutes: 40,
      actionLink: '/interview',
    },
    // Days 16-30
    {
      title: `Operating Systems & Computer Networks rapid revision (Deadlocks, TCP/IP)`,
      category: 'Technical Theory',
      topic: 'Core CS',
      isWeakAreaTask: false,
      difficulty: 'Intermediate',
      estimatedMinutes: 45,
      actionLink: '/practice',
    },
    {
      title: pickCodingTitle(4, `Solve Stack/Queue coding problem & analyze Time Complexity`),
      category: 'Coding Practice',
      topic: 'DSA',
      isWeakAreaTask: weakSubjects.includes('DSA'),
      difficulty: 'Intermediate',
      estimatedMinutes: 60,
      actionLink: '/coding',
    },
    {
      title: `Re-attempt missed questions from Personal Weakness Detection report`,
      category: 'Technical Theory',
      topic: primaryWeak,
      isWeakAreaTask: true,
      difficulty: 'Intermediate',
      estimatedMinutes: 45,
      actionLink: '/performance',
    },
    {
      title: `System Design Basics: REST APIs, Caching, Authentication & Scalability`,
      category: 'Technical Theory',
      topic: 'System Design',
      isWeakAreaTask: false,
      difficulty: 'Advanced',
      estimatedMinutes: 50,
      actionLink: '/practice',
    },
    {
      title: pickCodingTitle(5, `Solve Sliding Window / Binary Search challenge`),
      category: 'Coding Practice',
      topic: 'Algorithms',
      isWeakAreaTask: false,
      difficulty: 'Advanced',
      estimatedMinutes: 60,
      actionLink: '/coding',
    },
    {
      title: `Aptitude Mixed Speed Round (20 Questions timed sprint)`,
      category: 'Aptitude',
      topic: 'Logical & Verbal',
      isWeakAreaTask: false,
      difficulty: 'Intermediate',
      estimatedMinutes: 35,
      actionLink: '/practice',
    },
    {
      title: `Company-Specific Mock Interview (e.g., Infosys / TCS / Product Track)`,
      category: 'Company Prep',
      topic: 'Company Mock',
      isWeakAreaTask: false,
      difficulty: 'Medium',
      estimatedMinutes: 40,
      actionLink: '/companies',
    },
    {
      title: `Framework Deep Dive: ${roleSkills[1] || 'React'} & ${roleSkills[2] || 'Node.js'} architecture`,
      category: 'Technical Theory',
      topic: roleSkills[1] || 'Frameworks',
      isWeakAreaTask: weakSubjects.includes(roleSkills[1]),
      difficulty: 'Advanced',
      estimatedMinutes: 55,
      actionLink: '/practice',
    },
    {
      title: `Solve 2 Medium/Hard Coding Challenges under 45-minute timer`,
      category: 'Coding Practice',
      topic: 'DSA',
      isWeakAreaTask: weakSubjects.includes('DSA'),
      difficulty: 'Advanced',
      estimatedMinutes: 60,
      actionLink: '/coding',
    },
    {
      title: `Prepare 2-minute STAR elevator pitch for your Capstone / Major Project`,
      category: 'Project & Resume',
      topic: 'Project Defense',
      isWeakAreaTask: false,
      difficulty: 'Intermediate',
      estimatedMinutes: 30,
      actionLink: '/resume',
    },
    {
      title: `Database & Transaction ACID Compliance + Indexing deep revision`,
      category: 'Technical Theory',
      topic: 'DBMS',
      isWeakAreaTask: weakSubjects.includes('DBMS') || weakSubjects.includes('SQL'),
      difficulty: 'Intermediate',
      estimatedMinutes: 45,
      actionLink: '/practice',
    },
    {
      title: `Hard-difficulty Technical Adaptive Interview Simulation`,
      category: 'Mock Interview',
      topic: targetRole,
      isWeakAreaTask: true,
      difficulty: 'Advanced',
      estimatedMinutes: 45,
      actionLink: '/interview',
    },
    {
      title: `Review Weak-to-Strong Subject Growth in Performance Analytics`,
      category: 'Technical Theory',
      topic: 'Analytics Audit',
      isWeakAreaTask: false,
      difficulty: 'Beginner',
      estimatedMinutes: 25,
      actionLink: '/performance',
    },
    {
      title: `Full-Length Mixed Placement Dress Rehearsal (Technical + HR)`,
      category: 'Mock Interview',
      topic: 'Comprehensive Mock',
      isWeakAreaTask: false,
      difficulty: 'Advanced',
      estimatedMinutes: 45,
      actionLink: '/interview',
    },
    {
      title: `Final Placement Readiness Audit & Resume Polish`,
      category: 'Project & Resume',
      topic: 'Final Readiness',
      isWeakAreaTask: false,
      difficulty: 'Beginner',
      estimatedMinutes: 30,
      actionLink: '/dashboard',
    },
  ];

  // Slice to requested durationDays (7, 15, or 30) and group into Phases / Weeks
  const selectedDays = dailyTemplates.slice(0, validDuration);
  const weeks = [];
  const chunkSize = validDuration === 7 ? 7 : validDuration === 15 ? 5 : 7;

  const phaseTitles =
    validDuration === 7
      ? ['7-Day Rapid Placement Sprint (Weakness Remediation & Mock Prep)']
      : validDuration === 15
      ? [
          'Phase 1 (Days 1–5): Weak Subject Rescue & Core Foundations',
          'Phase 2 (Days 6–10): Coding Drills & Company-Specific Prep',
          'Phase 3 (Days 11–15): Adaptive Mock Interviews & Final Polish',
        ]
      : [
          'Week 1 (Days 1–7): Weak Area Remediation & Foundations',
          'Week 2 (Days 8–14): Coding Patterns, SQL & Company Prep',
          'Week 3 (Days 15–21): Core CS, System Design & Speed Drills',
          'Week 4 (Days 22–28): Advanced Coding & Adaptive Interviews',
          'Final Stretch (Days 29–30): Placement Dress Rehearsal',
        ];

  for (let i = 0; i < selectedDays.length; i += chunkSize) {
    const chunk = selectedDays.slice(i, i + chunkSize);
    const weekNumber = weeks.length + 1;
    const tasks = chunk.map((tpl, idx) => {
      const dayNumber = i + idx + 1;
      return {
        taskId: `d${validDuration}_day${dayNumber}`,
        title: tpl.title,
        day: `Day ${dayNumber}`,
        dayNumber,
        category: tpl.category,
        topic: tpl.topic,
        isWeakAreaTask: Boolean(tpl.isWeakAreaTask),
        difficulty: tpl.difficulty,
        estimatedMinutes: tpl.estimatedMinutes,
        isCompleted: false,
        actionLink: tpl.actionLink,
      };
    });

    weeks.push({
      weekNumber,
      title: phaseTitles[weekNumber - 1] || `Phase ${weekNumber}`,
      theme: weakSubjects.length > 0 && weekNumber === 1
        ? `Prioritizing Weak Areas: ${weakSubjects.slice(0, 3).join(', ')}`
        : `${targetRole} Placement Curriculum`,
      description:
        weekNumber === 1 && weakSubjects.length > 0
          ? `Automatically prioritized around your detected weaker subjects (${weakSubjects.slice(0, 3).join(', ')}) from recent interviews and practice tests.`
          : `Structured daily coding, technical theory, and interview drills for ${targetRole}.`,
      tasks,
    });
  }

  return {
    durationDays: validDuration,
    weakTopicsFocus: weakSubjects.slice(0, 5),
    weeks,
  };
};

// @desc    Get or auto-initialize student's Learning Roadmap
// @route   GET /api/roadmap
// @access  Private
const getRoadmap = async (req, res, next) => {
  try {
    let roadmap = await LearningRoadmap.findOne({ userId: req.user._id });

    if (!roadmap) {
      const profile = await StudentProfile.findOne({ userId: req.user._id });
      const targetRole = profile?.targetRole || 'Full Stack Developer';

      const built = await buildPersonalizedRoadmapWeeks({
        userId: req.user._id,
        targetRole,
        durationDays: 7,
      });

      roadmap = new LearningRoadmap({
        userId: req.user._id,
        targetRole,
        durationDays: built.durationDays,
        weakTopicsFocus: built.weakTopicsFocus,
        weeks: built.weeks,
      });

      roadmap.recalculateProgress();
      await roadmap.save();
    }

    res.status(200).json({
      success: true,
      roadmap,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Generate or regenerate 7-day, 15-day, or 30-day personalized roadmap
// @route   POST /api/roadmap/generate
// @access  Private
const generateRoadmap = async (req, res, next) => {
  try {
    const { targetRole: roleOverride, durationDays = 15 } = req.body;

    const profile = await StudentProfile.findOne({ userId: req.user._id });
    const targetRole = roleOverride || profile?.targetRole || 'Full Stack Developer';

    const built = await buildPersonalizedRoadmapWeeks({
      userId: req.user._id,
      targetRole,
      durationDays,
    });

    let roadmap = await LearningRoadmap.findOne({ userId: req.user._id });

    if (!roadmap) {
      roadmap = new LearningRoadmap({
        userId: req.user._id,
        targetRole,
        durationDays: built.durationDays,
        weakTopicsFocus: built.weakTopicsFocus,
        weeks: built.weeks,
      });
    } else {
      roadmap.targetRole = targetRole;
      roadmap.durationDays = built.durationDays;
      roadmap.weakTopicsFocus = built.weakTopicsFocus;
      roadmap.weeks = built.weeks;
      roadmap.generatedAt = new Date();
      roadmap.lastSyncedAt = new Date();
    }

    roadmap.recalculateProgress();
    await roadmap.save();

    res.status(200).json({
      success: true,
      message: `Personalized ${built.durationDays}-day ${targetRole} roadmap generated successfully`,
      roadmap,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Sync/update pending tasks in roadmap according to latest student progress & weaknesses
// @route   POST /api/roadmap/sync
// @access  Private
const syncRoadmapWithProgress = async (req, res, next) => {
  try {
    const roadmap = await LearningRoadmap.findOne({ userId: req.user._id });
    if (!roadmap) {
      return generateRoadmap(req, res, next);
    }

    const built = await buildPersonalizedRoadmapWeeks({
      userId: req.user._id,
      targetRole: roadmap.targetRole,
      durationDays: roadmap.durationDays || 15,
    });

    // Preserve completed taskIds & completedAt timestamps while refreshing uncompleted tasks
    const completedTaskMap = new Map();
    roadmap.weeks.forEach((w) => {
      w.tasks.forEach((t) => {
        if (t.isCompleted) {
          completedTaskMap.set(t.taskId, t.completedAt || new Date());
        }
      });
    });

    built.weeks.forEach((w) => {
      w.tasks.forEach((t) => {
        if (completedTaskMap.has(t.taskId)) {
          t.isCompleted = true;
          t.completedAt = completedTaskMap.get(t.taskId);
        }
      });
    });

    roadmap.weakTopicsFocus = built.weakTopicsFocus;
    roadmap.weeks = built.weeks;
    roadmap.lastSyncedAt = new Date();
    roadmap.recalculateProgress();
    await roadmap.save();

    res.status(200).json({
      success: true,
      message: 'Roadmap updated with your latest interview & practice progress',
      roadmap,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle roadmap task completion status
// @route   PATCH /api/roadmap/tasks/:taskId
// @access  Private
const toggleTaskCompletion = async (req, res, next) => {
  try {
    const { taskId } = req.params;

    const roadmap = await LearningRoadmap.findOne({ userId: req.user._id });
    if (!roadmap) {
      res.status(404);
      return next(new Error('Learning roadmap not found. Please generate one first.'));
    }

    let foundTask = null;

    for (const week of roadmap.weeks) {
      const task = week.tasks.find((t) => t.taskId === taskId);
      if (task) {
        task.isCompleted = !task.isCompleted;
        task.completedAt = task.isCompleted ? new Date() : null;
        foundTask = task;
        break;
      }
    }

    if (!foundTask) {
      res.status(404);
      return next(new Error(`Task ${taskId} not found in roadmap.`));
    }

    roadmap.recalculateProgress();
    await roadmap.save();

    res.status(200).json({
      success: true,
      message: `Task marked as ${foundTask.isCompleted ? 'completed' : 'pending'}`,
      task: foundTask,
      progressPercentage: roadmap.progressPercentage,
      completedTasks: roadmap.completedTasks,
      totalTasks: roadmap.totalTasks,
      roadmap,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getRoadmap,
  generateRoadmap,
  syncRoadmapWithProgress,
  toggleTaskCompletion,
};
