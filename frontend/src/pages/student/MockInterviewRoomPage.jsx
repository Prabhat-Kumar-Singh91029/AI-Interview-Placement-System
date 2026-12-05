import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import {
  Bot,
  Mic,
  MicOff,
  Send,
  Award,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Lightbulb,
  ThumbsUp,
  ThumbsDown,
  Loader2,
  MessageSquare,
  Sparkles,
  Tag,
  AlertTriangle,
  TrendingUp,
} from 'lucide-react';

const MockInterviewRoomPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [interview, setInterview] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [studentAnswer, setStudentAnswer] = useState('');
  const [usedVoice, setUsedVoice] = useState(false);
  const [currentEvaluation, setCurrentEvaluation] = useState(null);
  const [submittedOriginalAnswer, setSubmittedOriginalAnswer] = useState('');
  const [adaptationInfo, setAdaptationInfo] = useState(null);

  const [loading, setLoading] = useState(true);
  const [evaluating, setEvaluating] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      setSpeechSupported(true);
    }
  }, []);

  useEffect(() => {
    const fetchInterview = async () => {
      try {
        const res = await api.get(`/interviews/${id}`);
        if (res.data.success) {
          setInterview(res.data.interview);
          const recordedAnswers = res.data.answers || [];
          setAnswers(recordedAnswers);

          if (res.data.interview.status === 'completed') {
            navigate(`/interview/${id}/report`);
            return;
          }

          const answeredCount = recordedAnswers.length;
          if (answeredCount < res.data.interview.questions.length) {
            setCurrentIdx(answeredCount);
          } else {
            setCurrentIdx(Math.max(0, res.data.interview.questions.length - 1));
          }
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load interview room.');
      } finally {
        setLoading(false);
      }
    };

    fetchInterview();
  }, [id, navigate]);

  const toggleSpeechRecognition = () => {
    if (!speechSupported) {
      alert('Speech-to-text is not supported on this browser. You can type your answer in the box.');
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    if (!isRecording) {
      recognition.start();
      setIsRecording(true);
      setUsedVoice(true);

      recognition.onresult = (event) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          transcript += event.results[i][0].transcript;
        }
        setStudentAnswer((prev) => (prev ? `${prev} ${transcript}` : transcript));
      };

      recognition.onerror = (e) => {
        console.error('Speech recognition error:', e.error);
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };
    } else {
      recognition.stop();
      setIsRecording(false);
    }
  };

  const handleAnswerSubmit = async () => {
    if (!studentAnswer.trim()) return;

    setEvaluating(true);
    setError('');
    const currentQ = interview?.questions[currentIdx];
    const qNumber = currentQ?.questionNumber || currentIdx + 1;

    try {
      const res = await api.post(`/interviews/${id}/answer`, {
        questionNumber: qNumber,
        studentAnswer: studentAnswer.trim(),
        inputMode: usedVoice ? 'voice' : 'text',
      });

      if (res.data.success) {
        const evalObj = res.data.evaluation || res.data.answer?.evaluation;
        const ansRec = res.data.answer || res.data.answerRecord;

        setSubmittedOriginalAnswer(studentAnswer.trim());
        setCurrentEvaluation(evalObj);
        setAdaptationInfo(res.data.adaptationInfo || null);

        if (ansRec) {
          setAnswers((prev) => [
            ...prev.filter((a) => a.questionNumber !== qNumber),
            ansRec,
          ]);
        }

        // Update interview questions list if Adaptive Engine generated a next question
        if (res.data.updatedQuestions) {
          setInterview((prev) => ({
            ...prev,
            questions: res.data.updatedQuestions,
            currentDifficulty: res.data.nextQuestion?.difficulty || prev.currentDifficulty,
          }));
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'AI evaluation failed. Please retry.');
    } finally {
      setEvaluating(false);
    }
  };

  const handleNextQuestion = () => {
    setCurrentEvaluation(null);
    setSubmittedOriginalAnswer('');
    setAdaptationInfo(null);
    setStudentAnswer('');
    setUsedVoice(false);
    setCurrentIdx((prev) => prev + 1);
  };

  const handleFinishInterview = async () => {
    setCompleting(true);
    setError('');

    try {
      const res = await api.post(`/interviews/${id}/complete`);
      if (res.data.success) {
        navigate(`/interview/${id}/report`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to complete interview.');
      setCompleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-3" />
        <p className="text-slate-600 text-sm font-medium">Entering AI Adaptive Interview Chamber...</p>
      </div>
    );
  }

  if (error && !interview) {
    return (
      <div className="max-w-md mx-auto mt-12 p-6 bg-white rounded-xl border border-slate-200 text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-red-500 mx-auto" />
        <h2 className="text-lg font-bold text-slate-900">Session Error</h2>
        <p className="text-xs text-slate-500">{error}</p>
        <button
          onClick={() => navigate('/interview')}
          className="px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-lg shadow-sm"
        >
          Return to Interview Setup
        </button>
      </div>
    );
  }

  const currentQ = interview?.questions[currentIdx];
  const totalQCount = interview?.totalQuestions || interview?.questions?.length || 5;
  const isLastQuestion = currentIdx + 1 >= totalQCount;
  const wordCount = studentAnswer.trim() ? studentAnswer.trim().split(/\s+/).length : 0;

  const getStatusBadgeStyle = (status) => {
    if (status === 'Correct') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (status === 'Incorrect') return 'bg-rose-50 text-rose-700 border-rose-200';
    return 'bg-amber-50 text-amber-700 border-amber-200';
  };

  const getDifficultyStyle = (diff) => {
    if (diff === 'Hard') return 'bg-rose-50 text-rose-700 border-rose-200';
    if (diff === 'Easy') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    return 'bg-blue-50 text-blue-700 border-blue-200';
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-16">
      {/* Top Session Progress Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-slate-900 text-white flex items-center justify-center font-bold text-xs shrink-0">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-sm font-bold text-slate-900">
                {interview?.company ? `${interview.company} — ` : ''}
                {interview?.targetRole} Mock Interview
              </h1>
              {interview?.adaptiveMode && (
                <span className="px-2 py-0.5 text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 rounded">
                  Adaptive Engine Active
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Round: <span className="font-semibold text-slate-700">{interview?.interviewType}</span> • Current Level:{' '}
              <span className="font-semibold text-slate-700">{currentQ?.difficulty || interview?.currentDifficulty || interview?.difficulty}</span>
            </p>
          </div>
        </div>

        <div className="text-right">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Progress</span>
          <span className="text-sm font-bold text-blue-600">
            Question {currentIdx + 1} of {totalQCount}
          </span>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-lg text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Question Card */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-slate-100 text-slate-700 border border-slate-200">
            {currentQ?.category || 'Technical'}
          </span>
          <span className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded border ${getDifficultyStyle(currentQ?.difficulty)}`}>
            {currentQ?.difficulty || 'Medium'}
          </span>
          {currentQ?.isFollowUp && (
            <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-purple-50 text-purple-700 border border-purple-200 flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Follow-Up Question
            </span>
          )}
          <span className="text-xs text-slate-500">Topic: {currentQ?.topic || 'Core Engineering'}</span>
        </div>

        {currentQ?.adaptationReason && (
          <p className="text-[11px] text-blue-700 bg-blue-50/70 px-3 py-1.5 rounded-lg border border-blue-100">
            <span className="font-bold">AI Adaptation:</span> {currentQ.adaptationReason}
          </p>
        )}

        <div className="flex items-start gap-3 pt-1">
          <div className="w-7 h-7 rounded-md bg-blue-50 text-blue-700 border border-blue-200 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
            Q{currentIdx + 1}
          </div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed">
            {currentQ?.question}
          </h2>
        </div>
      </div>

      {/* Answer Input Area (if not evaluated yet) */}
      {!currentEvaluation ? (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4 text-blue-600" />
              <span>Your Response</span>
            </label>

            {speechSupported && (
              <button
                type="button"
                onClick={toggleSpeechRecognition}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                  isRecording
                    ? 'bg-red-600 text-white'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                }`}
              >
                {isRecording ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5 text-slate-600" />}
                <span>{isRecording ? 'Listening (Click to Stop)' : 'Voice Input (Speak)'}</span>
              </button>
            )}
          </div>

          <textarea
            rows={7}
            value={studentAnswer}
            onChange={(e) => setStudentAnswer(e.target.value)}
            placeholder="Type or speak your answer here. Explain the concept clearly, give an example, and mention complexity or trade-offs..."
            className="w-full p-3.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 resize-none transition-colors"
          />

          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Word count: {wordCount} words (Recommended: 40–100 words for depth)</span>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              disabled={evaluating || !studentAnswer.trim()}
              onClick={handleAnswerSubmit}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm rounded-lg shadow-sm transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              {evaluating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Analyzing & Adapting Next Question...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Submit Answer for Evaluation</span>
                </>
              )}
            </button>
          </div>
        </div>
      ) : (
        /* Real-Time AI Evaluation + Smart Answer Improvement Panel */
        <div className="space-y-5">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-blue-600" />
                <h3 className="text-base font-bold text-slate-900">AI Answer Evaluation</h3>
                {currentEvaluation.answerStatus && (
                  <span className={`px-2.5 py-0.5 text-[11px] font-bold rounded-full border ${getStatusBadgeStyle(currentEvaluation.answerStatus)}`}>
                    {currentEvaluation.answerStatus}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-500 uppercase">Score:</span>
                <span className="px-2.5 py-1 bg-blue-50 text-blue-700 font-bold text-sm rounded-md border border-blue-200">
                  {currentEvaluation.score}/10
                </span>
              </div>
            </div>

            {/* Granular Sub-metrics including Problem Solving */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-center">
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Technical</span>
                <span className="text-base font-bold text-slate-900 mt-0.5">{currentEvaluation.correctness}/10</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-center">
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Problem Solving</span>
                <span className="text-base font-bold text-slate-900 mt-0.5">{currentEvaluation.problemSolving || currentEvaluation.correctness}/10</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-center">
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Communication</span>
                <span className="text-base font-bold text-slate-900 mt-0.5">{currentEvaluation.clarity}/10</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-center">
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Relevance</span>
                <span className="text-base font-bold text-slate-900 mt-0.5">{currentEvaluation.relevance}/10</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-center col-span-2 sm:col-span-1">
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Completeness</span>
                <span className="text-base font-bold text-slate-900 mt-0.5">{currentEvaluation.completeness}/10</span>
              </div>
            </div>

            {/* Strengths & Weaknesses */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
                <span className="text-xs font-bold text-emerald-800 uppercase flex items-center gap-1.5">
                  <ThumbsUp className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Strengths</span>
                </span>
                <ul className="text-xs text-slate-700 space-y-1 list-disc list-inside">
                  {currentEvaluation.strengths?.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ul>
              </div>

              <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
                <span className="text-xs font-bold text-amber-800 uppercase flex items-center gap-1.5">
                  <ThumbsDown className="w-3.5 h-3.5 text-amber-600" />
                  <span>Areas for Improvement</span>
                </span>
                <ul className="text-xs text-slate-700 space-y-1 list-disc list-inside">
                  {currentEvaluation.weaknesses?.map((w, idx) => (
                    <li key={idx}>{w}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-700 space-y-1">
              <span className="font-bold block uppercase text-[10px] tracking-wider text-slate-500">
                Personalized Feedback:
              </span>
              <p className="leading-relaxed">{currentEvaluation.feedback}</p>
            </div>
          </div>

          {/* Feature 4: Smart Answer Improvement Panel */}
          <div className="bg-white p-6 rounded-xl border border-blue-200 shadow-sm space-y-5">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Sparkles className="w-5 h-5 text-blue-600" />
              <div>
                <h3 className="text-base font-bold text-slate-900">Smart Answer Improvement</h3>
                <p className="text-[11px] text-slate-500">Compare your answer with an interview-ready response and key missing points</p>
              </div>
            </div>

            {/* 1. Original Student Answer */}
            <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 text-xs space-y-1">
              <span className="font-bold uppercase text-[10px] text-slate-500 block">1. Your Original Answer:</span>
              <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">{submittedOriginalAnswer}</p>
            </div>

            {/* 2. Missing Important Points */}
            {currentEvaluation.missingPoints?.length > 0 && (
              <div className="p-3.5 bg-amber-50/60 rounded-lg border border-amber-200 text-xs space-y-1.5">
                <span className="font-bold uppercase text-[10px] text-amber-800 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                  <span>2. Missing Important Points:</span>
                </span>
                <ul className="list-disc list-inside text-amber-950 space-y-1">
                  {currentEvaluation.missingPoints.map((pt, i) => (
                    <li key={i}>{pt}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* 3. Improved Interview-Ready Answer */}
            {currentEvaluation.improvedAnswer && (
              <div className="p-4 bg-emerald-50/60 rounded-lg border border-emerald-200 text-xs space-y-1.5">
                <span className="font-bold uppercase text-[10px] text-emerald-800 block">
                  3. Improved Interview-Ready Answer:
                </span>
                <p className="text-emerald-950 leading-relaxed font-medium">
                  {currentEvaluation.improvedAnswer}
                </p>
              </div>
            )}

            {/* 4. Beginner-Friendly Explanation of Why It's Better */}
            {currentEvaluation.whyBetter && (
              <div className="p-3.5 bg-blue-50/60 rounded-lg border border-blue-200 text-xs space-y-1">
                <span className="font-bold uppercase text-[10px] text-blue-800 flex items-center gap-1.5">
                  <Lightbulb className="w-3.5 h-3.5 text-blue-600" />
                  <span>4. Why the Improved Answer Scores Higher:</span>
                </span>
                <p className="text-blue-950 leading-relaxed">{currentEvaluation.whyBetter}</p>
              </div>
            )}

            {/* 5. Important Keywords */}
            {currentEvaluation.importantKeywords?.length > 0 && (
              <div className="space-y-2">
                <span className="font-bold uppercase text-[10px] text-slate-500 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-slate-600" />
                  <span>5. Important Keywords to Include:</span>
                </span>
                <div className="flex flex-wrap gap-2">
                  {currentEvaluation.importantKeywords.map((kw, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 bg-slate-100 text-slate-800 border border-slate-200 rounded-md text-xs font-semibold"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Adaptive Engine Notice for Next Question */}
            {adaptationInfo && !isLastQuestion && (
              <div className="p-3 bg-slate-900 text-white rounded-lg text-xs flex items-center gap-2.5">
                <TrendingUp className="w-4 h-4 text-blue-400 shrink-0" />
                <div>
                  <span className="font-bold text-blue-300">Next Adaptive Step ({adaptationInfo.newDifficulty}): </span>
                  <span className="text-slate-200">{adaptationInfo.reason}</span>
                </div>
              </div>
            )}

            {/* Next Action Button */}
            <div className="pt-3 border-t border-slate-100 flex justify-end">
              {!isLastQuestion ? (
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs rounded-lg shadow-sm transition-colors flex items-center gap-2"
                >
                  <span>Proceed to Question {currentIdx + 2}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={completing}
                  onClick={handleFinishInterview}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs rounded-lg shadow-sm transition-colors flex items-center gap-2 disabled:opacity-50"
                >
                  {completing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Compiling Report...</span>
                    </>
                  ) : (
                    <>
                      <Award className="w-4 h-4" />
                      <span>Finish Interview & Generate Report</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MockInterviewRoomPage;
