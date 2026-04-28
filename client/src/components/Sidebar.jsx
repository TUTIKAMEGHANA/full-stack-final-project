import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const studentNav = [
  { to: '/student/home',         icon: '🏠', label: 'Home' },
  { to: '/student/registration', icon: '📋', label: 'Academic Registration' },
  { to: '/student/attendance',   icon: '📅', label: 'Attendance' },
  { to: '/student/courses',      icon: '📚', label: 'Courses' },
  { to: '/student/exam',         icon: '📝', label: 'Exam' },
  { to: '/student/library',      icon: '🏛️', label: 'Library' },
  { to: '/student/profile',      icon: '👤', label: 'Profile' },
];

const adminNav = [
  { to: '/admin/home',     icon: '📊', label: 'Dashboard' },
  { to: '/admin/courses',  icon: '🎓', label: 'Manage Courses' },
  { to: '/admin/students', icon: '👥', label: 'Student Data' },
  { to: '/admin/otp',      icon: '🔐', label: 'OTP Settings' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const navItems = user?.role === 'admin' ? adminNav : studentNav;
  const initial = (user?.name || user?.email || '?')[0].toUpperCase();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <span className="logo-icon">🎓</span>
        <h2>Academic ERP</h2>
        <p>Smart Campus Management</p>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section-label">Navigation</div>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="user-avatar">{initial}</div>
          <div className="user-info">
            <p>{user?.name || 'User'}</p>
            <span>{user?.role}</span>
          </div>
        </div>
        <button className="logout-btn" onClick={handleLogout}>🚪 Logout</button>
      </div>
    </aside>
  );
}
