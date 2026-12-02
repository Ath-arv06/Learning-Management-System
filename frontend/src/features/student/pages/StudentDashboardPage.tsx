import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiClient } from '../../../lib/api-client';
import { StudentDashboardData } from '../types';
import {
  BookOpen,
  CheckCircle2,
  Calendar,
  Star,
  ArrowRight,
  Clock,
  AlertCircle
} from 'lucide-react';

export const StudentDashboardPage: React.FC = () => {
  const [data, setData] = useState<StudentDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiClient
      .get<StudentDashboardData>('/student/dashboard')
      .then((res) => setData(res.data))
      .catch((err) => {
        console.error('Failed to load student dashboard:', err);
        setError('Unable to load your live academic dashboard data. Please try again.');
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-4">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm font-medium text-slate-500">Loading your academic metrics &amp; courses...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="bg-rose-50 border border-rose-200 text-rose-700 p-6 rounded-2xl flex items-center space-x-3">
        <AlertCircle className="w-6 h-6 shrink-0" />
        <div>
          <h3 className="font-semibold text-rose-900">Dashboard Loading Error</h3>
          <p className="text-sm">{error || 'An unexpected error occurred.'}</p>
        </div>
      </div>
    );
  }

  const courses = data.enrolledCourses || [];
  const avgProgress = courses.length
    ? Math.round(courses.reduce((acc, c) => acc + Number(c.progressPercentage || 0), 0) / courses.length)
    : 0;
  const completedCount = courses.filter((c) => Number(c.progressPercentage) >= 100).length;
  const firstName = data.studentName?.split(' ')[0] || 'Student';

  return (
    <div className="space-y-7 max-w-7xl mx-auto">
      {/* Greeting */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Welcome back, {firstName}! 👋
        </h1>
        <div className="flex items-center space-x-2 text-xs text-slate-500">
          <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 font-semibold text-slate-700">
            ID: {data.studentIdNumber}
          </span>
          {data.cumulativeGpa != null && Number(data.cumulativeGpa) > 0 && (
            <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 font-semibold text-slate-700">
              GPA: {Number(data.cumulativeGpa).toFixed(2)}
            </span>
          )}
        </div>
      </div>

      {/* Hero Banner (Dream Big. Learn More.) */}
      <div className="relative overflow-hidden bg-gradient-to-r from-[#355C7D] via-[#6C5B7B] to-[#F67280] rounded-3xl p-7 sm:p-8 text-white shadow-lg shadow-[#355C7D]/15 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="relative z-10 max-w-xl">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Dream Big. Learn More.
          </h2>
          <p className="text-[#FDF2EE] text-sm mt-2 leading-relaxed">
            Explore courses and enhance your skills. You are enrolled in{' '}
            <span className="font-bold text-white">{data.activeCoursesCount} courses</span> in{' '}
            {data.programName} (Semester {data.semester}).
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              to="/student/courses"
              className="inline-flex items-center px-5 py-2.5 bg-white text-[#355C7D] font-bold text-xs rounded-xl hover:bg-[#FDF2EE] transition shadow-sm"
            >
              Browse Courses
            </Link>
            <Link
              to="/student/ai-assistant"
              className="inline-flex items-center px-5 py-2.5 bg-white/15 text-white font-semibold text-xs rounded-xl hover:bg-white/25 transition border border-white/25"
            >
              Ask AI Tutor
            </Link>
          </div>
        </div>

        {/* Clean SVG Study Illustration */}
        <div className="hidden md:block relative z-10 shrink-0">
          <svg viewBox="0 0 180 120" className="w-44 h-28">
            <rect x="20" y="92" width="140" height="8" rx="4" fill="#FFFFFF" opacity="0.25" />
            <rect x="45" y="25" width="90" height="62" rx="8" fill="#355C7D" stroke="#F8B195" strokeWidth="2" />
            <rect x="52" y="32" width="76" height="48" rx="4" fill="#6C5B7B" />
            <circle cx="90" cy="56" r="11" fill="#F67280" opacity="0.85" />
            <polygon points="87,51 87,61 96,56" fill="#FFFFFF" />
          </svg>
        </div>
        <div className="absolute -right-12 -top-12 w-64 h-64 rounded-full bg-[#F8B195]/20 blur-3xl pointer-events-none" />
      </div>

      {/* 4 KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-[#F8B195]/40 shadow-sm flex items-center space-x-4">
          <div className="w-11 h-11 rounded-xl bg-[#355C7D]/10 text-[#355C7D] flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-[#6C5B7B]">Enrolled Courses</p>
            <h3 className="text-2xl font-extrabold text-[#355C7D]">{data.activeCoursesCount}</h3>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-[#F8B195]/40 shadow-sm flex items-center space-x-4">
          <div className="w-11 h-11 rounded-xl bg-[#6C5B7B]/10 text-[#6C5B7B] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-[#6C5B7B]">Completed</p>
            <h3 className="text-2xl font-extrabold text-[#355C7D]">{completedCount}</h3>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-[#F8B195]/40 shadow-sm flex items-center space-x-4">
          <div className="w-11 h-11 rounded-xl bg-[#C06C84]/15 text-[#C06C84] flex items-center justify-center shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-[#6C5B7B]">Upcoming</p>
            <h3 className="text-2xl font-extrabold text-[#355C7D]">{data.upcomingDeadlines?.length || 0}</h3>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-[#F8B195]/40 shadow-sm flex items-center space-x-4">
          <div className="w-11 h-11 rounded-xl bg-[#F67280]/15 text-[#F67280] flex items-center justify-center shrink-0">
            <Star className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-[#6C5B7B]">Avg. Progress</p>
            <h3 className="text-2xl font-extrabold text-[#355C7D]">{avgProgress}%</h3>
          </div>
        </div>
      </div>

      {/* My Courses Section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-extrabold text-slate-900">My Courses</h2>
          <Link to="/student/courses" className="text-xs font-bold text-blue-600 hover:underline flex items-center">
            View All <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {courses.slice(0, 3).map((course) => (
            <Link
              key={course.courseId}
              to={`/student/courses/${course.courseId}`}
              className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-md transition group"
            >
              <div className="h-36 w-full relative overflow-hidden">
                <img
                  src={course.coverImageUrl || 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600'}
                  alt={course.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                />
                <span className="absolute top-3 left-3 bg-[#0F1D42]/90 text-white text-[11px] font-bold px-2.5 py-1 rounded-lg">
                  {course.code}
                </span>
              </div>
              <div className="p-4">
                <h3 className="font-bold text-slate-900 text-sm line-clamp-1">{course.title}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{course.departmentName}</p>
                <div className="mt-3">
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-blue-600 h-full rounded-full"
                      style={{ width: `${Math.min(100, Number(course.progressPercentage || 0))}%` }}
                    />
                  </div>
                  <p className="text-[11px] font-semibold text-slate-500 mt-1.5">
                    {Number(course.progressPercentage || 0).toFixed(0)}% Complete
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Upcoming Deadlines */}
      {data.upcomingDeadlines && data.upcomingDeadlines.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-extrabold text-slate-900">Upcoming Deadlines</h2>
            <Link to="/student/assignments" className="text-xs font-bold text-blue-600 hover:underline">
              Open Assignments →
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {data.upcomingDeadlines.slice(0, 4).map((item) => (
              <div key={item.assignmentId} className="py-3 flex items-center justify-between gap-4">
                <div className="flex items-center space-x-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">{item.assignmentTitle}</p>
                    <p className="text-xs text-slate-500">{item.courseCode} • Max {item.maxScore} pts</p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-3 py-1 rounded-full shrink-0">
                  Due {new Date(item.dueDate).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
