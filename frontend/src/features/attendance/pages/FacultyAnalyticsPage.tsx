import React, { useEffect, useState } from 'react';
import { apiClient } from '../../../lib/api-client';
import { CourseAnalytics } from '../types';
import { InstructorCourse, InstructorDashboardData } from '../../instructor/types';
import {
  Users,
  AlertTriangle,
  Award,
  CalendarCheck,
  TrendingUp,
  Sparkles
} from 'lucide-react';

function getLetterGrade(score: number): string {
  if (score <= 0) return 'N/A';
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 70) return 'C';
  return 'D/F';
}

export const FacultyAnalyticsPage: React.FC = () => {
  const [courses, setCourses] = useState<InstructorCourse[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<number>(1);
  const [analytics, setAnalytics] = useState<CourseAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient.get<InstructorDashboardData>('/instructor/dashboard')
      .then((res) => {
        const assigned = res.data.assignedCourses || [];
        setCourses(assigned);
        if (assigned.length > 0) {
          setSelectedCourseId(assigned[0].courseId);
        }
      })
      .catch((err) => console.error('Failed to load assigned courses:', err));
  }, []);

  useEffect(() => {
    setLoading(true);
    apiClient.get<CourseAnalytics>(`/attendance/course/${selectedCourseId}/analytics`)
      .then((res) => setAnalytics(res.data))
      .catch((err) => {
        console.error('Failed to load course analytics:', err);
        setAnalytics(null);
      })
      .finally(() => setLoading(false));
  }, [selectedCourseId]);

  if (loading) {
    return <div className="p-8 text-center text-slate-500">Loading academic analytics...</div>;
  }

  if (!analytics) {
    return <div className="p-8 text-center text-red-500">Failed to load analytics.</div>;
  }

  const totalGradedInBuckets = analytics.gradeDistribution.reduce((sum, b) => sum + b.count, 0);
  const denominator = analytics.totalEnrolledStudents > 0 ? analytics.totalEnrolledStudents : totalGradedInBuckets;

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold text-blue-600 uppercase tracking-wider mb-1">
            <span>{analytics.courseCode}</span>
            <span>•</span>
            <span>Cohort Telemetry</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">{analytics.courseTitle} — Academic Analytics</h1>
        </div>

        {courses.length > 0 && (
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
              Select Course
            </label>
            <select
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(Number(e.target.value))}
              className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {courses.map((c) => (
                <option key={c.courseId} value={c.courseId}>
                  {c.code} — {c.title}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* 4 Analytics Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Avg Attendance</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{analytics.averageAttendanceRate}%</h3>
            <p className={`text-[11px] font-medium mt-1 flex items-center ${
              analytics.averageAttendanceRate >= 75
                ? 'text-emerald-600'
                : analytics.averageAttendanceRate > 0
                  ? 'text-amber-600'
                  : 'text-slate-400'
            }`}>
              <TrendingUp className="w-3 h-3 mr-1" />
              {analytics.averageAttendanceRate >= 75
                ? 'Healthy cohort rate'
                : analytics.averageAttendanceRate > 0
                  ? 'Below 75% target'
                  : 'No attendance recorded yet'}
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CalendarCheck className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Class Avg Score</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">
              {analytics.averageGradePercentage > 0 ? `${analytics.averageGradePercentage}%` : '—'}
            </h3>
            <p className="text-[11px] text-blue-600 font-medium mt-1">
              Grade Level: {getLetterGrade(analytics.averageGradePercentage)}
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Award className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">At-Risk Students</p>
            <h3 className={`text-2xl font-bold mt-1 ${analytics.atRiskStudentsCount > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
              {analytics.atRiskStudentsCount}
            </h3>
            <p className={`text-[11px] font-medium mt-1 ${analytics.atRiskStudentsCount > 0 ? 'text-red-500' : 'text-emerald-600'}`}>
              {analytics.atRiskStudentsCount > 0 ? 'Requires intervention' : 'All enrolled on track'}
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Enrolled Students</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{analytics.totalEnrolledStudents}</h3>
            <p className="text-[11px] text-slate-500 mt-1">Active Cohort</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Grade Distribution Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Grade Distribution Breakdown</h2>
            <span className="text-xs text-slate-500">
              {totalGradedInBuckets} of {analytics.totalEnrolledStudents} graded
            </span>
          </div>

          <div className="space-y-4">
            {analytics.gradeDistribution.map((bucket) => {
              const percentage = denominator > 0 ? (bucket.count / denominator) * 100 : 0;
              return (
                <div key={bucket.range} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold text-slate-700">
                    <span>{bucket.range}</span>
                    <span>
                      {bucket.count} {bucket.count === 1 ? 'student' : 'students'} ({percentage.toFixed(0)}%)
                    </span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-600 rounded-full transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Early Academic Alert Panel */}
        <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200/70 rounded-3xl p-6">
          <div className="flex items-center space-x-2 text-amber-800 font-bold text-sm mb-2">
            <Sparkles className="w-4 h-4 text-amber-600" />
            <span>AI Early Risk Detection</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed mb-4">
            Our predictive engine flags students whose attendance drops below 75% or whose graded score slips below 70%.
          </p>
          <div className="p-3 bg-white/80 backdrop-blur-md rounded-2xl border border-amber-200/60 text-xs text-amber-900 font-medium">
            {analytics.atRiskStudentsCount > 0
              ? `${analytics.atRiskStudentsCount} ${analytics.atRiskStudentsCount === 1 ? 'student' : 'students'} flagged for personalized academic tutoring outreach.`
              : 'No students are currently flagged as at-risk in this course.'}
          </div>
        </div>
      </div>
    </div>
  );
};
