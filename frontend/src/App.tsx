import React from 'react';
import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './features/auth/AuthContext';
import { LoginPage } from './features/auth/LoginPage';
import { RegisterPage } from './features/auth/RegisterPage';
import { ForgotPasswordPage } from './features/auth/ForgotPasswordPage';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { StudentLayout } from './features/student/layout/StudentLayout';
import { StudentDashboardPage } from './features/student/pages/StudentDashboardPage';
import { StudentCoursesPage } from './features/student/pages/StudentCoursesPage';
import { InstructorLayout } from './features/instructor/layout/InstructorLayout';
import { InstructorDashboardPage } from './features/instructor/pages/InstructorDashboardPage';
import { InstructorCoursesPage } from './features/instructor/pages/InstructorCoursesPage';
import { AdminLayout } from './features/admin/layout/AdminLayout';
import { AdminDashboardPage } from './features/admin/pages/AdminDashboardPage';
import { AdminUsersPage } from './features/admin/pages/AdminUsersPage';
import { CourseClassroomPage } from './features/course/pages/CourseClassroomPage';
import { QuizRunnerPage } from './features/quiz/pages/QuizRunnerPage';
import { FacultyAttendancePage } from './features/attendance/pages/FacultyAttendancePage';
import { FacultyAnalyticsPage } from './features/attendance/pages/FacultyAnalyticsPage';
import { StudentAiTutorPage } from './features/ai/pages/StudentAiTutorPage';
import { FacultyAiQuestionGeneratorPage } from './features/ai/pages/FacultyAiQuestionGeneratorPage';
import { DiscussionsPage } from './features/communication/pages/DiscussionsPage';
import { CertificateViewerPage } from './features/certificate/pages/CertificateViewerPage';
import { StudentAssignmentsPage } from './features/student/pages/StudentAssignmentsPage';
import { StudentSchedulePage } from './features/student/pages/StudentSchedulePage';
import { StudentGradesPage } from './features/student/pages/StudentGradesPage';
import { ProfilePage } from './features/profile/ProfilePage';
import { InstructorSubmissionsPage } from './features/instructor/pages/InstructorSubmissionsPage';
import { InstructorCurriculumPage } from './features/instructor/pages/InstructorCurriculumPage';
import { AdminGovernancePage } from './features/admin/pages/AdminGovernancePage';
import { ShieldCheck } from 'lucide-react';

const HomeEntry: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#EEF2F9] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (user) {
    const roles = user.roles || [];
    if (roles.includes('ROLE_ADMIN')) return <Navigate to="/admin" replace />;
    if (roles.includes('ROLE_INSTRUCTOR')) return <Navigate to="/instructor" replace />;
    return <Navigate to="/student" replace />;
  }

  return <LoginPage />;
};

const UnauthorizedPage: React.FC = () => (
  <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
    <div className="text-center max-w-md bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
      <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4">
        <ShieldCheck className="w-6 h-6" />
      </div>
      <h2 className="text-2xl font-bold text-slate-900">403 — Unauthorized Access</h2>
      <p className="mt-2 text-sm text-slate-600">You do not have the required institutional role to access this portal.</p>
      <Link to="/" className="mt-6 inline-block px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 transition">
        Return to Home
      </Link>
    </div>
  </div>
);

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomeEntry />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />
          <Route
            path="/student"
            element={
              <ProtectedRoute requiredRole="ROLE_STUDENT">
                <StudentLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<StudentDashboardPage />} />
            <Route path="courses" element={<StudentCoursesPage />} />
            <Route path="courses/:courseId" element={<CourseClassroomPage />} />
            <Route path="quizzes/:quizId" element={<QuizRunnerPage />} />
            <Route path="assignments" element={<StudentAssignmentsPage />} />
            <Route path="schedule" element={<StudentSchedulePage />} />
            <Route path="grades" element={<StudentGradesPage />} />
            <Route path="certificates" element={<CertificateViewerPage />} />
            <Route path="discussions" element={<DiscussionsPage />} />
            <Route path="ai-assistant" element={<StudentAiTutorPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>
          <Route
            path="/instructor"
            element={
              <ProtectedRoute requiredRole="ROLE_INSTRUCTOR">
                <InstructorLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<InstructorDashboardPage />} />
            <Route path="courses" element={<InstructorCoursesPage />} />
            <Route path="submissions" element={<InstructorSubmissionsPage />} />
            <Route path="curriculum" element={<InstructorCurriculumPage />} />
            <Route path="students" element={<FacultyAttendancePage />} />
            <Route path="analytics" element={<FacultyAnalyticsPage />} />
            <Route path="ai-tools" element={<FacultyAiQuestionGeneratorPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>
          <Route
            path="/admin"
            element={
              <ProtectedRoute requiredRole="ROLE_ADMIN">
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboardPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="departments" element={<AdminGovernancePage initialTab="departments" />} />
            <Route path="courses" element={<AdminGovernancePage initialTab="courses" />} />
            <Route path="security" element={<AdminGovernancePage initialTab="audit" />} />
            <Route path="telemetry" element={<AdminGovernancePage initialTab="audit" />} />
            <Route path="settings" element={<AdminGovernancePage initialTab="terms" />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
