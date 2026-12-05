import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  BarChart3,
  TrendingUp,
  Award,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  AlertOctagon,
  Sparkles,
  ArrowRight,
  Cpu,
  MessageSquare,
  Target,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  LineChart,
  Line,
  Legend,
} from 'recharts';
import { Link } from 'react-router-dom';

const PerformanceAnalyticsPage = () => {
  const [metrics, setMetrics] = useState(null);
  const [topicData, setTopicData] = useState(null);
  const [weaknessReport, setWeaknessReport] = useState(null);
  const [interviewComparison, setInterviewComparison] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const [perfRes, topicRes, weakRes, compRes] = await Promise.all([
          api.get('/performance'),
          api.get('/performance/topics'),
          api.get('/performance/weaknesses'),
          api.get('/performance/interview-comparison'),
        ]);

        if (perfRes.data.success) setMetrics(perfRes.data.metrics);
        if (topicRes.data.success) setTopicData(topicRes.data);
        if (weakRes.data.success) setWeaknessReport(weakRes.data);
        if (compRes.data.success) setInterviewComparison(compRes.data);
      } catch (err) {
        console.error('Error fetching analytics:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-3" />
        <p className="text-slate-600 text-sm font-medium">Calculating real-time analytics from your database records...</p>
      </div>
    );
  }

  const categoryAverages = metrics?.categoryAverages || {
    Technical: 0,
    HR: 0,
    Aptitude: 0,
    Interview: 0,
  };

  const interviewSummary = interviewComparison?.summary || {
    totalAttempts: 0,
    averageScore: 0,
    technicalAvg: 0,
    problemSolvingAvg: 0,
    communicationAvg: 0,
    highestScore: 0,
    improvementRate: 0,
  };

  const multiAttemptData = (interviewComparison?.attempts || []).map((att) => ({
    name: `Attempt ${att.attemptNumber}`,
    overall: att.overallScore,
    technical: att.technicalScore,
    problemSolving: att.problemSolvingScore,
    communication: att.communicationScore,
    date: new Date(att.completedAt).toLocaleDateString(),
    role: att.targetRole,
  }));

  const subjectChartData = (weaknessReport?.subjectPerformance || []).map((s) => ({
    subject: s.subject,
    score: s.averageScore,
    status: s.status,
  }));

  const categoryChartData = [
    { category: 'Technical MCQs', score: categoryAverages.Technical },
    { category: 'HR / Behavioral', score: categoryAverages.HR },
    { category: 'Aptitude', score: categoryAverages.Aptitude },
    { category: 'Mock Interview', score: categoryAverages.Interview },
  ];

  const getStatusBadge = (status) => {
    if (status === 'Strong') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (status === 'Moderate') return 'bg-blue-50 text-blue-700 border-blue-200';
    return 'bg-rose-50 text-rose-700 border-rose-200';
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Interview Performance Analytics & Weakness Intelligence</h1>
        <p className="text-xs text-slate-500 mt-1">
          Computed strictly from your recorded interviews, practice tests, and coding submissions — zero simulated or hardcoded scores.
        </p>
      </div>

      {/* Top 4 Interview Readiness Score Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-blue-600" />
            Overall Readiness
          </span>
          <p className="text-2xl font-extrabold text-slate-900">
            {interviewComparison?.hasInterviews ? `${interviewSummary.averageScore}%` : `${metrics?.overallScore || 0}%`}
          </p>
          <p className="text-[11px] text-slate-500">
            {interviewComparison?.hasInterviews
              ? `Across ${interviewSummary.totalAttempts} completed interview(s)`
              : 'No completed interviews yet'}
          </p>
        </div>

        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <Target className="w-3.5 h-3.5 text-emerald-600" />
            Technical Knowledge
          </span>
          <p className="text-2xl font-extrabold text-emerald-700">
            {interviewSummary.technicalAvg || categoryAverages.Technical || 0}%
          </p>
          <p className="text-[11px] text-slate-500">Concept accuracy & depth</p>
        </div>

        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-indigo-600" />
            Problem Solving
          </span>
          <p className="text-2xl font-extrabold text-indigo-700">
            {interviewSummary.problemSolvingAvg || 0}%
          </p>
          <p className="text-[11px] text-slate-500">Reasoning, complexity & edge cases</p>
        </div>

        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <MessageSquare className="w-3.5 h-3.5 text-purple-600" />
            Communication
          </span>
          <p className="text-2xl font-extrabold text-purple-700">
            {interviewSummary.communicationAvg || 0}%
          </p>
          <p className="text-[11px] text-slate-500 truncate" title={interviewComparison?.communicationAvailability?.note}>
            {interviewComparison?.communicationAvailability?.hasVoiceInput
              ? 'Voice + Text Clarity'
              : 'Written Answer Clarity'}
          </p>
        </div>
      </div>

      {/* Longitudinal Feedback Banner */}
      {interviewComparison?.summary?.longitudinalFeedback && (
        <div className="p-4 bg-slate-900 text-white rounded-xl shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-blue-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-bold text-blue-300 uppercase tracking-wider">Improvement Trend Insight</p>
              <p className="text-xs text-slate-200 mt-1 leading-relaxed">
                {interviewComparison.summary.longitudinalFeedback}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
            <span className="text-xs text-slate-400 font-medium">Best: {interviewSummary.highestScore}%</span>
            <span className="text-xs font-bold bg-blue-600 text-white px-2 py-0.5 rounded">
              Avg: {interviewSummary.averageScore}%
            </span>
          </div>
        </div>
      )}

      {/* Multi-Attempt Interview Comparison Line Chart */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-5">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            <span>Previous Interview Attempt Comparison & Improvement Trends</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Comparing Overall, Technical Knowledge, Problem-Solving, and Communication across your real attempts
          </p>
        </div>

        {multiAttemptData.length > 0 ? (
          <>
            <div className="h-72 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={multiAttemptData} margin={{ top: 15, right: 30, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fill: '#475569', fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#475569', fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderRadius: '8px',
                      color: '#fff',
                      border: 'none',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                  <ReferenceLine y={75} stroke="#d97706" strokeDasharray="4 4" label={{ value: '75% Cutoff', fill: '#d97706', fontSize: 11, position: 'top' }} />
                  <Line type="monotone" dataKey="overall" stroke="#2563eb" strokeWidth={3} name="Overall (%)" dot={{ r: 5 }} />
                  <Line type="monotone" dataKey="technical" stroke="#10b981" strokeWidth={2} name="Technical (%)" dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="problemSolving" stroke="#6366f1" strokeWidth={2} name="Problem Solving (%)" dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="communication" stroke="#a855f7" strokeWidth={2} name="Communication (%)" dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Attempt Comparison Table */}
            <div className="overflow-x-auto border-t border-slate-100 pt-4">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-[10px] font-bold uppercase text-slate-400 border-b border-slate-100">
                    <th className="py-2 pr-3">Attempt</th>
                    <th className="py-2 px-3">Role / Company</th>
                    <th className="py-2 px-3">Overall</th>
                    <th className="py-2 px-3">Technical</th>
                    <th className="py-2 px-3">Problem Solving</th>
                    <th className="py-2 px-3">Communication</th>
                    <th className="py-2 pl-3 text-right">Report</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {interviewComparison.attempts.map((att) => (
                    <tr key={att.interviewId} className="hover:bg-slate-50">
                      <td className="py-2.5 pr-3 font-bold text-slate-900">#{att.attemptNumber}</td>
                      <td className="py-2.5 px-3 text-slate-700">
                        {att.company ? `${att.company} — ` : ''}
                        {att.targetRole}
                      </td>
                      <td className="py-2.5 px-3 font-bold text-blue-600">{att.overallScore}%</td>
                      <td className="py-2.5 px-3">{att.technicalScore}%</td>
                      <td className="py-2.5 px-3">{att.problemSolvingScore}%</td>
                      <td className="py-2.5 px-3">{att.communicationScore}%</td>
                      <td className="py-2.5 pl-3 text-right">
                        <Link
                          to={`/interview/${att.interviewId}/report`}
                          className="text-blue-600 font-semibold hover:underline"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="p-8 bg-slate-50 rounded-lg border border-dashed border-slate-300 text-center space-y-2">
            <p className="text-xs font-semibold text-slate-800">No mock interview attempts recorded yet</p>
            <p className="text-[11px] text-slate-500">
              Complete an Adaptive AI Mock Interview to populate your real multi-attempt comparisons and subject analytics.
            </p>
            <Link
              to="/interview"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold mt-2"
            >
              <span>Take First Mock Interview</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        )}
      </div>

      {/* Feature 2: Personal Weakness Detection & Subject-Wise Performance */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <AlertOctagon className="w-5 h-5 text-blue-600" />
              <span>Personal Weakness Detection & Subject-Wise Classification</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Calculated from actual interview answers, practice quizzes, and coding submissions (Strong ≥ 75%, Moderate 55–74%, Needs Improvement &lt; 55%)
            </p>
          </div>
          <Link to="/roadmap" className="text-xs font-bold text-blue-600 hover:underline shrink-0">
            Generate Roadmap from Weaknesses →
          </Link>
        </div>

        {weaknessReport?.hasData && subjectChartData.length > 0 ? (
          <>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={subjectChartData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="subject" tick={{ fill: '#475569', fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#475569', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', border: 'none', fontSize: '12px' }}
                  />
                  <ReferenceLine y={75} stroke="#10b981" strokeDasharray="4 4" />
                  <Bar dataKey="score" fill="#2563eb" radius={[4, 4, 0, 0]} name="Subject Score (%)" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Subject Cards e.g., Java: Strong, SQL: Moderate, DSA: Needs Improvement */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {weaknessReport.subjectPerformance.map((subj) => (
                <div
                  key={subj.subject}
                  className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-xs font-bold text-slate-900">{subj.subject}</p>
                    <p className="text-[11px] text-slate-500">
                      {subj.averageScore}% ({subj.attempts} attempt{subj.attempts > 1 ? 's' : ''})
                    </p>
                  </div>
                  <span className={`px-2 py-0.5 text-[10px] font-bold rounded border ${getStatusBadge(subj.status)}`}>
                    {subj.status}
                  </span>
                </div>
              ))}
            </div>

            {/* Frequently Incorrect Questions / Concepts */}
            {weaknessReport.frequentlyIncorrect?.length > 0 && (
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <h3 className="text-xs font-bold text-rose-800 uppercase tracking-wider flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                  <span>Frequently Incorrect / Low-Scoring Concepts</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {weaknessReport.frequentlyIncorrect.slice(0, 4).map((item, idx) => (
                    <div key={idx} className="p-3.5 bg-rose-50/40 border border-rose-200 rounded-lg space-y-1 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-rose-900">{item.topic}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-100 text-rose-800">
                          {item.lastScore} • {item.source}
                        </span>
                      </div>
                      <p className="text-slate-700 font-medium line-clamp-2">{item.question}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="p-6 bg-slate-50 rounded-lg border border-slate-200 text-center text-xs text-slate-500">
            No subject performance recorded yet. Attempt a Practice Test or Adaptive Mock Interview to see subject-wise strengths & weaknesses.
          </div>
        )}
      </div>

      {/* Category Performance Bars */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-blue-600" />
              <span>Category Benchmark vs Institutional Placement Cutoff (75%)</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">Calculated from completed practice sets and mock interviews</p>
          </div>
        </div>

        <div className="h-60 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categoryChartData} margin={{ top: 15, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="category" tick={{ fill: '#475569', fontSize: 12 }} />
              <YAxis domain={[0, 100]} tick={{ fill: '#475569', fontSize: 12 }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', border: 'none', fontSize: '12px' }}
                itemStyle={{ color: '#93c5fd' }}
              />
              <ReferenceLine y={75} stroke="#d97706" strokeDasharray="4 4" />
              <Bar dataKey="score" fill="#2563eb" radius={[4, 4, 0, 0]} name="Your Average (%)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Strengths vs Weaknesses & Improvement Plan */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3">
          <h3 className="text-xs font-bold text-emerald-800 uppercase tracking-wider flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Identified Strengths</span>
          </h3>
          {weaknessReport?.strengths?.length > 0 ? (
            <ul className="space-y-2 text-xs text-slate-700">
              {weaknessReport.strengths.map((str, i) => (
                <li key={i} className="p-2.5 bg-emerald-50 border border-emerald-100 rounded-lg font-medium text-emerald-900">
                  {str}
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-4 bg-slate-50 rounded-lg text-center text-xs text-slate-500 border border-slate-200">
              Score 75%+ on subjects in tests or interviews to register strengths.
            </div>
          )}
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3">
          <h3 className="text-xs font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <span>Detected Weaknesses & Next Actions</span>
          </h3>
          {weaknessReport?.improvementPlan?.length > 0 ? (
            <div className="space-y-2">
              {weaknessReport.improvementPlan.map((plan, idx) => (
                <div key={idx} className="p-3 bg-amber-50/60 border border-amber-200 rounded-lg text-xs space-y-1">
                  <div className="flex justify-between font-bold text-amber-950">
                    <span>#{plan.priority} {plan.subject}</span>
                    <span>{plan.currentScore}% ({plan.status})</span>
                  </div>
                  <p className="text-slate-700">{plan.recommendedAction}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-4 bg-slate-50 rounded-lg text-center text-xs text-slate-500 border border-slate-200">
              No weaknesses flagged yet. Attempt interviews or quizzes to receive targeted remediation steps.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PerformanceAnalyticsPage;
