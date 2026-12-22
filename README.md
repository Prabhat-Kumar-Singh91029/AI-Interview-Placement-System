# AI Interview & Placement Preparation System

An end-to-end full-stack web application designed for college students and institutional placement cells to master technical, HR, and aptitude campus recruitment rounds through dynamic AI-generated mock interviews, real-time rubric answer evaluation, resume skill matching, and personalized 5-day improvement roadmaps.

---

## 1. Key Modules & Features

### 👨‍🎓 Student Portal
1. **Authentication & Profile**: Secure JWT-based registration with automatic profile provisioning, target role specialization, and skill tags.
2. **Resume Skill Gap Analyzer**: Upload PDF resumes to automatically benchmark skills against industry expectations (MERN, Java, Full Stack, Data Analyst, etc.) and extract missing competencies.
3. **Practice Module**: Filterable MCQ test engine across Technical (14 topics), HR (10 topics), and Quantitative Aptitude (11 topics) with real-time timers and instant explanations.
4. **AI Mock Interview Chamber**: Turn-by-turn simulation where AI asks role-tailored questions. Supports speech-to-text voice answering or typing.
5. **Real-time AI Answer Evaluation**: Instant scoring (1-10) assessing Technical Correctness, Communication Clarity, Relevance, and Completeness with strengths and actionable weaknesses.
6. **Comprehensive Final Report**: Computes placement readiness scores, provides an official printable dossier, and prescribes a personalized 5-day study plan.
7. **Personalized Recommendation Engine**: Multi-factor ranking algorithm prioritizing high-yield topics based on test accuracy, role prerequisites, and resume gaps.
8. **Performance Dashboard**: Interactive category progress bars, score trajectories, and weak vs. strong topic breakdowns.

### 🛡️ Placement Admin Portal
1. **Institutional Statistics**: Cohort readiness metrics, total interviews, question counts, and average placement score.
2. **Student Directory**: Searchable candidate roster, resume match scores, detailed student dossiers, and account activation toggles.
3. **Question Bank Management**: Full CRUD capabilities to add, edit, and categorize custom interview and aptitude questions.
4. **Live Interview Monitoring**: Audit student interview transcripts and AI evaluation objectivity.

---

## 2. Technology Stack

- **Frontend**: React.js (Vite), React Router v6, Tailwind CSS, Lucide React icons, Axios
- **Backend**: Node.js, Express.js, REST APIs, JSON Web Tokens (JWT), bcryptjs, Multer
- **Database**: MongoDB & Mongoose ODM
- **AI Service Layer**: Decoupled, pluggable backend engine connecting to Google Gemini API with structured prompt engineering and an intelligent offline fallback engine (guaranteeing 100% uptime even if API quotas or keys are unavailable).

---

## 3. Project Directory Structure

```text
ai-placement-system/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB Mongoose connection
│   ├── controllers/
│   │   ├── adminController.js    # Platform stats & student management
│   │   ├── aiController.js       # AI question gen & evaluation endpoints
│   │   ├── analyticsController.js# Performance & trajectory metrics
│   │   ├── authController.js     # Register, login, password changes
│   │   ├── interviewController.js# Turn-by-turn interview simulation & reports
│   │   ├── practiceController.js # Timed MCQ tests & scorecards
│   │   ├── profileController.js  # Profile & PDF resume management
│   │   ├── questionController.js # Question bank CRUD & taxonomy
│   │   └── recommendController.js# Multi-factor learning recommendations
│   ├── middleware/
│   │   ├── authMiddleware.js     # JWT protection & role authorization
│   │   ├── errorMiddleware.js    # Centralized JSON error responses
│   │   └── uploadMiddleware.js   # Multer PDF filter (5MB limit)
│   ├── models/
│   │   ├── User.js
│   │   ├── StudentProfile.js
│   │   ├── Question.js
│   │   ├── PracticeAttempt.js
│   │   ├── Interview.js
│   │   ├── InterviewAnswer.js
│   │   └── Performance.js
│   ├── routes/
│   ├── services/
│   │   ├── aiService.js          # Pluggable AI engine with offline fallback
│   │   └── recommendationEngine.js
│   ├── utils/
│   │   ├── aiPrompts.js          # Structured JSON prompts
│   │   ├── resumeAnalyzer.js     # Role skill benchmarks & gap detector
│   │   └── seedData.js           # Question bank seed & default Admin account
│   ├── server.js
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/           # Navbar, Sidebar, ProtectedRoute, Modals
    │   ├── context/              # AuthContext (JWT session management)
    │   ├── layouts/              # DashboardLayout, PublicLayout
    │   ├── pages/
    │   │   ├── public/           # Landing, About, Login, Register
    │   │   ├── student/          # Dashboard, Profile, Resume, Practice, Mock Interview, Reports
    │   │   └── admin/            # AdminDashboard, Students, Questions, Interviews
    │   ├── services/             # Axios client with JWT interceptor
    │   ├── App.jsx
    │   └── main.jsx
    ├── index.html
    └── package.json
```

---

## 4. Setup & Running Instructions

### Prerequisites
- Node.js (v18 or higher recommended)
- MongoDB installed locally or MongoDB Atlas connection URI

### Step 1: Backend Setup
1. Open a terminal and navigate to `backend`:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure `.env` file (pre-configured with local MongoDB defaults):
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/ai_placement_system
   JWT_SECRET=supersecretjwtkey_ai_placement_prep_2025_secure_key
   JWT_EXPIRES_IN=7d
   AI_API_KEY=your_gemini_api_key_here (optional: fallback engine active by default)
   CLIENT_URL=http://localhost:5173
   ```
4. Seed the database with questions and default admin account:
   ```bash
   npm run seed
   ```
   *(Creates default Admin: `admin@placement.edu` / `AdminPassword123!`)*
5. Start the backend server:
   ```bash
   npm run dev
   ```
   Server will run on `http://localhost:5000`.

### Step 2: Frontend Setup
1. Open a second terminal and navigate to `frontend`:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to `http://localhost:5173`.

---

## 5. Quick Test / Viva Credentials

For demonstrations and examiners, you can use either the 1-click fill buttons on `/login` or these credentials:

| Role | Email | Password |
|---|---|---|
| **Placement Admin** | `admin@placement.edu` | `AdminPassword123!` |
| **Student (New)** | Register on `/register` with any college email | Minimum 6 characters |

---

## 6. Complete API Reference

| Method | Endpoint | Description | Access |
|---|---|---|---|
| `POST` | `/api/auth/register` | Register new student and create empty profile | Public |
| `POST` | `/api/auth/login` | Login and receive JWT token | Public |
| `GET` | `/api/auth/me` | Fetch authenticated user details | Private |
| `GET` | `/api/profile` | Get student profile, skills, and resume metadata | Private |
| `PUT` | `/api/profile` | Update profile details and target role | Private |
| `POST` | `/api/profile/resume`| Upload PDF resume and trigger skill analysis | Private |
| `DELETE`| `/api/profile/resume`| Delete uploaded resume file | Private |
| `GET` | `/api/questions/taxonomy`| Distinct categories, topics, and difficulties | Public |
| `GET` | `/api/questions` | List questions with pagination & topic filter | Public |
| `POST` | `/api/practice/start` | Start randomized MCQ practice test | Private |
| `POST` | `/api/practice/submit`| Submit answers, compute score %, and update history | Private |
| `GET` | `/api/practice/history`| List past practice test attempts | Private |
| `POST` | `/api/interviews/start`| Generate dynamic questions and start mock interview | Private |
| `POST` | `/api/interviews/:id/answer`| Submit turn-by-turn answer and receive AI critique | Private |
| `POST` | `/api/interviews/:id/complete`| Complete session and synthesize 5-day plan | Private |
| `GET` | `/api/interviews/:id` | View full interview transcript and evaluation | Private |
| `GET` | `/api/performance` | Get category scores, streak, and stats | Private |
| `GET` | `/api/performance/topics`| Strong vs. weak topic accuracies | Private |
| `GET` | `/api/recommendations` | Get prioritized learning recommendations | Private |
| `GET` | `/api/admin/statistics`| Placement cohort metrics & role distribution | Admin |
| `GET` | `/api/admin/students` | Search and list registered students | Admin |
| `PATCH` | `/api/admin/students/:id/status`| Toggle active/deactivated student account | Admin |
| `POST` | `/api/admin/questions`| Add new question to question bank | Admin |

---

## 7. Viva Q&A Guide for Project Defense

**Q1: How does the AI mock interview evaluation ensure high availability?**
> *Answer*: The backend uses a decoupled service pattern (`aiService.js`). While it connects to LLM APIs (such as Google Gemini) when configured, it features a built-in rubric-based heuristic engine with keyword parsing and conceptual markers that guarantees uninterrupted mock interviews and realistic scoring even when offline or when external API quotas expire.

**Q2: How is the personalized recommendation engine formulated?**
> *Answer*: The recommendation engine uses a multi-factor ranking algorithm:
> `PriorityScore = (100 - CurrentScore) * RoleWeight + MissingResumeSkillBonus`.
> It prioritizes topics that are prerequisites for the student's selected target role, flags subjects where recent practice scores fell below 70%, and boosts topics missing from the student's uploaded PDF resume.

**Q3: How are resumes securely processed without bloating MongoDB?**
> *Answer*: PDF resumes are processed via Multer with strict MIME-type and 5MB size validation. The binary PDF files are stored on disk in `backend/uploads/resumes/` while only required metadata (filename, path, upload timestamp, extracted skills, and match scores) are stored in MongoDB.
