import { useEffect, useState, useCallback } from 'react';
import Navbar from '../../components/Navbar';
import { getAllStudents, getStudentById, deleteUser, createUser } from '../../services/adminService';

export default function StudentData() {
  const [students, setStudents] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ email: '', password: '', role: 'student', studentData: { student_code: '', first_name: '', last_name: '', enrollment_year: new Date().getFullYear(), semester: 1, department: '' } });
  const [msg, setMsg] = useState({ text: '', type: '' });

  const limit = 15;

  const load = useCallback(() => {
    setLoading(true);
    getAllStudents({ page, limit, q: search })
      .then((r) => { setStudents(r.data.students); setTotal(r.data.total); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [page, search]);

  useEffect(() => { load(); }, [load]);

  const notify = (text, type = 'success') => { setMsg({ text, type }); setTimeout(() => setMsg({ text: '', type: '' }), 3000); };

  const viewStudent = async (id) => {
    const r = await getStudentById(id);
    setSelected(r.data);
  };

  const deactivate = async (userId) => {
    if (!confirm('Deactivate this student?')) return;
    try { await deleteUser(userId); notify('Student deactivated.'); load(); }
    catch { notify('Error', 'error'); }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await createUser(form);
      notify('✅ Student account created!');
      setShowCreate(false);
      load();
    } catch (err) { notify('❌ ' + (err.response?.data?.message || 'Error'), 'error'); }
  };

  const pages = Math.ceil(total / limit);

  return (
    <div className="fade-in">
      <Navbar title="Student Data" subtitle={`${total} students in the system`}>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>+ Add Student</button>
      </Navbar>

      {msg.text && <div className={msg.type === 'error' ? 'error-msg' : 'success-msg'}>{msg.text}</div>}

      <div className="search-bar form-group">
        <span className="search-icon">🔍</span>
        <input className="form-control" placeholder="Search by name, code, or department…"
          value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
      </div>

      {loading ? <div className="spinner-wrap"><div className="spinner" /></div> : (
        <>
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Code</th><th>Name</th><th>Email</th><th>Dept</th><th>Sem</th><th>Year</th><th>Actions</th></tr></thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s.id}>
                    <td><span className="badge badge-purple">{s.student_code}</span></td>
                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{s.first_name} {s.last_name}</td>
                    <td style={{ fontSize: 13 }}>{s.user?.email}</td>
                    <td>{s.department || '—'}</td>
                    <td>{s.semester}</td>
                    <td>{s.enrollment_year}</td>
                    <td style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-outline btn-sm" onClick={() => viewStudent(s.id)}>👁️ View</button>
                      <button className="btn btn-danger btn-sm" onClick={() => deactivate(s.user_id)}>🚫</button>
                    </td>
                  </tr>
                ))}
                {students.length === 0 && <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No students found.</td></tr>}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pages > 1 && (
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 20 }}>
              <button className="btn btn-outline btn-sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
              <span style={{ padding: '7px 14px', color: 'var(--text-muted)', fontSize: 13 }}>Page {page} of {pages}</span>
              <button className="btn btn-outline btn-sm" disabled={page === pages} onClick={() => setPage(p => p + 1)}>Next →</button>
            </div>
          )}
        </>
      )}

      {/* Student Detail Modal */}
      {selected && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setSelected(null)}>
          <div className="modal" style={{ maxWidth: 600 }}>
            <div className="modal-header">
              <h3 className="modal-title">👤 {selected.first_name} {selected.last_name}</h3>
              <button className="modal-close" onClick={() => setSelected(null)}>×</button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: 14 }}>
              {[['Code', selected.student_code], ['Email', selected.user?.email], ['Phone', selected.phone], ['Gender', selected.gender], ['DOB', selected.date_of_birth], ['Department', selected.department], ['Semester', selected.semester], ['Enrollment Year', selected.enrollment_year], ['Guardian', selected.guardian_name], ['Guardian Phone', selected.guardian_phone], ['Previous Institution', selected.previous_institution], ['Prev. GPA', selected.gpa_previous]].map(([k, v]) => (
                <div key={k}><span style={{ color: 'var(--text-muted)', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1 }}>{k}</span><div style={{ fontWeight: 600, marginTop: 2 }}>{v || '—'}</div></div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Create Student Modal */}
      {showCreate && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowCreate(false)}>
          <div className="modal">
            <div className="modal-header">
              <h3 className="modal-title">+ Add Student</h3>
              <button className="modal-close" onClick={() => setShowCreate(false)}>×</button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="grid-2">
                <div className="form-group"><label className="form-label">Email *</label>
                  <input className="form-control" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
                <div className="form-group"><label className="form-label">Password *</label>
                  <input className="form-control" type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
              </div>
              <div className="grid-2">
                <div className="form-group"><label className="form-label">First Name *</label>
                  <input className="form-control" required value={form.studentData.first_name} onChange={(e) => setForm({ ...form, studentData: { ...form.studentData, first_name: e.target.value } })} /></div>
                <div className="form-group"><label className="form-label">Last Name *</label>
                  <input className="form-control" required value={form.studentData.last_name} onChange={(e) => setForm({ ...form, studentData: { ...form.studentData, last_name: e.target.value } })} /></div>
              </div>
              <div className="grid-2">
                <div className="form-group"><label className="form-label">Student Code *</label>
                  <input className="form-control" required value={form.studentData.student_code} onChange={(e) => setForm({ ...form, studentData: { ...form.studentData, student_code: e.target.value } })} /></div>
                <div className="form-group"><label className="form-label">Department</label>
                  <input className="form-control" value={form.studentData.department} onChange={(e) => setForm({ ...form, studentData: { ...form.studentData, department: e.target.value } })} /></div>
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}>✅ Create Account</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
