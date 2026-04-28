import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { login } from '../../services/authService';

export default function Login() {
  const { login: authLogin } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState('student');
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const res = await login(form);
      const data = res.data;

      if (data.otpRequired) {
        // Admin OTP flow
        sessionStorage.setItem('pendingAdminId', data.userId);
        navigate('/admin/otp');
        return;
      }

      authLogin(data.accessToken, data.user);
      navigate(data.user.role === 'admin' ? '/admin/home' : '/student/home');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Check credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <span className="icon">🎓</span>
          <h1>Academic ERP</h1>
          <p>Smart Campus Management System</p>
        </div>

        <div className="role-tabs">
          <button className={`role-tab${role === 'student' ? ' active' : ''}`} onClick={() => setRole('student')}>
            🎒 Student
          </button>
          <button className={`role-tab${role === 'admin' ? ' active' : ''}`} onClick={() => setRole('admin')}>
            🛡️ Admin
          </button>
        </div>

        {error && <div className="error-msg">⚠️ {error}</div>}

        <form onSubmit={submit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input id="login-email" name="email" type="email" className="form-control"
              placeholder="you@institution.edu" value={form.email} onChange={handle} required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input id="login-password" name="password" type="password" className="form-control"
              placeholder="••••••••" value={form.password} onChange={handle} required />
          </div>
          <button id="login-submit" type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 8 }} disabled={loading}>
            {loading ? '⏳ Signing in...' : `🔑 Sign In as ${role === 'admin' ? 'Admin' : 'Student'}`}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 20, fontSize: 12, color: 'var(--text-muted)' }}>
          Contact your administrator if you've lost access.
        </p>

        <div style={{ textAlign: 'center', marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Don't have an account? </span>
          <Link to="/register" style={{ fontSize: 13, color: '#a5b4fc', fontWeight: 600, textDecoration: 'none' }}>
            Sign Up →
          </Link>
        </div>
      </div>
    </div>
  );
}
