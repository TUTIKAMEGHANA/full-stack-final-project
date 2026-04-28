import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';

import Login    from './pages/auth/Login';
import AdminOTP from './pages/auth/AdminOTP';
import SignUp    from './pages/auth/SignUp';

import StudentHome         from './pages/student/Home';
import AcademicRegistration from './pages/student/AcademicRegistration';
import Attendance          from './pages/student/Attendance';
import Courses             from './pages/student/Courses';
import Exam                from './pages/student/Exam';
import Library             from './pages/student/Library';
import Profile             from './pages/student/Profile';

import AdminHome      from './pages/admin/AdminHome';
import ManageCourses  from './pages/admin/ManageCourses';
import StudentData    from './pages/admin/StudentData';
import OTPSettings    from './pages/admin/OTPSettings';

const StudentLayout = ({ children }) => (
  <ProtectedRoute role="student">
    <div className="app-layout">
      <Sidebar />
      <main className="main-content fade-in">{children}</main>
    </div>
  </ProtectedRoute>
);

const AdminLayout = ({ children }) => (
  <ProtectedRoute role="admin">
    <div className="app-layout">
      <Sidebar />
      <main className="main-content fade-in">{children}</main>
    </div>
  </ProtectedRoute>
);

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<SignUp />} />
          <Route path="/admin/otp" element={<AdminOTP />} />

          {/* Student Routes */}
          <Route path="/student/home"         element={<StudentLayout><StudentHome /></StudentLayout>} />
          <Route path="/student/registration" element={<StudentLayout><AcademicRegistration /></StudentLayout>} />
          <Route path="/student/attendance"   element={<StudentLayout><Attendance /></StudentLayout>} />
          <Route path="/student/courses"      element={<StudentLayout><Courses /></StudentLayout>} />
          <Route path="/student/exam"         element={<StudentLayout><Exam /></StudentLayout>} />
          <Route path="/student/library"      element={<StudentLayout><Library /></StudentLayout>} />
          <Route path="/student/profile"      element={<StudentLayout><Profile /></StudentLayout>} />

          {/* Admin Routes */}
          <Route path="/admin/home"     element={<AdminLayout><AdminHome /></AdminLayout>} />
          <Route path="/admin/courses"  element={<AdminLayout><ManageCourses /></AdminLayout>} />
          <Route path="/admin/students" element={<AdminLayout><StudentData /></AdminLayout>} />
          <Route path="/admin/otp"      element={<AdminLayout><OTPSettings /></AdminLayout>} />

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
