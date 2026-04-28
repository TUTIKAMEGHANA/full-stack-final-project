import { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import { getExamResults } from '../../services/studentService';

const gradeColor = (g) => {
  if (!g) return '#94a3b8';
  if (['A+','A','A-'].includes(g)) return '#38ef7d';
  if (['B+','B','B-'].includes(g)) return '#00d4ff';
  if (['C+','C'].includes(g)) return '#f7971e';
  return '#f43b47';
};

export default function Exam() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getExamResults().then((r) => setResults(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const gpa = results.length
    ? (results.reduce((s, r) => {
        const map = { 'A+': 10, A: 9, 'A-': 8.5, 'B+': 8, B: 7, 'B-': 6.5, 'C+': 6, C: 5, D: 4, F: 0 };
        return s + (map[r.grade] || 0);
      }, 0) / results.length).toFixed(2)
    : '—';

  return (
    <div className="fade-in">
      <Navbar title="Exam Results" subtitle="Your academic performance and grades">
        <span className="badge badge-purple">GPA: {gpa}</span>
      </Navbar>

      {loading ? <div className="spinner-wrap"><div className="spinner" /></div> : (
        <>
          {results.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 48 }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>📝</div>
              <p style={{ color: 'var(--text-muted)' }}>No exam results published yet.</p>
            </div>
          ) : (
            results.map((r) => {
              const pct = r.exam?.total_marks ? Math.round((r.marks_obtained / r.exam.total_marks) * 100) : 0;
              return (
                <div key={r.id} className="result-card">
                  <div className="grade-circle" style={{ background: `${gradeColor(r.grade)}33`, color: gradeColor(r.grade) }}>
                    {r.grade || '—'}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{r.exam?.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                      {r.exam?.course?.title} &bull; {r.exam?.exam_type?.toUpperCase()} &bull;{' '}
                      {r.exam?.exam_date ? new Date(r.exam.exam_date).toLocaleDateString() : ''}
                    </div>
                    <div className="progress-bar" style={{ marginTop: 10 }}>
                      <div className="progress-fill" style={{ width: `${pct}%`, background: gradeColor(r.grade) }} />
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', minWidth: 90 }}>
                    <div style={{ fontSize: 22, fontWeight: 800, color: gradeColor(r.grade) }}>
                      {r.marks_obtained ?? '—'}/{r.exam?.total_marks}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{pct}%</div>
                  </div>
                </div>
              );
            })
          )}
        </>
      )}
    </div>
  );
}
