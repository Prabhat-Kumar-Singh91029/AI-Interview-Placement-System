import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import {
  FileText,
  UploadCloud,
  CheckCircle,
  AlertTriangle,
  Trash2,
  Download,
  Lightbulb,
  Check,
  AlertCircle,
  Loader2,
  Briefcase,
  Layers,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

const ResumeManagerPage = () => {
  const { profile, refreshProfile } = useAuth();
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });

  // Job Description Comparison State
  const [selectedTemplate, setSelectedTemplate] = useState('sde1');
  const [customJd, setCustomJd] = useState('');
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [comparing, setComparing] = useState(false);
  const [comparisonResult, setComparisonResult] = useState(null);

  const resume = profile?.resume;
  const analysis = resume?.analysis;

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      if (selected.type !== 'application/pdf') {
        setStatusMsg({ type: 'error', text: 'Only PDF resume files are supported.' });
        return;
      }
      if (selected.size > 5 * 1024 * 1024) {
        setStatusMsg({ type: 'error', text: 'File size exceeds 5MB limit.' });
        return;
      }
      setFile(selected);
      setStatusMsg({ type: '', text: '' });
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;

    setUploading(true);
    setStatusMsg({ type: '', text: '' });

    try {
      const formData = new FormData();
      formData.append('resume', file);

      const res = await api.post('/profile/resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data.success) {
        setStatusMsg({ type: 'success', text: 'Resume uploaded and analyzed successfully!' });
        setFile(null);
        await refreshProfile();
      }
    } catch (err) {
      setStatusMsg({
        type: 'error',
        text: err.response?.data?.message || 'Failed to upload resume.',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to remove your uploaded resume?')) return;

    setDeleting(true);
    setStatusMsg({ type: '', text: '' });

    try {
      const res = await api.delete('/profile/resume');
      if (res.data.success) {
        setStatusMsg({ type: 'success', text: 'Resume removed successfully.' });
        setComparisonResult(null);
        await refreshProfile();
      }
    } catch (err) {
      setStatusMsg({
        type: 'error',
        text: err.response?.data?.message || 'Failed to delete resume.',
      });
    } finally {
      setDeleting(false);
    }
  };

  const handleCompareJD = async (e) => {
    e.preventDefault();
    setComparing(true);
    try {
      const payload = isCustomMode
        ? { jobDescription: customJd }
        : { templateId: selectedTemplate };

      const res = await api.post('/profile/resume/compare-jd', payload);
      if (res.data.success) {
        setComparisonResult(res.data.comparison);
      }
    } catch (err) {
      setStatusMsg({
        type: 'error',
        text: err.response?.data?.message || 'Failed to compare resume with Job Description.',
      });
    } finally {
      setComparing(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Smart Resume & ATS Job Description Analyzer</h1>
        <p className="text-xs text-slate-500 mt-1">
          Upload your PDF resume to extract skills, calculate role compatibility, and audit keywords against actual placement job descriptions.
        </p>
      </div>

      {statusMsg.text && (
        <div
          className={`p-3 rounded-lg text-xs flex items-center gap-2 border ${
            statusMsg.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {statusMsg.type === 'success' ? (
            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Upload Zone */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <UploadCloud className="w-4 h-4 text-blue-600" />
          <span>{resume?.filePath ? 'Replace Current PDF Resume' : 'Upload Your PDF Resume'}</span>
        </h2>

        <form onSubmit={handleUpload} className="space-y-4">
          <div className="border-2 border-dashed border-slate-300 hover:border-blue-600 rounded-xl p-8 text-center transition-colors bg-slate-50/50">
            <input
              type="file"
              id="resume-file-input"
              accept=".pdf,application/pdf"
              onChange={handleFileChange}
              className="hidden"
            />
            <label
              htmlFor="resume-file-input"
              className="cursor-pointer flex flex-col items-center justify-center space-y-2"
            >
              <div className="w-12 h-12 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 flex items-center justify-center">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  {file ? file.name : 'Select or drop your PDF resume here'}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">PDF format only, maximum size 5MB</p>
              </div>
            </label>
          </div>

          {file && (
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200">
              <span className="text-xs font-semibold text-blue-900 truncate">{file.name}</span>
              <button
                type="submit"
                disabled={uploading}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-lg shadow-sm transition-colors flex items-center gap-1.5"
              >
                {uploading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Parsing & Analyzing...</span>
                  </>
                ) : (
                  <>
                    <UploadCloud className="w-3.5 h-3.5" />
                    <span>Upload & Analyze</span>
                  </>
                )}
              </button>
            </div>
          )}
        </form>
      </div>

      {/* Active Resume Information */}
      {resume?.fileName ? (
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-700 border border-slate-200 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">{resume.fileName}</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Uploaded on {new Date(resume.uploadedAt).toLocaleDateString()} • {(resume.fileSize / 1024).toFixed(1)} KB
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <a
                href={`/${resume.filePath}`}
                target="_blank"
                rel="noreferrer"
                className="flex-1 sm:flex-none px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg border border-slate-300 transition-colors flex items-center justify-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>View PDF</span>
              </a>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 sm:flex-none px-3 py-1.5 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg border border-red-200 transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </div>
          </div>

          {/* Skill Gap Analysis Breakdown */}
          {analysis && (
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Placement Role Match Analysis</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Target Role Benchmark: <span className="font-semibold text-slate-800">{profile?.targetRole}</span>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-500 uppercase">Profile Role Match:</span>
                  <span className="text-xl font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-200">
                    {analysis.matchScore || 0}%
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Matched Skills */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-emerald-800 uppercase tracking-wider flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                    <span>Demonstrated Skills ({analysis.matchedSkills?.length || 0})</span>
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {analysis.matchedSkills && analysis.matchedSkills.length > 0 ? (
                      analysis.matchedSkills.map((s) => (
                        <span
                          key={s}
                          className="px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200"
                        >
                          {s}
                        </span>
                      ))
                    ) : (
                      <p className="text-xs text-slate-400 italic">No exact role skills detected yet.</p>
                    )}
                  </div>
                </div>

                {/* Missing Skills */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    <span>Missing Skills for {profile?.targetRole} ({analysis.missingSkills?.length || 0})</span>
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {analysis.missingSkills && analysis.missingSkills.length > 0 ? (
                      analysis.missingSkills.map((s) => (
                        <span
                          key={s}
                          className="px-2.5 py-1 rounded-md text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200"
                        >
                          {s}
                        </span>
                      ))
                    ) : (
                      <p className="text-xs text-emerald-600 font-semibold">All prerequisite role skills present in resume.</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Suggestions */}
              {analysis.suggestions && analysis.suggestions.length > 0 && (
                <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Lightbulb className="w-4 h-4 text-amber-600" />
                    <span>Recommended Resume & Project Additions</span>
                  </h4>
                  <ul className="list-disc list-inside text-xs text-slate-600 space-y-1">
                    {analysis.suggestions.map((sug, i) => (
                      <li key={i}>{sug}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Feature 2: Smart Job Description ATS Matcher */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-blue-600" />
                  <span>Job Description (JD) Compatibility Matcher</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Compare your uploaded resume against target campus hiring job descriptions or paste a custom company JD.
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs font-medium">
                <button
                  type="button"
                  onClick={() => setIsCustomMode(false)}
                  className={`px-3 py-1.5 rounded-lg border transition-colors ${
                    !isCustomMode
                      ? 'bg-blue-50 border-blue-200 text-blue-700 font-bold'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Placement Template
                </button>
                <button
                  type="button"
                  onClick={() => setIsCustomMode(true)}
                  className={`px-3 py-1.5 rounded-lg border transition-colors ${
                    isCustomMode
                      ? 'bg-blue-50 border-blue-200 text-blue-700 font-bold'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Custom JD Text
                </button>
              </div>
            </div>

            <form onSubmit={handleCompareJD} className="space-y-4">
              {!isCustomMode ? (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Select Target Placement Profile
                  </label>
                  <select
                    value={selectedTemplate}
                    onChange={(e) => setSelectedTemplate(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-600 bg-white"
                  >
                    <option value="sde1">Software Development Engineer - 1 (SDE-1) [Product Company / Tech Giant]</option>
                    <option value="fullstack">Full Stack MERN Developer [High-Growth Tech Startup]</option>
                    <option value="java_backend">Java Enterprise Backend Engineer [FinTech & IT Services]</option>
                    <option value="data_analyst">Data Analyst / Associate Analyst [Analytics & Consulting Firm]</option>
                  </select>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Paste Job Description / Requirements Text
                  </label>
                  <textarea
                    rows={4}
                    value={customJd}
                    onChange={(e) => setCustomJd(e.target.value)}
                    placeholder="Paste the job posting description, requirements, or qualifications here..."
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-600"
                  />
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={comparing || (isCustomMode && !customJd.trim())}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium rounded-lg shadow-sm transition-colors flex items-center gap-1.5 disabled:opacity-50"
                >
                  {comparing ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Scanning Keywords & Analyzing...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Audit Resume Against JD</span>
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Comparison Results Card */}
            {comparisonResult && (
              <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-5 mt-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">ATS Job Compatibility Audit</h3>
                    <p className="text-xs text-slate-500">
                      Evaluated on {new Date(comparisonResult.comparedAt).toLocaleTimeString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500 font-semibold uppercase">Overall Compatibility:</span>
                    <span
                      className={`text-xl font-bold px-3 py-1 rounded-md border ${
                        comparisonResult.overallCompatibilityScore >= 75
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                          : comparisonResult.overallCompatibilityScore >= 50
                          ? 'bg-blue-50 border-blue-200 text-blue-700'
                          : 'bg-amber-50 border-amber-200 text-amber-700'
                      }`}
                    >
                      {comparisonResult.overallCompatibilityScore}%
                    </span>
                  </div>
                </div>

                {/* Metrics Breakdown Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 bg-white border border-slate-200 rounded-lg">
                    <p className="text-[11px] font-semibold text-slate-500 uppercase">Technical Skills</p>
                    <p className="text-lg font-bold text-slate-900 mt-1">{comparisonResult.technicalSkillsMatch}%</p>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2 overflow-hidden">
                      <div
                        className="bg-blue-600 h-full rounded-full"
                        style={{ width: `${comparisonResult.technicalSkillsMatch}%` }}
                      />
                    </div>
                  </div>

                  <div className="p-3 bg-white border border-slate-200 rounded-lg">
                    <p className="text-[11px] font-semibold text-slate-500 uppercase">Project Relevance</p>
                    <p className="text-lg font-bold text-slate-900 mt-1">{comparisonResult.projectScore}%</p>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2 overflow-hidden">
                      <div
                        className="bg-emerald-600 h-full rounded-full"
                        style={{ width: `${comparisonResult.projectScore}%` }}
                      />
                    </div>
                  </div>

                  <div className="p-3 bg-white border border-slate-200 rounded-lg">
                    <p className="text-[11px] font-semibold text-slate-500 uppercase">Education Match</p>
                    <p className="text-lg font-bold text-slate-900 mt-1">{comparisonResult.educationScore}%</p>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2 overflow-hidden">
                      <div
                        className="bg-purple-600 h-full rounded-full"
                        style={{ width: `${comparisonResult.educationScore}%` }}
                      />
                    </div>
                  </div>

                  <div className="p-3 bg-white border border-slate-200 rounded-lg">
                    <p className="text-[11px] font-semibold text-slate-500 uppercase">Experience / ATS</p>
                    <p className="text-lg font-bold text-slate-900 mt-1">{comparisonResult.presentationScore}%</p>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2 overflow-hidden">
                      <div
                        className="bg-indigo-600 h-full rounded-full"
                        style={{ width: `${comparisonResult.presentationScore}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Matched vs Missing Keywords */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-white border border-slate-200 rounded-lg space-y-2">
                    <p className="text-xs font-bold text-emerald-800 uppercase flex items-center gap-1.5">
                      <CheckCircle className="w-4 h-4 text-emerald-600" />
                      <span>Matched Keywords ({comparisonResult.matchedKeywords?.length || 0})</span>
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {comparisonResult.matchedKeywords && comparisonResult.matchedKeywords.length > 0 ? (
                        comparisonResult.matchedKeywords.map((kw) => (
                          <span
                            key={kw}
                            className="px-2 py-0.5 rounded text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200"
                          >
                            {kw}
                          </span>
                        ))
                      ) : (
                        <p className="text-xs text-slate-400 italic">No direct keyword overlap found.</p>
                      )}
                    </div>
                  </div>

                  <div className="p-4 bg-white border border-slate-200 rounded-lg space-y-2">
                    <p className="text-xs font-bold text-amber-800 uppercase flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                      <span>Missing Critical Keywords ({comparisonResult.missingKeywords?.length || 0})</span>
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {comparisonResult.missingKeywords && comparisonResult.missingKeywords.length > 0 ? (
                        comparisonResult.missingKeywords.map((kw) => (
                          <span
                            key={kw}
                            className="px-2 py-0.5 rounded text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200"
                          >
                            {kw}
                          </span>
                        ))
                      ) : (
                        <p className="text-xs text-emerald-600 font-semibold">All essential JD keywords are covered!</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Actionable ATS Feedback */}
                {comparisonResult.atsSuggestions && comparisonResult.atsSuggestions.length > 0 && (
                  <div className="p-4 bg-white border border-slate-200 rounded-lg space-y-2">
                    <p className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                      <Lightbulb className="w-4 h-4 text-blue-600" />
                      <span>ATS Optimization Recommendations for this Role</span>
                    </p>
                    <ul className="list-disc list-inside text-xs text-slate-600 space-y-1">
                      {comparisonResult.atsSuggestions.map((sug, i) => (
                        <li key={i}>{sug}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="p-8 text-center bg-white rounded-xl border border-dashed border-slate-300 text-slate-500 space-y-1">
          <p className="text-sm font-semibold text-slate-800">No resume uploaded yet</p>
          <p className="text-xs">Upload your resume above to benchmark your skills against industry standards.</p>
        </div>
      )}
    </div>
  );
};

export default ResumeManagerPage;
