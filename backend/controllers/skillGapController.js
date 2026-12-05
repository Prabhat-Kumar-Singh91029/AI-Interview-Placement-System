const StudentProfile = require('../models/StudentProfile');
const PracticeAttempt = require('../models/PracticeAttempt');
const CodingSubmission = require('../models/CodingSubmission');

// Detailed Industry Skill Benchmarks for Campus Placements
const ROLE_COMPETENCY_MATRIX = {
  'Full Stack Developer': {
    title: 'Full Stack Web Developer',
    description: 'Builds end-to-end web applications with modern frontend, backend services, and database management.',
    expectedSkills: [
      { name: 'JavaScript', priority: 'Critical', category: 'Language', description: 'ES6+, Async/Await, Closures, Event Loop' },
      { name: 'React', priority: 'Critical', category: 'Frontend', description: 'Hooks, State Management, Component Lifecycle, Virtual DOM' },
      { name: 'Node.js', priority: 'Critical', category: 'Backend', description: 'Event-driven I/O, Express routing, Middleware' },
      { name: 'Express.js', priority: 'Critical', category: 'Backend', description: 'REST APIs, Routing, Error handling, Auth integration' },
      { name: 'MongoDB', priority: 'High', category: 'Database', description: 'Document schemas, Aggregations, Mongoose modeling' },
      { name: 'SQL', priority: 'High', category: 'Database', description: 'Joins, Normalization, Indexing, Transactions' },
      { name: 'Git', priority: 'High', category: 'Tools', description: 'Branching, PRs, Merge conflicts, Git flow' },
      { name: 'REST API', priority: 'High', category: 'Architecture', description: 'Status codes, Idempotency, JWT Authentication' },
      { name: 'HTML & CSS', priority: 'High', category: 'Frontend', description: 'Flexbox, Grid, Responsive UI design' },
      { name: 'Docker', priority: 'Medium', category: 'DevOps', description: 'Containerization, Dockerfile, basic Compose' },
      { name: 'System Design', priority: 'Medium', category: 'Architecture', description: 'Caching, Load balancing, Scalability basics' },
    ],
    recommendedProjects: [
      'Full-Stack E-commerce or Marketplace with payment simulation & role-based auth',
      'Real-time Collaboration / Messaging Platform with WebSockets',
      'Task / Project Management Board with drag-and-drop & analytics',
    ],
    interviewFocusAreas: ['React Lifecycle & State', 'Async JavaScript & Event Loop', 'Database Schema Design', 'REST API Best Practices'],
  },
  'MERN Developer': {
    title: 'MERN Stack Developer',
    description: 'Specializes in MongoDB, Express.js, React.js, and Node.js enterprise web solutions.',
    expectedSkills: [
      { name: 'JavaScript', priority: 'Critical', category: 'Language', description: 'Modern ECMAScript, Promises, Functional patterns' },
      { name: 'React', priority: 'Critical', category: 'Frontend', description: 'Custom Hooks, Context API, Redux/Zustand' },
      { name: 'Node.js', priority: 'Critical', category: 'Backend', description: 'HTTP server, File streams, Middleware patterns' },
      { name: 'Express.js', priority: 'Critical', category: 'Backend', description: 'MVC architecture, Controller patterns, Validation' },
      { name: 'MongoDB', priority: 'Critical', category: 'Database', description: 'Mongoose ODM, Indexing, Data validation' },
      { name: 'REST API', priority: 'High', category: 'Architecture', description: 'CRUD endpoints, JWT tokens, CORS security' },
      { name: 'Git', priority: 'High', category: 'Tools', description: 'Version control, Repo management' },
      { name: 'Tailwind CSS', priority: 'Medium', category: 'Frontend', description: 'Utility-first modern styling' },
    ],
    recommendedProjects: [
      'SaaS Dashboard with JWT Auth, Mongoose aggregation pipelines, and Charting',
      'AI-Powered Content / Placement Preparation Web Application',
    ],
    interviewFocusAreas: ['State Management', 'JWT & Auth Flow', 'Mongoose Schema Design', 'Performance Optimization'],
  },
  'Frontend Developer': {
    title: 'Frontend Engineer',
    description: 'Crafts responsive, accessible, high-performance web user interfaces.',
    expectedSkills: [
      { name: 'JavaScript', priority: 'Critical', category: 'Language', description: 'DOM manipulation, Prototype, ESNext features' },
      { name: 'React', priority: 'Critical', category: 'Frontend', description: 'Components, Hooks, State, Performance profiling' },
      { name: 'HTML', priority: 'Critical', category: 'Frontend', description: 'Semantic HTML5, Web Accessibility (a11y)' },
      { name: 'CSS', priority: 'Critical', category: 'Frontend', description: 'Modern CSS, Flexbox, Grid, Animations, Responsive layouts' },
      { name: 'TypeScript', priority: 'High', category: 'Language', description: 'Types, Interfaces, Generics, Component typing' },
      { name: 'Tailwind CSS', priority: 'High', category: 'Frontend', description: 'Responsive design tokens, Utility classes' },
      { name: 'Redux', priority: 'High', category: 'Frontend', description: 'Centralized state, Redux Toolkit, Middleware' },
      { name: 'Git', priority: 'High', category: 'Tools', description: 'Branch management, Git workflow' },
      { name: 'Web Performance', priority: 'Medium', category: 'Frontend', description: 'Lighthouse, Code splitting, Lazy loading' },
    ],
    recommendedProjects: [
      'Interactive Analytics Dashboard with Recharts and theme switching',
      'High-performance Component Library / Design System Showcase',
    ],
    interviewFocusAreas: ['DOM & Virtual DOM', 'CSS Box Model & Flexbox', 'React Hooks deep-dive', 'Web Accessibility & Core Web Vitals'],
  },
  'Backend Developer': {
    title: 'Backend Engineer',
    description: 'Develops robust APIs, microservices, database schemas, and background worker jobs.',
    expectedSkills: [
      { name: 'Node.js', priority: 'Critical', category: 'Backend', description: 'Runtime, Event Loop, Asynchronous programming' },
      { name: 'Express.js', priority: 'Critical', category: 'Backend', description: 'Middleware pipelines, Router, Error handling' },
      { name: 'SQL', priority: 'Critical', category: 'Database', description: 'Complex Joins, ACID properties, Index optimization' },
      { name: 'MongoDB', priority: 'High', category: 'Database', description: 'NoSQL document modeling, Aggregation pipeline' },
      { name: 'REST API', priority: 'Critical', category: 'Architecture', description: 'API contract design, HTTP status codes, Idempotence' },
      { name: 'Authentication', priority: 'Critical', category: 'Security', description: 'JWT, bcrypt password hashing, RBAC' },
      { name: 'Docker', priority: 'High', category: 'DevOps', description: 'Containers, Volumes, Network configurations' },
      { name: 'Postman', priority: 'High', category: 'Testing', description: 'API collection tests, Environment variables' },
      { name: 'System Design', priority: 'High', category: 'Architecture', description: 'Caching (Redis), Rate limiting, Load balancing' },
    ],
    recommendedProjects: [
      'Multi-tenant REST API with Rate Limiting, JWT RBAC, and automated Swagger/Postman docs',
      'Background Task Processor with Queue worker & Redis cache',
    ],
    interviewFocusAreas: ['Database Indexing & Query Tuning', 'API Security & Auth', 'Concurrency & Event Loop', 'System Design fundamentals'],
  },
  'Java Developer': {
    title: 'Java Enterprise Developer',
    description: 'Builds enterprise-grade backends and microservices with Java and the Spring ecosystem.',
    expectedSkills: [
      { name: 'Java', priority: 'Critical', category: 'Language', description: 'OOP concepts, Collections framework, Multithreading, Streams API' },
      { name: 'Spring Boot', priority: 'Critical', category: 'Framework', description: 'Dependency Injection, Spring MVC, Spring Data JPA' },
      { name: 'OOP', priority: 'Critical', category: 'Core CS', description: 'Polymorphism, Inheritance, Encapsulation, Abstraction, SOLID' },
      { name: 'SQL', priority: 'Critical', category: 'Database', description: 'Relational DB concepts, Stored procedures, Joins' },
      { name: 'DBMS', priority: 'Critical', category: 'Core CS', description: 'Normalization, Transactions, Concurrency control' },
      { name: 'REST API', priority: 'High', category: 'Architecture', description: 'REST controllers, Exception handling' },
      { name: 'Maven', priority: 'High', category: 'Tools', description: 'Build management, Dependency resolution' },
      { name: 'Data Structures', priority: 'Critical', category: 'Core CS', description: 'Arrays, Linked Lists, Trees, HashMaps, Graphs' },
      { name: 'Hibernate', priority: 'High', category: 'ORM', description: 'Entity mappings, HQL, Lazy vs Eager loading' },
    ],
    recommendedProjects: [
      'Banking / Transaction Processing Engine with Spring Boot & PostgreSQL',
      'College Placement Portal with Role-Based Access Control and JPA Auditing',
    ],
    interviewFocusAreas: ['Java Memory Model & Garbage Collection', 'Spring Bean Lifecycle', 'Multithreading & Synchronization', 'DSA Problem Solving'],
  },
  'Python Developer': {
    title: 'Python Developer / Engineer',
    description: 'Develops backend services, data pipelines, automation scripts, and API backends.',
    expectedSkills: [
      { name: 'Python', priority: 'Critical', category: 'Language', description: 'Data structures, List comprehensions, OOP, Decorators, Generators' },
      { name: 'Django', priority: 'High', category: 'Framework', description: 'MTV architecture, ORM, Admin, Authentication' },
      { name: 'Flask', priority: 'High', category: 'Framework', description: 'Lightweight REST APIs, Blueprints' },
      { name: 'SQL', priority: 'Critical', category: 'Database', description: 'Queries, Relational design, Indexing' },
      { name: 'Data Structures', priority: 'Critical', category: 'Core CS', description: 'Algorithms, Search, Sort, Trees, Graphs' },
      { name: 'REST API', priority: 'High', category: 'Architecture', description: 'API serialization, HTTP handling' },
      { name: 'Git', priority: 'High', category: 'Tools', description: 'Version control and collaboration' },
    ],
    recommendedProjects: [
      'Django / FastAPI REST Service with Token Auth & PostgreSQL backend',
      'Web Scraping & Data Extraction Pipeline with automated reporting',
    ],
    interviewFocusAreas: ['Python Memory & GIL', 'Django/Flask Request Cycle', 'SQL Query Optimization', 'Algorithmic Problem Solving'],
  },
  'Software Engineer': {
    title: 'Software Engineer (General SDE)',
    description: 'Focuses on strong Data Structures, Algorithms, Computer Science fundamentals, and modular software engineering.',
    expectedSkills: [
      { name: 'Data Structures', priority: 'Critical', category: 'Core CS', description: 'Arrays, Strings, Linked Lists, Stacks, Queues, Trees, Heaps, Graphs' },
      { name: 'Algorithms', priority: 'Critical', category: 'Core CS', description: 'Binary Search, Two Pointers, Dynamic Programming, Greedy, Backtracking' },
      { name: 'OOP', priority: 'Critical', category: 'Core CS', description: 'Object-Oriented Design, Design Patterns (Singleton, Factory, Observer)' },
      { name: 'DBMS', priority: 'Critical', category: 'Core CS', description: 'ACID, Normalization (1NF to BCNF), Indexing, SQL queries' },
      { name: 'Operating System', priority: 'Critical', category: 'Core CS', description: 'Process vs Thread, Scheduling, Deadlocks, Virtual Memory' },
      { name: 'Computer Networks', priority: 'High', category: 'Core CS', description: 'OSI 7 Layers, TCP/IP, DNS, HTTP/HTTPS, Subnetting' },
      { name: 'Git', priority: 'High', category: 'Tools', description: 'Version control, Branching workflows' },
      { name: 'Java or C++ or Python', priority: 'Critical', category: 'Language', description: 'Proficiency in at least one object-oriented language' },
    ],
    recommendedProjects: [
      'Full-Stack CRUD Application demonstrating Clean Architecture and Unit Tests',
      'Algorithmic Visualizer or Multi-threaded Simulation Tool',
    ],
    interviewFocusAreas: ['Time & Space Complexity Analysis', 'Core CS Fundamentals (OS/DBMS/CN)', 'Live Coding on LeetCode/HackerRank style problems'],
  },
  'Data Analyst': {
    title: 'Data Analyst / Associate BI',
    description: 'Analyzes business data, builds automated reporting dashboards, and extracts actionable insights.',
    expectedSkills: [
      { name: 'SQL', priority: 'Critical', category: 'Database', description: 'Aggregations, Window functions, CTEs, Subqueries, Joins' },
      { name: 'Python', priority: 'Critical', category: 'Language', description: 'Data structures, Functions, Pandas, NumPy' },
      { name: 'Data Visualization', priority: 'Critical', category: 'Analytics', description: 'Charts, Dashboards, Insights storytelling' },
      { name: 'Excel', priority: 'High', category: 'Analytics', description: 'VLOOKUP/XLOOKUP, Pivot tables, Summary statistics' },
      { name: 'Statistics', priority: 'High', category: 'Math', description: 'Descriptive stats, Probability distributions, Hypothesis testing' },
      { name: 'PowerBI or Tableau', priority: 'Medium', category: 'BI Tools', description: 'Interactive dashboard reports' },
      { name: 'Git', priority: 'High', category: 'Tools', description: 'Version control for analysis scripts and notebooks' },
    ],
    recommendedProjects: [
      'End-to-End Exploratory Data Analysis (EDA) of Campus Placements with interactive charts',
      'Automated SQL Business Reporting Dashboard with Window Functions',
    ],
    interviewFocusAreas: ['Complex SQL Queries (Window functions & Joins)', 'Pandas DataFrame manipulation', 'Business Problem Solving & Metrics'],
  },
};

// @desc    Perform comprehensive AI Skill Gap Analysis
// @route   POST /api/skills/gap-analysis
// @access  Private
const analyzeSkillGap = async (req, res, next) => {
  try {
    const { targetRole: roleOverride, saveToProfile } = req.body;

    const profile = await StudentProfile.findOne({ userId: req.user._id });
    if (!profile) {
      res.status(404);
      return next(new Error('Student profile not found.'));
    }

    const targetRole = roleOverride || profile.targetRole || 'Full Stack Developer';
    const benchmark = ROLE_COMPETENCY_MATRIX[targetRole] || ROLE_COMPETENCY_MATRIX['Full Stack Developer'];

    // Collect all student skills from profile and resume
    const userSkillsSet = new Set(
      [
        ...(profile.skills || []),
        ...(profile.programmingLanguages || []),
        ...(profile.webTechnologies || []),
        ...(profile.databaseTechnologies || []),
        ...(profile.resume?.parsedSkills || []),
      ].map((s) => s.trim().toLowerCase())
    );

    // Also fetch accepted coding submissions to prove language proficiency
    const acceptedSubmissions = await CodingSubmission.find({
      userId: req.user._id,
      status: 'Accepted',
    }).select('language');

    acceptedSubmissions.forEach((sub) => {
      userSkillsSet.add(sub.language.toLowerCase());
    });

    const matchedSkills = [];
    const missingCriticalSkills = [];
    const missingRecommendedSkills = [];
    const recommendations = [];

    benchmark.expectedSkills.forEach((skillItem) => {
      const isMatched = userSkillsSet.has(skillItem.name.toLowerCase()) ||
        Array.from(userSkillsSet).some((s) => s.includes(skillItem.name.toLowerCase()));

      if (isMatched) {
        matchedSkills.push({
          ...skillItem,
          status: 'Mastered / Acquired',
        });
      } else {
        if (skillItem.priority === 'Critical') {
          missingCriticalSkills.push(skillItem);
        } else {
          missingRecommendedSkills.push(skillItem);
        }

        recommendations.push({
          skill: skillItem.name,
          category: skillItem.category,
          priority: skillItem.priority,
          reason: `Required for ${targetRole} placement interviews`,
          actionItem: `Practice ${skillItem.name} fundamentals and solve 5+ targeted questions.`,
        });
      }
    });

    const totalSkills = benchmark.expectedSkills.length;
    const matchPercentage = totalSkills > 0 ? Math.round((matchedSkills.length / totalSkills) * 100) : 0;

    // Build Strengths and Weaknesses
    const strengths = [];
    if (matchedSkills.length > 0) {
      strengths.push(`Solid foundation in ${matchedSkills.slice(0, 3).map((s) => s.name).join(', ')}.`);
    }
    if (matchedSkills.length >= Math.ceil(totalSkills * 0.6)) {
      strengths.push(`Covers over 60% of the industry benchmark for ${targetRole}.`);
    } else {
      strengths.push('Early preparation stage: Great opportunity to focus on critical placement topics.');
    }

    const weaknesses = [];
    if (missingCriticalSkills.length > 0) {
      weaknesses.push(`Missing high-priority core competencies: ${missingCriticalSkills.map((s) => s.name).join(', ')}.`);
    }
    if (missingRecommendedSkills.length > 0) {
      weaknesses.push(`Recommended secondary skills needed: ${missingRecommendedSkills.slice(0, 3).map((s) => s.name).join(', ')}.`);
    }

    // Step-by-Step Personalized Action Plan
    const actionPlan = [
      {
        step: 1,
        title: 'Core Fundamentals & Critical Gaps',
        timeline: 'Week 1 - 2',
        focus: missingCriticalSkills.length > 0
          ? `Master essential prerequisites: ${missingCriticalSkills.slice(0, 3).map((s) => s.name).join(', ')}`
          : 'Strengthen core Data Structures & Algorithms complexity analysis',
        status: missingCriticalSkills.length === 0 ? 'Completed' : 'High Priority',
      },
      {
        step: 2,
        title: 'Targeted Practice & Coding Challenges',
        timeline: 'Week 3 - 4',
        focus: `Solve Intermediate coding problems in ${benchmark.expectedSkills[0]?.name || 'Java / Python / JS'} and take weekly topic quizzes`,
        status: 'In Progress',
      },
      {
        step: 3,
        title: 'Portfolio Project & Resume Alignment',
        timeline: 'Week 5',
        focus: `Build one full project featuring: ${benchmark.recommendedProjects[0]} and update your PDF resume`,
        status: 'Upcoming',
      },
      {
        step: 4,
        title: 'Simulated AI Mock Interviews',
        timeline: 'Week 6',
        focus: `Complete 2 Technical and 1 HR mock interviews focusing on: ${benchmark.interviewFocusAreas.slice(0, 2).join(' & ')}`,
        status: 'Upcoming',
      },
    ];

    // Optionally update user profile targetRole
    if (saveToProfile && roleOverride && roleOverride !== profile.targetRole) {
      profile.targetRole = roleOverride;
      await profile.save();
    }

    res.status(200).json({
      success: true,
      analysis: {
        targetRole,
        roleTitle: benchmark.title,
        roleDescription: benchmark.description,
        matchScore: matchPercentage,
        totalRequiredSkills: totalSkills,
        matchedCount: matchedSkills.length,
        missingCount: missingCriticalSkills.length + missingRecommendedSkills.length,
        matchedSkills,
        missingCriticalSkills,
        missingRecommendedSkills,
        strengths,
        weaknesses,
        recommendations,
        actionPlan,
        interviewFocusAreas: benchmark.interviewFocusAreas,
        recommendedProjects: benchmark.recommendedProjects,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all role benchmarks list
// @route   GET /api/skills/roles
// @access  Private
const getAvailableRoles = (req, res) => {
  const roles = Object.keys(ROLE_COMPETENCY_MATRIX).map((key) => ({
    key,
    title: ROLE_COMPETENCY_MATRIX[key].title,
    description: ROLE_COMPETENCY_MATRIX[key].description,
    skillCount: ROLE_COMPETENCY_MATRIX[key].expectedSkills.length,
  }));

  res.status(200).json({
    success: true,
    roles,
  });
};

module.exports = {
  ROLE_COMPETENCY_MATRIX,
  analyzeSkillGap,
  getAvailableRoles,
};
