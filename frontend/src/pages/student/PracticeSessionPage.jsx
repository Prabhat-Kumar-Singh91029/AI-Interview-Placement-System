import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import {
  Timer,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  Award,
  RotateCcw,
  BookOpen,
  AlertCircle,
  Loader2,
} from 'lucide-react';

const PracticeSessionPage = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const sessionConfig = location.state || {
    category: 'Technical',
    topic: 'All Topics',
    difficulty: 'Medium',
    count: 5,
  };

  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  // Fetch questions from backend
  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const res = await api.post('/practice/start', {
          category: sessionConfig.category,
          topic: sessionConfig.topic,
          difficulty: sessionConfig.difficulty,
          count: sessionConfig.count,
        });

        if (res.data.success && res.data.questions.length > 0) {
          setQuestions(res.data.questions);
        } else {
          setError('No questions found for the chosen criteria. Try adjusting category or difficulty.');
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to initialize practice session.');
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, [sessionConfig.category, sessionConfig.topic, sessionConfig.difficulty, sessionConfig.count]);

  // Timer interval
  useEffect(() => {
    if (loading || result || error || questions.length === 0) return;

    const timer = setInterval(() => {
      setSecondsElapsed((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [loading, result, error, questions.length]);

  const formatTimer = (totalSec) => {
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleOptionSelect = (optionText) => {
    setSelectedAnswers({
      ...selectedAnswers,
      [currentIndex]: optionText,
    });
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setError('');

    const formattedAnswers = questions.map((q, idx) => ({
      questionId: q._id,
      selectedAnswer: selectedAnswers[idx] || '',
    }));

    try {
      const res = await api.post('/practice/submit', {
        category: sessionConfig.category,
        topic: sessionConfig.topic,
        difficulty: sessionConfig.difficulty,
        durationSeconds: secondsElapsed,
        answers: formattedAnswers,
      });

      if (res.data.success) {
        setResult(res.data.attempt);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit practice test.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-3" />
        <p className="text-slate-600 text-sm font-medium">Assembling test questions from placement bank...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-md mx-auto mt-12 p-6 bg-white rounded-xl border border-slate-200 text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-red-500 mx-auto" />
        <h2 className="text-base font-bold text-slate-900">Unable to Start Session</h2>
        <p className="text-xs text-slate-500">{error}</p>
        <Link
          to="/practice"
          className="inline-block px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-lg shadow-sm"
        >
          Change Settings
        </Link>
      </div>
    );
  }

  // ================= SCORECARD RESULT VIEW =================
  if (result) {
    return (
      <div className="max-w-3xl mx-auto space-y-6 pb-16">
        <div className="bg-white p-6 sm:p-8 rounded-xl border border-slate-200 shadow-sm text-center space-y-5">
          <div className="w-12 h-12 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 flex items-center justify-center mx-auto">
            <Award className="w-6 h-6" />
          </div>

          <div>
            <span className="px-2.5 py-1 bg-slate-100 text-slate-700 text-[11px] font-bold rounded-md border border-slate-300 uppercase tracking-wider">
              {sessionConfig.category} • {sessionConfig.topic}
            </span>
            <h1 className="text-2xl font-bold text-slate-900 mt-2">Practice Test Completed</h1>
            <p className="text-xs text-slate-500 mt-0.5">Time taken: {formatTimer(result.durationSeconds)}</p>
          </div>

          <div className="grid grid-cols-4 gap-3 max-w-lg mx-auto py-3 border-y border-slate-100">
            <div>
              <p className="text-[10px] text-slate-500 font-semibold uppercase">Total</p>
              <p className="text-xl font-bold text-slate-900 mt-0.5">{result.totalQuestions}</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-500 font-semibold uppercase">Correct</p>
              <p className="text-xl font-bold text-emerald-700 mt-0.5">{result.correctAnswers}</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-500 font-semibold uppercase">Incorrect</p>
              <p className="text-xl font-bold text-rose-700 mt-0.5">{result.incorrectAnswers}</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-500 font-semibold uppercase">Score</p>
              <p className="text-xl font-bold text-blue-600 mt-0.5">{result.scorePercentage}%</p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3">
            <Link
              to="/practice"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs rounded-lg shadow-sm transition-colors flex items-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Practice Another Topic</span>
            </Link>
            <Link
              to="/dashboard"
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-xs rounded-lg border border-slate-300 transition-colors"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>

        {/* Detailed Solutions and Explanations */}
        <div className="space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-blue-600" />
            <span>Question Review & Explanations</span>
          </h2>

          <div className="space-y-3">
            {result.details?.map((item, idx) => (
              <div
                key={idx}
                className="p-5 rounded-xl border border-slate-200 bg-white shadow-sm space-y-3"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-md bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900">{item.questionText}</h3>
                  </div>
                  {item.isCorrect ? (
                    <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1 shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Correct
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-rose-50 text-rose-800 border border-rose-200 flex items-center gap-1 shrink-0">
                      <XCircle className="w-3.5 h-3.5" /> Incorrect
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                    <span className="text-slate-400 font-semibold block uppercase text-[10px]">Your Answer:</span>
                    <span className={`font-semibold ${item.isCorrect ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {item.selectedAnswer || 'Not Answered'}
                    </span>
                  </div>
                  <div className="p-2.5 bg-emerald-50/50 rounded-lg border border-emerald-100">
                    <span className="text-emerald-700 font-semibold block uppercase text-[10px]">Correct Answer:</span>
                    <span className="font-bold text-emerald-800">{item.correctAnswer}</span>
                  </div>
                </div>

                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-700">
                  <span className="font-semibold text-slate-900 block mb-0.5">Explanation:</span>
                  <span>{item.explanation}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ================= ACTIVE TEST QUESTION VIEW =================
  const currentQ = questions[currentIndex];
  const progressPercent = Math.round(((currentIndex + 1) / questions.length) * 100);

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-16">
      {/* Session Top Bar: Timer, Topic, Progress */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div>
          <span className="px-2 py-0.5 rounded text-[11px] font-bold uppercase bg-slate-100 text-slate-700 border border-slate-300">
            {sessionConfig.category} • {currentQ.topic || sessionConfig.topic}
          </span>
          <p className="text-xs text-slate-500 font-medium mt-1">
            Question {currentIndex + 1} of {questions.length}
          </p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-lg font-mono text-xs font-bold text-slate-700 border border-slate-200">
          <Timer className="w-4 h-4 text-blue-600" />
          <span>{formatTimer(secondsElapsed)}</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
        <div className="h-full bg-blue-600 transition-all duration-300" style={{ width: `${progressPercent}%` }} />
      </div>

      {/* Question Card */}
      <div className="bg-white p-6 sm:p-8 rounded-xl border border-slate-200 shadow-sm space-y-6">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Difficulty: {currentQ.difficulty}
          </span>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 mt-1 leading-relaxed">
            {currentQ.question}
          </h2>
        </div>

        {/* Options */}
        <div className="space-y-2.5">
          {currentQ.options && currentQ.options.length > 0 ? (
            currentQ.options.map((option, idx) => {
              const isSelected = selectedAnswers[currentIndex] === option;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleOptionSelect(option)}
                  className={`w-full text-left p-3.5 rounded-lg text-xs sm:text-sm font-medium border transition-colors flex items-center gap-3 ${
                    isSelected
                      ? 'bg-blue-50 border-blue-600 text-blue-900'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded text-xs font-bold flex items-center justify-center shrink-0 border ${
                      isSelected
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-slate-100 text-slate-600 border-slate-300'
                    }`}
                  >
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="flex-1">{option}</span>
                </button>
              );
            })
          ) : (
            <p className="text-xs text-slate-400 italic">No options found for this question.</p>
          )}
        </div>

        {/* Navigation & Submission Controls */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex(currentIndex - 1)}
            className="px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-lg border border-slate-300 transition-colors flex items-center gap-1.5 disabled:opacity-40 disabled:pointer-events-none"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>

          <div className="flex items-center gap-2">
            {currentIndex < questions.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIndex(currentIndex + 1)}
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-colors flex items-center gap-1.5"
              >
                <span>Next Question</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting}
                onClick={handleSubmit}
                className="px-5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm transition-colors flex items-center gap-1.5 disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Evaluating...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Submit Test</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PracticeSessionPage;
