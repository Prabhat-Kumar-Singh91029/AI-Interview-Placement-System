const fs = require('fs');
const zlib = require('zlib');

// Comprehensive dictionary of placement tech keywords
const TECH_KEYWORDS = [
  // Languages
  'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C', 'C#', 'PHP', 'Ruby', 'Go', 'Rust', 'Kotlin', 'Swift',
  // Web Frontend
  'React', 'React.js', 'Next.js', 'Vue', 'Angular', 'HTML', 'HTML5', 'CSS', 'CSS3', 'Tailwind CSS', 'Bootstrap', 'Redux', 'Zustand', 'Sass',
  // Backend & APIs
  'Node.js', 'Express', 'Express.js', 'Spring Boot', 'Django', 'Flask', 'FastAPI', 'REST API', 'GraphQL', 'Microservices', 'JWT', 'OAuth',
  // Databases & ORMs
  'MongoDB', 'MySQL', 'PostgreSQL', 'SQLite', 'Redis', 'Oracle', 'Mongoose', 'Prisma', 'Hibernate', 'Sequelize',
  // Cloud & DevOps
  'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'CI/CD', 'GitHub Actions', 'Jenkins', 'Linux', 'Git', 'GitHub', 'Nginx',
  // Core CS
  'Data Structures', 'Algorithms', 'DSA', 'OOP', 'Object Oriented Programming', 'DBMS', 'Operating Systems', 'Computer Networks', 'System Design',
  // Tools & Testing
  'Postman', 'Jest', 'Mocha', 'Junit', 'Webpack', 'Vite', 'Figma', 'VS Code'
];

// Preset Placement Job Description Templates
const PRESET_JOB_DESCRIPTIONS = {
  'sde1': {
    title: 'Software Development Engineer - 1 (SDE-1)',
    companyType: 'Product Company / Tech Giant',
    skills: ['Data Structures', 'Algorithms', 'Java', 'C++', 'OOP', 'DBMS', 'Operating Systems', 'System Design', 'Git'],
    description: 'Looking for a passionate SDE-1 with strong command over Data Structures & Algorithms, Object-Oriented Programming (Java or C++), relational databases (MySQL/PostgreSQL), and solid CS fundamentals (OS, Networks, DBMS). Experience with Git and unit testing is preferred.'
  },
  'fullstack': {
    title: 'Full Stack MERN Developer',
    companyType: 'High-Growth Tech Startup',
    skills: ['JavaScript', 'React', 'Node.js', 'Express.js', 'MongoDB', 'REST API', 'HTML', 'CSS', 'Tailwind CSS', 'Git'],
    description: 'Seeking a Full Stack MERN Developer capable of building end-to-end web applications. Must be proficient in React, Node.js, Express, MongoDB, RESTful APIs, JWT authentication, and responsive frontend UI with CSS/Tailwind. Knowledge of Git version control and deployment is a plus.'
  },
  'java_backend': {
    title: 'Java Enterprise Backend Engineer',
    companyType: 'FinTech & IT Services',
    skills: ['Java', 'Spring Boot', 'SQL', 'DBMS', 'REST API', 'Microservices', 'Hibernate', 'OOP', 'Postman'],
    description: 'Hiring a Junior Java Backend Developer to build scalable enterprise services. Requirements: Strong Core Java, Spring Boot, Hibernate/JPA, SQL database queries, REST API development, and Postman API testing. Familiarity with microservice architecture and Docker is advantageous.'
  },
  'data_analyst': {
    title: 'Data Analyst / Associate Analyst',
    companyType: 'Analytics & Consulting Firm',
    skills: ['Python', 'SQL', 'DBMS', 'Data Visualization', 'Pandas', 'NumPy', 'Git'],
    description: 'Seeking a Data Analyst with strong data manipulation skills in Python (Pandas, NumPy) and relational database querying (SQL). Ability to clean complex datasets, perform statistical analysis, and generate actionable business insights.'
  }
};

/**
 * Native, zero-dependency PDF stream text extractor
 * Searches for stream blocks, attempts decompression, and extracts text tokens
 */
const extractTextFromPDFBuffer = (buffer) => {
  let extractedText = '';

  try {
    const rawContent = buffer.toString('binary');
    
    // Attempt 1: Match uncompressed text operators: (some text) Tj or [(item)] TJ
    const textMatches = [];
    const directRegex = /\(([\s\S]*?)\)\s*Tj/g;
    let match;
    while ((match = directRegex.exec(rawContent)) !== null) {
      textMatches.push(match[1]);
    }

    if (textMatches.length > 5) {
      extractedText = textMatches.join(' ');
    }

    // Attempt 2: Search for compressed /FlateDecode streams and inflate them
    if (extractedText.length < 100) {
      const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
      let streamMatch;
      let decompressedTokens = [];

      while ((streamMatch = streamRegex.exec(rawContent)) !== null) {
        const streamData = Buffer.from(streamMatch[1], 'binary');
        try {
          const inflated = zlib.inflateSync(streamData);
          const str = inflated.toString('latin1');
          
          // Match text in inflated stream
          const subMatches = str.match(/\((.*?)\)\s*Tj/g) || [];
          for (const sm of subMatches) {
            const clean = sm.replace(/^\(/, '').replace(/\)\s*Tj$/, '');
            if (clean.length > 1) decompressedTokens.push(clean);
          }

          // Match array text: [(a)(b)] TJ
          const arrayMatches = str.match(/\[(.*?)\]\s*TJ/g) || [];
          for (const am of arrayMatches) {
            const parts = am.match(/\((.*?)\)/g) || [];
            for (const p of parts) {
              const cleanPart = p.slice(1, -1);
              if (cleanPart.length > 0) decompressedTokens.push(cleanPart);
            }
          }
        } catch (e) {
          // Stream might not be zlib compressed or may be an image stream; safely skip
        }
      }

      if (decompressedTokens.length > 0) {
        extractedText += ' ' + decompressedTokens.join(' ');
      }
    }

    // Clean up escaped characters and normalize whitespace
    extractedText = extractedText
      .replace(/\\([0-9]{3})/g, (match, oct) => String.fromCharCode(parseInt(oct, 8)))
      .replace(/\\([()\\\/])/g, '$1')
      .replace(/\\[nrtbf]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  } catch (err) {
    console.warn('[PDF Extractor]: Could not fully parse stream, using fallback scanning.', err.message);
  }

  return extractedText;
};

/**
 * Extracts skills, education, and projects from text content
 */
const parseResumeDetails = (rawText, existingSkills = []) => {
  const normalizedText = (rawText || '').toLowerCase();
  
  // 1. Detect Technical Skills
  const detectedSkillsSet = new Set(existingSkills);
  TECH_KEYWORDS.forEach((keyword) => {
    // Regex boundary check to avoid partial word collisions
    const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(?:^|[\\s,;()\\/])${escaped}(?:$|[\\s,;()\\/])`, 'i');
    if (regex.test(normalizedText)) {
      detectedSkillsSet.add(keyword);
    }
  });

  const detectedSkills = Array.from(detectedSkillsSet);

  // 2. Detect Education
  const education = [];
  if (/mca|master of computer applications/i.test(normalizedText)) {
    education.push('MCA (Master of Computer Applications)');
  }
  if (/b\.?tech|bachelor of technology/i.test(normalizedText)) {
    education.push('B.Tech (Computer Science / IT / Engineering)');
  }
  if (/bca|bachelor of computer applications/i.test(normalizedText)) {
    education.push('BCA (Bachelor of Computer Applications)');
  }
  if (/b\.?sc|bachelor of science/i.test(normalizedText)) {
    education.push('B.Sc (Computer Science / IT)');
  }

  // 3. Detect Project Indicators
  const projectClues = [];
  const projectTerms = ['full stack', 'e-commerce', 'portfolio', 'authentication', 'chat', 'crud', 'api', 'dashboard', 'ai', 'machine learning', 'database'];
  projectTerms.forEach(term => {
    if (normalizedText.includes(term)) {
      projectClues.push(term.toUpperCase());
    }
  });

  return {
    skills: detectedSkills,
    education: education.length > 0 ? education : ['Higher Education in Computer Science / IT'],
    projectClues,
  };
};

/**
 * Compares resume content against a Job Description (either custom text or template)
 */
const compareResumeToJobDescription = ({ resumeText = '', userSkills = [], jobDescription = '', targetRole = '' }) => {
  const combinedText = `${resumeText} ${userSkills.join(' ')}`.toLowerCase();
  const jdText = (jobDescription || '').toLowerCase();

  // Determine benchmark skills from JD or standard dictionary
  const jdKeywords = new Set();

  TECH_KEYWORDS.forEach(kw => {
    const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(?:^|[\\s,;()\\/])${escaped}(?:$|[\\s,;()\\/])`, 'i');
    if (regex.test(jdText)) {
      jdKeywords.add(kw);
    }
  });

  // If no keywords found in custom JD, use default targetRole benchmark or SDE-1
  let benchmarkList = Array.from(jdKeywords);
  if (benchmarkList.length < 3) {
    benchmarkList = PRESET_JOB_DESCRIPTIONS['sde1'].skills;
  }

  const matchedKeywords = [];
  const missingKeywords = [];

  benchmarkList.forEach(keyword => {
    const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(?:^|[\\s,;()\\/])${escaped}(?:$|[\\s,;()\\/])`, 'i');
    if (regex.test(combinedText)) {
      matchedKeywords.push(keyword);
    } else {
      missingKeywords.push(keyword);
    }
  });

  // Calculate explainable metrics
  const technicalSkillsMatch = benchmarkList.length > 0
    ? Math.round((matchedKeywords.length / benchmarkList.length) * 100)
    : 70;

  // Check section keywords in resume
  const hasProjects = /project|developed|built|implemented|created|designed/i.test(combinedText);
  const hasEducation = /degree|university|college|btech|mca|bca|gpa|cgpa|bachelor|master/i.test(combinedText);
  const hasExperienceOrInternship = /intern|experience|work|trainee|hackathon|freelance/i.test(combinedText);
  const hasMetrics = /\d+%\s*|\d+\s*users|\d+\s*ms|\d+\s*stars|\d+\s*reduction/i.test(combinedText);

  const projectScore = hasProjects ? (hasMetrics ? 95 : 80) : 45;
  const educationScore = hasEducation ? 90 : 60;
  const presentationScore = hasExperienceOrInternship ? 90 : 75;

  // Weighted overall compatibility score:
  // Technical Skills (50%) + Projects (25%) + Education (15%) + Presentation (10%)
  const overallCompatibilityScore = Math.round(
    (technicalSkillsMatch * 0.50) +
    (projectScore * 0.25) +
    (educationScore * 0.15) +
    (presentationScore * 0.10)
  );

  // Generate ATS Improvement Suggestions
  const atsSuggestions = [];
  if (missingKeywords.length > 0) {
    atsSuggestions.push(`Add missing technical keywords required by this JD: ${missingKeywords.slice(0, 4).join(', ')}.`);
  }
  if (!hasMetrics) {
    atsSuggestions.push('Quantify your project outcomes using real numbers (e.g., "Improved query execution speed by 35% using indexing").');
  }
  if (!hasExperienceOrInternship) {
    atsSuggestions.push('Highlight relevant practical experience such as internships, open-source PRs, or college hackathons.');
  }
  if (matchedKeywords.length >= 4) {
    atsSuggestions.push(`Strong overlap detected in core competencies: ${matchedKeywords.slice(0, 3).join(', ')}.`);
  }

  return {
    overallCompatibilityScore,
    technicalSkillsMatch,
    projectScore,
    educationScore,
    presentationScore,
    matchedKeywords,
    missingKeywords,
    totalBenchmarkKeywords: benchmarkList.length,
    atsSuggestions,
    comparedAt: new Date(),
  };
};

module.exports = {
  TECH_KEYWORDS,
  PRESET_JOB_DESCRIPTIONS,
  extractTextFromPDFBuffer,
  parseResumeDetails,
  compareResumeToJobDescription,
};
