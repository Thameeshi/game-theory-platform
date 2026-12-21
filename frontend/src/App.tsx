import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { AppShell } from './components/AppShell';
import { AuthPage } from './pages/AuthPage';
import { SharedNotesPage } from './pages/SharedNotesPage';

// Student Portal Pages
import { StudentDashboardPage } from './pages/student/StudentDashboardPage';
import { StudentModulesPage } from './pages/student/StudentModulesPage';
import { LessonWorkspacePage } from './pages/student/LessonWorkspacePage';
import { StudentSimulationsPage } from './pages/student/StudentSimulationsPage';
import { StudentAssessmentsPage } from './pages/student/StudentAssessmentsPage';
import { StudentDiscussionsPage } from './pages/student/StudentDiscussionsPage';
import { StudentGradesPage } from './pages/student/StudentGradesPage';

// Lecturer Portal Pages
import { LecturerDashboardPage } from './pages/lecturer/LecturerDashboardPage';
import { LecturerModulesPage } from './pages/lecturer/LecturerModulesPage';
import { LecturerGradingPage } from './pages/lecturer/LecturerGradingPage';
import { LecturerStudentsPage } from './pages/lecturer/LecturerStudentsPage';
import { LecturerDiscussionsPage } from './pages/lecturer/LecturerDiscussionsPage';
import { LecturerAssessmentsPage } from './pages/lecturer/LecturerAssessmentsPage';

// System Admin Portal Pages
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminCourseConfigPage } from './pages/admin/AdminCourseConfigPage';
import { AdminAuditPage } from './pages/admin/AdminAuditPage';

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F6F3EC] dark:bg-[#161513] text-[#161614] dark:text-[#F4F1EA] font-mono text-xs">
        Loading Equilibrium Learning Portal...
      </div>
    );
  }

  if (!user) {
    return (
      <Routes>
        <Route path="/embed/game/:slug" element={<StudentSimulationsPage embedMode />} />
        <Route path="*" element={<AuthPage />} />
      </Routes>
    );
  }

  const defaultHome =
    user.role === 'student'
      ? '/student/dashboard'
      : user.role === 'instructor'
      ? '/lecturer/dashboard'
      : '/admin/dashboard';

  return (
    <Routes>
      <Route path="/embed/game/:slug" element={<StudentSimulationsPage embedMode />} />
      <Route
        path="*"
        element={
          <AppShell>
            {user.role === 'student' && (
              <Routes>
                <Route path="/student/dashboard" element={<StudentDashboardPage />} />
                <Route path="/student/modules" element={<StudentModulesPage />} />
                <Route path="/student/modules/:num" element={<LessonWorkspacePage />} />
                <Route path="/student/simulations" element={<StudentSimulationsPage />} />
                <Route path="/student/simulations/:slug" element={<StudentSimulationsPage />} />
                <Route path="/student/assessments" element={<StudentAssessmentsPage />} />
                <Route path="/student/discussions" element={<StudentDiscussionsPage />} />
                <Route path="/student/notes" element={<SharedNotesPage />} />
                <Route path="/student/grades" element={<StudentGradesPage />} />
                <Route path="*" element={<Navigate to={defaultHome} replace />} />
              </Routes>
            )}

            {user.role === 'instructor' && (
              <Routes>
                <Route path="/lecturer/dashboard" element={<LecturerDashboardPage />} />
                <Route path="/lecturer/modules" element={<LecturerModulesPage />} />
                <Route path="/lecturer/preview/:num" element={<LessonWorkspacePage previewMode />} />
                <Route path="/lecturer/grading" element={<LecturerGradingPage />} />
                <Route path="/lecturer/students" element={<LecturerStudentsPage />} />
                <Route path="/lecturer/discussions" element={<LecturerDiscussionsPage />} />
                <Route path="/lecturer/notes" element={<SharedNotesPage />} />
                <Route path="/lecturer/assessments" element={<LecturerAssessmentsPage />} />
                <Route path="*" element={<Navigate to={defaultHome} replace />} />
              </Routes>
            )}

            {user.role === 'admin' && (
              <Routes>
                <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
                <Route path="/admin/users" element={<AdminUsersPage />} />
                <Route path="/admin/course" element={<AdminCourseConfigPage />} />
                <Route path="/admin/audit" element={<AdminAuditPage />} />
                <Route path="*" element={<Navigate to={defaultHome} replace />} />
              </Routes>
            )}
          </AppShell>
        }
      />
    </Routes>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
