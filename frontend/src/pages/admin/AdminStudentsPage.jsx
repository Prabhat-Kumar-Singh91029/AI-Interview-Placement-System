import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  Users,
  Search,
  CheckCircle,
  XCircle,
  Eye,
  FileText,
  Loader2,
  X,
  Target,
  GraduationCap,
} from 'lucide-react';

const AdminStudentsPage = () => {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [detailedStudent, setDetailedStudent] = useState(null);
  const [studentModalLoading, setStudentModalLoading] = useState(false);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/admin/students?search=${encodeURIComponent(search)}`);
      if (res.data.success) {
        setStudents(res.data.students || []);
      }
    } catch (err) {
      console.error('Failed to load students:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchStudents();
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [search]);

  const handleToggleStatus = async (studentId) => {
    try {
      const res = await api.patch(`/admin/students/${studentId}/status`);
      if (res.data.success) {
        setStudents((prev) =>
          prev.map((s) => (s._id === studentId ? { ...s, isActive: res.data.isActive } : s))
        );
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update student account status.');
    }
  };

  const handleOpenStudentModal = async (studentId) => {
    setSelectedStudent(studentId);
    setStudentModalLoading(true);
    try {
      const res = await api.get(`/admin/students/${studentId}`);
      if (res.data.success) {
        setDetailedStudent(res.data);
      }
    } catch (err) {
      alert('Could not load student dossier details.');
    } finally {
      setStudentModalLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Student Directory</h1>
          <p className="text-xs text-slate-500 mt-1">Manage registered student placement accounts and verify preparation records.</p>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search by candidate name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-2" />
            <p className="text-xs text-slate-500 font-medium">Loading student list...</p>
          </div>
        ) : students.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                  <th className="py-3 px-5">Candidate</th>
                  <th className="py-3 px-5">Target Role</th>
                  <th className="py-3 px-5">College & Degree</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((student) => (
                  <tr key={student._id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-5">
                      <p className="font-semibold text-slate-900">{student.name}</p>
                      <p className="text-slate-400 text-[11px]">{student.email}</p>
                    </td>

                    <td className="py-3.5 px-5 font-medium text-slate-700">
                      {student.profile?.targetRole || 'Not Selected'}
                    </td>

                    <td className="py-3.5 px-5 text-slate-600">
                      <p className="font-medium text-slate-800">{student.profile?.college || 'N/A'}</p>
                      <p className="text-[11px] text-slate-400">
                        {student.profile?.degree || 'Degree N/A'} • Class of {student.profile?.graduationYear || '-'}
                      </p>
                    </td>

                    <td className="py-3.5 px-5">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold ${
                          student.isActive
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {student.isActive ? 'Active' : 'Deactivated'}
                      </span>
                    </td>

                    <td className="py-3.5 px-5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenStudentModal(student._id)}
                          className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md border border-slate-200 transition-colors"
                          title="View Student Dossier"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(student._id)}
                          className={`px-2.5 py-1 text-[11px] font-semibold rounded-md border transition-colors ${
                            student.isActive
                              ? 'text-rose-700 bg-rose-50 border-rose-200 hover:bg-rose-100'
                              : 'text-emerald-700 bg-emerald-50 border-emerald-200 hover:bg-emerald-100'
                          }`}
                        >
                          {student.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-10 text-center text-slate-500 text-xs">No registered students found.</div>
        )}
      </div>

      {/* Student Dossier Modal */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white max-w-2xl w-full rounded-xl border border-slate-200 shadow-xl p-6 sm:p-8 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-300">
                  Candidate Dossier
                </span>
                <h2 className="text-base font-bold text-slate-900 mt-1">
                  {detailedStudent?.student?.name || 'Student Information'}
                </h2>
              </div>
              <button
                onClick={() => {
                  setSelectedStudent(null);
                  setDetailedStudent(null);
                }}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {studentModalLoading || !detailedStudent ? (
              <div className="p-8 text-center">
                <Loader2 className="w-6 h-6 text-blue-600 animate-spin mx-auto mb-2" />
                <p className="text-xs text-slate-500">Loading student dossier...</p>
              </div>
            ) : (
              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-3 p-3.5 bg-slate-50 rounded-lg border border-slate-200">
                  <div>
                    <span className="text-slate-500 font-semibold block uppercase text-[10px]">Email</span>
                    <span className="font-bold text-slate-900">{detailedStudent.student.email}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 font-semibold block uppercase text-[10px]">Target Role</span>
                    <span className="font-bold text-blue-600">{detailedStudent.profile?.targetRole || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 font-semibold block uppercase text-[10px]">College</span>
                    <span className="font-semibold text-slate-800">{detailedStudent.profile?.college || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 font-semibold block uppercase text-[10px]">Degree</span>
                    <span className="font-semibold text-slate-800">{detailedStudent.profile?.degree || 'N/A'}</span>
                  </div>
                </div>

                {/* Skills */}
                <div className="space-y-2">
                  <span className="font-bold text-slate-800 block">Reported Skills:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {detailedStudent.profile?.skills && detailedStudent.profile.skills.length > 0 ? (
                      detailedStudent.profile.skills.map((s) => (
                        <span key={s} className="px-2 py-0.5 bg-slate-100 rounded text-slate-700 border border-slate-200">
                          {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-slate-400 italic">No skills added yet</span>
                    )}
                  </div>
                </div>

                {/* Resume Status */}
                <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
                  <span className="font-bold text-slate-800 block">Resume Analysis:</span>
                  {detailedStudent.profile?.resume?.fileName ? (
                    <div className="space-y-1">
                      <p className="text-slate-600">File: {detailedStudent.profile.resume.fileName}</p>
                      <p className="text-blue-600 font-semibold">
                        Role Match Score: {detailedStudent.profile.resume.analysis?.matchScore || 0}%
                      </p>
                    </div>
                  ) : (
                    <p className="text-slate-400 italic">No resume uploaded by this student.</p>
                  )}
                </div>

                {/* Performance History */}
                <div className="space-y-2">
                  <span className="font-bold text-slate-800 block">Interview & Practice Record:</span>
                  <div className="grid grid-cols-2 gap-2 text-center">
                    <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                      <span className="text-[10px] text-slate-500 block uppercase">Mock Interviews</span>
                      <span className="text-base font-bold text-slate-900">{detailedStudent.interviews?.length || 0}</span>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                      <span className="text-[10px] text-slate-500 block uppercase">Practice Attempts</span>
                      <span className="text-base font-bold text-slate-900">{detailedStudent.practiceAttempts?.length || 0}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminStudentsPage;
