import { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import { getAllCourses, createCourse, updateCourse, deleteCourse } from '../../services/adminService';

const empty = { code: '', title: '', description: '', credits: 3, department: '', max_seats: 60, semester: 1, syllabus: '' };

export default function ManageCourses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [msg, setMsg] = useState({ text: '', type: '' });

  const load = () => getAllCourses().then((r) => setCourses(r.data)).catch(() => {}).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const notify = (text, type = 'success') => { setMsg({ text, type }); setTimeout(() => setMsg({ text: '', type: '' }), 3000); };

  const openCreate = () => { setEditing(null); setForm(empty); setShowModal(true); };
  const openEdit = (c) => { setEditing(c.id); setForm({ code: c.code, title: c.title, description: c.description || '', credits: c.credits, department: c.department || '', max_seats: c.max_seats, semester: c.semester, syllabus: c.syllabus || '' }); setShowModal(true); };

  const submit = async (e) => {
    e.preventDefault();
    try {
      if (editing) await updateCourse(editing, form);
      else await createCourse(form);
      notify(editing ? '✅ Course updated!' : '✅ Course created!');
      setShowModal(false); load();
    } catch (err) { notify('❌ ' + (err.response?.data?.message || 'Error'), 'error'); }
  };

  const remove = async (id) => {
    if (!confirm('Deactivate this course?')) return;
    try { await deleteCourse(id); notify('Course deactivated.'); load(); }
    catch { notify('Error', 'error'); }
  };

  return (
    <div className="fade-in">
      <Navbar title="Manage Courses" subtitle={`${courses.length} course(s) in the system`}>
        <button className="btn btn-primary" onClick={openCreate}>+ New Course</button>
      </Navbar>

      {msg.text && <div className={msg.type === 'error' ? 'error-msg' : 'success-msg'}>{msg.text}</div>}

      {loading ? <div className="spinner-wrap"><div className="spinner" /></div> : (
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Code</th><th>Title</th><th>Syllabus</th><th>Dept</th><th>Credits</th><th>Seats</th><th>Sem</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {courses.map((c) => (
                <tr key={c.id}>
                  <td><span className="badge badge-purple">{c.code}</span></td>
                  <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{c.title}</td>
                  <td style={{ fontSize: 12, color: 'var(--text-muted)', maxWidth: 200 }}>
                    {c.syllabus
                      ? c.syllabus.split('\n')[0].slice(0, 50) + (c.syllabus.split('\n').length > 1 ? ` +${c.syllabus.split('\n').length - 1} more` : '')
                      : <span style={{ fontStyle: 'italic' }}>No syllabus</span>}
                  </td>
                  <td>{c.department || '—'}</td>
                  <td>{c.credits}</td>
                  <td>{c.max_seats}</td>
                  <td>{c.semester || '—'}</td>
                  <td><span className={`badge ${c.is_active ? 'badge-green' : 'badge-red'}`}>{c.is_active ? 'Active' : 'Inactive'}</span></td>
                  <td style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn-outline btn-sm" onClick={() => openEdit(c)}>✏️ Edit</button>
                    {c.is_active && <button className="btn btn-danger btn-sm" onClick={() => remove(c.id)}>🗑️</button>}
                  </td>
                </tr>
              ))}
              {courses.length === 0 && <tr><td colSpan={8} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No courses found.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <h3 className="modal-title">{editing ? '✏️ Edit Course' : '+ New Course'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={submit}>
              <div className="grid-2">
                <div className="form-group"><label className="form-label">Course Code *</label>
                  <input className="form-control" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required /></div>
                <div className="form-group"><label className="form-label">Title *</label>
                  <input className="form-control" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></div>
              </div>
              <div className="form-group"><label className="form-label">Description</label>
                <input className="form-control" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
              <div className="grid-2">
                <div className="form-group"><label className="form-label">Department</label>
                  <input className="form-control" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} /></div>
                <div className="form-group"><label className="form-label">Credits</label>
                  <input className="form-control" type="number" min={1} max={6} value={form.credits} onChange={(e) => setForm({ ...form, credits: e.target.value })} /></div>
              </div>
              <div className="grid-2">
                <div className="form-group"><label className="form-label">Max Seats</label>
                  <input className="form-control" type="number" value={form.max_seats} onChange={(e) => setForm({ ...form, max_seats: e.target.value })} /></div>
                <div className="form-group"><label className="form-label">Semester</label>
                  <input className="form-control" type="number" min={1} max={8} value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })} /></div>
              </div>
              <div className="form-group">
                <label className="form-label">Syllabus (one unit per line)</label>
                <textarea
                  className="form-control"
                  rows={7}
                  placeholder={`Unit 1: Introduction & Overview\nUnit 2: Core Concepts\nUnit 3: Advanced Topics`}
                  value={form.syllabus}
                  onChange={(e) => setForm({ ...form, syllabus: e.target.value })}
                  style={{ resize: 'vertical', lineHeight: 1.6 }}
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}>
                {editing ? '💾 Update Course' : '+ Create Course'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
