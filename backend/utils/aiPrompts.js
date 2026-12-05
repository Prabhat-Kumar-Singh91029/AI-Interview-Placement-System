/**
 * AI Prompt Templates for Interview & Placement Preparation System
 * Produces structured prompt instructions requesting strict JSON output.
 */

const generateQuestionPrompt = ({
  category,
  topic,
  difficulty,
  targetRole,
  company = null,
  studentWeakTopics = [],
  previousQuestions = [],
}) => {
  return `You are a Senior Technical Interviewer & Campus Placement Evaluator.
Generate one high-quality, realistic interview question for a candidate preparing for the role of "${targetRole}"${company ? ` at company "${company}"` : ''}.

Parameters:
- Category: ${category}
- Topic: ${topic}
- Difficulty: ${difficulty}
${studentWeakTopics.length ? `- Note: The candidate has weaker performance in: ${studentWeakTopics.join(', ')}` : ''}
${previousQuestions.length ? `- Avoid repeating these already asked questions: ${previousQuestions.join(' | ')}` : ''}

You must return ONLY valid JSON adhering exactly to this structure without markdown wraps:
{
  "question": "Detailed question text here",
  "category": "${category}",
  "topic": "${topic}",
  "difficulty": "${difficulty}",
  "expectedAnswer": "Key points, concepts, or code structure expected in a high-scoring answer",
  "explanation": "Why this question matters in industry interviews and best practice explanation"
}`;
};

const generateAdaptiveFollowUpPrompt = ({
  targetRole,
  company = null,
  previousQuestion,
  previousTopic,
  previousCategory,
  studentAnswer,
  evaluation,
  nextDifficulty,
  isFollowUp,
  previousQuestions = [],
}) => {
  return `You are an Adaptive AI Technical Interviewer conducting a live placement interview for a "${targetRole}"${company ? ` at "${company}"` : ''}.

Previous Question (${previousCategory} - ${previousTopic}):
"${previousQuestion}"

Candidate's Response:
"${studentAnswer}"

Evaluation Result:
- Answer Status: ${evaluation.answerStatus} (${evaluation.score}/10)
- Missing Points: ${(evaluation.missingPoints || []).join('; ') || 'None'}

Adaptive Instruction:
- Target Difficulty for Next Question: ${nextDifficulty}
- Should this be a direct follow-up probing the candidate's previous answer? ${isFollowUp ? 'YES (ask a focused follow-up question digging deeper or clarifying what they mentioned/missed)' : 'NO (transition to a related core topic for the target role at the adjusted difficulty)'}
- Do NOT repeat any of these previously asked questions: ${previousQuestions.join(' | ')}

Return ONLY valid JSON adhering strictly to this format without markdown wraps:
{
  "question": "Your adaptive next question here",
  "category": "${previousCategory}",
  "topic": "Specific subject topic (e.g., Java, OOP, SQL, DSA, React, Node.js, HR)",
  "difficulty": "${nextDifficulty}",
  "isFollowUp": ${isFollowUp},
  "adaptationReason": "Short 1-sentence reason why this question and difficulty were selected",
  "expectedAnswer": "Key concepts, steps, or examples expected in a complete answer"
}`;
};

const evaluateInterviewAnswerPrompt = ({
  question,
  studentAnswer,
  expectedAnswer,
  targetRole,
  difficulty,
  category,
  topic,
}) => {
  return `You are an expert AI Technical Recruiter & Placement Mentor evaluating a candidate's response in a mock placement interview.

Candidate Target Role: ${targetRole}
Question Category: ${category || 'Technical'}
Subject Topic: ${topic || 'Core Engineering'}
Difficulty Level: ${difficulty || 'Medium'}

Question Asked:
"${question}"

Expected Answer Reference:
"${expectedAnswer || 'Industry standard best practices and clear conceptual understanding'}"

Candidate's Answer:
"${studentAnswer}"

Evaluate the answer thoroughly across:
1. Technical correctness (accuracy of concepts/syntax)
2. Problem-solving ability (logical reasoning, edge cases, trade-offs, complexity/approach)
3. Relevance (directly addressing the question without fluff)
4. Completeness (covering all essential components)
5. Clarity & Communication (well-articulated, structured, easy to follow)

Also generate a Smart Answer Improvement guide in beginner-friendly language:
- Classify answerStatus strictly as "Correct" (score >= 8), "Partially Correct" (score 5-7), or "Incorrect" (score <= 4).
- List specific missing points.
- Write a complete, interview-ready improved answer.
- Explain simply why the improved answer is better for a college student to learn.
- List important technical/interview keywords the student should include.

Return ONLY valid JSON adhering strictly to this format without markdown wraps:
{
  "score": 8,
  "correctness": 8,
  "problemSolving": 8,
  "relevance": 9,
  "clarity": 7,
  "completeness": 8,
  "answerStatus": "Correct",
  "strengths": [
    "Identified core concepts correctly",
    "Used appropriate technical terminology"
  ],
  "weaknesses": [
    "Did not mention real-world trade-offs or examples"
  ],
  "feedback": "Your explanation is solid on theory, but you could enhance it by adding a concise real-world code example.",
  "suggestions": [
    "Structure your response with the Definition-Example-Tradeoff technique",
    "Mention performance or scalability implications"
  ],
  "missingPoints": [
    "Did not mention time/space complexity or edge cases",
    "Missing a concrete code or project example"
  ],
  "improvedAnswer": "A complete, crisp, interview-ready answer that incorporates all key points and a practical example.",
  "whyBetter": "This improved answer starts with a clear one-line definition, explains how it works step-by-step, gives a practical example, and mentions edge cases — which makes it easy for interviewers to follow.",
  "importantKeywords": ["Keyword1", "Keyword2", "Keyword3", "Keyword4"]
}`;
};

const generateInterviewReportPrompt = ({ targetRole, company = null, answersWithEvals }) => {
  const answerSummary = answersWithEvals.map((item, idx) => `
Q${idx + 1} (${item.topic || item.category} - ${item.difficulty || 'Medium'}): ${item.question}
Answer: ${item.studentAnswer}
Verdict: ${item.evaluation?.answerStatus || 'Partially Correct'} (${item.evaluation?.score || 7}/10)
Feedback: ${item.evaluation?.feedback || 'N/A'}
`).join('\n');

  return `You are the Lead Technical Interview Committee Chair for campus placements.
Review this completed mock interview for a "${targetRole}" candidate${company ? ` targeting "${company}"` : ''}:

${answerSummary}

Synthesize a comprehensive final report and a personalized 5-day preparation roadmap based strictly on the candidate's actual answers above.
Return ONLY valid JSON adhering strictly to this format without markdown wraps:
{
  "overallScore": 82,
  "technicalScore": 80,
  "problemSolvingScore": 78,
  "communicationScore": 85,
  "relevanceScore": 84,
  "completenessScore": 79,
  "strengths": [
    "Strong foundational knowledge in core domain topics",
    "Confident and clear articulation of concepts"
  ],
  "weaknesses": [
    "Could provide more concrete production examples",
    "Needs deeper review on edge cases"
  ],
  "improvementPlan": [
    { "day": 1, "title": "Core Foundations Review", "tasks": ["Review fundamental concepts", "Solve 5 quick practice questions"] },
    { "day": 2, "title": "Edge Cases & Problem Solving", "tasks": ["Study edge-case handling and complexity analysis", "Solve 2 coding problems"] },
    { "day": 3, "title": "Database Optimization & Queries", "tasks": ["Review indexing, joins, and ACID transactions"] },
    { "day": 4, "title": "System Design & Architecture", "tasks": ["Review RESTful patterns, caching, and state management"] },
    { "day": 5, "title": "Comprehensive Mock Retake", "tasks": ["Take a full-length adaptive mock interview to benchmark improvement"] }
  ]
}`;
};

const generateLearningRecommendationPrompt = ({
  targetRole,
  weakTopics = [],
  averageScores = {},
  resumeSkills = [],
}) => {
  return `You are an AI Career Placement Mentor.
A student aiming to become a "${targetRole}" has the following performance profile:
- Weak Topics: ${weakTopics.join(', ') || 'General fundamentals'}
- Topic Averages: ${JSON.stringify(averageScores)}
- Resume Skills: ${resumeSkills.join(', ') || 'Standard beginner toolkit'}

Recommend a prioritized action plan.
Return ONLY valid JSON adhering to this format without markdown wraps:
{
  "priorityRecommendations": [
    {
      "priority": 1,
      "topic": "Node.js",
      "reason": "Critical prerequisite for MERN/Backend roles with low recent practice accuracy",
      "actionItems": [
        "Practice 10 Node.js async & event-loop questions",
        "Review stream handling and error middleware patterns"
      ]
    }
  ],
  "overallAdvice": "Focus on high-yield backend concepts to balance out your strong foundation."
}`;
};

module.exports = {
  generateQuestionPrompt,
  generateAdaptiveFollowUpPrompt,
  evaluateInterviewAnswerPrompt,
  generateInterviewReportPrompt,
  generateLearningRecommendationPrompt,
};
