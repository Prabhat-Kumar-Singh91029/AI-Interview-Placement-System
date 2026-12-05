import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import {
  Building2,
  ChevronLeft,
  Layers,
  Clock,
  CheckCircle2,
  Code2,
  Bot,
  Lightbulb,
  BookOpen,
  ArrowRight,
  Loader2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

const CompanyDetailPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedQuestion, setExpandedQuestion] = useState(0);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await api.get(`/companies/${slug}`);
        if (res.data.success) {
          setData(res.data);
        }
      } catch (err) {
        console.error('Error loading company details:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [slug]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-3" />
        <p className="text-slate-600 text-sm font-medium">Loading company interview blueprint...</p>
      </div>
    );
  }

  if (!data?.company) {
    return (
      <div className="max-w-md mx-auto mt-12 p-6 bg-white rounded-xl border border-slate-200 text-center space-y-3">
        <p className="text-sm font-bold text-slate-900">Company module not found</p>
        <Link to="/companies" className="text-xs font-semibold text-blue-600 hover:underline">
          ← Back to Companies
        </Link>
      </div>
    );
  }

  const { company, codingProblems = [], topicReadiness = [], companyReadinessScore } = data;

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16">
      <Link
        to="/companies"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900"
      >
        <ChevronLeft className="w-4 h-4" />
        <span>All Placement Companies</span>
      </Link>

      {/* Company Hero Header */}
      <div className="p-6 sm:p-8 bg-slate-900 text-white rounded-xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase rounded bg-blue-600 text-white">
              {company.category}
            </span>
            <span className="text-xs text-slate-400">Difficulty: {company.difficultyLevel}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold">{company.name} Placement Prep</h1>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">{company.description}</p>
          {company.rolesOffered?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {company.rolesOffered.map((r, i) => (
                <span key={i} className="px-2 py-0.5 bg-slate-800 border border-slate-700 rounded text-[11px] text-slate-200">
                  {r}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col items-start md:items-end gap-3 shrink-0">
          {companyReadinessScore !== null && (
            <div className="text-left md:text-right">
              <span className="text-[10px] font-bold uppercase text-slate-400 block">Your Topic Readiness</span>
              <span className="text-2xl font-extrabold text-blue-400">{companyReadinessScore}%</span>
            </div>
          )}
          <button
            onClick={() => navigate('/interview', { state: { company: company.name } })}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg shadow-sm flex items-center gap-2 transition-colors"
          >
            <Bot className="w-4 h-4" />
            <span>Start {company.name} Adaptive Mock Interview</span>
          </button>
        </div>
      </div>

      {/* Topic Readiness Breakdown for this Company */}
      {topicReadiness.length > 0 && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
            Your Readiness on {company.name} Key Focus Topics
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {topicReadiness.map((t) => (
              <div key={t.topic} className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-slate-900">{t.topic}</p>
                  <p className="text-[11px] text-slate-500">
                    {t.score !== null ? `${t.score}%` : 'Not attempted'}
                  </p>
                </div>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                    t.status === 'Strong'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : t.status === 'Moderate'
                      ? 'bg-blue-50 text-blue-700 border-blue-200'
                      : t.status === 'Needs Improvement'
                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                      : 'bg-slate-100 text-slate-600 border-slate-200'
                  }`}
                >
                  {t.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Hiring Process Rounds */}
      {company.hiringProcess?.length > 0 && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Layers className="w-4 h-4 text-blue-600" />
            <span>{company.name} Selection & Interview Rounds</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {company.hiringProcess.map((round) => (
              <div key={round.roundNumber} className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                    Round {round.roundNumber}
                  </span>
                  <span className="text-[11px] text-slate-500 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {round.duration}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900">{round.roundName}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{round.focus}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Frequently Asked Company Questions */}
      {company.sampleQuestions?.length > 0 && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-blue-600" />
            <span>Frequently Asked {company.name} Interview Questions</span>
          </h2>

          <div className="space-y-3">
            {company.sampleQuestions.map((q, idx) => {
              const isOpen = expandedQuestion === idx;
              return (
                <div key={idx} className="border border-slate-200 rounded-xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setExpandedQuestion(isOpen ? -1 : idx)}
                    className="w-full p-4 bg-slate-50/70 hover:bg-slate-100/70 flex items-center justify-between gap-4 text-left transition-colors"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-blue-100 text-blue-800">
                          {q.category}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-500">{q.topic} • {q.difficulty}</span>
                      </div>
                      <p className="text-sm font-bold text-slate-900">{q.question}</p>
                    </div>
                    {isOpen ? <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" /> : <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />}
                  </button>

                  {isOpen && (
                    <div className="p-4 bg-white border-t border-slate-200 space-y-2.5 text-xs">
                      <div>
                        <span className="font-bold text-emerald-800 uppercase text-[10px] block mb-0.5">
                          Expected High-Scoring Answer:
                        </span>
                        <p className="text-slate-700 leading-relaxed">{q.expectedAnswer}</p>
                      </div>
                      {q.tips && (
                        <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-lg text-amber-950">
                          <span className="font-bold">Interviewer Tip: </span>
                          {q.tips}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tagged Coding Challenges & Prep Tips */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <Code2 className="w-4 h-4 text-blue-600" />
            <span>{company.name} Tagged Coding Challenges</span>
          </h2>
          {codingProblems.length > 0 ? (
            <div className="space-y-2">
              {codingProblems.map((prob) => (
                <Link
                  key={prob._id}
                  to={`/coding/${prob.slug}`}
                  className="p-3 bg-slate-50 hover:bg-blue-50/50 border border-slate-200 rounded-lg flex items-center justify-between text-xs transition-colors"
                >
                  <div>
                    <p className="font-bold text-slate-900">{prob.title}</p>
                    <p className="text-[11px] text-slate-500">{prob.category} • {prob.topic} • {prob.difficulty}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-blue-600" />
                </Link>
              ))}
            </div>
          ) : (
            <div className="p-4 bg-slate-50 rounded-lg text-xs text-slate-500">
              Practice general DSA problems in the{' '}
              <Link to="/coding" className="text-blue-600 font-semibold hover:underline">
                Coding Interview Lab
              </Link>.
            </div>
          )}
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-amber-600" />
            <span>Top Selection Tips</span>
          </h2>
          <ul className="space-y-2 text-xs text-slate-700">
            {(company.preparationTips || []).map((tip, i) => (
              <li key={i} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default CompanyDetailPage;
