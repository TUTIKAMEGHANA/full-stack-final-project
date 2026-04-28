import { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import { getAllCourses, getCourses, registerCourse, dropCourse } from '../../services/studentService';

export default function AcademicRegistration() {
  const [available, setAvailable] = useState([]);
  const [enrolled, setEnrolled] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState({});

  const load = async () => {
    setLoading(true);
    try {
      const [all, my] = await Promise.all([getAllCourses(), getCourses()]);
      setAvailable(all.data);
      setEnrolled(my.data.map((e) => e.course?.id));
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const notify = (text, type = 'success') => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: '', type: '' }), 3000);
  };

  const toggleSyllabus = (id) =>
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  const handleRegister = async (courseId) => {
    try {
      await registerCourse(courseId);
      notify('✅ Enrolled successfully!');
      load();
    } catch (err) { notify('⚠️ ' + (err.response?.data?.message || 'Error'), 'error'); }
  };

  const handleDrop = async (courseId) => {
    if (!confirm('Drop this course?')) return;
    try {
      await dropCourse(courseId);
      notify('Course dropped.');
      load();
    } catch (err) { notify('⚠️ ' + (err.response?.data?.message || 'Error'), 'error'); }
  };

  const filtered = available.filter((c) =>
    c.title.toLowerCase().includes(search.toLowerCase()) ||
    c.code.toLowerCase().includes(search.toLowerCase()) ||
    (c.department || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="fade-in">
      <Navbar title="Academic Registration" subtitle="Browse and register for available courses" />

      {msg.text && <div className={msg.type === 'error' ? 'error-msg' : 'success-msg'}>{msg.text}</div>}

      <div className="search-bar form-group">
        <span className="search-icon">🔍</span>
        <input className="form-control" placeholder="Search by title, code, or department…"
          value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {loading ? (
        <div className="spinner-wrap"><div className="spinner" /></div>
      ) : (
        <div className="course-grid">
          {filtered.map((c) => {
            const isEnrolled = enrolled.includes(c.id);
            const isOpen     = !!expanded[c.id];
            const syllabusUnits = c.syllabus ? c.syllabus.split('\n').filter(Boolean) : [];
            return (
              <div key={c.id} className="course-card">
                <div className="course-code">{c.code}</div>
                <div className="course-title">{c.title}</div>
                <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 6 }}>{c.description?.slice(0, 90) || 'No description.'}</p>
                <div className="course-meta">
                  <span className="badge badge-purple">📖 {c.credits} Credits</span>
                  {c.department && <span className="badge" style={{ background: 'rgba(0,212,255,0.1)', color: '#00d4ff' }}>🏫 {c.department}</span>}
                  {c.semester && <span className="badge" style={{ background: 'rgba(247,151,30,0.1)', color: '#f7971e' }}>Sem {c.semester}</span>}
                </div>

                {/* Syllabus toggle */}
                {syllabusUnits.length > 0 && (
                  <button
                    className="btn btn-outline btn-sm"
                    style={{ marginTop: 12 }}
                    onClick={() => toggleSyllabus(c.id)}
                  >
                    {isOpen ? '▲ Hide Syllabus' : '📋 View Syllabus'}
                  </button>
                )}

                {/* Expandable Syllabus */}
                {isOpen && syllabusUnits.length > 0 && (
                  <div style={{ marginTop: 14, borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, color: 'var(--text-muted)', marginBottom: 10 }}>Course Syllabus</div>
                    {syllabusUnits.map((unit, idx) => {
                      const ci = unit.indexOf(':');
                      const label = ci > -1 ? unit.slice(0, ci).trim() : `Unit ${idx + 1}`;
                      const body  = ci > -1 ? unit.slice(ci + 1).trim() : unit;
                      return (
                        <div key={idx} style={{ display: 'flex', gap: 10, marginBottom: 8, alignItems: 'flex-start' }}>
                          <div style={{ width: 24, height: 24, borderRadius: 6, background: 'var(--grad-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800, color: '#fff', flexShrink: 0 }}>{idx + 1}</div>
                          <div>
                            <span style={{ fontSize: 11, fontWeight: 700, color: '#a5b4fc' }}>{label}: </span>
                            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{body}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div style={{ marginTop: 16 }}>
                  {isEnrolled ? (
                    <button className="btn btn-danger btn-sm" onClick={() => handleDrop(c.id)}>Drop Course</button>
                  ) : (
                    <button className="btn btn-primary btn-sm" onClick={() => handleRegister(c.id)}>+ Register</button>
                  )}
                  {isEnrolled && <span className="badge badge-green" style={{ marginLeft: 8 }}>✓ Enrolled</span>}
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div className="card" style={{ gridColumn: '1/-1', textAlign: 'center', color: 'var(--text-muted)' }}>
              No courses found.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
