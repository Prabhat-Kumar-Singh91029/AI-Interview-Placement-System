import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import {
  Bot,
  Code2,
  Flame,
  Award,
  CheckCircle2,
  TrendingUp,
  ArrowRight,
  Target,
  Building2,
  Calendar,
  AlertTriangle,
  Loader2,
} from 'lucide-react';

const Dashboard = () => {
  const { user, profile } = useAuth();
  const [metrics, setMetrics] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [weaknessReport, setWeaknessReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [perfRes, recRes] = await Promise.all([
          api.get('/performance'),
          api.get('/recommendations'),
        ]);

        if (perfRes.data.success) {
          setMetrics(perfRes.data.metrics);
        }
        if (recRes.data.success) {
          setRecommendations(recRes.data.priorityRecommendations || []);
          setWeaknessReport(recRes.data.weaknessReport || null);
        }
      } catch (err) {
        console.error('Error loading dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-3" />
        <p className="text-slate-600 text-sm font-medium">Loading your placement workspace...</p>
      </div>
    );
  }

  const overallScore = metrics?.overallScore ?? 0;
  const targetRole = profile?.targetRole || metrics?.profileSummary?.targetRole || 'Not Selected';
  const completionPercentage = profile?.completionPercentage ?? metrics?.profileSummary?.completionPercentage ?? 0;
  const stats = metrics?.statistics || {
    totalQuestionsAttempted: 0,
    totalQuestionsCorrect: 0,
    totalInterviewsCompleted: 0,
    accuracyRate: 0,
    learningStreak: 0,
  };
  const categoryAverages = metrics?.categoryAverages || {
    Technical: 0,
    HR: 0,
    Aptitude: 0,
    Interview: 0,
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Welcome Header */}
      <div className="p-6 sm:p-8 bg-slate-900 rounded-xl text-white border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-slate-800 border border-slate-700 text-slate-300 text-xs font-semibold">
            <Target className="w-3.5 h-3.5 text-blue-400" />
            <span>Target Role: {targetRole}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Welcome, {user?.name || 'Student'}
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm max-w-xl leading-relaxed">
            Practice adaptive AI mock interviews, analyze subject weaknesses, follow your 7/15/30-day roadmap, and prepare for top placement companies.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-stretch sm:self-auto">
          <Link
            to="/interview"
            className="flex-1 sm:flex-none px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs sm:text-sm rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2"
          >
            <Bot className="w-4 h-4" />
            <span>Adaptive Interview</span>
          </Link>
          <Link
            to="/companies"
            className="flex-1 sm:flex-none px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-xs sm:text-sm rounded-lg border border-slate-700 transition-colors flex items-center justify-center gap-2"
          >
            <Building2 className="w-4 h-4" />
            <span>Company Prep</span>
          </Link>
        </div>
      </div>

      {/* Overview Metric Cards (Strictly Real DB Data) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center shrink-0">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Active Days</p>
            <h3 className="text-xl font-bold text-slate-900 mt-0.5">{stats.learningStreak} Days</h3>
          </div>
        </div>

        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 flex items-center justify-center shrink-0">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Overall Score</p>
            <h3 className="text-xl font-bold text-slate-900 mt-0.5">{overallScore}%</h3>
          </div>
        </div>

        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-700 border border-slate-200 flex items-center justify-center shrink-0">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Interviews Done</p>
            <h3 className="text-xl font-bold text-slate-900 mt-0.5">{stats.totalInterviewsCompleted}</h3>
          </div>
        </div>

        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Practice Accuracy</p>
            <h3 className="text-xl font-bold text-slate-900 mt-0.5">{stats.accuracyRate}%</h3>
          </div>
        </div>
      </div>

      {/* Category Performance & Profile Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Placement Readiness by Category</h2>
              <p className="text-xs text-slate-500 mt-0.5">Calculated from your completed attempts (Benchmark: 75%)</p>
            </div>
            <Link to="/performance" className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1">
              <span>View Analytics</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-4">
            {[
              { label: 'Technical Knowledge', val: categoryAverages.Technical, bar: 'bg-blue-600', text: 'text-blue-600' },
              { label: 'HR & Behavioral Soft Skills', val: categoryAverages.HR, bar: 'bg-slate-800', text: 'text-slate-800' },
              { label: 'Quantitative Aptitude', val: categoryAverages.Aptitude, bar: 'bg-indigo-600', text: 'text-indigo-600' },
              { label: 'Mock Interview Performance', val: categoryAverages.Interview, bar: 'bg-emerald-600', text: 'text-emerald-600' },
            ].map((row) => (
              <div key={row.label}>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-700">{row.label}</span>
                  <span className={`${row.text} font-bold`}>{row.val}%</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className={`h-full ${row.bar}`} style={{ width: `${row.val}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Profile Completion & Quick Links */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <h2 className="text-base font-bold text-slate-900">Profile & Resume</h2>

            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-1.5">
                <span>Profile Completion</span>
                <span className="text-blue-600 font-bold">{completionPercentage}%</span>
              </div>
              <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                <div className="h-full bg-blue-600" style={{ width: `${completionPercentage}%` }} />
              </div>
            </div>

            <div className="space-y-2 text-xs text-slate-600">
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Target Role:</span>
                <span className="font-semibold text-slate-800">{targetRole}</span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Resume Uploaded:</span>
                <span className={`font-semibold ${profile?.resume?.fileName ? 'text-emerald-600' : 'text-amber-600'}`}>
                  {profile?.resume?.fileName ? 'Yes (Analyzed)' : 'Not Uploaded'}
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="text-slate-500">Resume Match Score:</span>
                <span className="font-bold text-blue-600">
                  {profile?.resume?.analysis?.matchScore ? `${profile.resume.analysis.matchScore}%` : 'Pending'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <Link
              to="/roadmap"
              className="flex-1 py-2 px-3 text-center text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg border border-blue-200 transition-colors"
            >
              Study Roadmap
            </Link>
            <Link
              to="/coding"
              className="flex-1 py-2 px-3 text-center text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg border border-slate-200 transition-colors"
            >
              Coding Lab
            </Link>
          </div>
        </div>
      </div>

      {/* Personal Weakness Snapshot (Feature 2) */}
      {weaknessReport?.hasData && weaknessReport?.subjectPerformance?.length > 0 && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <h2 className="text-base font-bold text-slate-900">Subject Strength & Weakness Detection</h2>
            </div>
            <Link to="/performance" className="text-xs font-semibold text-blue-600 hover:underline">
              Full Weakness Report →
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {weaknessReport.subjectPerformance.slice(0, 4).map((s) => (
              <div key={s.subject} className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-900">{s.subject}</p>
                  <p className="text-[11px] text-slate-500">{s.averageScore}%</p>
                </div>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                    s.status === 'Strong'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : s.status === 'Moderate'
                      ? 'bg-blue-50 text-blue-700 border-blue-200'
                      : 'bg-rose-50 text-rose-700 border-rose-200'
                  }`}
                >
                  {s.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Top Personalized Recommendations */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Personalized Learning Recommendations</h2>
              <p className="text-xs text-slate-500">Prioritized from recent test scores, interviews, and resume gaps</p>
            </div>
          </div>

          <Link to="/recommendations" className="text-xs font-semibold text-blue-600 hover:underline">
            View All Priorities
          </Link>
        </div>

        {recommendations.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            {recommendations.slice(0, 3).map((rec, index) => (
              <div
                key={index}
                className="p-4 rounded-lg border border-slate-200 bg-slate-50/70 hover:bg-white transition-colors space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-slate-200 text-slate-800">
                    Priority {rec.priority || index + 1}
                  </span>
                  <span className="text-xs font-bold text-slate-700">{rec.topic}</span>
                </div>
                <p className="text-xs text-slate-600 line-clamp-2">{rec.reason}</p>
                <div className="pt-2">
                  <Link
                    to="/practice"
                    className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                  >
                    <span>Practice this topic</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-6 bg-slate-50 rounded-lg border border-slate-200 text-center space-y-1">
            <p className="text-xs font-medium text-slate-700">No prioritized topics flagged yet.</p>
            <p className="text-[11px] text-slate-500">
              Complete a practice test or AI mock interview to generate personalized topic priorities.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
