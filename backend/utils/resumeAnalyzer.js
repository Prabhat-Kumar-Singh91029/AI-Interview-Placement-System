// Role-based expected skill sets for college placement benchmarking
const ROLE_SKILL_BENCHMARKS = {
  'MERN Developer': [
    'JavaScript', 'React', 'Node.js', 'Express.js', 'MongoDB', 'REST API', 'HTML', 'CSS', 'Git'
  ],
  'Full Stack Developer': [
    'JavaScript', 'React', 'Node.js', 'SQL', 'MongoDB', 'HTML', 'CSS', 'Git', 'System Design'
  ],
  'Frontend Developer': [
    'HTML', 'CSS', 'JavaScript', 'React', 'TypeScript', 'Tailwind CSS', 'Redux', 'Responsive Design'
  ],
  'Backend Developer': [
    'Node.js', 'Express.js', 'SQL', 'MongoDB', 'REST API', 'Authentication', 'Docker', 'Postman'
  ],
  'Java Developer': [
    'Java', 'Spring Boot', 'OOP', 'SQL', 'DBMS', 'REST API', 'Maven', 'Git', 'DSA'
  ],
  'Python Developer': [
    'Python', 'Django', 'Flask', 'SQL', 'OOP', 'Data Structures', 'REST API', 'Git'
  ],
  'Software Engineer': [
    'Data Structures', 'Algorithms', 'OOP', 'DBMS', 'Operating System', 'Computer Networks', 'Git'
  ],
  'Data Analyst': [
    'Python', 'SQL', 'Excel', 'Data Visualization', 'Pandas', 'NumPy', 'Tableau', 'Statistics'
  ]
};

/**
 * Analyzes resume and profile skills against the target role requirements
 * @param {Array} userSkills - Array of student's current skills
 * @param {String} targetRole - Target job position
 * @param {String} fileName - Original uploaded PDF file name
 */
const analyzeResume = (userSkills = [], targetRole = 'Full Stack Developer', fileName = '') => {
  const benchmarkSkills = ROLE_SKILL_BENCHMARKS[targetRole] || ROLE_SKILL_BENCHMARKS['Full Stack Developer'];

  const normalizedUserSkills = userSkills.map((s) => s.trim().toLowerCase());

  const matchedSkills = [];
  const missingSkills = [];

  benchmarkSkills.forEach((skill) => {
    if (normalizedUserSkills.includes(skill.toLowerCase())) {
      matchedSkills.push(skill);
    } else {
      missingSkills.push(skill);
    }
  });

  const matchPercentage = Math.round(
    (matchedSkills.length / benchmarkSkills.length) * 100
  );

  const strengths = [];
  if (matchedSkills.length > 0) {
    strengths.push(`Demonstrated foundation in ${matchedSkills.slice(0, 3).join(', ')}.`);
  }
  if (fileName) {
    strengths.push('Clean PDF resume uploaded and parsed successfully.');
  }

  const suggestions = [];
  if (missingSkills.length > 0) {
    suggestions.push(`Add projects featuring essential skills for ${targetRole}: ${missingSkills.slice(0, 3).join(', ')}.`);
    suggestions.push('Include quantifiable metrics in project bullets (e.g., "Reduced response latency by 30%").');
  } else {
    suggestions.push('Excellent profile match! Focus on system design and live behavioral mock interviews.');
  }

  return {
    matchScore: matchPercentage,
    matchedSkills,
    missingSkills,
    strengths,
    suggestions,
    targetRole,
    analyzedAt: new Date(),
  };
};

module.exports = {
  ROLE_SKILL_BENCHMARKS,
  analyzeResume,
};
