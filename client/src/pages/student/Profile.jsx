import { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import { getProfile, updateProfile } from '../../services/studentService';

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(true);

  const load = () => getProfile().then((r) => { setProfile(r.data); setForm(r.data); }).catch(() => {}).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const notify = (text, type = 'success') => { setMsg({ text, type }); setTimeout(() => setMsg({ text: '', type: '' }), 3000); };

  const save = async (e) => {
    e.preventDefault();
    try {
      await updateProfile({ phone: form.phone, address: form.address, guardian_name: form.guardian_name, guardian_relation: form.guardian_relation, guardian_phone: form.guardian_phone, guardian_email: form.guardian_email });
      notify('✅ Profile updated!');
      setEditing(false);
      load();
    } catch { notify('❌ Update failed.', 'error'); }
  };

  if (loading) return <div className="spinner-wrap" style={{ height: '60vh' }}><div className="spinner" /></div>;

  const initial = `${profile?.first_name?.[0] || ''}${profile?.last_name?.[0] || ''}`.toUpperCase();

  const Field = ({ label, value }) => (
    <div className="info-field">
      <label>{label}</label>
      <span>{value || '—'}</span>
    </div>
  );

  return (
    <div className="fade-in">
      <Navbar title="My Profile" subtitle="Personal, guardian, and academic information">
        {!editing
          ? <button className="btn btn-outline" onClick={() => setEditing(true)}>✏️ Edit</button>
          : <><button className="btn btn-danger btn-sm" onClick={() => setEditing(false)}>Cancel</button></>}
      </Navbar>

      {msg.text && <div className={msg.type === 'error' ? 'error-msg' : 'success-msg'}>{msg.text}</div>}

      {/* Profile Header */}
      <div className="profile-header">
        <div className="profile-avatar">{initial || '👤'}</div>
        <div className="profile-info">
          <h2>{profile?.first_name} {profile?.last_name}</h2>
          <p>{profile?.user?.email}</p>
          <p>{profile?.department || 'No department'}</p>
          <div className="profile-badge">
            <span className="badge badge-purple">🎓 Semester {profile?.semester}</span>
            <span className="badge badge-green" style={{ marginLeft: 8 }}>#{profile?.student_code}</span>
          </div>
        </div>
      </div>

      {editing ? (
        <form onSubmit={save}>
          <div className="info-section">
            <h3>Edit Editable Fields</h3>
            <div className="info-row">
              <div className="form-group"><label className="form-label">Phone</label>
                <input className="form-control" value={form.phone || ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
              <div className="form-group"><label className="form-label">Address</label>
                <input className="form-control" value={form.address || ''} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
            </div>
            <div className="info-row">
              <div className="form-group"><label className="form-label">Guardian Name</label>
                <input className="form-control" value={form.guardian_name || ''} onChange={(e) => setForm({ ...form, guardian_name: e.target.value })} /></div>
              <div className="form-group"><label className="form-label">Relation</label>
                <input className="form-control" value={form.guardian_relation || ''} onChange={(e) => setForm({ ...form, guardian_relation: e.target.value })} /></div>
            </div>
            <div className="info-row">
              <div className="form-group"><label className="form-label">Guardian Phone</label>
                <input className="form-control" value={form.guardian_phone || ''} onChange={(e) => setForm({ ...form, guardian_phone: e.target.value })} /></div>
              <div className="form-group"><label className="form-label">Guardian Email</label>
                <input className="form-control" value={form.guardian_email || ''} onChange={(e) => setForm({ ...form, guardian_email: e.target.value })} /></div>
            </div>
            <button type="submit" className="btn btn-primary">💾 Save Changes</button>
          </div>
        </form>
      ) : (
        <>
          <div className="info-section">
            <h3>Personal Information</h3>
            <div className="info-row">
              <Field label="First Name" value={profile?.first_name} />
              <Field label="Last Name"  value={profile?.last_name} />
            </div>
            <div className="info-row">
              <Field label="Date of Birth" value={profile?.date_of_birth} />
              <Field label="Gender"         value={profile?.gender} />
            </div>
            <div className="info-row">
              <Field label="Phone"   value={profile?.phone} />
              <Field label="Address" value={profile?.address} />
            </div>
          </div>

          <div className="info-section">
            <h3>Guardian Information</h3>
            <div className="info-row">
              <Field label="Guardian Name"     value={profile?.guardian_name} />
              <Field label="Relation"           value={profile?.guardian_relation} />
            </div>
            <div className="info-row">
              <Field label="Guardian Phone" value={profile?.guardian_phone} />
              <Field label="Guardian Email" value={profile?.guardian_email} />
            </div>
          </div>

          <div className="info-section">
            <h3>Academic History</h3>
            <div className="info-row">
              <Field label="Previous Institution"   value={profile?.previous_institution} />
              <Field label="Previous Qualification" value={profile?.previous_qualification} />
            </div>
            <div className="info-row">
              <Field label="Year of Passing" value={profile?.year_of_passing} />
              <Field label="Previous GPA"    value={profile?.gpa_previous} />
            </div>
            <div className="info-row">
              <Field label="Enrollment Year" value={profile?.enrollment_year} />
              <Field label="Department"      value={profile?.department} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
