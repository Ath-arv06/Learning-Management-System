import React, { useEffect, useState } from 'react';
import { useAuth } from '../../auth/AuthContext';
import { apiClient } from '../../../lib/api-client';
import { StudentDashboardData } from '../types';
import { Mail, Building, Award, ShieldCheck, GraduationCap } from 'lucide-react';

export const StudentProfilePage: React.FC = () => {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState<StudentDashboardData | null>(null);

  useEffect(() => {
    apiClient
      .get<StudentDashboardData>('/student/dashboard')
      .then((res) => setDashboard(res.data))
      .catch(() => setDashboard(null));
  }, []);

  const initials = `${user?.firstName?.[0] || 'S'}${user?.lastName?.[0] || ''}`.toUpperCase();

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">My Profile</h1>
        <p className="text-sm text-slate-500 mt-0.5">Institutional student identity and academic standing</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Avatar Card */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-7 shadow-sm flex flex-col items-center text-center">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#0F1D42] to-blue-600 text-white flex items-center justify-center text-3xl font-extrabold shadow-md">
            {initials}
          </div>
          <h2 className="text-lg font-extrabold text-slate-900 mt-4">{user?.fullName || 'Student'}</h2>
          <p className="text-xs text-slate-500 mt-1">{user?.email}</p>
          <span className="mt-3 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold">
            {dashboard?.studentIdNumber || 'Active Student'}
          </span>
        </div>

        {/* Right Personal Information Card */}
        <div className="md:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-6">
          <h3 className="text-base font-extrabold text-slate-900 border-b border-slate-100 pb-3">
            Personal Information
          </h3>

          <div className="divide-y divide-slate-100 text-sm">
            <div className="py-3 flex justify-between">
              <span className="text-slate-500 font-medium">Full Name</span>
              <span className="font-bold text-slate-900">{user?.fullName}</span>
            </div>
            <div className="py-3 flex justify-between items-center">
              <span className="text-slate-500 font-medium flex items-center">
                <ShieldCheck className="w-4 h-4 mr-1.5 text-blue-600" /> Role
              </span>
              <span className="font-bold text-slate-900">Student</span>
            </div>
            <div className="py-3 flex justify-between items-center">
              <span className="text-slate-500 font-medium flex items-center">
                <Mail className="w-4 h-4 mr-1.5 text-blue-600" /> Email
              </span>
              <span className="font-semibold text-slate-800">{user?.email}</span>
            </div>
            <div className="py-3 flex justify-between items-center">
              <span className="text-slate-500 font-medium flex items-center">
                <Building className="w-4 h-4 mr-1.5 text-blue-600" /> Department
              </span>
              <span className="font-semibold text-slate-800">
                {dashboard?.programName || user?.departmentName || 'Computer Science & Engineering'}
              </span>
            </div>
            <div className="py-3 flex justify-between items-center">
              <span className="text-slate-500 font-medium flex items-center">
                <GraduationCap className="w-4 h-4 mr-1.5 text-blue-600" /> Current Semester
              </span>
              <span className="font-semibold text-slate-800">Semester {dashboard?.semester || 4}</span>
            </div>
            <div className="py-3 flex justify-between items-center">
              <span className="text-slate-500 font-medium flex items-center">
                <Award className="w-4 h-4 mr-1.5 text-emerald-600" /> Cumulative GPA
              </span>
              <span className="font-bold text-emerald-600">{dashboard?.cumulativeGpa?.toFixed(2) || '3.85'} / 4.00</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
