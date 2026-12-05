import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  Code2,
  CheckCircle2,
  Search,
  Filter,
  Terminal,
  ArrowRight,
  Loader2,
  Building2,
  Flame,
  Award,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const CodingPracticePage = () => {
  const [problems, setProblems] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchProblemsAndStats();
  }, [selectedCategory, selectedDifficulty]);

  const fetchProblemsAndStats = async () => {
    setLoading(true);
    try {
      const params = {};
      if (selectedCategory !== 'All') params.category = selectedCategory;
      if (selectedDifficulty !== 'All') params.difficulty = selectedDifficulty;

      const [probRes, statRes] = await Promise.all([
        api.get('/coding/problems', { params }),
        api.get('/coding/stats'),
      ]);

      if (probRes.data.success) {
        setProblems(probRes.data.problems);
      }
      if (statRes.data.success) {
        setStats(statRes.data);
      }
    } catch (err) {
      console.error('Failed to fetch coding problems:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredProblems = problems.filter((p) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      p.title.toLowerCase().includes(term) ||
      p.topic.toLowerCase().includes(term) ||
      p.companyTags?.some((t) => t.toLowerCase().includes(term))
    );
  });

  const categories = ['All', 'Java', 'Python', 'SQL', 'JavaScript'];
  const difficulties = ['All', 'Beginner', 'Intermediate', 'Advanced'];

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Coding Interview Practice</h1>
          <p className="text-xs text-slate-500 mt-1">
            Solve curated programming challenges across Java, Python, SQL, and JavaScript with test runner and instant evaluation.
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Solved</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              {stats.totalSolved} <span className="text-xs font-normal text-slate-400">/ {stats.totalAvailable}</span>
            </p>
          </div>
          <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Java Solved</p>
            <p className="text-2xl font-bold text-orange-600 mt-1">{stats.byCategory?.Java || 0}</p>
          </div>
          <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Python Solved</p>
            <p className="text-2xl font-bold text-blue-600 mt-1">{stats.byCategory?.Python || 0}</p>
          </div>
          <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">SQL Solved</p>
            <p className="text-2xl font-bold text-emerald-600 mt-1">{stats.byCategory?.SQL || 0}</p>
          </div>
          <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm col-span-2 sm:col-span-1">
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">JavaScript Solved</p>
            <p className="text-2xl font-bold text-amber-600 mt-1">{stats.byCategory?.JavaScript || 0}</p>
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Language Tabs */}
        <div className="flex flex-wrap gap-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                selectedCategory === cat
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Difficulty and Search */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedDifficulty}
            onChange={(e) => setSelectedDifficulty(e.target.value)}
            className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-600"
          >
            {difficulties.map((diff) => (
              <option key={diff} value={diff}>
                {diff === 'All' ? 'All Difficulties' : diff}
              </option>
            ))}
          </select>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search problem, topic, or company..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-600 w-48 sm:w-64"
            />
          </div>
        </div>
      </div>

      {/* Problem Directory Table */}
      {loading ? (
        <div className="p-16 text-center bg-white rounded-xl border border-slate-200">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-700">Loading problem repository...</p>
        </div>
      ) : filteredProblems.length > 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4 w-12 text-center">Status</th>
                  <th className="py-3 px-4">Problem Title</th>
                  <th className="py-3 px-4">Track</th>
                  <th className="py-3 px-4">Topic</th>
                  <th className="py-3 px-4">Difficulty</th>
                  <th className="py-3 px-4">Placement Tags</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredProblems.map((problem) => (
                  <tr key={problem._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 text-center">
                      {problem.isSolved ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 mx-auto" />
                      ) : (
                        <div className="w-2.5 h-2.5 rounded-full bg-slate-200 mx-auto" />
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      <Link to={`/coding/${problem.slug}`} className="hover:text-blue-600">
                        {problem.title}
                      </Link>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-slate-700">{problem.category}</span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 font-medium">{problem.topic}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`font-bold px-2 py-0.5 rounded text-[11px] ${
                          problem.difficulty === 'Beginner'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : problem.difficulty === 'Intermediate'
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : 'bg-red-50 text-red-700 border border-red-200'
                        }`}
                      >
                        {problem.difficulty}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1">
                        {problem.companyTags?.slice(0, 3).map((tag, idx) => (
                          <span
                            key={idx}
                            className="px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded text-[10px] font-medium"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Link
                        to={`/coding/${problem.slug}`}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                          problem.isSolved
                            ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            : 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm'
                        }`}
                      >
                        <span>{problem.isSolved ? 'Solve Again' : 'Solve Challenge'}</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="p-12 text-center bg-white rounded-xl border border-slate-200 text-slate-500 space-y-1">
          <p className="text-sm font-semibold text-slate-800">No problems found</p>
          <p className="text-xs">Try selecting a different language or difficulty filter.</p>
        </div>
      )}
    </div>
  );
};

export default CodingPracticePage;
