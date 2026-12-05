import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import {
  Building2,
  ArrowRight,
  Search,
  Layers,
  Plus,
  X,
  Check,
  Loader2,
  Bot,
  Trash2,
} from 'lucide-react';

const CompanyPrepPage = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [companies, setCompanies] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  // Admin Add Company Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCompany, setNewCompany] = useState({
    name: '',
    category: 'Service-Based',
    tagline: '',
    description: '',
    rolesOffered: '',
    keyFocusTopics: '',
    difficultyLevel: 'Medium',
    preparationTips: '',
  });
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetchCompanies();
  }, [categoryFilter]);

  const fetchCompanies = async () => {
    setLoading(true);
    try {
      const params = categoryFilter !== 'All' ? { category: categoryFilter } : {};
      const res = await api.get('/companies', { params });
      if (res.data.success) {
        setCompanies(res.data.companies || []);
      }
    } catch (err) {
      console.error('Failed to load companies:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCompany = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSaving(true);

    try {
      const payload = {
        name: newCompany.name,
        category: newCompany.category,
        tagline: newCompany.tagline,
        description: newCompany.description,
        difficultyLevel: newCompany.difficultyLevel,
        rolesOffered: newCompany.rolesOffered.split(',').map((s) => s.trim()).filter(Boolean),
        keyFocusTopics: newCompany.keyFocusTopics.split(',').map((s) => s.trim()).filter(Boolean),
        preparationTips: newCompany.preparationTips.split('\n').map((s) => s.trim()).filter(Boolean),
      };

      const res = await api.post('/companies', payload);
      if (res.data.success) {
        setShowAddModal(false);
        setNewCompany({
          name: '',
          category: 'Service-Based',
          tagline: '',
          description: '',
          rolesOffered: '',
          keyFocusTopics: '',
          difficultyLevel: 'Medium',
          preparationTips: '',
        });
        fetchCompanies();
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Error creating company module.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCompany = async (id, name) => {
    if (!window.confirm(`Remove ${name} preparation module?`)) return;
    try {
      await api.delete(`/companies/${id}`);
      fetchCompanies();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete company');
    }
  };

  const filteredCompanies = companies.filter((c) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      c.name.toLowerCase().includes(term) ||
      (c.tagline || '').toLowerCase().includes(term) ||
      (c.keyFocusTopics || []).some((t) => t.toLowerCase().includes(term))
    );
  });

  const categories = ['All', 'Service-Based', 'Product-Based', 'Consulting', 'FinTech'];

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Company-Specific Interview Preparation</h1>
          <p className="text-xs text-slate-500 mt-1">
            Explore hiring rounds, frequently asked technical & HR questions, coding challenges, and tailored mock interviews for top recruiters.
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Add Company Track</span>
          </button>
        )}
      </div>

      {/* Category Filter & Search */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                categoryFilter === cat
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search company or topic (e.g., Infosys, SQL)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 w-full md:w-64"
          />
        </div>
      </div>

      {/* Company Cards Grid */}
      {loading ? (
        <div className="p-16 text-center bg-white rounded-xl border border-slate-200">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-700">Loading company preparation tracks...</p>
        </div>
      ) : filteredCompanies.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCompanies.map((company) => (
            <div
              key={company._id}
              className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:border-blue-300 transition-all flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-slate-900 text-white font-extrabold text-base flex items-center justify-center shrink-0">
                      {company.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-slate-900">{company.name}</h2>
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                        {company.category}
                      </span>
                    </div>
                  </div>

                  {isAdmin && (
                    <button
                      onClick={() => handleDeleteCompany(company._id, company.name)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg"
                      title="Remove Company Track"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <p className="text-xs font-semibold text-slate-700">{company.tagline}</p>
                <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">{company.description}</p>

                {/* Focus Topics */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {(company.keyFocusTopics || []).slice(0, 5).map((topic, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-[10px] font-semibold"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5" />
                  {company.hiringProcess?.length || 3} Rounds • {company.difficultyLevel}
                </span>

                <div className="flex items-center gap-2">
                  {!isAdmin && (
                    <Link
                      to={`/companies/${company.slug}`}
                      className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg flex items-center gap-1 transition-colors"
                    >
                      <span>Prepare</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-12 text-center bg-white rounded-xl border border-slate-200 text-xs text-slate-500">
          No company preparation modules matched your search.
        </div>
      )}

      {/* Admin Add Company Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white max-w-lg w-full rounded-2xl border border-slate-200 shadow-xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">Configure New Company Preparation Module</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-2.5 bg-red-50 text-red-700 text-xs rounded-lg">{errorMsg}</div>
            )}

            <form onSubmit={handleCreateCompany} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Company Name</label>
                  <input
                    type="text"
                    required
                    value={newCompany.name}
                    onChange={(e) => setNewCompany({ ...newCompany, name: e.target.value })}
                    placeholder="e.g. Cognizant"
                    className="w-full p-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Category</label>
                  <select
                    value={newCompany.category}
                    onChange={(e) => setNewCompany({ ...newCompany, category: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-lg"
                  >
                    <option value="Service-Based">Service-Based</option>
                    <option value="Product-Based">Product-Based</option>
                    <option value="Consulting">Consulting</option>
                    <option value="FinTech">FinTech</option>
                    <option value="Startup">Startup</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Tagline</label>
                <input
                  type="text"
                  value={newCompany.tagline}
                  onChange={(e) => setNewCompany({ ...newCompany, tagline: e.target.value })}
                  placeholder="e.g. GenC & GenC Next Campus Recruitment Prep"
                  className="w-full p-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={newCompany.description}
                  onChange={(e) => setNewCompany({ ...newCompany, description: e.target.value })}
                  placeholder="Overview of interview pattern..."
                  className="w-full p-2 border border-slate-300 rounded-lg resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Key Topics (comma-separated)</label>
                  <input
                    type="text"
                    value={newCompany.keyFocusTopics}
                    onChange={(e) => setNewCompany({ ...newCompany, keyFocusTopics: e.target.value })}
                    placeholder="Java, SQL, OOP, DSA"
                    className="w-full p-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Difficulty</label>
                  <select
                    value={newCompany.difficultyLevel}
                    onChange={(e) => setNewCompany({ ...newCompany, difficultyLevel: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-lg"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Roles Offered (comma-separated)</label>
                <input
                  type="text"
                  value={newCompany.rolesOffered}
                  onChange={(e) => setNewCompany({ ...newCompany, rolesOffered: e.target.value })}
                  placeholder="Software Engineer, Analyst"
                  className="w-full p-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Preparation Tips (one per line)</label>
                <textarea
                  rows={2}
                  value={newCompany.preparationTips}
                  onChange={(e) => setNewCompany({ ...newCompany, preparationTips: e.target.value })}
                  placeholder="Focus on SQL Joins&#10;Revise OOP concepts"
                  className="w-full p-2 border border-slate-300 rounded-lg resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3.5 py-2 border border-slate-300 rounded-lg font-semibold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg flex items-center gap-1.5"
                >
                  {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                  <span>Save Company</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompanyPrepPage;
