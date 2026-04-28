import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';

const ADMIN_SECRET = 'ADMIN2024'; // Admin registration key

const studentEmpty = {
  first_name: '', last_name: '', email: '', password: '', confirm: '',
  student_code: '', department: '', enrollment_year: new Date().getFullYear(), semester: 1,
  phone: '', gender: '',
};

const adminEmpty = {
  email: '', password: '', confirm: '', admin_key: '',
};

export default function SignUp() {
  const navigate = useNavigate();
  const [role, setRole] = useState('student');
  const [sForm, setSForm] = useState(studentEmpty);
  const [aForm, setAForm] = useState(adminEmpty);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // multi-step for student (1=personal, 2=academic)

  const handleS = (e) => setSForm({ ...sForm, [e.target.name]: e.target.value });
  const handleA = (e) => setAForm({ ...aForm, [e.target.name]: e.target.value });

  const validateStudent = () => {
    if (step === 1) {
      if (!sForm.first_name || !sForm.last_name || !sForm.email || !sForm.password)
        return 'Please fill all required fields.';
      if (sForm.password !== sForm.confirm)
        return 'Passwords do not match.';
      if (sForm.password.length < 6)
        return 'Password must be at least 6 characters.';
    }
    if (step === 2) {
      if (!sForm.student_code || !sForm.department)
        return 'Student code and department are required.';
    }
    return null;
  };

  const nextStep = () => {
    const err = validateStudent();
    if (err) { setError(err); return; }
    setError('');
    setStep(2);
  };

  const submitStudent = async (e) => {
    e.preventDefault();
    const err = validateStudent();
    if (err) { setError(err); return; }
    setError(''); setLoading(true);
    try {
      await api.post('/auth/register', {
        email: sForm.email,
        password: sForm.password,
        role: 'student',
        studentData: {
          first_name: sForm.first_name,
          last_name: sForm.last_name,
          student_code: sForm.student_code,
          department: sForm.department,
          enrollment_year: sForm.enrollment_year,
          semester: parseInt(sForm.semester),
          phone: sForm.phone,
          gender: sForm.gender,
        },
      });
      setSuccess('✅ Account created! Redirecting to login…');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally { setLoading(false); }
  };

  const submitAdmin = async (e) => {
    e.preventDefault();
    if (!aForm.email || !aForm.password || !aForm.confirm || !aForm.admin_key) {
      setError('All fields are required.'); return;
    }
    if (aForm.password !== aForm.confirm) { setError('Passwords do not match.'); return; }
    if (aForm.password.length < 8) { setError('Admin password must be at least 8 characters.'); return; }
    if (aForm.admin_key !== ADMIN_SECRET) {
      setError('Invalid admin registration key. Contact your institution IT team.'); return;
    }
    setError(''); setLoading(true);
    try {
      await api.post('/auth/register-admin', { email: aForm.email, password: aForm.password });
      setSuccess('✅ Admin account created! Redirecting to login…');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally { setLoading(false); }
  };

  return (
    <div className="login-page" style={{ alignItems: 'flex-start', paddingTop: 40, paddingBottom: 40 }}>
      <div className="login-card" style={{ maxWidth: 500 }}>

        {/* Logo */}
        <div className="login-logo">
          <span className="icon">🎓</span>
          <h1>Create Account</h1>
          <p>Join the Academic ERP — Smart Campus System</p>
        </div>

        {/* Role Tabs */}
        <div className="role-tabs">
          <button
            className={`role-tab${role === 'student' ? ' active' : ''}`}
            onClick={() => { setRole('student'); setError(''); setStep(1); }}
          >
            🎒 Student
          </button>
          <button
            className={`role-tab${role === 'admin' ? ' active' : ''}`}
            onClick={() => { setRole('admin'); setError(''); }}
          >
            🛡️ Admin
          </button>
        </div>

        {error   && <div className="error-msg">⚠️ {error}</div>}
        {success && <div className="success-msg">{success}</div>}

        {/* ── STUDENT FORM ─────────────────────────────────────────── */}
        {role === 'student' && (
          <form onSubmit={step === 2 ? submitStudent : (e) => { e.preventDefault(); nextStep(); }}>

            {/* Step indicator */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
              {[1, 2].map((s) => (
                <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{
                    width: 28, height: 28, borderRadius: '50%',
                    background: step >= s ? 'var(--grad-primary)' : 'rgba(255,255,255,0.08)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 13, fontWeight: 700, color: step >= s ? '#fff' : 'var(--text-muted)',
                    transition: 'var(--transition)',
                  }}>
                    {step > s ? '✓' : s}
                  </div>
                  <span style={{ fontSize: 12, color: step === s ? 'var(--text-primary)' : 'var(--text-muted)', fontWeight: step === s ? 600 : 400 }}>
                    {s === 1 ? 'Personal Info' : 'Academic Details'}
                  </span>
                  {s < 2 && <div style={{ width: 32, height: 2, background: step > s ? '#667eea' : 'rgba(255,255,255,0.1)', borderRadius: 99 }} />}
                </div>
              ))}
            </div>

            {step === 1 && (
              <>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">First Name *</label>
                    <input id="s-first" name="first_name" className="form-control" placeholder="Megana"
                      value={sForm.first_name} onChange={handleS} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Last Name *</label>
                    <input id="s-last" name="last_name" className="form-control" placeholder="Sharma"
                      value={sForm.last_name} onChange={handleS} required />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Email Address *</label>
                  <input id="s-email" name="email" type="email" className="form-control"
                    placeholder="you@institution.edu" value={sForm.email} onChange={handleS} required />
                </div>

                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Phone</label>
                    <input id="s-phone" name="phone" className="form-control" placeholder="+91 9876543210"
                      value={sForm.phone} onChange={handleS} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Gender</label>
                    <select id="s-gender" name="gender" className="form-control" value={sForm.gender} onChange={handleS}>
                      <option value="">Select</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Password *</label>
                    <input id="s-pass" name="password" type="password" className="form-control"
                      placeholder="Min. 6 characters" value={sForm.password} onChange={handleS} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Confirm Password *</label>
                    <input id="s-confirm" name="confirm" type="password" className="form-control"
                      placeholder="Re-enter password" value={sForm.confirm} onChange={handleS} required />
                  </div>
                </div>

                <button id="s-next" type="submit" className="btn btn-primary"
                  style={{ width: '100%', justifyContent: 'center' }}>
                  Next: Academic Details →
                </button>
              </>
            )}

            {step === 2 && (
              <>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Student Code *</label>
                    <input id="s-code" name="student_code" className="form-control" placeholder="STU2024001"
                      value={sForm.student_code} onChange={handleS} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Department *</label>
                    <input id="s-dept" name="department" className="form-control" placeholder="Computer Science"
                      value={sForm.department} onChange={handleS} required />
                  </div>
                </div>

                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Enrollment Year</label>
                    <input id="s-year" name="enrollment_year" type="number" className="form-control"
                      min={2000} max={2030} value={sForm.enrollment_year} onChange={handleS} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Semester</label>
                    <select id="s-sem" name="semester" className="form-control" value={sForm.semester} onChange={handleS}>
                      {[1,2,3,4,5,6,7,8].map(n => <option key={n} value={n}>Semester {n}</option>)}
                    </select>
                  </div>
                </div>

                <div className="alert alert-info" style={{ marginBottom: 18 }}>
                  📋 Your student code must match your institution's records.
                </div>

                <div style={{ display: 'flex', gap: 10 }}>
                  <button type="button" className="btn btn-outline"
                    style={{ flex: 1, justifyContent: 'center' }}
                    onClick={() => { setStep(1); setError(''); }}>
                    ← Back
                  </button>
                  <button id="s-submit" type="submit" className="btn btn-primary"
                    style={{ flex: 2, justifyContent: 'center' }} disabled={loading}>
                    {loading ? '⏳ Creating account…' : '🎓 Create Student Account'}
                  </button>
                </div>
              </>
            )}
          </form>
        )}

        {/* ── ADMIN FORM ────────────────────────────────────────────── */}
        {role === 'admin' && (
          <form onSubmit={submitAdmin}>
            <div className="alert alert-warning" style={{ marginBottom: 20 }}>
              🔐 Admin registration requires a secret institution key. Contact your IT administrator.
            </div>

            <div className="form-group">
              <label className="form-label">Admin Email *</label>
              <input id="a-email" name="email" type="email" className="form-control"
                placeholder="admin@institution.edu" value={aForm.email} onChange={handleA} required />
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Password *</label>
                <input id="a-pass" name="password" type="password" className="form-control"
                  placeholder="Min. 8 characters" value={aForm.password} onChange={handleA} required />
              </div>
              <div className="form-group">
                <label className="form-label">Confirm Password *</label>
                <input id="a-confirm" name="confirm" type="password" className="form-control"
                  placeholder="Re-enter password" value={aForm.confirm} onChange={handleA} required />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Admin Registration Key *</label>
              <input id="a-key" name="admin_key" type="password" className="form-control"
                placeholder="Enter institution admin key" value={aForm.admin_key} onChange={handleA} required />
              <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 5 }}>
                Demo key: <code style={{ color: '#a5b4fc' }}>ADMIN2024</code>
              </p>
            </div>

            <button id="a-submit" type="submit" className="btn btn-primary"
              style={{ width: '100%', justifyContent: 'center', marginTop: 4 }} disabled={loading}>
              {loading ? '⏳ Creating account…' : '🛡️ Create Admin Account'}
            </button>
          </form>
        )}

        {/* Footer link to Login */}
        <div style={{ textAlign: 'center', marginTop: 24, paddingTop: 20, borderTop: '1px solid var(--border)' }}>
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Already have an account? </span>
          <Link to="/login" style={{ fontSize: 13, color: '#a5b4fc', fontWeight: 600, textDecoration: 'none' }}>
            Sign In →
          </Link>
        </div>
      </div>
    </div>
  );
}
