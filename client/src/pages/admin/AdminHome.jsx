import { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import { getDashboardStats } from '../../services/adminService';

export default function AdminHome() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboardStats().then((r) => setStats(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const cards = stats ? [
    { icon: '👥', label: 'Total Students',  value: stats.totalStudents,   color: '#667eea' },
    { icon: '📚', label: 'Active Courses',  value: stats.totalCourses,    color: '#00d4ff' },
    { icon: '📋', label: 'Enrollments',     value: stats.totalEnrollments, color: '#38ef7d' },
    { icon: '📝', label: 'Exams Scheduled', value: stats.totalExams,       color: '#f7971e' },
    { icon: '📅', label: 'Attendance Rate', value: `${stats.attendanceRate}%`, color: stats.attendanceRate >= 75 ? '#38ef7d' : '#f43b47' },
  ] : [];

  return (
    <div className="fade-in">
      <Navbar title="Admin Dashboard" subtitle="System overview and key metrics" />

      {loading ? <div className="spinner-wrap"><div className="spinner" /></div> : (
        <>
          <div className="stat-grid">
            {cards.map((c) => (
              <div key={c.label} className="stat-card">
                <div className="stat-icon" style={{ background: `${c.color}22`, fontSize: 28 }}>{c.icon}</div>
                <div className="stat-info">
                  <h3 style={{ color: c.color }}>{c.value}</h3>
                  <p>{c.label}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="grid-2" style={{ marginTop: 16 }}>
            <div className="card">
              <div className="card-title">📌 Quick Actions</div>
              <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  { href: '/admin/courses',  label: 'Manage Courses',   icon: '🎓' },
                  { href: '/admin/students', label: 'View All Students', icon: '👥' },
                  { href: '/admin/otp',      label: 'OTP Settings',      icon: '🔐' },
                ].map((a) => (
                  <a key={a.href} href={a.href} className="btn btn-outline" style={{ justifyContent: 'flex-start' }}>
                    {a.icon} {a.label}
                  </a>
                ))}
              </div>
            </div>

            <div className="card">
              <div className="card-title">ℹ️ System Info</div>
              <div style={{ marginTop: 16 }}>
                {[
                  ['Platform', 'Academic ERP v1.0'],
                  ['Stack', 'React + Node.js + MySQL'],
                  ['Auth', 'JWT + OTP'],
                  ['Last Sync', new Date().toLocaleString()],
                ].map(([k, v]) => (
                  <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)', fontSize: 14 }}>
                    <span style={{ color: 'var(--text-muted)' }}>{k}</span>
                    <span style={{ fontWeight: 600 }}>{v}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
