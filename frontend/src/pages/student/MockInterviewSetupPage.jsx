import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { Bot, CheckCircle, AlertCircle, Loader2, Sparkles, Building2, Sliders } from 'lucide-react';

const TARGET_ROLES = [
  'MERN Developer',
  'Full Stack Developer',
  'Frontend Developer',
  'Backend Developer',
  'Java Developer',
  'Python Developer',
  'Software Engineer',
  'Data Analyst',
];

const INTERVIEW_TYPES = [
  { id: 'Mixed', name: 'Mixed Technical & HR', desc: 'Balanced simulation testing both technical concepts and behavioral alignment.' },
  { id: 'Technical', name: 'Deep Technical Round', desc: 'Focuses strictly on algorithms, language internals, database queries, and architecture.' },
  { id: 'HR', name: 'HR & Behavioral Fit', desc: 'Evaluates soft skills, situational conflict resolution (STAR), and culture fit.' },
  { id: 'Role-specific', name: 'Role-Specific Specialization', desc: 'Tailored specifically to framework nuances of your chosen engineering job track.' },
];

const MockInterviewSetupPage = () => {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const initialCompany = location.state?.company || '';

  const [targetRole, setTargetRole] = useState(profile?.targetRole || 'Java Developer');
  const [company, setCompany] = useState(initialCompany);
  const [companies, setCompanies] = useState([]);
  const [interviewType, setInterviewType] = useState(initialCompany ? 'Company-specific' : 'Mixed');
  const [difficulty, setDifficulty] = useState('Easy');
  const [adaptiveMode, setAdaptiveMode] = useState(true);
  const [totalQuestions, setTotalQuestions] = useState(5);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const res = await api.get('/companies');
        if (res.data.success) {
          setCompanies(res.data.companies || []);
        }
      } catch (err) {
        // Optional enhancement; ignore quietly if offline
      }
    };
    fetchCompanies();
  }, []);

  const handleStartInterview = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/interviews/start', {
        targetRole,
        company: company || null,
        interviewType: company ? 'Company-specific' : interviewType,
        difficulty,
        adaptiveMode,
        totalQuestions,
      });

      if (res.data.success && res.data.interview) {
        navigate(`/interview/${res.data.interview.id}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to initiate mock interview session.');
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      <div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-50 border border-blue-200 text-blue-700 text-[11px] font-bold mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          <span>AI Adaptive Interview Engine</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900">AI Mock Interview Configuration</h1>
        <p className="text-xs text-slate-500 mt-1">
          Questions adapt in real time to your answers with automatic difficulty scaling, follow-up probes, and Smart Answer Improvements.
        </p>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-lg text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleStartInterview} className="bg-white p-6 sm:p-8 rounded-xl border border-slate-200 shadow-sm space-y-6">
        {/* Adaptive Mode Toggle */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-blue-600" />
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Adaptive Interview Engine
              </span>
              <span className="px-2 py-0.5 text-[10px] font-bold bg-blue-100 text-blue-800 rounded">
                {adaptiveMode ? 'Enabled' : 'Standard'}
              </span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Dynamically adjusts difficulty (Easy → Medium → Hard) and generates intelligent follow-up questions based on each submitted response.
            </p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer shrink-0 mt-1">
            <input
              type="checkbox"
              checked={adaptiveMode}
              onChange={(e) => setAdaptiveMode(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
          </label>
        </div>

        {/* Target Job Role & Optional Company Track */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
              1. Target Job Role
            </label>
            <select
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 font-medium text-slate-900"
            >
              {TARGET_ROLES.map((role) => (
                <option key={role} value={role}>{role}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-slate-500" />
              <span>Company Focus (Optional)</span>
            </label>
            <select
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 font-medium text-slate-900"
            >
              <option value="">General Industry Standard</option>
              {companies.map((c) => (
                <option key={c._id} value={c.name}>
                  {c.name} ({c.category})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Interview Type Selection */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
            2. Choose Interview Round Type
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {INTERVIEW_TYPES.map((type) => (
              <button
                key={type.id}
                type="button"
                onClick={() => {
                  setInterviewType(type.id);
                  if (company) setCompany('');
                }}
                className={`p-3.5 rounded-lg border text-left transition-colors ${
                  !company && interviewType === type.id
                    ? 'bg-blue-50 border-blue-600 text-slate-900'
                    : 'bg-white border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-900">{type.name}</span>
                  {!company && interviewType === type.id && (
                    <CheckCircle className="w-4 h-4 text-blue-600 shrink-0" />
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">{type.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Starting Difficulty Level */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
            3. {adaptiveMode ? 'Starting Difficulty Level (Auto-Adapts Thereafter)' : 'Interview Difficulty Level'}
          </label>
          <div className="grid grid-cols-3 gap-3">
            {['Easy', 'Medium', 'Hard'].map((diff) => (
              <button
                key={diff}
                type="button"
                onClick={() => setDifficulty(diff)}
                className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-colors text-center ${
                  difficulty === diff
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {diff} {adaptiveMode ? 'Start' : 'Difficulty'}
              </button>
            ))}
          </div>
        </div>

        {/* Total Questions Count */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
            4. Number of Questions in this Round
          </label>
          <div className="grid grid-cols-3 gap-3">
            {[3, 5, 7].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => setTotalQuestions(num)}
                className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-colors text-center ${
                  totalQuestions === num
                    ? 'bg-blue-50 text-blue-700 border-blue-300 font-bold'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {num} Questions ({num * 3} mins)
              </button>
            ))}
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100">
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Initializing Adaptive Interview Chamber...</span>
              </>
            ) : (
              <>
                <Bot className="w-4 h-4" />
                <span>
                  {company
                    ? `Start ${company} Adaptive Mock Interview`
                    : 'Start Adaptive Mock Interview'}
                </span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default MockInterviewSetupPage;
