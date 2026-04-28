import { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import { getCourses } from '../../services/studentService';

export default function Courses() {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState({}); // track which syllabus panels are open

  useEffect(() => {
    getCourses()
      .then((r) => setEnrollments(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const toggleSyllabus = (id) =>
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <div className="fade-in">
      <Navbar
        title="My Courses"
        subtitle={`${enrollments.length} course(s) enrolled this semester`}
      />

      {loading ? (
        <div className="spinner-wrap"><div className="spinner" /></div>
      ) : enrollments.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 48 }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>📚</div>
          <p style={{ color: 'var(--text-muted)' }}>
            You have not enrolled in any courses yet.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {enrollments.map((e) => {
            const c = e.course;
            if (!c) return null;
            const isOpen = !!expanded[c.id];

            // Parse syllabus units into an array
            const syllabusUnits = c.syllabus
              ? c.syllabus.split('\n').filter(Boolean)
              : [];

            return (
              <div
                key={e.id}
                className="card"
                style={{ padding: 0, overflow: 'hidden', transition: 'all 0.3s ease' }}
              >
                {/* Top accent bar */}
                <div style={{ height: 4, background: 'var(--grad-primary)' }} />

                {/* Course Header */}
                <div style={{ padding: '20px 24px' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
                    <div style={{ flex: 1 }}>
                      <div className="course-code">{c.code}</div>
                      <div className="course-title">{c.title}</div>
                      <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 6 }}>
                        {c.description || 'No description.'}
                      </p>

                      {c.teacher && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 12 }}>
                          <span style={{ fontSize: 16 }}>👨‍🏫</span>
                          <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                            {c.teacher.email}
                          </span>
                        </div>
                      )}

                      <div className="course-meta">
                        <span className="badge badge-purple">📖 {c.credits} Credits</span>
                        {c.department && (
                          <span className="badge" style={{ background: 'rgba(0,212,255,0.1)', color: '#00d4ff' }}>
                            🏫 {c.department}
                          </span>
                        )}
                        {c.semester && (
                          <span className="badge" style={{ background: 'rgba(247,151,30,0.1)', color: '#f7971e' }}>
                            Sem {c.semester}
                          </span>
                        )}
                        <span className="badge badge-green">✓ {e.status}</span>
                      </div>
                    </div>

                    {/* Syllabus toggle button */}
                    {syllabusUnits.length > 0 && (
                      <button
                        className="btn btn-outline btn-sm"
                        style={{ flexShrink: 0, marginTop: 4 }}
                        onClick={() => toggleSyllabus(c.id)}
                      >
                        {isOpen ? '▲ Hide Syllabus' : '📋 View Syllabus'}
                      </button>
                    )}
                  </div>
                </div>

                {/* Syllabus Panel — collapsible */}
                {isOpen && syllabusUnits.length > 0 && (
                  <div
                    style={{
                      borderTop: '1px solid var(--border)',
                      padding: '20px 24px 24px',
                      background: 'rgba(102,126,234,0.04)',
                    }}
                  >
                    <div
                      style={{
                        fontSize: 12,
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: 1.2,
                        color: 'var(--text-muted)',
                        marginBottom: 14,
                      }}
                    >
                      📋 Course Syllabus
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {syllabusUnits.map((unit, idx) => {
                        // Split "Unit N: Description" for styled display
                        const colonIdx = unit.indexOf(':');
                        const unitLabel = colonIdx > -1 ? unit.slice(0, colonIdx).trim() : `Unit ${idx + 1}`;
                        const unitBody  = colonIdx > -1 ? unit.slice(colonIdx + 1).trim() : unit;

                        return (
                          <div
                            key={idx}
                            style={{
                              display: 'flex',
                              gap: 14,
                              alignItems: 'flex-start',
                              padding: '12px 16px',
                              background: 'var(--bg-card)',
                              border: '1px solid var(--border)',
                              borderRadius: 'var(--radius-sm)',
                              transition: 'var(--transition)',
                            }}
                          >
                            <div
                              style={{
                                width: 32,
                                height: 32,
                                borderRadius: 8,
                                background: 'var(--grad-primary)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: 13,
                                fontWeight: 800,
                                flexShrink: 0,
                                color: '#fff',
                              }}
                            >
                              {idx + 1}
                            </div>
                            <div>
                              <div style={{ fontSize: 12, fontWeight: 700, color: '#a5b4fc', marginBottom: 2 }}>
                                {unitLabel}
                              </div>
                              <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                                {unitBody}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
