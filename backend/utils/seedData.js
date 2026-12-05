const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const User = require('../models/User');
const Question = require('../models/Question');
const CodingProblem = require('../models/CodingProblem');
const { sampleCodingProblems } = require('./seedCodingData');

dotenv.config({ path: path.join(__dirname, '../.env') });

const sampleQuestions = [
  // ================= TECHNICAL: JAVASCRIPT =================
  {
    question: 'What is the output of `typeof NaN` in JavaScript?',
    category: 'Technical',
    topic: 'JavaScript',
    difficulty: 'Easy',
    options: ['"number"', '"nan"', '"undefined"', '"object"'],
    correctAnswer: '"number"',
    explanation: 'In JavaScript, NaN (Not-a-Number) is a special numeric value, so typeof NaN evaluates to "number".',
    tags: ['javascript', 'types', 'basics'],
  },
  {
    question: 'Which statement accurately describes JavaScript Closures?',
    category: 'Technical',
    topic: 'JavaScript',
    difficulty: 'Medium',
    options: [
      'A function bundled with references to its lexical environment',
      'A method to terminate asynchronous loops',
      'An encrypted object store in the browser',
      'A way to declare immutable global variables',
    ],
    correctAnswer: 'A function bundled with references to its lexical environment',
    explanation: 'A closure gives an inner function access to an outer enclosing function’s scope even after the outer function has returned.',
    tags: ['javascript', 'closures', 'advanced'],
  },
  {
    question: 'What will `console.log(1 + "2" + "2")` output in JavaScript?',
    category: 'Technical',
    topic: 'JavaScript',
    difficulty: 'Easy',
    options: ['"122"', '"5"', 'NaN', '"14"'],
    correctAnswer: '"122"',
    explanation: 'JavaScript performs string concatenation when the + operator encounters a string operand: 1 + "2" becomes "12", then "12" + "2" becomes "122".',
    tags: ['javascript', 'coercion'],
  },
  {
    question: 'In the Event Loop, in what order are the Microtask queue and Macrotask queue processed?',
    category: 'Technical',
    topic: 'JavaScript',
    difficulty: 'Hard',
    options: [
      'All pending microtasks run before the next macrotask',
      'Macrotasks always take precedence over microtasks',
      'They alternate execution 1:1',
      'Microtasks only run during browser repainting',
    ],
    correctAnswer: 'All pending microtasks run before the next macrotask',
    explanation: 'After every macrotask completes, the JavaScript engine drains the entire microtask queue (Promises, queueMicrotask) before picking the next macrotask (setTimeout, setInterval).',
    tags: ['javascript', 'event-loop', 'async'],
  },

  // ================= TECHNICAL: REACT =================
  {
    question: 'Why must React hooks only be called at the top level of a component?',
    category: 'Technical',
    topic: 'React',
    difficulty: 'Medium',
    options: [
      'To guarantee that hooks are called in the exact same order on every render',
      'To prevent memory leaks in Redux stores',
      'Because hooks are asynchronous functions',
      'To allow CSS classes to bind correctly',
    ],
    correctAnswer: 'To guarantee that hooks are called in the exact same order on every render',
    explanation: 'React relies on the call order of hooks across render passes to associate internal hook state arrays with their respective hook calls.',
    tags: ['react', 'hooks'],
  },
  {
    question: 'What is the primary benefit of React.memo?',
    category: 'Technical',
    topic: 'React',
    difficulty: 'Medium',
    options: [
      'Skips re-rendering a functional component when its props have not changed',
      'Caches API HTTP GET requests for 5 minutes',
      'Forces a child component to sync with local storage',
      'Converts class components to hooks automatically',
    ],
    correctAnswer: 'Skips re-rendering a functional component when its props have not changed',
    explanation: 'React.memo is a higher-order component that performs a shallow comparison of props and memoizes the rendered output to prevent unnecessary re-renders.',
    tags: ['react', 'performance', 'memoization'],
  },

  // ================= TECHNICAL: NODE.JS & EXPRESS =================
  {
    question: 'Which core architecture enables Node.js to handle thousands of concurrent connections on a single thread?',
    category: 'Technical',
    topic: 'Node.js',
    difficulty: 'Medium',
    options: [
      'Non-blocking asynchronous I/O with libuv event loop',
      'Multi-threaded CPU task distribution via fork()',
      'Direct kernel hardware emulation',
      'Synchronous round-robin thread pooling',
    ],
    correctAnswer: 'Non-blocking asynchronous I/O with libuv event loop',
    explanation: 'Node.js delegates I/O operations to the OS kernel or the libuv worker pool, allowing the main event thread to stay non-blocking.',
    tags: ['nodejs', 'architecture', 'event-loop'],
  },
  {
    question: 'What is the purpose of the `next()` function in Express middleware?',
    category: 'Technical',
    topic: 'Express.js',
    difficulty: 'Easy',
    options: [
      'Passes control to the next middleware or route handler in the pipeline',
      'Restarts the Express server after an uncaught exception',
      'Redirects the browser client to the next pagination page',
      'Creates a new database transaction',
    ],
    correctAnswer: 'Passes control to the next middleware or route handler in the pipeline',
    explanation: 'Calling next() hands execution over to the subsequent middleware function in the stack. If omitted, the request will hang.',
    tags: ['express', 'middleware'],
  },

  // ================= TECHNICAL: MONGODB & DBMS =================
  {
    question: 'What is the key difference between SQL and NoSQL databases like MongoDB?',
    category: 'Technical',
    topic: 'MongoDB',
    difficulty: 'Easy',
    options: [
      'MongoDB stores schema-flexible JSON-like BSON documents; SQL uses fixed relational tables',
      'SQL does not support primary keys',
      'MongoDB cannot perform indexing',
      'NoSQL cannot run on Linux servers',
    ],
    correctAnswer: 'MongoDB stores schema-flexible JSON-like BSON documents; SQL uses fixed relational tables',
    explanation: 'MongoDB is a document-oriented NoSQL database that stores data in dynamic BSON format, providing horizontal scaling and schema flexibility.',
    tags: ['mongodb', 'nosql', 'database'],
  },
  {
    question: 'What does the ACID acronym stand for in Database Management Systems?',
    category: 'Technical',
    topic: 'DBMS',
    difficulty: 'Easy',
    options: [
      'Atomicity, Consistency, Isolation, Durability',
      'Authentication, Concurrency, Indexing, Distribution',
      'Availability, Consistency, Integrity, Dependency',
      'Allocation, Checkpoint, Iteration, Deletion',
    ],
    correctAnswer: 'Atomicity, Consistency, Isolation, Durability',
    explanation: 'ACID guarantees database transactions are processed reliably.',
    tags: ['dbms', 'acid', 'theory'],
  },

  // ================= TECHNICAL: OPERATING SYSTEMS & NETWORKS =================
  {
    question: 'Which of the following conditions is NOT required for a Deadlock to occur in an OS?',
    category: 'Technical',
    topic: 'Operating System',
    difficulty: 'Medium',
    options: [
      'Preemption of resources by kernel scheduler',
      'Mutual exclusion',
      'Hold and wait',
      'Circular wait',
    ],
    correctAnswer: 'Preemption of resources by kernel scheduler',
    explanation: 'The four Coffman conditions for deadlock are: Mutual Exclusion, Hold and Wait, No Preemption (resources cannot be forcibly preempted), and Circular Wait.',
    tags: ['os', 'deadlock', 'theory'],
  },
  {
    question: 'Which transport layer protocol provides reliable, connection-oriented data transfer with sequence numbering?',
    category: 'Technical',
    topic: 'Computer Networks',
    difficulty: 'Easy',
    options: ['TCP', 'UDP', 'ICMP', 'ARP'],
    correctAnswer: 'TCP',
    explanation: 'TCP (Transmission Control Protocol) establishes a 3-way handshake and guarantees ordered, acknowledged packet delivery.',
    tags: ['networking', 'tcp', 'protocols'],
  },

  // ================= TECHNICAL: DSA =================
  {
    question: 'What is the worst-case time complexity of standard QuickSort?',
    category: 'Technical',
    topic: 'DSA',
    difficulty: 'Medium',
    options: ['O(n^2)', 'O(n log n)', 'O(n)', 'O(log n)'],
    correctAnswer: 'O(n^2)',
    explanation: 'QuickSort degenerates to O(n^2) when the chosen pivot is repeatedly the extreme (smallest or largest) element, such as in already sorted arrays without randomized pivot.',
    tags: ['dsa', 'algorithms', 'sorting'],
  },

  // ================= HR QUESTIONS =================
  {
    question: 'How should you answer the interview question: "Tell me about yourself"?',
    category: 'HR',
    topic: 'Tell me about yourself',
    difficulty: 'Easy',
    options: [
      'Follow the Present-Past-Future framework: current status & skills, past project achievements, and future alignment with this role',
      'Recite your entire high school and family background chronologically',
      'Repeat everything already listed on page 1 of your resume word-for-word',
      'Ask the interviewer to read your LinkedIn profile instead',
    ],
    correctAnswer: 'Follow the Present-Past-Future framework: current status & skills, past project achievements, and future alignment with this role',
    explanation: 'The Present-Past-Future formula provides a crisp 60-90 second elevator pitch highlighting competence, impact, and enthusiasm for the position.',
    tags: ['hr', 'introduction', 'soft-skills'],
  },
  {
    question: 'When asked about a major weakness in an interview, what is the best strategy?',
    category: 'HR',
    topic: 'Weaknesses',
    difficulty: 'Medium',
    options: [
      'State a genuine professional area of improvement and explain the concrete actions you are taking to overcome it',
      'Claim you have no weaknesses and work too hard',
      'Mention a critical job requirement you cannot perform at all',
      'Blame university professors or teammates for your shortcomings',
    ],
    correctAnswer: 'State a genuine professional area of improvement and explain the concrete actions you are taking to overcome it',
    explanation: 'Interviewers look for self-awareness, honesty, and a proactive growth mindset.',
    tags: ['hr', 'weakness', 'growth-mindset'],
  },
  {
    question: 'Which method is the industry standard for answering behavioral and situational questions (e.g. conflict resolution)?',
    category: 'HR',
    topic: 'Conflict management',
    difficulty: 'Easy',
    options: [
      'STAR Method: Situation, Task, Action, Result',
      'SWOT Analysis',
      'Agile Sprint Framework',
      'Waterfall Model',
    ],
    correctAnswer: 'STAR Method: Situation, Task, Action, Result',
    explanation: 'The STAR method provides a clear, narrative structure demonstrating tangible impact and problem-solving skills.',
    tags: ['hr', 'star-method', 'behavioral'],
  },

  // ================= APTITUDE QUESTIONS =================
  {
    question: 'A can complete a piece of work in 12 days and B can do it in 24 days. If they work together, in how many days will they finish the work?',
    category: 'Aptitude',
    topic: 'Time and Work',
    difficulty: 'Easy',
    options: ['8 days', '6 days', '10 days', '16 days'],
    correctAnswer: '8 days',
    explanation: '1/12 + 1/24 = (2 + 1)/24 = 3/24 = 1/8. Together they will complete the entire work in 8 days.',
    tags: ['aptitude', 'time-and-work', 'math'],
  },
  {
    question: 'If the price of a product is increased by 20% and then decreased by 20%, what is the net percentage change in price?',
    category: 'Aptitude',
    topic: 'Percentage',
    difficulty: 'Medium',
    options: ['4% decrease', '0% (no change)', '2% decrease', '4% increase'],
    correctAnswer: '4% decrease',
    explanation: 'Net change = x + y + (xy/100) = 20 - 20 + (20 * -20)/100 = -4% (a 4% decrease).',
    tags: ['aptitude', 'percentage', 'math'],
  },
  {
    question: 'A train 180 meters long is traveling at a speed of 54 km/h. How many seconds will it take to pass a stationary pole?',
    category: 'Aptitude',
    topic: 'Time Speed Distance',
    difficulty: 'Medium',
    options: ['12 seconds', '15 seconds', '10 seconds', '18 seconds'],
    correctAnswer: '12 seconds',
    explanation: 'Speed in m/s = 54 * (5/18) = 15 m/s. Time = Distance / Speed = 180 / 15 = 12 seconds.',
    tags: ['aptitude', 'speed-distance', 'math'],
  },
  {
    question: 'Find the greatest common factor (HCF) of 48 and 72.',
    category: 'Aptitude',
    topic: 'HCF and LCM',
    difficulty: 'Easy',
    options: ['24', '12', '16', '8'],
    correctAnswer: '24',
    explanation: 'Factors of 48: 1, 2, 3, 4, 6, 8, 12, 16, 24, 48. Factors of 72: 1, 2, 3, 4, 6, 8, 9, 12, 18, 24, 36, 72. The greatest common factor is 24.',
    tags: ['aptitude', 'hcf-lcm'],
  },
  {
    question: 'What is the probability of getting a sum of 7 when two fair 6-sided dice are rolled?',
    category: 'Aptitude',
    topic: 'Probability',
    difficulty: 'Medium',
    options: ['1/6', '1/12', '5/36', '7/36'],
    correctAnswer: '1/6',
    explanation: 'Favorable pairs for sum 7: (1,6), (2,5), (3,4), (4,3), (5,2), (6,1) = 6 pairs. Total outcomes = 36. Probability = 6/36 = 1/6.',
    tags: ['aptitude', 'probability'],
  },
];

const seedDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ai_placement_system';
    console.log(`[Seed]: Connecting to MongoDB at ${mongoUri}...`);
    await mongoose.connect(mongoUri);

    console.log('[Seed]: Connected. Clearing existing seed questions...');
    await Question.deleteMany({ createdBy: null });

    console.log('[Seed]: Inserting curated Technical, HR, and Aptitude questions...');
    const insertedQuestions = await Question.insertMany(sampleQuestions);
    console.log(`[Seed]: Successfully inserted ${insertedQuestions.length} questions.`);

    console.log('[Seed]: Seeding multi-language Coding Practice problems...');
    for (const problem of sampleCodingProblems) {
      await CodingProblem.findOneAndUpdate({ slug: problem.slug }, problem, { upsert: true, new: true });
    }
    console.log(`[Seed]: Successfully seeded ${sampleCodingProblems.length} coding problems.`);

    // Seed default admin account if not already present
    const existingAdmin = await User.findOne({ email: 'admin@placement.edu' });
    if (!existingAdmin) {
      const admin = await User.create({
        name: 'Placement Officer Admin',
        email: 'admin@placement.edu',
        password: 'AdminPassword123!',
        role: 'admin',
      });
      console.log(`[Seed]: Created default Admin account: ${admin.email} (Password: AdminPassword123!)`);
    } else {
      console.log('[Seed]: Admin account already exists.');
    }

    console.log('[Seed]: Database seeding complete!');
    process.exit(0);
  } catch (error) {
    console.error('[Seed Error]:', error.message);
    process.exit(1);
  }
};

if (require.main === module) {
  seedDB();
}

module.exports = { sampleQuestions, seedDB };
