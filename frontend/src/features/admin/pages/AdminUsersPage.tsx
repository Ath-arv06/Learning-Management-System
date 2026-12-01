import React, { useEffect, useState } from 'react';
import { apiClient } from '../../../lib/api-client';
import { RecentUser } from '../types';
import {
  CheckCircle,
  XCircle,
  Search,
  Edit3,
  X,
  Save,
  Loader2,
  User as UserIcon,
} from 'lucide-react';

interface DepartmentOption {
  id: number;
  code: string;
  name: string;
}

interface StudentProfileData {
  studentIdNumber: string;
  departmentId: number;
  admissionYear: number;
  currentSemester: number;
  cumulativeGpa: number;
  academicStatus: string;
  departmentName?: string;
}

interface InstructorProfileData {
  employeeCode: string;
  departmentId: number;
  designation: string;
  qualification: string;
  officeLocation: string;
  officeHours: string;
  departmentName?: string;
}

interface UserDetailForm {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  avatarUrl: string;
  bio: string;
  isActive: boolean;
  primaryRole: string;
  studentProfile?: StudentProfileData;
  instructorProfile?: InstructorProfileData;
}

export const AdminUsersPage: React.FC = () => {
  const [users, setUsers] = useState<RecentUser[]>([]);
  const [departments, setDepartments] = useState<DepartmentOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState<'ALL' | 'ROLE_STUDENT' | 'ROLE_INSTRUCTOR' | 'ROLE_ADMIN'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const [editingUser, setEditingUser] = useState<UserDetailForm | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadUsers = () => {
    return apiClient.get<RecentUser[]>('/admin/users').then((res) => {
      setUsers(res.data || []);
    });
  };

  useEffect(() => {
    Promise.all([
      loadUsers(),
      apiClient.get<DepartmentOption[]>('/portal/departments').then((res) => {
        setDepartments(Array.isArray(res.data) ? res.data : []);
      }),
    ]).finally(() => setLoading(false));
  }, []);

  const openUserModal = async (userId: number) => {
    setDetailLoading(true);
    setFeedback(null);
    try {
      const res = await apiClient.get<any>(`/admin/users/${userId}`);
      const d = res.data;
      const defaultDeptId = departments.length > 0 ? departments[0].id : 1;

      setEditingUser({
        id: d.id,
        email: d.email || '',
        firstName: d.firstName || '',
        lastName: d.lastName || '',
        phoneNumber: d.phoneNumber || '',
        avatarUrl: d.avatarUrl || '',
        bio: d.bio || '',
        isActive: d.isActive !== false,
        primaryRole: d.primaryRole || 'ROLE_STUDENT',
        studentProfile:
          d.primaryRole === 'ROLE_STUDENT' || d.studentProfile
            ? {
                studentIdNumber: d.studentProfile?.studentIdNumber || `STU-${d.id}`,
                departmentId: d.studentProfile?.departmentId || defaultDeptId,
                admissionYear: d.studentProfile?.admissionYear || 2025,
                currentSemester: d.studentProfile?.currentSemester || 1,
                cumulativeGpa: d.studentProfile?.cumulativeGpa ?? 0,
                academicStatus: d.studentProfile?.academicStatus || 'GOOD_STANDING',
              }
            : undefined,
        instructorProfile:
          d.primaryRole === 'ROLE_INSTRUCTOR' || d.instructorProfile
            ? {
                employeeCode: d.instructorProfile?.employeeCode || `FAC-${d.id}`,
                departmentId: d.instructorProfile?.departmentId || defaultDeptId,
                designation: d.instructorProfile?.designation || 'Assistant Professor',
                qualification: d.instructorProfile?.qualification || 'Ph.D.',
                officeLocation: d.instructorProfile?.officeLocation || '',
                officeHours: d.instructorProfile?.officeHours || '',
              }
            : undefined,
      });
    } catch {
      setFeedback({ type: 'error', text: 'Failed to load user details.' });
    } finally {
      setDetailLoading(false);
    }
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser || saving) return;

    setSaving(true);
    setFeedback(null);
    try {
      await apiClient.put(`/admin/users/${editingUser.id}`, {
        firstName: editingUser.firstName,
        lastName: editingUser.lastName,
        email: editingUser.email,
        phoneNumber: editingUser.phoneNumber,
        bio: editingUser.bio,
        isActive: editingUser.isActive,
        studentProfile: editingUser.studentProfile,
        instructorProfile: editingUser.instructorProfile,
      });
      await loadUsers();
      setFeedback({ type: 'success', text: 'User details updated successfully.' });
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err?.response?.data?.message || 'Failed to update user details.',
      });
    } finally {
      setSaving(false);
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchesRole = roleFilter === 'ALL' || u.primaryRole === roleFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      u.fullName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.departmentName || '').toLowerCase().includes(q);
    return matchesRole && matchesSearch;
  });

  if (loading) {
    return <div className="p-8 text-center text-slate-500">Querying user directory...</div>;
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">User Directory &amp; Identity Governance</h1>
          <p className="text-sm text-slate-500">
            View and update student profiles, faculty credentials, departments, and account status.
          </p>
        </div>
      </div>

      {/* Role Filter Tabs & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'ALL', label: 'All Users' },
            { id: 'ROLE_STUDENT', label: 'Students' },
            { id: 'ROLE_INSTRUCTOR', label: 'Faculty' },
            { id: 'ROLE_ADMIN', label: 'Admins' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setRoleFilter(tab.id as typeof roleFilter)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
                roleFilter === tab.id
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search name, email, department..."
            className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
            <tr>
              <th className="px-6 py-4">Full Name &amp; Email</th>
              <th className="px-6 py-4">Primary Role</th>
              <th className="px-6 py-4">Department</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredUsers.map((u) => (
              <tr key={u.id} className="hover:bg-slate-50/70 transition-colors">
                <td className="px-6 py-4">
                  <div className="font-semibold text-slate-900">{u.fullName}</div>
                  <div className="text-xs text-slate-400">{u.email}</div>
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      u.primaryRole === 'ROLE_INSTRUCTOR'
                        ? 'bg-blue-50 text-blue-700'
                        : u.primaryRole === 'ROLE_ADMIN'
                        ? 'bg-purple-50 text-purple-700'
                        : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {u.primaryRole === 'ROLE_INSTRUCTOR' ? 'FACULTY' : u.primaryRole.replace('ROLE_', '')}
                  </span>
                </td>
                <td className="px-6 py-4 text-slate-600">{u.departmentName}</td>
                <td className="px-6 py-4">
                  {u.active !== false ? (
                    <span className="inline-flex items-center text-xs font-semibold text-emerald-600">
                      <CheckCircle className="w-3.5 h-3.5 mr-1" /> Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center text-xs font-semibold text-red-500">
                      <XCircle className="w-3.5 h-3.5 mr-1" /> Inactive
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 text-right">
                  <button
                    type="button"
                    onClick={() => openUserModal(u.id)}
                    className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-semibold transition"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>View / Edit</span>
                  </button>
                </td>
              </tr>
            ))}
            {filteredUsers.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-10 text-center text-xs text-slate-400">
                  No users match the current filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Loading overlay when fetching single user */}
      {detailLoading && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center">
          <div className="bg-white rounded-2xl px-6 py-4 flex items-center space-x-3 shadow-xl">
            <Loader2 className="w-5 h-5 animate-spin text-purple-600" />
            <span className="text-sm font-semibold text-slate-700">Loading user profile...</span>
          </div>
        </div>
      )}

      {/* View & Edit User Details Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 sticky top-0 bg-white z-10">
              <div className="flex items-center space-x-3">
                {editingUser.avatarUrl ? (
                  <img
                    src={editingUser.avatarUrl}
                    alt={`${editingUser.firstName} ${editingUser.lastName}`}
                    className="w-10 h-10 rounded-full object-cover border border-slate-200"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center">
                    <UserIcon className="w-5 h-5" />
                  </div>
                )}
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    {editingUser.firstName} {editingUser.lastName}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {editingUser.primaryRole === 'ROLE_INSTRUCTOR'
                      ? 'Faculty Profile'
                      : editingUser.primaryRole === 'ROLE_STUDENT'
                      ? 'Student Profile'
                      : 'Administrator Profile'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingUser(null);
                  setFeedback(null);
                }}
                className="p-2 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveUser} className="p-6 space-y-5">
              {feedback && (
                <div
                  className={`text-xs font-medium px-4 py-2.5 rounded-xl border ${
                    feedback.type === 'success'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-red-50 border-red-200 text-red-700'
                  }`}
                >
                  {feedback.text}
                </div>
              )}

              {/* Basic Information */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                  Basic Information
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">First Name</label>
                    <input
                      type="text"
                      required
                      value={editingUser.firstName}
                      onChange={(e) => setEditingUser({ ...editingUser, firstName: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Last Name</label>
                    <input
                      type="text"
                      required
                      value={editingUser.lastName}
                      onChange={(e) => setEditingUser({ ...editingUser, lastName: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
                    <input
                      type="email"
                      required
                      value={editingUser.email}
                      onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
                    <input
                      type="text"
                      value={editingUser.phoneNumber}
                      onChange={(e) => setEditingUser({ ...editingUser, phoneNumber: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                </div>

                <div className="mt-3">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Bio</label>
                  <textarea
                    rows={2}
                    value={editingUser.bio}
                    onChange={(e) => setEditingUser({ ...editingUser, bio: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div className="mt-3 flex items-center space-x-2">
                  <input
                    id="user-active-toggle"
                    type="checkbox"
                    checked={editingUser.isActive}
                    onChange={(e) => setEditingUser({ ...editingUser, isActive: e.target.checked })}
                    className="rounded border-slate-300 text-purple-600 focus:ring-purple-500"
                  />
                  <label htmlFor="user-active-toggle" className="text-xs font-semibold text-slate-700">
                    Account Active
                  </label>
                </div>
              </div>

              {/* Student Profile Details */}
              {editingUser.studentProfile && (
                <div className="pt-4 border-t border-slate-100">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                    Student Academic Details
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Student ID Number</label>
                      <input
                        type="text"
                        value={editingUser.studentProfile.studentIdNumber}
                        onChange={(e) =>
                          setEditingUser({
                            ...editingUser,
                            studentProfile: { ...editingUser.studentProfile!, studentIdNumber: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Department</label>
                      <select
                        value={editingUser.studentProfile.departmentId}
                        onChange={(e) =>
                          setEditingUser({
                            ...editingUser,
                            studentProfile: {
                              ...editingUser.studentProfile!,
                              departmentId: Number(e.target.value),
                            },
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                      >
                        {departments.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.code} — {d.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Admission Year</label>
                      <input
                        type="number"
                        value={editingUser.studentProfile.admissionYear}
                        onChange={(e) =>
                          setEditingUser({
                            ...editingUser,
                            studentProfile: {
                              ...editingUser.studentProfile!,
                              admissionYear: Number(e.target.value),
                            },
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Current Semester</label>
                      <input
                        type="number"
                        min={1}
                        max={12}
                        value={editingUser.studentProfile.currentSemester}
                        onChange={(e) =>
                          setEditingUser({
                            ...editingUser,
                            studentProfile: {
                              ...editingUser.studentProfile!,
                              currentSemester: Number(e.target.value),
                            },
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Cumulative GPA</label>
                      <input
                        type="number"
                        step="0.01"
                        min={0}
                        max={10}
                        value={editingUser.studentProfile.cumulativeGpa}
                        onChange={(e) =>
                          setEditingUser({
                            ...editingUser,
                            studentProfile: {
                              ...editingUser.studentProfile!,
                              cumulativeGpa: Number(e.target.value),
                            },
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Academic Status</label>
                      <select
                        value={editingUser.studentProfile.academicStatus}
                        onChange={(e) =>
                          setEditingUser({
                            ...editingUser,
                            studentProfile: {
                              ...editingUser.studentProfile!,
                              academicStatus: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                      >
                        <option value="GOOD_STANDING">Good Standing</option>
                        <option value="HONORS">Honors</option>
                        <option value="PROBATION">Probation</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* Faculty Profile Details */}
              {editingUser.instructorProfile && (
                <div className="pt-4 border-t border-slate-100">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                    Faculty Academic Details
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Employee Code</label>
                      <input
                        type="text"
                        value={editingUser.instructorProfile.employeeCode}
                        onChange={(e) =>
                          setEditingUser({
                            ...editingUser,
                            instructorProfile: { ...editingUser.instructorProfile!, employeeCode: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Department</label>
                      <select
                        value={editingUser.instructorProfile.departmentId}
                        onChange={(e) =>
                          setEditingUser({
                            ...editingUser,
                            instructorProfile: {
                              ...editingUser.instructorProfile!,
                              departmentId: Number(e.target.value),
                            },
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                      >
                        {departments.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.code} — {d.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Designation</label>
                      <input
                        type="text"
                        value={editingUser.instructorProfile.designation}
                        onChange={(e) =>
                          setEditingUser({
                            ...editingUser,
                            instructorProfile: { ...editingUser.instructorProfile!, designation: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Qualification</label>
                      <input
                        type="text"
                        value={editingUser.instructorProfile.qualification}
                        onChange={(e) =>
                          setEditingUser({
                            ...editingUser,
                            instructorProfile: { ...editingUser.instructorProfile!, qualification: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Office Location</label>
                      <input
                        type="text"
                        value={editingUser.instructorProfile.officeLocation}
                        onChange={(e) =>
                          setEditingUser({
                            ...editingUser,
                            instructorProfile: { ...editingUser.instructorProfile!, officeLocation: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Office Hours</label>
                      <input
                        type="text"
                        value={editingUser.instructorProfile.officeHours}
                        onChange={(e) =>
                          setEditingUser({
                            ...editingUser,
                            instructorProfile: { ...editingUser.instructorProfile!, officeHours: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setEditingUser(null);
                    setFeedback(null);
                  }}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center space-x-1.5 px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:opacity-60 text-white text-xs font-semibold shadow-sm"
                >
                  {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                  <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
