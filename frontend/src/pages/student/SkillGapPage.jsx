import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import {
  Target,
  CheckCircle2,
  AlertOctagon,
  AlertTriangle,
  Lightbulb,
  ArrowRight,
  TrendingUp,
  FolderGit2,
  Sparkles,
  Loader2,
  Calendar,
  Layers,
  Award,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const SkillGapPage = () => {
  const { profile, refreshProfile } = useAuth();
  const [selectedRole, setSelectedRole] = useState(profile?.targetRole || 'Full Stack Developer');
  const [saveToProfile, setSaveToProfile] = useState(false);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [availableRoles, setAvailableRoles] = useState([]);
  const [statusMsg, setStatusMsg] = useState('');

  // Fetch available roles
  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const res = await api.get('/skills/roles');
        if (res.data.success) {
          setAvailableRoles(res.data.roles);
        }
      } catch (err) {
        console.error('Failed to fetch roles:', err);
      }
    };
    fetchRoles();
  }, []);

  // Run analysis on mount with current profile target role
  useEffect(() => {
    if (profile?.targetRole) {
      setSelectedRole(profile.targetRole);
      runGapAnalysis(profile.targetRole, false);
    } else {
      runGapAnalysis('Full Stack Developer', false);
    }
  }, [profile?.targetRole]);

  const runGapAnalysis = async (roleToAnalyze, shouldSave = false) => {
    setLoading(true);
    setStatusMsg('');
    try {
      const res = await api.post('/skills/gap-analysis', {
        targetRole: roleToAnalyze,
        saveToProfile: shouldSave,
      });

      if (res.data.success) {
        setAnalysis(res.data.analysis);
        if (shouldSave) {
          await refreshProfile();
          setStatusMsg('Target role updated and synchronized with your profile.');
        }
      }
    } catch (err) {
      console.error('Skill gap analysis error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyzeSubmit = (e) => {
    e.preventDefault();
    runGapAnalysis(selectedRole, saveToProfile);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">AI Skill Gap Analyzer</h1>
          <p className="text-xs text-slate-500 mt-1">
            Evaluate your technical competencies against campus recruitment benchmarks and generate a tailored remediation plan.
          </p>
        </div>

        {/* Role Selector Bar */}
        <form onSubmit={handleAnalyzeSubmit} className="flex flex-wrap items-center gap-2">
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-600"
          >
            {availableRoles.length > 0 ? (
              availableRoles.map((r) => (
                <option key={r.key} value={r.key}>
                  {r.title}
                </option>
              ))
            ) : (
              <>
                <option value="Full Stack Developer">Full Stack Web Developer</option>
                <option value="MERN Developer">MERN Stack Developer</option>
                <option value="Frontend Developer">Frontend Engineer</option>
                <option value="Backend Developer">Backend Engineer</option>
                <option value="Java Developer">Java Enterprise Developer</option>
                <option value="Python Developer">Python Developer</option>
                <option value="Software Engineer">Software Engineer (General SDE)</option>
                <option value="Data Analyst">Data Analyst / Associate BI</option>
              </>
            )}
          </select>

          <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer px-2">
            <input
              type="checkbox"
              checked={saveToProfile}
              onChange={(e) => setSaveToProfile(e.target.checked)}
              className="rounded border-slate-300 text-blue-600"
            />
            <span>Set as profile target</span>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors flex items-center gap-1.5 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            <span>Run Analysis</span>
          </button>
        </form>
      </div>

      {statusMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-lg flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      {loading && !analysis ? (
        <div className="p-16 text-center bg-white rounded-xl border border-slate-200">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-700">Evaluating role benchmark matrix...</p>
        </div>
      ) : analysis ? (
        <div className="space-y-6">
          {/* Top Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Benchmark Match</span>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-3xl font-bold text-blue-700">{analysis.matchScore}%</span>
                <span className="text-xs font-semibold text-slate-500">readiness</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full mt-3 overflow-hidden">
                <div
                  className="bg-blue-600 h-full rounded-full transition-all"
                  style={{ width: `${analysis.matchScore}%` }}
                />
              </div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Mastered Skills</span>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-3xl font-bold text-emerald-600">{analysis.matchedCount}</span>
                <span className="text-xs text-slate-500">/ {analysis.totalRequiredSkills} competencies</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-3">Verified across profile & coding</p>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Critical Missing</span>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-3xl font-bold text-red-600">{analysis.missingCriticalSkills?.length || 0}</span>
                <span className="text-xs text-slate-500">high priority</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-3">Prerequisites for placement clearance</p>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Recommended Additions</span>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-3xl font-bold text-amber-600">{analysis.missingRecommendedSkills?.length || 0}</span>
                <span className="text-xs text-slate-500">secondary skills</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-3">Distinguish your profile in rounds</p>
            </div>
          </div>

          {/* Role Summary Banner */}
          <div className="p-4 bg-slate-900 text-white rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-blue-400" />
                <h2 className="text-sm font-bold uppercase tracking-wider text-blue-300">
                  Target Role: {analysis.roleTitle}
                </h2>
              </div>
              <p className="text-xs text-slate-300 mt-1 max-w-2xl">{analysis.roleDescription}</p>
            </div>
            <Link
              to="/roadmap"
              className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg shrink-0 flex items-center gap-1.5 transition-colors"
            >
              <span>View Learning Roadmap</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Skills Breakdown: Matched vs Critical Missing vs Secondary */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Matched Skills */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h3 className="text-xs font-bold text-emerald-800 uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Demonstrated ({analysis.matchedSkills?.length || 0})</span>
                </h3>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  Acquired
                </span>
              </div>
              <div className="space-y-2">
                {analysis.matchedSkills && analysis.matchedSkills.length > 0 ? (
                  analysis.matchedSkills.map((item, idx) => (
                    <div key={idx} className="p-2.5 bg-slate-50 border border-slate-100 rounded-lg">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900">{item.name}</span>
                        <span className="text-[10px] font-semibold text-slate-500 bg-white px-1.5 py-0.5 rounded border border-slate-200">
                          {item.category}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">{item.description}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 italic py-4 text-center">
                    No matching skills detected yet for this role.
                  </p>
                )}
              </div>
            </div>

            {/* Critical Missing Skills */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h3 className="text-xs font-bold text-red-800 uppercase tracking-wider flex items-center gap-1.5">
                  <AlertOctagon className="w-4 h-4 text-red-600" />
                  <span>Critical Missing ({analysis.missingCriticalSkills?.length || 0})</span>
                </h3>
                <span className="text-[10px] font-bold text-red-700 bg-red-50 px-2 py-0.5 rounded border border-red-200">
                  Must Learn
                </span>
              </div>
              <div className="space-y-2">
                {analysis.missingCriticalSkills && analysis.missingCriticalSkills.length > 0 ? (
                  analysis.missingCriticalSkills.map((item, idx) => (
                    <div key={idx} className="p-2.5 bg-red-50/50 border border-red-100 rounded-lg">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-red-950">{item.name}</span>
                        <span className="text-[10px] font-bold text-red-700 bg-red-100 px-1.5 py-0.5 rounded">
                          {item.category}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-0.5">{item.description}</p>
                      <div className="mt-2 flex items-center justify-between pt-1 border-t border-red-100">
                        <span className="text-[10px] text-red-600 font-semibold">Priority 1 Focus</span>
                        <Link
                          to="/coding"
                          className="text-[11px] font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1"
                        >
                          <span>Practice</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-emerald-600 font-semibold py-4 text-center">
                    All critical core competencies mastered!
                  </p>
                )}
              </div>
            </div>

            {/* Recommended Secondary Skills */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h3 className="text-xs font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <span>Recommended Secondary ({analysis.missingRecommendedSkills?.length || 0})</span>
                </h3>
                <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                  High Value
                </span>
              </div>
              <div className="space-y-2">
                {analysis.missingRecommendedSkills && analysis.missingRecommendedSkills.length > 0 ? (
                  analysis.missingRecommendedSkills.map((item, idx) => (
                    <div key={idx} className="p-2.5 bg-amber-50/40 border border-amber-100 rounded-lg">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-amber-950">{item.name}</span>
                        <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded">
                          {item.category}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-0.5">{item.description}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-emerald-600 font-semibold py-4 text-center">
                    No secondary gaps identified.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Strengths & Weaknesses Evaluation */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-emerald-600" />
                <span>Identified Strengths</span>
              </h3>
              <ul className="space-y-2">
                {analysis.strengths.map((str, i) => (
                  <li key={i} className="text-xs text-slate-700 flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                    <span>{str}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <AlertOctagon className="w-4 h-4 text-red-600" />
                <span>Identified Weaknesses & Vulnerabilities</span>
              </h3>
              <ul className="space-y-2">
                {analysis.weaknesses.map((w, i) => (
                  <li key={i} className="text-xs text-slate-700 flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 mt-1.5 shrink-0" />
                    <span>{w}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 4-Step Milestone Improvement Plan */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-blue-600" />
                  <span>Personalized 4-Step Placement Action Plan</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Structured milestone sequence to close skill gaps before recruitment season.
                </p>
              </div>
              <Link
                to="/roadmap"
                className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1"
              >
                <span>Full Daily Tasks</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {analysis.actionPlan.map((step) => (
                <div key={step.step} className="p-4 bg-slate-50 border border-slate-200 rounded-lg flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Step {step.step}</span>
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                          step.status === 'Completed'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : step.status === 'High Priority'
                            ? 'bg-red-50 text-red-700 border border-red-200'
                            : 'bg-blue-50 text-blue-700 border border-blue-200'
                        }`}
                      >
                        {step.status}
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-slate-900">{step.title}</h4>
                    <p className="text-[11px] font-semibold text-blue-600 mt-1">{step.timeline}</p>
                    <p className="text-[11px] text-slate-600 mt-2 leading-relaxed">{step.focus}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recommended Portfolio Projects & Interview Focus Areas */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <FolderGit2 className="w-4 h-4 text-blue-600" />
                <span>Recommended Portfolio Projects for {analysis.roleTitle}</span>
              </h3>
              <div className="space-y-2">
                {analysis.recommendedProjects.map((proj, idx) => (
                  <div key={idx} className="p-3 bg-slate-50 border border-slate-100 rounded-lg flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 font-bold text-[11px] flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <p className="text-xs text-slate-700 font-medium">{proj}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Award className="w-4 h-4 text-purple-600" />
                <span>Placement Interview Focus Areas</span>
              </h3>
              <div className="flex flex-wrap gap-2 pt-1">
                {analysis.interviewFocusAreas.map((area, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1.5 bg-slate-100 border border-slate-200 rounded-lg text-xs font-medium text-slate-800"
                  >
                    {area}
                  </span>
                ))}
              </div>
              <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-xs text-blue-900 font-medium">
                  Practice simulated questions covering these exact topics in the AI Mock Interview room.
                </p>
                <Link
                  to="/interview"
                  className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:text-blue-900"
                >
                  <span>Launch Interview Simulator</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default SkillGapPage;
