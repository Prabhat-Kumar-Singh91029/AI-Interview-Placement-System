import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Award, Clock, Calendar, Loader2 } from 'lucide-react';

const PracticeHistoryPage = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get('/practice/history');
        if (res.data.success) {
          setHistory(res.data.attempts || []);
        }
      } catch (err) {
        console.error('Error fetching practice history:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-3" />
        <p className="text-slate-600 text-sm font-medium">Loading previous test attempts...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Practice Test Records</h1>
          <p className="text-xs text-slate-500 mt-1">Review your past test scores, accuracy, and topic progression.</p>
        </div>

        <Link
          to="/practice"
          className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors"
        >
          New Practice Test
        </Link>
      </div>

      {history.length > 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden divide-y divide-slate-100">
          {history.map((attempt) => (
            <div
              key={attempt._id}
              className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-slate-50 transition-colors"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-slate-100 text-slate-700 border border-slate-200">
                    {attempt.category}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900">{attempt.topic}</h3>
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-500 font-medium pt-1">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {new Date(attempt.attemptedAt).toLocaleDateString()}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {attempt.durationSeconds ? `${Math.floor(attempt.durationSeconds / 60)}m ${attempt.durationSeconds % 60}s` : '1m 30s'}
                  </span>
                  <span>•</span>
                  <span>
                    {attempt.correctAnswers} of {attempt.totalQuestions} correct
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-4 self-end sm:self-auto">
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold block">Score</span>
                  <span
                    className={`text-base font-bold ${
                      attempt.scorePercentage >= 75
                        ? 'text-emerald-700'
                        : attempt.scorePercentage >= 50
                        ? 'text-amber-700'
                        : 'text-rose-700'
                    }`}
                  >
                    {attempt.scorePercentage}%
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-8 text-center bg-white rounded-xl border border-dashed border-slate-300 text-slate-500 space-y-2">
          <p className="text-sm font-semibold text-slate-800">No practice attempts recorded yet</p>
          <p className="text-xs">Take your first practice MCQ test to begin building your performance history.</p>
          <div className="pt-2">
            <Link
              to="/practice"
              className="px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-lg inline-block shadow-sm"
            >
              Start First Practice Test
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default PracticeHistoryPage;
