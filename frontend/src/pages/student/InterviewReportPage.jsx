import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import {
  Award,
  CheckCircle2,
  Calendar,
  Printer,
  RotateCcw,
  ThumbsUp,
  ThumbsDown,
  BookOpen,
  Loader2,
  AlertCircle,
  Sparkles,
  Tag,
} from 'lucide-react';

const InterviewReportPage = () => {
  const { id } = useParams();
  const [interview, setInterview] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const res = await api.get(`/interviews/${id}`);
        if (res.data.success) {
          setInterview(res.data.interview);
          setAnswers(res.data.answers || []);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to retrieve interview report.');
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-3" />
        <p className="text-slate-600 text-sm font-medium">Loading Comprehensive AI Placement Report...</p>
      </div>
    );
  }

  if (error || !interview) {
    return (
      <div className="max-w-md mx-auto mt-12 p-6 bg-white rounded-xl border border-slate-200 text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-red-500 mx-auto" />
        <h2 className="text-base font-bold text-slate-900">Report Unavailable</h2>
        <p className="text-xs text-slate-500">{error || 'Unable to find report.'}</p>
        <Link to="/interview" className="px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-lg inline-block">
          Start New Interview
        </Link>
      </div>
    );
  }

  const metrics = interview.metrics || {
    technicalScore: 0,
    problemSolvingScore: 0,
    communicationScore: 0,
    relevanceScore: 0,
    completenessScore: 0,
  };

  const printReport = () => {
    window.print();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-16 print:p-0">
      {/* Report Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <span className="text-[11px] font-bold uppercase text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-300">
            Placement Readiness Evaluation
          </span>
          <h1 className="text-2xl font-bold text-slate-900 mt-2">AI Mock Interview Final Report</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {interview.company ? `${interview.company} • ` : ''}
            Role: <span className="font-semibold text-slate-700">{interview.targetRole}</span> • Completed on{' '}
            {new Date(interview.completedAt || interview.updatedAt).toLocaleDateString()}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={printReport}
            className="px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg shadow-sm transition-colors flex items-center gap-1.5"
          >
            <Printer className="w-4 h-4 text-slate-500" />
            <span>Print Report</span>
          </button>
          <Link
            to="/interview"
            className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors flex items-center gap-1.5"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Retake Interview</span>
          </Link>
        </div>
      </div>

      {/* Score Banner */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 border-b border-slate-100 pb-5">
          <div className="flex items-center gap-4 text-center sm:text-left">
            <div className="w-12 h-12 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 flex items-center justify-center shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Overall Placement Readiness Score</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Calculated from your evaluated answers across technical knowledge, problem-solving, communication, and completeness.
              </p>
            </div>
          </div>

          <div className="text-center sm:text-right">
            <span className="text-3xl font-extrabold text-blue-600">{interview.overallScore ?? 0}%</span>
            <span className="block text-[11px] font-bold text-emerald-700 uppercase mt-0.5">
              {(interview.overallScore || 0) >= 75 ? 'Placement Cleared' : 'Needs Topic Practice'}
            </span>
          </div>
        </div>

        {/* Detailed Metrics Breakdown */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-center">
            <span className="text-[11px] font-semibold text-slate-500 uppercase block">Technical</span>
            <span className="text-xl font-bold text-slate-900 mt-0.5 block">{metrics.technicalScore || 0}%</span>
          </div>

          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-center">
            <span className="text-[11px] font-semibold text-slate-500 uppercase block">Problem Solving</span>
            <span className="text-xl font-bold text-slate-900 mt-0.5 block">{metrics.problemSolvingScore || metrics.technicalScore || 0}%</span>
          </div>

          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-center">
            <span className="text-[11px] font-semibold text-slate-500 uppercase block">Communication</span>
            <span className="text-xl font-bold text-slate-900 mt-0.5 block">{metrics.communicationScore || 0}%</span>
          </div>

          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-center">
            <span className="text-[11px] font-semibold text-slate-500 uppercase block">Relevance</span>
            <span className="text-xl font-bold text-slate-900 mt-0.5 block">{metrics.relevanceScore || 0}%</span>
          </div>

          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-center col-span-2 sm:col-span-1">
            <span className="text-[11px] font-semibold text-slate-500 uppercase block">Completeness</span>
            <span className="text-xl font-bold text-slate-900 mt-0.5 block">{metrics.completenessScore || 0}%</span>
          </div>
        </div>
      </div>

      {/* Strengths & Weaknesses */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm space-y-3">
          <h3 className="text-xs font-bold text-emerald-800 uppercase tracking-wider flex items-center gap-2">
            <ThumbsUp className="w-4 h-4 text-emerald-600" />
            <span>Key Candidate Strengths</span>
          </h3>
          <ul className="space-y-1.5 text-xs text-slate-700">
            {interview.strengths?.map((str, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{str}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm space-y-3">
          <h3 className="text-xs font-bold text-amber-800 uppercase tracking-wider flex items-center gap-2">
            <ThumbsDown className="w-4 h-4 text-amber-600" />
            <span>Areas for Improvement</span>
          </h3>
          <ul className="space-y-1.5 text-xs text-slate-700">
            {interview.weaknesses?.map((weak, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0 mt-1.5" />
                <span>{weak}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 5-Day Structured Improvement Plan */}
      {interview.improvementPlan && interview.improvementPlan.length > 0 && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-600" />
                <h2 className="text-base font-bold text-slate-900">Immediate 5-Day Post-Interview Action Plan</h2>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Need a longer 7-, 15-, or 30-day track? Generate it inside the Personalized Study Roadmap.
              </p>
            </div>
            <Link
              to="/roadmap"
              className="text-xs font-bold text-blue-600 hover:underline shrink-0"
            >
              Open Full Study Roadmap →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            {interview.improvementPlan.map((dayPlan) => (
              <div
                key={dayPlan.day}
                className="p-3.5 rounded-lg border border-slate-200 bg-slate-50 space-y-2"
              >
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-slate-200 text-slate-800">
                  Day {dayPlan.day}
                </span>
                <h4 className="text-xs font-bold text-slate-900">{dayPlan.title}</h4>
                <ul className="text-[11px] text-slate-600 space-y-1 list-disc list-inside">
                  {dayPlan.tasks?.map((t, idx) => (
                    <li key={idx}>{t}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Question-by-Question Detailed Transcript & Smart Answer Improvements */}
      <div className="space-y-4">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-blue-600" />
          <span>Interview Transcript & Smart Answer Improvements</span>
        </h2>

        <div className="space-y-4">
          {answers.map((ans, idx) => (
            <div key={idx} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="w-6 h-6 rounded-md bg-slate-100 text-slate-800 font-bold text-xs flex items-center justify-center shrink-0">
                    Q{ans.questionNumber || idx + 1}
                  </span>
                  {ans.difficulty && (
                    <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-slate-100 text-slate-600">
                      {ans.difficulty}
                    </span>
                  )}
                  {ans.evaluation?.answerStatus && (
                    <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-blue-50 text-blue-700">
                      {ans.evaluation.answerStatus}
                    </span>
                  )}
                  <h3 className="text-sm font-bold text-slate-900">{ans.question}</h3>
                </div>
                <span className="px-2.5 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded-md border border-blue-200 shrink-0">
                  Score: {ans.evaluation?.score || 0}/10
                </span>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-700 space-y-1">
                <span className="font-semibold text-slate-400 uppercase text-[10px] block">Your Original Answer:</span>
                <p className="leading-relaxed whitespace-pre-wrap">{ans.studentAnswer}</p>
              </div>

              {ans.evaluation?.feedback && (
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-700 space-y-1">
                  <span className="font-semibold uppercase text-[10px] text-slate-500 block">Evaluator Feedback:</span>
                  <p className="leading-relaxed">{ans.evaluation.feedback}</p>
                </div>
              )}

              {ans.evaluation?.improvedAnswer && (
                <div className="p-3.5 bg-emerald-50/50 rounded-lg border border-emerald-200 text-xs space-y-2">
                  <span className="font-bold uppercase text-[10px] text-emerald-800 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Smart Interview-Ready Answer:</span>
                  </span>
                  <p className="text-emerald-950 leading-relaxed">{ans.evaluation.improvedAnswer}</p>
                  {ans.evaluation.whyBetter && (
                    <p className="text-[11px] text-blue-900 bg-blue-50/70 p-2 rounded border border-blue-100">
                      <span className="font-bold">Why it's better:</span> {ans.evaluation.whyBetter}
                    </p>
                  )}
                  {ans.evaluation.importantKeywords?.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <Tag className="w-3 h-3 text-slate-500" />
                      {ans.evaluation.importantKeywords.map((kw, kIdx) => (
                        <span key={kIdx} className="px-2 py-0.5 bg-white border border-slate-200 rounded text-[10px] font-semibold text-slate-700">
                          {kw}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default InterviewReportPage;
