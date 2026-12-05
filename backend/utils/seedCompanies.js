const CompanyPrep = require('../models/CompanyPrep');

const DEFAULT_COMPANIES = [
  {
    name: 'Infosys',
    slug: 'infosys',
    category: 'Service-Based',
    tagline: 'InfyTQ, Systems Engineer, DSE & Specialist Programmer Preparation',
    description:
      'Focuses heavily on core OOP principles, DBMS & SQL queries, pseudocode tracing, puzzles, and clear project explanation in technical + HR interviews.',
    rolesOffered: ['Systems Engineer', 'Digital Specialist Engineer (DSE)', 'Specialist Programmer (SP)'],
    difficultyLevel: 'Medium',
    keyFocusTopics: ['Java', 'OOP', 'DBMS', 'SQL', 'DSA', 'Python', 'Aptitude'],
    hiringProcess: [
      {
        roundNumber: 1,
        roundName: 'Online Assessment (Aptitude & Pseudocode)',
        duration: '100 mins',
        focus: 'Reasoning, Quantitative Aptitude, Verbal Ability, and Pseudocode tracing',
      },
      {
        roundNumber: 2,
        roundName: 'Technical Interview',
        duration: '30-45 mins',
        focus: 'OOP concepts, SQL queries/joins, basics of Java/Python, and Final-Year Project walkthrough',
      },
      {
        roundNumber: 3,
        roundName: 'HR & Managerial Interview',
        duration: '20 mins',
        focus: 'Relocation flexibility, teamwork, strengths/weaknesses, and situational questions',
      },
    ],
    sampleQuestions: [
      {
        question: 'Explain the difference between Abstraction and Encapsulation with a real-world Java or OOP example.',
        category: 'Technical',
        topic: 'OOP',
        difficulty: 'Easy',
        expectedAnswer: 'Abstraction hides implementation complexity using abstract classes/interfaces (focuses on WHAT an object does). Encapsulation binds data and methods together and restricts direct access via private fields and getters/setters (focuses on HOW data is protected).',
        tips: 'Mention ATM machine (abstraction) vs Medicine capsule / BankAccount private balance (encapsulation).',
      },
      {
        question: 'Write an SQL query to find the second highest salary from an Employee table without using LIMIT/TOP.',
        category: 'Technical',
        topic: 'SQL',
        difficulty: 'Medium',
        expectedAnswer: 'SELECT MAX(salary) FROM Employee WHERE salary < (SELECT MAX(salary) FROM Employee); or using DENSE_RANK() OVER (ORDER BY salary DESC).',
        tips: 'Explain edge cases such as duplicate max salaries (why DENSE_RANK is safer than ROW_NUMBER).',
      },
      {
        question: 'Why do you want to join Infosys, and are you comfortable learning a new technology stack or relocating?',
        category: 'HR',
        topic: 'HR',
        difficulty: 'Easy',
        expectedAnswer: 'Highlight Infosys Mysore Global Education Center training culture, adaptability to learn enterprise stacks, and willingness to relocate where project needs exist.',
        tips: 'Show enthusiasm for continuous learning and flexibility.',
      },
    ],
    preparationTips: [
      'Practice SQL Joins, Subqueries, and Normalization (1NF–BCNF) thoroughly.',
      'Be ready to explain every line of your resume and college major project architecture.',
      'For DSE/SP roles, practice Medium-level Arrays, Hashing, and Dynamic Programming coding problems.',
    ],
  },
  {
    name: 'TCS',
    slug: 'tcs',
    category: 'Service-Based',
    tagline: 'TCS NQT (Ninja, Digital & Prime Track Preparation)',
    description:
      'Evaluates strong numerical/verbal foundation in NQT followed by coding logic, SDLC, DBMS, and multi-panel Technical + MR + HR interviews.',
    rolesOffered: ['TCS Ninja', 'TCS Digital', 'TCS Prime'],
    difficultyLevel: 'Medium',
    keyFocusTopics: ['DSA', 'SQL', 'Java', 'Python', 'Operating System', 'Aptitude'],
    hiringProcess: [
      {
        roundNumber: 1,
        roundName: 'TCS NQT (Foundation + Advanced Coding)',
        duration: '165 mins',
        focus: 'Numerical/Reasoning/Verbal + 2 Coding challenges (Easy & Medium)',
      },
      {
        roundNumber: 2,
        roundName: 'TR + MR + HR Panel Interview',
        duration: '40-60 mins',
        focus: 'Core language proficiency, SQL, OS/CN basics, resume deep-dive, and managerial/HR ethics',
      },
    ],
    sampleQuestions: [
      {
        question: 'What is Normalization in DBMS, and why do we move from 1NF to 3NF?',
        category: 'Technical',
        topic: 'DBMS',
        difficulty: 'Easy',
        expectedAnswer: 'Normalization organizes tables to reduce data redundancy and prevent insertion, update, and deletion anomalies. 1NF enforces atomic values; 2NF removes partial dependencies; 3NF removes transitive dependencies.',
        tips: 'Always give a tiny student/course table example.',
      },
      {
        question: 'Explain the difference between a Process and a Thread, and what causes a Deadlock?',
        category: 'Technical',
        topic: 'Operating System',
        difficulty: 'Medium',
        expectedAnswer: 'A process has its own isolated memory space; threads share code/data/heap memory within a process and have lower context-switch overhead. Deadlock requires Mutual Exclusion, Hold & Wait, No Preemption, and Circular Wait.',
        tips: 'Name all 4 Coffman conditions cleanly.',
      },
      {
        question: 'Describe a situation where you had to learn a difficult technology quickly under a deadline.',
        category: 'HR',
        topic: 'HR',
        difficulty: 'Medium',
        expectedAnswer: 'Answer using STAR (Situation, Task, Action, Result) showing structured self-learning, documentation reading, and delivering the project on time.',
        tips: 'Connect it to your college project or hackathon experience.',
      },
    ],
    preparationTips: [
      'Master TCS NQT Aptitude topics: Time & Work, Percentages, Ratio, and Number Systems.',
      'Be strong in at least one programming language (Java, Python, or C++) plus basic Array/String manipulation.',
      'Revise SDLC models (Agile vs Waterfall) for the Managerial Round (MR).',
    ],
  },
  {
    name: 'Wipro',
    slug: 'wipro',
    category: 'Service-Based',
    tagline: 'Wipro Elite NLTH & Project Engineer Preparation',
    description:
      'Tests foundational coding, essay communication, core CS theory, and adaptability across enterprise software delivery roles.',
    rolesOffered: ['Project Engineer (Elite)', 'Turbo Engineer'],
    difficultyLevel: 'Easy',
    keyFocusTopics: ['Java', 'Python', 'OOP', 'SQL', 'Computer Networks', 'Aptitude'],
    hiringProcess: [
      {
        roundNumber: 1,
        roundName: 'Online Assessment + Written Communication',
        duration: '128 mins',
        focus: 'Aptitude, Logical, Verbal, Essay writing, and 2 Coding questions',
      },
      {
        roundNumber: 2,
        roundName: 'Technical & Business Discussion',
        duration: '30 mins',
        focus: 'Programming basics, OOP, DBMS, and project role clarity',
      },
      {
        roundNumber: 3,
        roundName: 'HR Round',
        duration: '15 mins',
        focus: 'Communication clarity, service agreement awareness, and career goals',
      },
    ],
    sampleQuestions: [
      {
        question: 'What happens under the hood from the moment you type a URL in your browser until the page loads?',
        category: 'Technical',
        topic: 'Computer Networks',
        difficulty: 'Medium',
        expectedAnswer: 'DNS resolution -> TCP 3-way handshake -> TLS handshake (HTTPS) -> HTTP GET request -> Server processes & sends HTTP response -> Browser parses HTML/CSS/JS and renders DOM.',
        tips: 'Structure it step-by-step chronologically.',
      },
      {
        question: 'Differentiate between Array and Linked List in terms of memory allocation and time complexity.',
        category: 'Technical',
        topic: 'DSA',
        difficulty: 'Easy',
        expectedAnswer: 'Arrays use contiguous memory allowing O(1) random access but O(N) mid-insertion. Linked Lists use non-contiguous nodes with pointers allowing O(1) insertion at known pointers but O(N) access.',
        tips: 'Mention cache locality advantage of Arrays.',
      },
    ],
    preparationTips: [
      'Practice clean String and Array problems (palindrome, anagrams, frequency count).',
      'Prepare crisp explanations of OSI layers, TCP vs UDP, and HTTP vs HTTPS.',
    ],
  },
  {
    name: 'Capgemini',
    slug: 'capgemini',
    category: 'Consulting',
    tagline: 'Capgemini Exceller (Analyst & Senior Analyst Track Preparation)',
    description:
      'Focuses on pseudocode logic, DBMS/SQL, networking & cloud basics, game-based aptitude, English communication, and Technical + HR interviews.',
    rolesOffered: ['Analyst (A4)', 'Senior Analyst (A5)'],
    difficultyLevel: 'Medium',
    keyFocusTopics: ['Java', 'Python', 'SQL', 'DBMS', 'OOP', 'Computer Networks', 'Aptitude'],
    hiringProcess: [
      {
        roundNumber: 1,
        roundName: 'Technical Assessment & Pseudocode',
        duration: '45 mins',
        focus: 'Pseudocode dry-runs, Data Structures basics, DBMS/SQL, and Cloud/Networking MCQs',
      },
      {
        roundNumber: 2,
        roundName: 'Game-Based Aptitude & Coding Round',
        duration: '60 mins',
        focus: 'Cognitive pattern games, behavioral fit, and 2 coding problems (for Senior Analyst)',
      },
      {
        roundNumber: 3,
        roundName: 'Technical & HR Interview',
        duration: '30-45 mins',
        focus: 'Core OOP, SQL joins/normalization, final-year project defense, and relocation/teamwork',
      },
    ],
    sampleQuestions: [
      {
        question: 'What is the difference between Primary Key, Unique Key, and Foreign Key in SQL?',
        category: 'Technical',
        topic: 'SQL',
        difficulty: 'Easy',
        expectedAnswer: 'Primary Key uniquely identifies each row and cannot be NULL (only one per table). Unique Key enforces uniqueness and allows one NULL (in most RDBMS). Foreign Key references a Primary/Unique Key in another table to enforce referential integrity.',
        tips: 'Give a Student and Department table example.',
      },
      {
        question: 'Explain Polymorphism in OOP and distinguish Compile-Time from Runtime Polymorphism.',
        category: 'Technical',
        topic: 'OOP',
        difficulty: 'Medium',
        expectedAnswer: 'Polymorphism allows an interface or method to behave differently across contexts. Compile-time polymorphism uses method overloading (resolved by compiler); runtime polymorphism uses method overriding via inheritance and dynamic dispatch.',
        tips: 'Mention @Override annotation in Java.',
      },
      {
        question: 'How do you handle tight project deadlines when a team module is delayed?',
        category: 'HR',
        topic: 'HR',
        difficulty: 'Medium',
        expectedAnswer: 'Use STAR: communicate early with stakeholders, reprioritize critical-path tasks, pair with the teammate to unblock dependencies, and deliver core working features on schedule.',
        tips: 'Emphasize accountability and calm collaboration.',
      },
    ],
    preparationTips: [
      'Practice pseudocode questions covering loops, bitwise operators, and recursion tracing.',
      'Be thorough with SQL joins, normalization, and your college mini/major project.',
    ],
  },
  {
    name: 'Accenture',
    slug: 'accenture',
    category: 'Consulting',
    tagline: 'Accenture ASE & Advanced App Engineering Analyst Prep',
    description:
      'Features Cognitive & Technical MCQs, pseudocode/cloud/networking basics, coding assessment, and communication + HR evaluation.',
    rolesOffered: ['Associate Software Engineer (ASE)', 'Advanced App Engineering Analyst'],
    difficultyLevel: 'Medium',
    keyFocusTopics: ['JavaScript', 'React', 'Node.js', 'SQL', 'Cloud Basics', 'DSA'],
    hiringProcess: [
      {
        roundNumber: 1,
        roundName: 'Cognitive & Technical Assessment',
        duration: '90 mins',
        focus: 'Pseudocode, Common Applications & MS Office, Networking/Security/Cloud fundamentals',
      },
      {
        roundNumber: 2,
        roundName: 'Coding Assessment',
        duration: '45 mins',
        focus: '2 Coding problems (Easy to Medium) on Strings, Arrays, and Loops',
      },
      {
        roundNumber: 3,
        roundName: 'Communication & Final Interview',
        duration: '30 mins',
        focus: 'Spoken fluency, project ownership, teamwork, and client-facing problem solving',
      },
    ],
    sampleQuestions: [
      {
        question: 'Explain RESTful API principles and the difference between PUT, PATCH, and POST HTTP methods.',
        category: 'Technical',
        topic: 'Node.js',
        difficulty: 'Medium',
        expectedAnswer: 'REST uses stateless client-server architecture with resource URIs. POST creates a resource (non-idempotent), PUT replaces an entire resource (idempotent), and PATCH applies partial updates.',
        tips: 'Mention HTTP status codes (200, 201, 400, 401, 404, 500).',
      },
      {
        question: 'Tell me about a time you collaborated in a team where members had differing technical opinions.',
        category: 'HR',
        topic: 'HR',
        difficulty: 'Easy',
        expectedAnswer: 'Describe using STAR: listening objectively to both approaches, comparing trade-offs or building a quick prototype, aligning on the best choice for the project timeline.',
        tips: 'Focus on empathy, objectivity, and shared team success.',
      },
    ],
    preparationTips: [
      'Practice pseudocode dry-runs involving bitwise operators and recursion.',
      'Focus heavily on clear, confident spoken English and concise project storytelling.',
    ],
  },
  {
    name: 'Amazon',
    slug: 'amazon',
    category: 'Product-Based',
    tagline: 'Amazon SDE Intern & Fresher (DSA + Leadership Principles)',
    description:
      'High-bar product engineering track emphasizing optimal Data Structures & Algorithms (O(N log N) / O(N)), edge cases, and Amazon 16 Leadership Principles.',
    rolesOffered: ['SDE-1', 'SDE Intern', 'Cloud Support Associate'],
    difficultyLevel: 'Hard',
    keyFocusTopics: ['DSA', 'Algorithms', 'System Design', 'OOP', 'Java', 'Python'],
    hiringProcess: [
      {
        roundNumber: 1,
        roundName: 'Online Coding Assessment',
        duration: '90 mins',
        focus: '2 Medium/Hard DSA problems + Work Style Leadership Assessment',
      },
      {
        roundNumber: 2,
        roundName: 'Technical Interview 1 & 2',
        duration: '60 mins each',
        focus: 'Live coding (Trees, Graphs, DP, Sliding Window) + Time/Space complexity optimization',
      },
      {
        roundNumber: 3,
        roundName: 'Bar Raiser / Leadership Round',
        duration: '45-60 mins',
        focus: 'Deep behavioral grilling mapped to Ownership, Customer Obsession, and Dive Deep',
      },
    ],
    sampleQuestions: [
      {
        question: 'How would you optimize Two Sum or a Sliding Window substring problem from O(N^2) to O(N), and what are the space trade-offs?',
        category: 'Technical',
        topic: 'DSA',
        difficulty: 'Medium',
        expectedAnswer: 'Replace nested loops with a HashMap/HashSet storing seen elements or character frequencies in O(1) average lookup time, trading O(N) auxiliary space for O(N) linear time.',
        tips: 'Always state brute force first, then optimize, and walk through edge cases (empty input, duplicates, negative numbers).',
      },
      {
        question: 'Tell me about a time you took ownership of a problem outside your assigned responsibility (Leadership Principle: Ownership).',
        category: 'HR',
        topic: 'HR',
        difficulty: 'Hard',
        expectedAnswer: 'Strong STAR story with specific personal actions ("I" not "we"), quantified impact, and lessons learned.',
        tips: 'Use concrete numbers and metrics wherever possible.',
      },
    ],
    preparationTips: [
      'Never jump straight into code: clarify constraints, dry run with an example, and state Big-O complexity.',
      'Prepare 4-5 distinct STAR stories mapped to Ownership, Bias for Action, and Dive Deep.',
    ],
  },
];

const ensureDefaultCompaniesSeeded = async () => {
  for (const company of DEFAULT_COMPANIES) {
    const exists = await CompanyPrep.findOne({ slug: company.slug });
    if (!exists) {
      await CompanyPrep.create(company);
    }
  }
};

module.exports = {
  DEFAULT_COMPANIES,
  ensureDefaultCompaniesSeeded,
};
