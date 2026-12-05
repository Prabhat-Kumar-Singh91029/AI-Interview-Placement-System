import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import {
  Lightbulb,
  ArrowRight,
  Code2,
  AlertCircle,
  Loader2,
  BookOpen,
} from 'lucide-react';

const RecommendationsPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        const res = await api.get('/recommendations');
        if (res.data.success) {
          setData(res.data);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load recommendations.');
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendations();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-3" />
        <p className="text-slate-600 text-sm font-medium">Computing personalized learning priorities...</p>
      </div>
    );
  }

  const recommendations = data?.priorityRecommendations || [];

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-16">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Personalized Learning Roadmap</h1>
        <p className="text-xs text-slate-500 mt-1">
          Recommendations prioritized according to target role prerequisites ({data?.targetRole || 'Full Stack Developer'}),
          practice test accuracy, and missing resume competencies.
        </p>
      </div>

      {data?.overallAdvice && (
        <div className="p-5 bg-slate-50 rounded-xl border border-slate-200 text-slate-800 space-y-1.5">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-blue-600" />
            <span>Placement Preparation Guidance</span>
          </span>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{data.overallAdvice}</p>
        </div>
      )}

      {/* Prioritized Action Cards */}
      {recommendations.length > 0 ? (
        <div className="space-y-3">
          {recommendations.map((rec) => (
            <div
              key={rec.priority}
              className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3 hover:border-slate-300 transition-colors"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-md bg-slate-900 text-white font-bold text-xs flex items-center justify-center shrink-0">
                    #{rec.priority}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{rec.topic}</h3>
                    <span className="text-[11px] text-slate-500">
                      Estimated Accuracy: <span className="font-semibold text-slate-700">{rec.currentScore}%</span>
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    to="/practice"
                    state={{ category: 'Technical', topic: rec.topic }}
                    className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold rounded-lg border border-blue-200 transition-colors flex items-center gap-1.5"
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    <span>Practice Topic</span>
                  </Link>
                </div>
              </div>

              <div className="text-xs text-slate-600 leading-relaxed">
                <span className="font-semibold text-slate-700">Rationale: </span>
                {rec.reason}
              </div>

              {rec.actionPlan && (
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-700 flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>
                    <strong>Recommended Next Step:</strong> {rec.actionPlan}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="p-8 text-center bg-white rounded-xl border border-dashed border-slate-300 text-slate-500 space-y-2">
          <p className="text-sm font-semibold text-slate-800">No prioritized study topics yet</p>
          <p className="text-xs">Complete a practice test or mock interview to receive customized topic recommendations.</p>
          <div className="pt-2">
            <Link
              to="/practice"
              className="px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-lg inline-block shadow-sm"
            >
              Start Practice Session
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecommendationsPage;
