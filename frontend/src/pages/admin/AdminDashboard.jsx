import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import {
  Users,
  Bot,
  Database,
  Award,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  CheckCircle2,
  Loader2,
  BarChart3,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminStats = async () => {
      try {
        const res = await api.get('/admin/statistics');
        if (res.data.success) {
          setStats(res.data.statistics);
        }
      } catch (err) {
        console.error('Failed to load admin statistics:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAdminStats();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-3" />
        <p className="text-slate-600 text-sm font-medium">Loading placement officer metrics...</p>
      </div>
    );
  }

  const s = stats || {
    totalStudents: 0,
    totalInterviews: 0,
    totalQuestions: 0,
    avgInterviewScore: 0,
    roleDistribution: [],
  };

  const hasRoleData = s.roleDistribution && s.roleDistribution.length > 0;
  const roleChartData = hasRoleData
    ? s.roleDistribution.map((item) => ({
        name: item._id || 'Unspecified',
        count: item.count,
      }))
    : [];

  return (
    <div className="space-y-6 pb-12">
      {/* Admin Header */}
      <div className="p-6 sm:p-8 bg-slate-900 rounded-xl text-white border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-slate-800 border border-slate-700 text-slate-300 text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
            <span>Placement & Training Cell Administration</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Institutional Placement Portal</h1>
          <p className="text-slate-400 text-xs sm:text-sm max-w-xl leading-relaxed">
            Monitor student placement readiness, question bank curation, and interview performance metrics across departments.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/admin/questions"
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs sm:text-sm rounded-lg shadow-sm transition-colors flex items-center gap-2"
          >
            <Database className="w-4 h-4" />
            <span>Manage Question Bank</span>
          </Link>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Registered Students</p>
            <h3 className="text-xl font-bold text-slate-900 mt-0.5">{s.totalStudents}</h3>
          </div>
        </div>

        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-700 border border-slate-200 flex items-center justify-center shrink-0">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Interviews Conducted</p>
            <h3 className="text-xl font-bold text-slate-900 mt-0.5">{s.totalInterviews}</h3>
          </div>
        </div>

        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-700 border border-slate-200 flex items-center justify-center shrink-0">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Question Bank Size</p>
            <h3 className="text-xl font-bold text-slate-900 mt-0.5">{s.totalQuestions}</h3>
          </div>
        </div>

        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center shrink-0">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Avg Interview Score</p>
            <h3 className="text-xl font-bold text-slate-900 mt-0.5">{s.avgInterviewScore}%</h3>
          </div>
        </div>
      </div>

      {/* Cohort Career Distribution Chart (Recharts) */}
      <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-blue-600" />
              <span>Target Role Aspirations Across Student Cohort</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">Distribution based on student profile selections</p>
          </div>
        </div>

        {hasRoleData ? (
          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={roleChartData} margin={{ top: 15, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fill: '#475569', fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fill: '#475569', fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderRadius: '8px',
                    color: '#fff',
                    border: 'none',
                    fontSize: '12px',
                  }}
                  itemStyle={{ color: '#93c5fd' }}
                />
                <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} name="Students" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="p-8 bg-slate-50 rounded-lg border border-dashed border-slate-300 text-center space-y-1">
            <p className="text-xs font-semibold text-slate-800">No student role data recorded yet</p>
            <p className="text-[11px] text-slate-500">
              Role distribution statistics will populate automatically as registered students configure their target job profiles.
            </p>
          </div>
        )}
      </div>

      {/* Quick Nav Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          to="/admin/students"
          className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm hover:border-slate-300 transition-colors space-y-2 group"
        >
          <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
            Student Roster & Verification
          </h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Browse registered candidates, inspect resume skill matches, and toggle account activation status.
          </p>
          <div className="pt-1 flex items-center gap-1.5 text-xs font-semibold text-blue-600">
            <span>Open Student Directory</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </Link>

        <Link
          to="/admin/questions"
          className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm hover:border-slate-300 transition-colors space-y-2 group"
        >
          <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 flex items-center justify-center">
            <Database className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
            Curate Question Bank
          </h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Add custom company-specific technical problems, HR behavioral questions, and aptitude MCQs.
          </p>
          <div className="pt-1 flex items-center gap-1.5 text-xs font-semibold text-blue-600">
            <span>Manage Questions</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </Link>

        <Link
          to="/admin/interviews"
          className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm hover:border-slate-300 transition-colors space-y-2 group"
        >
          <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 flex items-center justify-center">
            <Bot className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
            Live Interview Monitor
          </h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Audit mock interview reports across students, inspect transcripts, and review AI scoring objectivity.
          </p>
          <div className="pt-1 flex items-center gap-1.5 text-xs font-semibold text-blue-600">
            <span>View Interview Activity</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </Link>
      </div>
    </div>
  );
};

export default AdminDashboard;
