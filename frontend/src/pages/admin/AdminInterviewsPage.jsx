import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Bot, Calendar, Award, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

const AdminInterviewsPage = () => {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInterviews = async () => {
      try {
        const res = await api.get('/admin/interviews');
        if (res.data.success) {
          setInterviews(res.data.interviews || []);
        }
      } catch (err) {
        console.error('Failed to load admin interviews:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchInterviews();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-3" />
        <p className="text-slate-600 text-sm font-medium">Loading placement interview logs...</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Live Mock Interview Monitor</h1>
        <p className="text-xs text-slate-500 mt-1">Audit recent AI placement interviews completed by registered students.</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden divide-y divide-slate-100">
        {interviews.length > 0 ? (
          interviews.map((int) => (
            <div key={int._id} className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-slate-50 transition-colors">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-slate-100 text-slate-700 border border-slate-200">
                    {int.targetRole}
                  </span>
                  <span className="text-xs font-bold text-slate-800">
                    {int.userId?.name || 'Student Candidate'}
                  </span>
                  <span className="text-[11px] text-slate-400">({int.userId?.email || 'N/A'})</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-500 pt-1">
                  <span>Round: {int.interviewType}</span>
                  <span>•</span>
                  <span>Difficulty: {int.difficulty}</span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {new Date(int.completedAt || int.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 self-end sm:self-auto">
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold block">Score</span>
                  <span
                    className={`text-base font-bold ${
                      int.overallScore >= 75
                        ? 'text-emerald-700'
                        : int.overallScore >= 60
                        ? 'text-amber-700'
                        : 'text-rose-700'
                    }`}
                  >
                    {int.overallScore}%
                  </span>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="p-10 text-center text-xs text-slate-500">No student mock interview sessions logged yet.</div>
        )}
      </div>
    </div>
  );
};

export default AdminInterviewsPage;
