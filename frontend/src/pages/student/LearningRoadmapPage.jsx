import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import {
  CheckCircle2,
  Circle,
  Clock,
  ArrowRight,
  Sparkles,
  Loader2,
  RefreshCw,
  BookOpen,
  Code2,
  Bot,
  FileText,
  Brain,
  Building2,
  AlertTriangle,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const LearningRoadmapPage = () => {
  const { profile } = useAuth();
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeWeek, setActiveWeek] = useState(1);
  const [togglingTaskId, setTogglingTaskId] = useState(null);
  const [regenerating, setRegenerating] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [selectedRole, setSelectedRole] = useState(profile?.targetRole || 'Full Stack Developer');
  const [durationDays, setDurationDays] = useState(15);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  useEffect(() => {
    fetchRoadmap();
  }, []);

  const fetchRoadmap = async () => {
    setLoading(true);
    try {
      const res = await api.get('/roadmap');
      if (res.data.success) {
        setRoadmap(res.data.roadmap);
        if (res.data.roadmap?.targetRole) {
          setSelectedRole(res.data.roadmap.targetRole);
        }
        if (res.data.roadmap?.durationDays) {
          setDurationDays(res.data.roadmap.durationDays);
        }
      }
    } catch (err) {
      console.error('Failed to load roadmap:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleTask = async (taskId) => {
    setTogglingTaskId(taskId);
    try {
      const res = await api.patch(`/roadmap/tasks/${taskId}`);
      if (res.data.success) {
        setRoadmap(res.data.roadmap);
      }
    } catch (err) {
      console.error('Failed to toggle task:', err);
    } finally {
      setTogglingTaskId(null);
    }
  };

  const handleRegenerateRoadmap = async (customDays = null) => {
    const daysToUse = customDays || durationDays;
    setRegenerating(true);
    setToastMsg('');
    try {
      const res = await api.post('/roadmap/generate', {
        targetRole: selectedRole,
        durationDays: daysToUse,
      });
      if (res.data.success) {
        setRoadmap(res.data.roadmap);
        setDurationDays(daysToUse);
        setActiveWeek(1);
        setShowRoleModal(false);
        setToastMsg(`Generated a personalized ${daysToUse}-day plan tailored to your weak areas.`);
      }
    } catch (err) {
      console.error('Failed to regenerate roadmap:', err);
    } finally {
      setRegenerating(false);
    }
  };

  const handleSyncWithProgress = async () => {
    setSyncing(true);
    setToastMsg('');
    try {
      const res = await api.post('/roadmap/sync');
      if (res.data.success) {
        setRoadmap(res.data.roadmap);
        setToastMsg('Roadmap updated using your latest interview & practice performance while preserving completed tasks.');
      }
    } catch (err) {
      console.error('Failed to sync roadmap:', err);
    } finally {
      setSyncing(false);
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'Coding Practice':
        return <Code2 className="w-3.5 h-3.5 text-blue-600" />;
      case 'Mock Interview':
        return <Bot className="w-3.5 h-3.5 text-purple-600" />;
      case 'Project & Resume':
        return <FileText className="w-3.5 h-3.5 text-emerald-600" />;
      case 'Aptitude':
        return <Brain className="w-3.5 h-3.5 text-amber-600" />;
      case 'Company Prep':
        return <Building2 className="w-3.5 h-3.5 text-indigo-600" />;
      default:
        return <BookOpen className="w-3.5 h-3.5 text-slate-600" />;
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">AI Personalized Study Roadmap</h1>
          <p className="text-xs text-slate-500 mt-1">
            Structured <span className="font-semibold text-slate-800">{roadmap?.durationDays || 7}-Day</span> plan for{' '}
            <span className="font-semibold text-slate-800">{roadmap?.targetRole || 'Full Stack Developer'}</span> driven by your detected weak topics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleSyncWithProgress}
            disabled={syncing}
            className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors flex items-center gap-1.5 disabled:opacity-50"
          >
            {syncing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-blue-400" />}
            <span>Sync with Latest Progress</span>
          </button>

          <button
            onClick={() => setShowRoleModal(true)}
            className="px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg shadow-sm transition-colors flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
            <span>Configure Plan</span>
          </button>
        </div>
      </div>

      {/* Quick 7-day / 15-day / 30-day Switcher */}
      <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-bold text-slate-700 px-1">Select Study Plan Duration:</span>
        <div className="flex items-center gap-2">
          {[
            { days: 7, label: '7-Day Sprint' },
            { days: 15, label: '15-Day Intensive' },
            { days: 30, label: '30-Day Comprehensive' },
          ].map((opt) => (
            <button
              key={opt.days}
              disabled={regenerating}
              onClick={() => handleRegenerateRoadmap(opt.days)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                roadmap?.durationDays === opt.days
                  ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {toastMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-lg font-medium">
          {toastMsg}
        </div>
      )}

      {loading ? (
        <div className="p-16 text-center bg-white rounded-xl border border-slate-200">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-700">Building your personalized study roadmap...</p>
        </div>
      ) : roadmap ? (
        <div className="space-y-6">
          {/* Progress Overview Card */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  {roadmap.durationDays || 30}-Day Curriculum • {roadmap.targetRole}
                </span>
                <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                  Daily Task Completion Progress
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-500">Completion:</span>
                <span className="text-2xl font-bold text-blue-700">{roadmap.progressPercentage}%</span>
              </div>
            </div>

            <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
              <div
                className="bg-blue-600 h-full rounded-full transition-all duration-300"
                style={{ width: `${roadmap.progressPercentage}%` }}
              />
            </div>

            {/* Weak Areas Highlight */}
            {roadmap.weakTopicsFocus?.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-[11px] font-bold text-amber-800 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                  Prioritized Weak Areas:
                </span>
                {roadmap.weakTopicsFocus.map((wt, i) => (
                  <span key={i} className="px-2 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 rounded text-[11px] font-semibold">
                    {wt}
                  </span>
                ))}
              </div>
            )}

            <div className="grid grid-cols-3 gap-4 pt-2 text-center border-t border-slate-100">
              <div>
                <p className="text-[11px] font-semibold text-slate-500">Total Tasks</p>
                <p className="text-base font-bold text-slate-900 mt-0.5">{roadmap.totalTasks}</p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-slate-500">Completed</p>
                <p className="text-base font-bold text-emerald-600 mt-0.5">{roadmap.completedTasks}</p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-slate-500">Pending</p>
                <p className="text-base font-bold text-amber-600 mt-0.5">
                  {Math.max(0, roadmap.totalTasks - roadmap.completedTasks)}
                </p>
              </div>
            </div>
          </div>

          {/* Phase / Week Tabs */}
          <div className="flex border-b border-slate-200 overflow-x-auto gap-2">
            {roadmap.weeks.map((week) => {
              const weekCompleted = week.tasks.filter((t) => t.isCompleted).length;
              const weekTotal = week.tasks.length;
              const isSelected = activeWeek === week.weekNumber;

              return (
                <button
                  key={week.weekNumber}
                  onClick={() => setActiveWeek(week.weekNumber)}
                  className={`pb-3 px-4 text-xs font-bold whitespace-nowrap transition-colors border-b-2 flex items-center gap-2 ${
                    isSelected
                      ? 'border-blue-600 text-blue-700'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <span>{roadmap.weeks.length === 1 ? 'All 7 Days' : `Phase ${week.weekNumber}`}</span>
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                      weekCompleted === weekTotal
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {weekCompleted}/{weekTotal}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Phase Task List */}
          {(() => {
            const currentWeekData = roadmap.weeks.find((w) => w.weekNumber === activeWeek) || roadmap.weeks[0];
            if (!currentWeekData) return null;

            return (
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-5">
                <div className="border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase text-blue-600">{currentWeekData.theme}</span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mt-1">{currentWeekData.title}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{currentWeekData.description}</p>
                </div>

                <div className="space-y-3">
                  {currentWeekData.tasks.map((task) => (
                    <div
                      key={task.taskId}
                      className={`p-4 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                        task.isCompleted
                          ? 'bg-slate-50/70 border-slate-200 opacity-80'
                          : 'bg-white border-slate-200 hover:border-slate-300 shadow-sm'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <button
                          onClick={() => handleToggleTask(task.taskId)}
                          disabled={togglingTaskId === task.taskId}
                          className="mt-0.5 shrink-0 focus:outline-none"
                        >
                          {togglingTaskId === task.taskId ? (
                            <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
                          ) : task.isCompleted ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-600 fill-emerald-50" />
                          ) : (
                            <Circle className="w-5 h-5 text-slate-300 hover:text-blue-600" />
                          )}
                        </button>

                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                              {task.day}
                            </span>
                            <span className="text-[10px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded flex items-center gap-1">
                              {getCategoryIcon(task.category)}
                              <span>{task.category}</span>
                            </span>
                            {task.isWeakAreaTask && (
                              <span className="text-[10px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                                Weak Area Focus
                              </span>
                            )}
                            <span className="text-[10px] font-semibold text-slate-500">
                              Topic: {task.topic}
                            </span>
                          </div>

                          <h4
                            className={`text-sm font-semibold ${
                              task.isCompleted ? 'line-through text-slate-400' : 'text-slate-900'
                            }`}
                          >
                            {task.title}
                          </h4>

                          <div className="flex items-center gap-3 text-[11px] text-slate-500 pt-0.5">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              <span>{task.estimatedMinutes} mins</span>
                            </span>
                            <span>•</span>
                            <span
                              className={`font-semibold ${
                                task.difficulty === 'Beginner'
                                  ? 'text-emerald-600'
                                  : task.difficulty === 'Intermediate'
                                  ? 'text-blue-600'
                                  : 'text-amber-600'
                              }`}
                            >
                              {task.difficulty}
                            </span>
                            {task.completedAt && (
                              <>
                                <span>•</span>
                                <span className="text-emerald-700">
                                  Done {new Date(task.completedAt).toLocaleDateString()}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 sm:self-center shrink-0">
                        {task.actionLink && (
                          <Link
                            to={task.actionLink}
                            className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors flex items-center gap-1.5 ${
                              task.isCompleted
                                ? 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                                : 'bg-slate-900 hover:bg-slate-800 text-white border-transparent'
                            }`}
                          >
                            <span>{task.isCompleted ? 'Review' : 'Start Task'}</span>
                            <ArrowRight className="w-3 h-3" />
                          </Link>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}
        </div>
      ) : null}

      {/* Role & Duration Config Modal */}
      {showRoleModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900">Configure Personalized Study Plan</h3>
            <p className="text-xs text-slate-500">
              Choose your target role and plan duration. Your weak areas from past interviews & tests will automatically be prioritized.
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Target Placement Role</label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-600 bg-white"
              >
                <option value="Full Stack Developer">Full Stack Web Developer</option>
                <option value="MERN Developer">MERN Stack Developer</option>
                <option value="Frontend Developer">Frontend Engineer</option>
                <option value="Backend Developer">Backend Engineer</option>
                <option value="Java Developer">Java Enterprise Developer</option>
                <option value="Python Developer">Python Developer</option>
                <option value="Software Engineer">Software Engineer (General SDE)</option>
                <option value="Data Analyst">Data Analyst / Associate BI</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Plan Duration</label>
              <div className="grid grid-cols-3 gap-2">
                {[7, 15, 30].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDurationDays(d)}
                    className={`py-2 rounded-lg text-xs font-bold border ${
                      durationDays === d
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {d} Days
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowRoleModal(false)}
                className="px-3.5 py-1.5 border border-slate-300 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleRegenerateRoadmap(durationDays)}
                disabled={regenerating}
                className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50"
              >
                {regenerating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                <span>Generate Plan</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LearningRoadmapPage;
