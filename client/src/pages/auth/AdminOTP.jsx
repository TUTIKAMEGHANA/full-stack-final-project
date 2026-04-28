import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { verifyOTP, requestOTP } from '../../services/authService';

export default function AdminOTP() {
  const { login: authLogin } = useAuth();
  const navigate = useNavigate();
  const [digits, setDigits] = useState(Array(6).fill(''));
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const refs = useRef([]);

  const userId = sessionStorage.getItem('pendingAdminId');

  const handleDigit = (i, val) => {
    if (!/^\d?$/.test(val)) return;
    const next = [...digits];
    next[i] = val;
    setDigits(next);
    if (val && i < 5) refs.current[i + 1]?.focus();
  };

  const handleKey = (i, e) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) refs.current[i - 1]?.focus();
  };

  const handlePaste = (e) => {
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    setDigits([...text.split(''), ...Array(6 - text.length).fill('')]);
    refs.current[Math.min(text.length, 5)]?.focus();
    e.preventDefault();
  };

  const submit = async (e) => {
    e.preventDefault();
    const otp = digits.join('');
    if (otp.length < 6) { setError('Enter all 6 digits.'); return; }
    setError(''); setLoading(true);
    try {
      const res = await verifyOTP({ userId, otp });
      authLogin(res.data.accessToken, res.data.user);
      sessionStorage.removeItem('pendingAdminId');
      navigate('/admin/home');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid OTP.');
    } finally { setLoading(false); }
  };

  const resend = async () => {
    setError(''); setSuccess('');
    try {
      await requestOTP({ userId });
      setSuccess('New OTP sent to your email!');
    } catch { setError('Could not resend OTP.'); }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <span className="icon">🔐</span>
          <h1>Admin Verification</h1>
          <p>Enter the 6-digit OTP sent to your email</p>
        </div>

        {error   && <div className="error-msg">⚠️ {error}</div>}
        {success && <div className="success-msg">✅ {success}</div>}

        <div className="alert alert-info" style={{ marginBottom: 0 }}>
          📧 Check your admin email inbox for the OTP code.
        </div>

        <form onSubmit={submit}>
          <div className="otp-inputs" onPaste={handlePaste}>
            {digits.map((d, i) => (
              <input
                key={i}
                ref={(el) => (refs.current[i] = el)}
                id={`otp-digit-${i}`}
                className="otp-digit"
                maxLength={1}
                value={d}
                onChange={(e) => handleDigit(i, e.target.value)}
                onKeyDown={(e) => handleKey(i, e)}
                inputMode="numeric"
                autoComplete="off"
              />
            ))}
          </div>

          <button id="otp-submit" type="submit" className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
            {loading ? '⏳ Verifying...' : '✅ Verify & Login'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 16, fontSize: 13, color: 'var(--text-muted)' }}>
          Didn't receive?{' '}
          <button onClick={resend} style={{ background: 'none', border: 'none', color: '#a5b4fc', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>
            Resend OTP
          </button>
        </p>
        <p style={{ textAlign: 'center', marginTop: 8, fontSize: 12, color: 'var(--text-muted)' }}>
          <button onClick={() => navigate('/login')} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 12 }}>
            ← Back to login
          </button>
        </p>
      </div>
    </div>
  );
}
