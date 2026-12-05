import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/auth/ProtectedRoute';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';

// Public Pages
import LandingPage from './pages/public/LandingPage';
import AboutPage from './pages/public/AboutPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';

// Student Pages
import Dashboard from './pages/student/Dashboard';
import ProfilePage from './pages/student/ProfilePage';
import ResumeManagerPage from './pages/student/ResumeManagerPage';
import PracticeSetupPage from './pages/student/PracticeSetupPage';
import PracticeSessionPage from './pages/student/PracticeSessionPage';
import PracticeHistoryPage from './pages/student/PracticeHistoryPage';
import MockInterviewSetupPage from './pages/student/MockInterviewSetupPage';
import MockInterviewRoomPage from './pages/student/MockInterviewRoomPage';
import InterviewReportPage from './pages/student/InterviewReportPage';
import PerformanceAnalyticsPage from './pages/student/PerformanceAnalyticsPage';
import RecommendationsPage from './pages/student/RecommendationsPage';
import CodingPracticePage from './pages/student/CodingPracticePage';
import CodingProblemDetailPage from './pages/student/CodingProblemDetailPage';
import LearningRoadmapPage from './pages/student/LearningRoadmapPage';
import SkillGapPage from './pages/student/SkillGapPage';
import CompanyPrepPage from './pages/student/CompanyPrepPage';
import CompanyDetailPage from './pages/student/CompanyDetailPage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminStudentsPage from './pages/admin/AdminStudentsPage';
import AdminQuestionsPage from './pages/admin/AdminQuestionsPage';
import AdminInterviewsPage from './pages/admin/AdminInterviewsPage';

function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Public Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        {/* Student Protected Routes */}
        <Route
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/resume" element={<ResumeManagerPage />} />
          <Route path="/practice" element={<PracticeSetupPage />} />
          <Route path="/practice/session" element={<PracticeSessionPage />} />
          <Route path="/practice/history" element={<PracticeHistoryPage />} />
          <Route path="/coding" element={<CodingPracticePage />} />
          <Route path="/coding/:id" element={<CodingProblemDetailPage />} />
          <Route path="/interview" element={<MockInterviewSetupPage />} />
          <Route path="/mock-interview/setup" element={<MockInterviewSetupPage />} />
          <Route path="/interview/:id" element={<MockInterviewRoomPage />} />
          <Route path="/interview/:id/report" element={<InterviewReportPage />} />
          <Route path="/companies" element={<CompanyPrepPage />} />
          <Route path="/companies/:slug" element={<CompanyDetailPage />} />
          <Route path="/roadmap" element={<LearningRoadmapPage />} />
          <Route path="/skills" element={<SkillGapPage />} />
          <Route path="/performance" element={<PerformanceAnalyticsPage />} />
          <Route path="/analytics" element={<PerformanceAnalyticsPage />} />
          <Route path="/recommendations" element={<RecommendationsPage />} />
        </Route>

        {/* Admin Protected Routes */}
        <Route
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/students" element={<AdminStudentsPage />} />
          <Route path="/admin/questions" element={<AdminQuestionsPage />} />
          <Route path="/admin/interviews" element={<AdminInterviewsPage />} />
          <Route path="/admin/companies" element={<CompanyPrepPage />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;
