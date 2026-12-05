import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import {
  Code2,
  Play,
  Send,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Clock,
  Cpu,
  ChevronLeft,
  Loader2,
  Lightbulb,
  Building2,
  Terminal,
  FileCode,
  Check,
} from 'lucide-react';

const CodingProblemDetailPage = () => {
  const { id } = useParams();
  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedLanguage, setSelectedLanguage] = useState('JavaScript');
  const [code, setCode] = useState('');
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('console'); // 'console' | 'history' | 'solution'
  const [runResult, setRunResult] = useState(null);
  const [submitResult, setSubmitResult] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [showSolution, setShowSolution] = useState(false);

  useEffect(() => {
    fetchProblemDetails();
  }, [id]);

  const fetchProblemDetails = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/coding/problems/${id}`);
      if (res.data.success) {
        const p = res.data.problem;
        setProblem(p);

        // Pick language matching problem category
        const initialLang = p.category || 'JavaScript';
        setSelectedLanguage(initialLang);

        // Set starter code or previous submission
        if (res.data.lastSubmission?.code) {
          setCode(res.data.lastSubmission.code);
          setSelectedLanguage(res.data.lastSubmission.language);
        } else if (p.starterCode && p.starterCode[initialLang]) {
          setCode(p.starterCode[initialLang]);
        }
      }
    } catch (err) {
      console.error('Failed to load problem:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLanguageChange = (lang) => {
    setSelectedLanguage(lang);
    if (problem?.starterCode && problem.starterCode[lang]) {
      setCode(problem.starterCode[lang]);
    }
  };

  const handleResetCode = () => {
    if (problem?.starterCode && problem.starterCode[selectedLanguage]) {
      setCode(problem.starterCode[selectedLanguage]);
    }
  };

  const handleRunSampleCases = async () => {
    if (!code.trim() || running) return;
    setRunning(true);
    setActiveTab('console');
    setSubmitResult(null);

    try {
      const res = await api.post(`/coding/problems/${problem._id}/run`, {
        code,
        language: selectedLanguage,
      });

      if (res.data.success) {
        setRunResult(res.data);
      }
    } catch (err) {
      console.error('Run failed:', err);
      setRunResult({
        allPassed: false,
        results: [
          {
            testCaseIndex: 1,
            actualOutput: err.response?.data?.message || 'Execution error encountered',
            passed: false,
          },
        ],
      });
    } finally {
      setRunning(false);
    }
  };

  const handleSubmitSolution = async () => {
    if (!code.trim() || submitting) return;
    setSubmitting(true);
    setActiveTab('console');
    setRunResult(null);

    try {
      const res = await api.post(`/coding/problems/${problem._id}/submit`, {
        code,
        language: selectedLanguage,
      });

      if (res.data.success) {
        setSubmitResult(res.data);
      }
    } catch (err) {
      console.error('Submit failed:', err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-16 text-center bg-white rounded-xl border border-slate-200">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-3" />
        <p className="text-sm font-semibold text-slate-700">Loading coding workspace...</p>
      </div>
    );
  }

  if (!problem) {
    return (
      <div className="p-8 text-center bg-white rounded-xl border border-slate-200">
        <p className="text-sm font-semibold text-slate-800">Problem not found</p>
        <Link to="/coding" className="text-xs text-blue-600 hover:underline mt-2 inline-block">
          Return to Coding Practice
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-4 pb-12">
      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <Link
          to="/coding"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Problem List</span>
        </Link>

        <div className="flex items-center gap-2">
          <span
            className={`text-xs font-bold px-2.5 py-0.5 rounded ${
              problem.difficulty === 'Beginner'
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : problem.difficulty === 'Intermediate'
                ? 'bg-blue-50 text-blue-700 border border-blue-200'
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}
          >
            {problem.difficulty}
          </span>
          <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded">
            Track: {problem.category}
          </span>
        </div>
      </div>

      {/* Main 2-Column Split: Problem Description vs Code Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left Column: Problem Statement & Details (5 cols) */}
        <div className="lg:col-span-5 bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-5 max-h-[820px] overflow-y-auto">
          <div>
            <h1 className="text-lg font-bold text-slate-900">{problem.title}</h1>
            <p className="text-xs font-semibold text-slate-500 mt-0.5">Topic: {problem.topic}</p>

            {problem.companyTags?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {problem.companyTags.map((tag, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[10px] font-medium"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-3 border-t border-slate-100 pt-3">
            <h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Problem Description</h2>
            <div className="text-xs text-slate-700 leading-relaxed whitespace-pre-line font-normal">
              {problem.problemStatement}
            </div>
          </div>

          {problem.constraints?.length > 0 && (
            <div className="space-y-2 border-t border-slate-100 pt-3">
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Constraints</h3>
              <ul className="list-disc list-inside text-xs text-slate-600 space-y-1 font-mono">
                {problem.constraints.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Sample Cases */}
          {problem.sampleTestCases?.length > 0 && (
            <div className="space-y-3 border-t border-slate-100 pt-3">
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Sample Test Cases</h3>
              {problem.sampleTestCases.map((tc, idx) => (
                <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1 font-mono">
                  <p className="text-[11px] font-bold text-slate-500 uppercase font-sans">Example {idx + 1}:</p>
                  <p className="text-slate-800">
                    <span className="text-slate-500 font-semibold font-sans">Input: </span>
                    {tc.input}
                  </p>
                  <p className="text-slate-800">
                    <span className="text-slate-500 font-semibold font-sans">Output: </span>
                    {tc.expectedOutput}
                  </p>
                  {tc.explanation && (
                    <p className="text-[11px] text-slate-500 italic font-sans mt-1">{tc.explanation}</p>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Solution & Hints Toggle */}
          <div className="border-t border-slate-100 pt-3">
            <button
              onClick={() => setShowSolution(!showSolution)}
              className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>{showSolution ? 'Hide Solution Explanation' : 'View Optimal Approach & Hints'}</span>
            </button>

            {showSolution && (
              <div className="mt-3 p-3 bg-blue-50/60 border border-blue-200 rounded-lg text-xs text-slate-700 space-y-1.5 leading-relaxed">
                <p className="font-bold text-blue-900">Approach & Complexity:</p>
                <p>{problem.solutionExplanation}</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Code Editor & Console Output (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-slate-900 rounded-xl border border-slate-800 shadow-sm overflow-hidden flex flex-col">
            {/* Editor Top Toolbar */}
            <div className="flex items-center justify-between px-4 py-2.5 bg-slate-950 border-b border-slate-800 text-xs">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                  <span className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
                  <span className="w-2.5 h-2.5 rounded-full bg-green-500" />
                </div>
                <div className="flex items-center gap-1.5 text-slate-400 font-mono text-[11px]">
                  <FileCode className="w-3.5 h-3.5 text-blue-400" />
                  <span>solution.{selectedLanguage === 'Python' ? 'py' : selectedLanguage === 'Java' ? 'java' : selectedLanguage === 'SQL' ? 'sql' : 'js'}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={selectedLanguage}
                  onChange={(e) => handleLanguageChange(e.target.value)}
                  className="bg-slate-800 text-slate-200 border border-slate-700 rounded px-2 py-1 text-xs focus:outline-none"
                >
                  <option value="JavaScript">JavaScript (ES6)</option>
                  <option value="Python">Python 3</option>
                  <option value="Java">Java 17</option>
                  <option value="SQL">SQL</option>
                </select>

                <button
                  type="button"
                  onClick={handleResetCode}
                  title="Reset to starter code"
                  className="p-1 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Code Input Area */}
            <div className="relative">
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                rows={16}
                spellCheck="false"
                className="w-full bg-slate-900 text-slate-100 font-mono text-xs p-4 focus:outline-none resize-y leading-relaxed selection:bg-blue-600"
                placeholder="Write your solution implementation here..."
              />
            </div>

            {/* Action Bar */}
            <div className="flex items-center justify-between px-4 py-3 bg-slate-950 border-t border-slate-800">
              <div className="text-[11px] text-slate-400 flex items-center gap-2">
                <Terminal className="w-3.5 h-3.5" />
                <span>Test sandbox active</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleRunSampleCases}
                  disabled={running || submitting}
                  className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5 disabled:opacity-50"
                >
                  {running ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                  <span>Run Sample Cases</span>
                </button>

                <button
                  type="button"
                  onClick={handleSubmitSolution}
                  disabled={running || submitting}
                  className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors flex items-center gap-1.5 disabled:opacity-50"
                >
                  {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  <span>Submit Solution</span>
                </button>
              </div>
            </div>
          </div>

          {/* Test Runner Output Console */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-slate-500" />
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Execution Console</h3>
              </div>

              {submitResult && (
                <div className="flex items-center gap-3 text-xs">
                  <span
                    className={`font-bold px-2 py-0.5 rounded text-[11px] ${
                      submitResult.status === 'Accepted'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-red-50 text-red-700 border border-red-200'
                    }`}
                  >
                    {submitResult.status}
                  </span>
                  <span className="text-slate-500 font-medium">
                    {submitResult.passedTestCases} / {submitResult.totalTestCases} Test Cases Passed
                  </span>
                  <span className="flex items-center gap-1 text-slate-500 font-mono text-[11px]">
                    <Clock className="w-3 h-3" />
                    <span>{submitResult.executionTimeMs}ms</span>
                  </span>
                </div>
              )}

              {runResult && (
                <div className="flex items-center gap-2 text-xs">
                  <span
                    className={`font-bold px-2 py-0.5 rounded text-[11px] ${
                      runResult.allPassed
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-red-50 text-red-700 border border-red-200'
                    }`}
                  >
                    {runResult.allPassed ? 'Sample Cases Passed' : 'Test Cases Failed'}
                  </span>
                </div>
              )}
            </div>

            {/* Run Results List */}
            {runResult && (
              <div className="space-y-2">
                {runResult.results.map((res, i) => (
                  <div
                    key={i}
                    className={`p-3 rounded-lg border text-xs font-mono space-y-1 ${
                      res.passed ? 'bg-emerald-50/50 border-emerald-200' : 'bg-red-50/50 border-red-200'
                    }`}
                  >
                    <div className="flex items-center justify-between font-sans">
                      <span className="font-bold text-slate-700">Test Case {res.testCaseIndex}</span>
                      <span className={`text-[11px] font-bold ${res.passed ? 'text-emerald-700' : 'text-red-700'}`}>
                        {res.passed ? 'Passed' : 'Failed'}
                      </span>
                    </div>
                    <p className="text-slate-600">
                      <span className="text-slate-500 font-sans font-medium">Input: </span>
                      {res.input}
                    </p>
                    <p className="text-slate-600">
                      <span className="text-slate-500 font-sans font-medium">Expected: </span>
                      {res.expectedOutput}
                    </p>
                    <p className="text-slate-800">
                      <span className="text-slate-500 font-sans font-medium">Actual: </span>
                      {res.actualOutput || 'Empty'}
                    </p>
                    {res.errorMessage && (
                      <p className="text-red-700 font-mono text-[11px] mt-1">{res.errorMessage}</p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Submit Results List */}
            {submitResult && (
              <div className="space-y-2">
                {submitResult.submission?.testResults?.map((res, i) => (
                  <div
                    key={i}
                    className={`p-3 rounded-lg border text-xs font-mono space-y-1 ${
                      res.passed ? 'bg-emerald-50/40 border-emerald-200' : 'bg-red-50/40 border-red-200'
                    }`}
                  >
                    <div className="flex items-center justify-between font-sans">
                      <span className="font-bold text-slate-700">
                        Test Case {res.testCaseIndex} {res.isHidden ? '(Hidden)' : ''}
                      </span>
                      <span className={`text-[11px] font-bold ${res.passed ? 'text-emerald-700' : 'text-red-700'}`}>
                        {res.passed ? 'Passed' : 'Wrong Answer'}
                      </span>
                    </div>
                    {!res.isHidden && (
                      <>
                        <p className="text-slate-600">
                          <span className="text-slate-500 font-sans font-medium">Expected: </span>
                          {res.expectedOutput}
                        </p>
                        <p className="text-slate-800">
                          <span className="text-slate-500 font-sans font-medium">Your Output: </span>
                          {res.actualOutput}
                        </p>
                      </>
                    )}
                    {res.errorMessage && (
                      <p className="text-red-700 font-mono text-[11px] mt-1">{res.errorMessage}</p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {!runResult && !submitResult && (
              <p className="text-xs text-slate-400 italic py-3 text-center">
                Click "Run Sample Cases" to test your logic or "Submit Solution" to evaluate against hidden test cases.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CodingProblemDetailPage;
