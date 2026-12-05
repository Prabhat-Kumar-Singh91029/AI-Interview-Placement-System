const https = require('https');
const {
  generateQuestionPrompt,
  generateAdaptiveFollowUpPrompt,
  evaluateInterviewAnswerPrompt,
  generateInterviewReportPrompt,
  generateLearningRecommendationPrompt,
} = require('../utils/aiPrompts');

/**
 * Utility to make native HTTPS requests to Google Gemini REST API
 */
const callGeminiAPI = async (promptText) => {
  const apiKey = process.env.AI_API_KEY;
  if (!apiKey || apiKey.trim() === '' || apiKey.includes('your_ai_key')) {
    throw new Error('NO_API_KEY_CONFIGURED');
  }

  const payload = JSON.stringify({
    contents: [
      {
        parts: [{ text: promptText }],
      },
    ],
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 1200,
    },
  });

  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'generativelanguage.googleapis.com',
      path: `/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload),
      },
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          if (parsed.error) {
            return reject(new Error(parsed.error.message || 'Gemini API Error'));
          }
          const text = parsed.candidates?.[0]?.content?.parts?.[0]?.text;
          if (!text) {
            return reject(new Error('Empty candidate response from Gemini API'));
          }
          resolve(text);
        } catch (err) {
          reject(err);
        }
      });
    });

    req.on('error', (e) => {
      reject(e);
    });

    req.write(payload);
    req.end();
  });
};

/**
 * Strips markdown code-blocks (```json ... ```) and parses JSON cleanly
 */
const cleanAndParseJSON = (rawText) => {
  if (!rawText) return null;
  let cleaned = rawText.trim();
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.replace(/^```json/, '').replace(/```$/, '').trim();
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```/, '').replace(/```$/, '').trim();
  }
  return JSON.parse(cleaned);
};

// ================= RICH ROLE-AWARE & DIFFICULTY-TIERED FALLBACK QUESTION BANK =================
const ROLE_ADAPTIVE_BANK = {
  'Java Developer': {
    Easy: [
      {
        question: 'What is the difference between JDK, JRE, and JVM in Java, and why is Java called platform-independent?',
        topic: 'Java',
        expectedAnswer: 'JVM executes bytecode, JRE provides JVM plus core libraries to run programs, and JDK includes JRE plus compiler/tools to develop apps. Bytecode runs on any OS with a JVM ("Write Once, Run Anywhere").',
        keywords: ['JVM', 'JRE', 'JDK', 'Bytecode', 'Platform-independent'],
      },
      {
        question: 'Explain the difference between `==` and `.equals()` in Java with a String example.',
        topic: 'Java',
        expectedAnswer: '`==` compares memory references (object addresses), whereas `.equals()` compares logical content/values when overridden (as in String). String literals share the String Pool, while `new String()` creates a new heap object.',
        keywords: ['Reference comparison', 'Content comparison', 'String Pool', 'Heap', 'equals()'],
      },
    ],
    Medium: [
      {
        question: 'Explain the four pillars of OOP in Java and differentiate between Method Overloading and Method Overriding.',
        topic: 'OOP',
        expectedAnswer: 'Encapsulation, Abstraction, Inheritance, Polymorphism. Overloading is compile-time polymorphism (same name, different parameters in same class). Overriding is runtime polymorphism (subclass redefines parent method with same signature).',
        keywords: ['Encapsulation', 'Abstraction', 'Inheritance', 'Polymorphism', 'Compile-time vs Runtime'],
      },
      {
        question: 'How does HashMap work internally in Java 8+, and what happens during hash collisions?',
        topic: 'DSA',
        expectedAnswer: 'HashMap uses an array of buckets (nodes). hashCode() determines bucket index; equals() resolves key matches. On collisions, nodes form a linked list, which converts into a balanced Red-Black Tree when bucket size exceeds TREEIFY_THRESHOLD (8).',
        keywords: ['hashCode()', 'equals()', 'Bucket', 'Collision', 'Red-Black Tree'],
      },
    ],
    Hard: [
      {
        question: 'How does Java manage memory across Heap and Stack, and how do you prevent memory leaks and thread synchronization deadlocks?',
        topic: 'Java',
        expectedAnswer: 'Stack stores method frames and local primitives; Heap stores objects managed by Garbage Collector (Young/Old Gen). Memory leaks happen via static references or unclosed resources. Deadlocks are prevented using lock ordering, timeouts (ReentrantLock.tryLock), or concurrent collections.',
        keywords: ['Heap vs Stack', 'Garbage Collection', 'Synchronization', 'Deadlock prevention', 'ReentrantLock'],
      },
      {
        question: 'Compare `INNER JOIN`, `LEFT JOIN`, and database indexing trade-offs in a high-traffic Spring Boot application.',
        topic: 'SQL',
        expectedAnswer: 'INNER JOIN returns matching rows; LEFT JOIN retains all left rows plus matches. Indexes (B-Tree) speed up SELECT WHERE/JOIN queries from O(N) to O(log N), but slow down INSERT/UPDATE/DELETE and consume disk space.',
        keywords: ['INNER JOIN', 'LEFT JOIN', 'B-Tree Index', 'Read vs Write trade-off', 'Query Optimization'],
      },
    ],
  },
  'MERN Developer': {
    Easy: [
      {
        question: 'What is the Virtual DOM in React, and how does it improve UI rendering performance?',
        topic: 'React',
        expectedAnswer: 'Virtual DOM is a lightweight in-memory JS representation of the real DOM. React diffs the previous and updated Virtual DOM trees (reconciliation) and batches only minimal required updates to the real DOM.',
        keywords: ['Virtual DOM', 'Reconciliation', 'Diffing', 'Real DOM', 'Batch updates'],
      },
      {
        question: 'Explain the difference between `var`, `let`, and `const` in JavaScript including hoisting and scope.',
        topic: 'JavaScript',
        expectedAnswer: 'var is function-scoped and hoisted initialized as undefined. let and const are block-scoped, hoisted into the Temporal Dead Zone (TDZ), and const prevents reassignment of the binding.',
        keywords: ['Block scope', 'Function scope', 'Hoisting', 'Temporal Dead Zone', 'Immutability'],
      },
    ],
    Medium: [
      {
        question: 'Explain how Node.js handles concurrent requests on a single thread using the Event Loop and libuv.',
        topic: 'Node.js',
        expectedAnswer: 'Node delegates non-blocking I/O operations to the OS kernel or libuv thread pool while the main V8 thread continues processing. Completed callbacks move to Event Loop phases and Microtask queues (Promises/nextTick) run before the next macrotask.',
        keywords: ['Event Loop', 'libuv', 'Non-blocking I/O', 'Microtasks', 'Macrotasks'],
      },
      {
        question: 'What are MongoDB Indexes and Aggregation Pipelines, and when would you reference vs embed documents?',
        topic: 'MongoDB',
        expectedAnswer: 'Indexes use B-Tree structures to accelerate queries at the cost of write overhead. Aggregation pipelines process documents through stages ($match, $group, $lookup). Embed for 1-to-few tightly coupled data; reference for 1-to-many or independently queried entities.',
        keywords: ['B-Tree Index', 'Aggregation Pipeline', 'Embedding vs Referencing', '$match', '$lookup'],
      },
    ],
    Hard: [
      {
        question: 'How would you design secure JWT authentication with Refresh Tokens, CORS protection, and prevent unnecessary React re-renders in a large MERN app?',
        topic: 'React',
        expectedAnswer: 'Use short-lived Access Tokens in memory/HTTP-only cookies with Refresh Token rotation and revocation list. Restrict CORS origins. Prevent React re-renders via React.memo, useCallback/useMemo, code splitting, and localized state.',
        keywords: ['HTTP-only cookies', 'Refresh Token Rotation', 'React.memo', 'useCallback', 'Code Splitting'],
      },
    ],
  },
  'Python Developer': {
    Easy: [
      {
        question: 'Differentiate between Lists, Tuples, Sets, and Dictionaries in Python along with their mutability and lookup complexity.',
        topic: 'Python',
        expectedAnswer: 'Lists are ordered/mutable (O(N) lookup). Tuples are ordered/immutable. Sets store unique unordered elements (O(1) hash lookup). Dictionaries store key-value pairs (O(1) average lookup).',
        keywords: ['Mutable vs Immutable', 'Hash table', 'O(1) lookup', 'Tuple', 'Dictionary'],
      },
    ],
    Medium: [
      {
        question: 'What are Decorators and Generators in Python, and how do Generators save memory?',
        topic: 'Python',
        expectedAnswer: 'Decorators wrap functions to extend behavior without modifying source code. Generators use `yield` to produce items lazily one at a time instead of storing an entire list in memory (O(1) space).',
        keywords: ['yield', 'Lazy evaluation', 'Higher-order function', 'Closure', 'Memory efficiency'],
      },
    ],
    Hard: [
      {
        question: 'Explain Python’s Global Interpreter Lock (GIL) and compare multithreading vs multiprocessing for CPU-bound and I/O-bound workloads.',
        topic: 'Python',
        expectedAnswer: 'GIL allows only one thread to execute Python bytecode at a time per process. Use threading/asyncio for I/O-bound tasks (network/DB wait), and multiprocessing for CPU-bound tasks to bypass the GIL across CPU cores.',
        keywords: ['GIL', 'I/O-bound', 'CPU-bound', 'Multiprocessing', 'Asyncio'],
      },
    ],
  },
  'Data Analyst': {
    Easy: [
      {
        question: 'What is the difference between `WHERE` and `HAVING` clauses in SQL?',
        topic: 'SQL',
        expectedAnswer: 'WHERE filters individual rows before grouping (cannot use aggregate functions). HAVING filters grouped records after GROUP BY and works with aggregates like COUNT(), SUM(), AVG().',
        keywords: ['WHERE', 'HAVING', 'GROUP BY', 'Aggregate functions', 'Row vs Group filter'],
      },
    ],
    Medium: [
      {
        question: 'Explain SQL Window Functions (`ROW_NUMBER()`, `RANK()`, `DENSE_RANK()`) with a practical scenario.',
        topic: 'SQL',
        expectedAnswer: 'Window functions compute calculations across a set of table rows related to the current row without collapsing rows like GROUP BY. ROW_NUMBER assigns unique sequential numbers; RANK leaves gaps on ties; DENSE_RANK does not leave gaps.',
        keywords: ['OVER()', 'PARTITION BY', 'ROW_NUMBER', 'RANK vs DENSE_RANK', 'Analytical queries'],
      },
    ],
    Hard: [
      {
        question: 'How do you handle missing data, outliers, and class imbalance during an Exploratory Data Analysis (EDA) pipeline in Pandas?',
        topic: 'DSA',
        expectedAnswer: 'Assess missingness (MCAR/MAR); impute with median/mode or domain rules, or drop if >50% missing. Detect outliers via IQR or Z-score and cap/transform rather than blindly dropping. Handle imbalance with stratified sampling or SMOTE.',
        keywords: ['Imputation', 'IQR / Z-score', 'Missingness', 'Stratified sampling', 'EDA'],
      },
    ],
  },
  HR: {
    Easy: [
      {
        question: 'Tell me about yourself and why you chose your target engineering career path.',
        topic: 'HR',
        expectedAnswer: 'Present-Past-Future pitch: current academic/project background, key technical milestones & internships, and why your skills align with this engineering role.',
        keywords: ['Present-Past-Future', 'Projects', 'Technical alignment', 'Motivation'],
      },
    ],
    Medium: [
      {
        question: 'Describe a difficult bug or team conflict you faced during a project and how you resolved it.',
        topic: 'HR',
        expectedAnswer: 'Use the STAR Method: Situation (context), Task (your responsibility), Action (collaborative debugging/communication steps taken), Result (measurable positive outcome).',
        keywords: ['STAR Method', 'Situation', 'Task', 'Action', 'Result', 'Collaboration'],
      },
    ],
    Hard: [
      {
        question: 'Suppose you disagree with a senior engineer’s architectural decision right before a tight release deadline. How do you handle it?',
        topic: 'HR',
        expectedAnswer: 'Stay respectful and data-driven. Prepare a concise pros/cons comparison focusing on risk, maintainability, and timeline; discuss privately first; commit cleanly once a team consensus is reached.',
        keywords: ['Data-driven', 'Disagree and commit', 'Risk assessment', 'Constructive communication'],
      },
    ],
  },
};

const getBankForRoleAndDifficulty = (targetRole, category, difficulty) => {
  if (category === 'HR') {
    return ROLE_ADAPTIVE_BANK.HR[difficulty] || ROLE_ADAPTIVE_BANK.HR.Medium;
  }
  const roleBank =
    ROLE_ADAPTIVE_BANK[targetRole] ||
    (targetRole?.includes('Java') ? ROLE_ADAPTIVE_BANK['Java Developer'] : null) ||
    (targetRole?.includes('Python') ? ROLE_ADAPTIVE_BANK['Python Developer'] : null) ||
    (targetRole?.includes('Data') ? ROLE_ADAPTIVE_BANK['Data Analyst'] : null) ||
    ROLE_ADAPTIVE_BANK['MERN Developer'];

  return roleBank[difficulty] || roleBank.Medium;
};

/**
 * Generates an improved interview-ready answer & beginner-friendly breakdown when offline
 */
const buildSmartImprovementFallback = ({ question, studentAnswer, expectedAnswer, targetRole, topic }) => {
  const cleanExpected = expectedAnswer || `A clear definition of ${topic || 'the concept'}, how it works internally, a practical example, and its real-world trade-offs.`;
  const lowerStudent = (studentAnswer || '').toLowerCase();

  // Extract keywords from expectedAnswer or topic
  const candidateKeywords = [];
  const keywordSeeds = [
    'JVM', 'JRE', 'JDK', 'Virtual DOM', 'Event Loop', 'libuv', 'B-Tree', 'Index',
    'Polymorphism', 'Encapsulation', 'Inheritance', 'Abstraction', 'HashMap', 'Collision',
    'Time Complexity', 'Space Complexity', 'O(1)', 'O(log N)', 'O(N)', 'STAR Method',
    'Edge Cases', 'Middleware', 'REST API', 'SQL', 'JOIN', 'ACID', 'Closure', 'Hoisting',
    'Async/Await', 'Promises', 'Garbage Collection', 'Deadlock', 'Memory', 'Scalability',
  ];

  keywordSeeds.forEach((kw) => {
    if (cleanExpected.toLowerCase().includes(kw.toLowerCase()) || (question || '').toLowerCase().includes(kw.toLowerCase())) {
      candidateKeywords.push(kw);
    }
  });

  if (candidateKeywords.length < 3) {
    candidateKeywords.push(topic || 'Core Concept', 'Time/Space Complexity', 'Practical Example', 'Edge Cases');
  }

  const missingPoints = [];
  if (!lowerStudent.includes('example') && !lowerStudent.includes('for instance') && !lowerStudent.includes('e.g')) {
    missingPoints.push('A concrete code or real-world project example demonstrating the concept.');
  }
  if (!lowerStudent.includes('complexity') && !lowerStudent.includes('performance') && !lowerStudent.includes('trade-off') && !lowerStudent.includes('memory')) {
    missingPoints.push('Performance impact, time/space complexity, or architectural trade-offs.');
  }
  if (studentAnswer.trim().split(/\s+/).length < 30) {
    missingPoints.push(`Key conceptual specifics expected: ${cleanExpected}`);
  }
  if (missingPoints.length === 0) {
    missingPoints.push('Could briefly mention boundary/edge-case handling to make the answer 10/10.');
  }

  const improvedAnswer = `${cleanExpected} In a real ${targetRole || 'software engineering'} project, for example, applying this carefully improves reliability and performance while avoiding edge-case bugs such as invalid inputs or unnecessary overhead.`;

  const whyBetter =
    'In campus placements, interviewers look for a structured 3-part answer: (1) crisp definition, (2) internal working or key differences, and (3) a quick practical example or trade-off. The improved version covers all three clearly without filler words.';

  return {
    missingPoints,
    improvedAnswer,
    whyBetter,
    importantKeywords: [...new Set(candidateKeywords)].slice(0, 5),
  };
};

const evaluateAnswerFallback = ({ question, studentAnswer, expectedAnswer, targetRole, topic }) => {
  const words = (studentAnswer || '').trim().split(/\s+/).filter(Boolean);
  const length = words.length;
  const lowerAnswer = (studentAnswer || '').toLowerCase();

  let score = 3;
  const strengths = [];
  const weaknesses = [];

  if (length >= 45) {
    score += 3;
    strengths.push('Provided a thorough, well-elaborated explanation.');
  } else if (length >= 20) {
    score += 2;
    strengths.push('Gave a concise, direct response.');
  } else if (length >= 8) {
    score += 1;
    weaknesses.push('Answer is brief — expand with internal working details.');
  } else {
    weaknesses.push('Answer is too short to evaluate full understanding.');
  }

  // Overlap check against expectedAnswer key terms
  const expectedWords = (expectedAnswer || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4);

  const uniqueExpected = [...new Set(expectedWords)];
  const matchedExpected = uniqueExpected.filter((w) => lowerAnswer.includes(w));
  const overlapRatio = uniqueExpected.length > 0 ? matchedExpected.length / Math.min(uniqueExpected.length, 10) : 0.4;

  if (overlapRatio >= 0.4) {
    score += 3;
    strengths.push('Accurately hit key technical concepts expected by the interviewer.');
  } else if (overlapRatio >= 0.18) {
    score += 2;
    strengths.push('Demonstrated partial awareness of core terminology.');
    weaknesses.push('Some essential technical points from the expected solution were missed.');
  } else {
    weaknesses.push('Core conceptual keywords were missing or inaccurate.');
  }

  // Reasoning / Problem solving markers
  const reasoningMarkers = ['because', 'therefore', 'for example', 'trade-off', 'complexity', 'o(', 'edge case', 'performance', 'memory', 'however', 'situation', 'result'];
  const reasoningHits = reasoningMarkers.filter((kw) => lowerAnswer.includes(kw));

  let problemSolving = Math.min(10, Math.max(3, score + (reasoningHits.length >= 2 ? 1 : -1)));
  if (reasoningHits.length >= 2) {
    score += 1;
    strengths.push('Strong problem-solving reasoning with examples or cause-and-effect framing.');
  } else {
    weaknesses.push('Include reasoning ("because..."), complexity, or a real-world example.');
  }

  score = Math.min(Math.max(score, 2), 10);

  let answerStatus = 'Partially Correct';
  if (score >= 8) answerStatus = 'Correct';
  else if (score <= 4) answerStatus = 'Incorrect';

  const smartImprovement = buildSmartImprovementFallback({
    question,
    studentAnswer,
    expectedAnswer,
    targetRole,
    topic,
  });

  return {
    score,
    correctness: score,
    problemSolving,
    relevance: Math.min(score + 1, 10),
    clarity: length >= 15 ? Math.min(score + 1, 10) : Math.max(score - 1, 3),
    completeness: Math.max(score - (smartImprovement.missingPoints.length > 1 ? 1 : 0), 3),
    answerStatus,
    strengths: strengths.length ? strengths : ['Attempted to address the question directly.'],
    weaknesses: weaknesses.length ? weaknesses : ['Could include deeper production trade-offs.'],
    feedback:
      answerStatus === 'Correct'
        ? `Strong ${targetRole} answer! You explained the core mechanics clearly.`
        : answerStatus === 'Partially Correct'
        ? `Good direction for a ${targetRole} round, though a few key technical nuances were missing.`
        : `This needs conceptual revision. Review the Smart Answer Improvement below to see what interviewers expect.`,
    suggestions: [
      'Use the Definition -> Internal Working -> Example structure',
      'Highlight time/space complexity or practical trade-offs when applicable',
    ],
    ...smartImprovement,
  };
};

// ================= AI SERVICE INTERFACES =================

/**
 * Generate Question via Gemini or Resilient Role/Difficulty Fallback
 */
const generateAIQuestion = async (params) => {
  try {
    const prompt = generateQuestionPrompt(params);
    const rawResponse = await callGeminiAPI(prompt);
    const parsed = cleanAndParseJSON(rawResponse);
    if (parsed && parsed.question) {
      return parsed;
    }
    throw new Error('MALFORMED_AI_QUESTION_RESPONSE');
  } catch (err) {
    console.log(`[AI Service Notice]: Using adaptive question bank (${err.message})`);
    const list = getBankForRoleAndDifficulty(params.targetRole, params.category, params.difficulty || 'Medium');
    const unused = list.filter((item) => !(params.previousQuestions || []).includes(item.question));
    const pool = unused.length > 0 ? unused : list;
    const item = pool[Math.floor(Math.random() * pool.length)];
    return {
      ...item,
      category: params.category || 'Technical',
      difficulty: params.difficulty || 'Medium',
      explanation: item.expectedAnswer,
    };
  }
};

/**
 * Generate Adaptive Follow-Up or Difficulty-Adjusted Next Question
 */
const generateAdaptiveNextQuestion = async (params) => {
  try {
    const prompt = generateAdaptiveFollowUpPrompt(params);
    const rawResponse = await callGeminiAPI(prompt);
    const parsed = cleanAndParseJSON(rawResponse);
    if (parsed && parsed.question) {
      return {
        question: parsed.question,
        category: parsed.category || params.previousCategory || 'Technical',
        topic: parsed.topic || params.previousTopic || 'General',
        difficulty: parsed.difficulty || params.nextDifficulty || 'Medium',
        isFollowUp: parsed.isFollowUp !== undefined ? Boolean(parsed.isFollowUp) : params.isFollowUp,
        adaptationReason: parsed.adaptationReason || `Adjusted to ${params.nextDifficulty} difficulty based on previous answer.`,
        expectedAnswer: parsed.expectedAnswer || 'Clear conceptual breakdown with practical example.',
      };
    }
    throw new Error('MALFORMED_ADAPTIVE_RESPONSE');
  } catch (err) {
    console.log(`[AI Service Notice]: Using adaptive heuristic follow-up (${err.message})`);
    const {
      targetRole,
      previousTopic,
      previousCategory,
      evaluation,
      nextDifficulty,
      isFollowUp,
      previousQuestions = [],
    } = params;

    // Try picking a non-repeated question at the adapted difficulty
    const list = getBankForRoleAndDifficulty(targetRole, previousCategory, nextDifficulty);
    const unused = list.filter((q) => !previousQuestions.includes(q.question));

    if (isFollowUp && evaluation?.missingPoints?.length > 0 && previousCategory === 'Technical') {
      const missingConcept = evaluation.importantKeywords?.[0] || previousTopic || 'this concept';
      const followUpQ =
        evaluation.answerStatus === 'Correct'
          ? `Great explanation! Following up on ${previousTopic}: what edge cases, performance bottlenecks, or scalability trade-offs arise with ${missingConcept} in production?`
          : `Let's dig a bit deeper into ${previousTopic}: could you clarify how ${missingConcept} works step-by-step with a simple example?`;

      if (!previousQuestions.includes(followUpQ)) {
        return {
          question: followUpQ,
          category: previousCategory,
          topic: previousTopic,
          difficulty: nextDifficulty,
          isFollowUp: true,
          adaptationReason:
            evaluation.answerStatus === 'Correct'
              ? `Increased depth to ${nextDifficulty} with a follow-up probing production trade-offs.`
              : `Generated a clarifying follow-up at ${nextDifficulty} difficulty focusing on missed concepts (${missingConcept}).`,
          expectedAnswer: `Explain ${missingConcept} clearly with a concrete example, edge cases, and performance trade-offs.`,
        };
      }
    }

    const pool = unused.length > 0 ? unused : list;
    const picked = pool[Math.floor(Math.random() * pool.length)];

    return {
      question: picked.question,
      category: previousCategory || 'Technical',
      topic: picked.topic || previousTopic || 'General',
      difficulty: nextDifficulty,
      isFollowUp: false,
      adaptationReason:
        evaluation?.answerStatus === 'Correct'
          ? `Strong answer (${evaluation.score}/10) — stepped difficulty up to ${nextDifficulty}.`
          : evaluation?.answerStatus === 'Incorrect'
          ? `Score ${evaluation?.score || 4}/10 — adjusted difficulty to ${nextDifficulty} to reinforce fundamentals.`
          : `Partially correct (${evaluation?.score || 6}/10) — continuing at ${nextDifficulty} difficulty.`,
      expectedAnswer: picked.expectedAnswer,
    };
  }
};

/**
 * Evaluate Answer + Smart Answer Improvement via Gemini or Resilient Rubric Fallback
 */
const evaluateAIAnswer = async (params) => {
  try {
    const prompt = evaluateInterviewAnswerPrompt(params);
    const rawResponse = await callGeminiAPI(prompt);
    const parsed = cleanAndParseJSON(rawResponse);
    if (parsed && parsed.score !== undefined) {
      // Ensure all Smart Answer Improvement fields are normalized
      const score = Number(parsed.score) || 6;
      const answerStatus =
        parsed.answerStatus ||
        (score >= 8 ? 'Correct' : score >= 5 ? 'Partially Correct' : 'Incorrect');
      return {
        ...parsed,
        score,
        problemSolving: parsed.problemSolving || parsed.correctness || score,
        answerStatus,
        missingPoints: Array.isArray(parsed.missingPoints) ? parsed.missingPoints : [],
        improvedAnswer: parsed.improvedAnswer || '',
        whyBetter: parsed.whyBetter || '',
        importantKeywords: Array.isArray(parsed.importantKeywords) ? parsed.importantKeywords : [],
      };
    }
    throw new Error('MALFORMED_AI_EVALUATION_RESPONSE');
  } catch (err) {
    console.log(`[AI Service Notice]: Falling back to rubric + smart improvement engine (${err.message})`);
    return evaluateAnswerFallback(params);
  }
};

/**
 * Generate Final Interview Report & 5-Day Plan via Gemini or Real-Metric Fallback
 */
const generateAIInterviewReport = async (params) => {
  try {
    const prompt = generateInterviewReportPrompt(params);
    const rawResponse = await callGeminiAPI(prompt);
    const parsed = cleanAndParseJSON(rawResponse);
    if (parsed && parsed.overallScore !== undefined) {
      return parsed;
    }
    throw new Error('MALFORMED_AI_REPORT_RESPONSE');
  } catch (err) {
    console.log(`[AI Service Notice]: Computing report strictly from evaluated answers (${err.message})`);
    const answers = params.answersWithEvals || [];
    const avgOf = (getter, fallback = 6) => {
      if (!answers.length) return 0;
      const sum = answers.reduce((acc, a) => acc + (getter(a) || fallback), 0);
      return Math.round((sum / answers.length) * 10);
    };

    const overallScore = avgOf((a) => a.evaluation?.score, 6);
    const technicalScore = avgOf((a) => a.evaluation?.correctness, 6);
    const problemSolvingScore = avgOf((a) => a.evaluation?.problemSolving || a.evaluation?.correctness, 6);
    const communicationScore = avgOf((a) => a.evaluation?.clarity, 6);
    const relevanceScore = avgOf((a) => a.evaluation?.relevance, 6);
    const completenessScore = avgOf((a) => a.evaluation?.completeness, 6);

    // Aggregate real strengths & weaknesses from actual answers
    const allStrengths = [...new Set(answers.flatMap((a) => a.evaluation?.strengths || []))].slice(0, 4);
    const allWeaknesses = [...new Set(answers.flatMap((a) => a.evaluation?.weaknesses || []))].slice(0, 4);
    const weakTopics = [
      ...new Set(
        answers
          .filter((a) => (a.evaluation?.score || 0) < 7)
          .map((a) => a.topic || a.category || 'Core Concepts')
      ),
    ];

    const primaryWeak = weakTopics[0] || params.targetRole || 'Core Concepts';
    const secondaryWeak = weakTopics[1] || 'Problem Solving & Complexity';

    return {
      overallScore,
      technicalScore,
      problemSolvingScore,
      communicationScore,
      relevanceScore,
      completenessScore,
      strengths: allStrengths.length ? allStrengths : ['Completed the interview simulation and engaged with every question.'],
      weaknesses: allWeaknesses.length ? allWeaknesses : ['Add deeper real-world production examples and edge cases.'],
      improvementPlan: [
        {
          day: 1,
          title: `${primaryWeak} Core Revision`,
          tasks: [`Review foundational principles of ${primaryWeak}`, 'Compare your answers with the Smart Answer Improvements in this report'],
        },
        {
          day: 2,
          title: `${secondaryWeak} & Complexity Drill`,
          tasks: [`Practice 10 targeted questions on ${secondaryWeak}`, 'Practice explaining Time & Space complexity aloud'],
        },
        {
          day: 3,
          title: 'Coding & Practical Implementation',
          tasks: ['Solve 2 intermediate coding challenges in your primary language', 'Handle null/empty edge cases cleanly'],
        },
        {
          day: 4,
          title: 'Structured Communication (STAR / 3-Part)',
          tasks: ['Practice Definition -> Internal Working -> Real Example for technical topics', 'Prepare 2 STAR stories for behavioral questions'],
        },
        {
          day: 5,
          title: 'Adaptive Mock Interview Retake',
          tasks: [`Take a new Adaptive Mock Interview for ${params.targetRole}`, 'Verify improvement in overall & problem-solving scores'],
        },
      ],
    };
  }
};

/**
 * Generate Learning Recommendations via Gemini or Fallback
 */
const generateAILearningRecommendations = async (params) => {
  try {
    const prompt = generateLearningRecommendationPrompt(params);
    const rawResponse = await callGeminiAPI(prompt);
    const parsed = cleanAndParseJSON(rawResponse);
    if (parsed && parsed.priorityRecommendations) {
      return parsed;
    }
    throw new Error('MALFORMED_AI_RECOMMEND_RESPONSE');
  } catch (err) {
    console.log(`[AI Service Notice]: Falling back to rule-based recommendation engine (${err.message})`);
    return {
      priorityRecommendations: [
        {
          priority: 1,
          topic: params.weakTopics?.[0] || 'Node.js',
          reason: `Low practice accuracy in recent attempts for ${params.targetRole}`,
          actionItems: [
            'Practice 10 targeted questions in this topic',
            'Review core architectural diagrams and patterns',
          ],
        },
        {
          priority: 2,
          topic: params.weakTopics?.[1] || 'MongoDB',
          reason: 'Essential skill matching target role placement requirements',
          actionItems: [
            'Review aggregation pipelines and indexing strategies',
            'Take a 5-question quick quiz in Practice room',
          ],
        },
      ],
      overallAdvice: `Consistent daily practice in your target role (${params.targetRole}) will maximize placement offer conversion.`,
    };
  }
};

module.exports = {
  generateAIQuestion,
  generateAdaptiveNextQuestion,
  evaluateAIAnswer,
  generateAIInterviewReport,
  generateAILearningRecommendations,
};
