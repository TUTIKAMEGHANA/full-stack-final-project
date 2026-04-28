import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/Navbar';
import { getCourses, getAttendance, getExamResults } from '../../services/studentService';

export default function StudentHome() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [summary, setSummary] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getCourses(), getAttendance(), getExamResults()])
      .then(([c, a, r]) => {
        setCourses(c.data);
        setSummary(a.data.summary || []);
        setResults(r.data.slice(0, 5));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const avgAttendance = summary.length
    ? Math.round(summary.reduce((s, c) => s + (c.present / c.total) * 100, 0) / summary.length)
    : 0;

  const quickLinks = [
    { to: '/student/registration', icon: '📋', label: 'Register Courses', color: '#667eea' },
    { to: '/student/attendance',   icon: '📅', label: 'View Attendance',  color: '#00d4ff' },
    { to: '/student/exam',         icon: '📝', label: 'Exam Results',     color: '#38ef7d' },
    { to: '/student/library',      icon: '🏛️', label: 'Library',          color: '#f7971e' },
  ];

  return (
    <div className="fade-in">
      <Navbar title={`Welcome back, ${user?.name?.split(' ')[0] || 'Student'} 👋`} subtitle="Here's your academic overview" />

      {/* Stat Cards */}
      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(102,126,234,0.15)' }}>📚</div>
          <div className="stat-info">
            <h3>{courses.length}</h3>
            <p>Enrolled Courses</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(56,239,125,0.12)' }}>📅</div>
          <div className="stat-info">
            <h3 style={{ color: avgAttendance >= 75 ? '#38ef7d' : '#f43b47' }}>{avgAttendance}%</h3>
            <p>Avg. Attendance</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(0,212,255,0.1)' }}>📝</div>
          <div className="stat-info">
            <h3>{results.length}</h3>
            <p>Exam Results</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(247,151,30,0.12)' }}>🎯</div>
          <div className="stat-info">
            <h3>{user?.semester || '—'}</h3>
            <p>Current Semester</p>
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="section-header"><h2 className="section-title">Quick Actions</h2></div>
      <div className="grid-2" style={{ marginBottom: 28 }}>
        {quickLinks.map((q) => (
          <Link key={q.to} to={q.to} style={{ textDecoration: 'none' }}>
            <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 16, cursor: 'pointer' }}>
              <div className="stat-icon" style={{ background: `${q.color}22`, fontSize: 28 }}>{q.icon}</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15 }}>{q.label}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Click to open →</div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Attendance by Course */}
      {!loading && summary.length > 0 && (
        <>
          <div className="section-header"><h2 className="section-title">Attendance Summary</h2></div>
          {summary.slice(0, 4).map((s) => {
            const pct = s.total > 0 ? Math.round((s.present / s.total) * 100) : 0;
            return (
              <div key={s.course?.id} className="attendance-stat">
                <div className="attendance-course">
                  <h4>{s.course?.title || 'Unknown'}</h4>
                  <span>{s.present}/{s.total} classes attended</span>
                  <div className="progress-bar" style={{ marginTop: 8 }}>
                    <div className={`progress-fill ${pct >= 75 ? 'green' : 'red'}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
                <div className="attendance-pct" style={{ color: pct >= 75 ? '#38ef7d' : '#f43b47' }}>{pct}%</div>
              </div>
            );
          })}
        </>
      )}

      {/* Low attendance alert */}
      {avgAttendance < 75 && avgAttendance > 0 && (
        <div className="alert alert-warning" style={{ marginTop: 16 }}>
          ⚠️ Your average attendance is below 75%. You may be barred from exams. Please attend classes regularly.
        </div>
      )}
    </div>
  );
}
