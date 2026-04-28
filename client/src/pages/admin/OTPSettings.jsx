import { useState } from 'react';
import Navbar from '../../components/Navbar';
import { requestOTP } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';

export default function OTPSettings() {
  const { user } = useAuth();
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const [msg, setMsg] = useState('');

  const sendOTP = async () => {
    setStatus('sending');
    try {
      await requestOTP({ userId: user.id });
      setStatus('sent');
      setMsg('✅ OTP sent to your registered admin email successfully.');
    } catch (err) {
      setStatus('error');
      setMsg('❌ ' + (err.response?.data?.message || 'Failed to send OTP.'));
    }
  };

  return (
    <div className="fade-in">
      <Navbar title="OTP Settings" subtitle="Manage admin email verification settings" />

      <div className="grid-2">
        {/* OTP Trigger */}
        <div className="card">
          <div style={{ fontSize: 40, marginBottom: 16 }}>🔐</div>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>Send Admin OTP</h3>
          <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 20 }}>
            Trigger a One-Time Password to your registered admin email. This is used for secure admin login verification.
          </p>

          {status === 'sent' && <div className="success-msg">{msg}</div>}
          {status === 'error' && <div className="error-msg">{msg}</div>}

          <div style={{ background: 'rgba(102,126,234,0.07)', border: '1px solid var(--border-accent)', borderRadius: 10, padding: 16, marginBottom: 20 }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>OTP will be sent to:</div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>📧 {user?.email}</div>
          </div>

          <button
            className="btn btn-primary"
            onClick={sendOTP}
            disabled={status === 'sending'}
            style={{ width: '100%', justifyContent: 'center' }}
          >
            {status === 'sending' ? '⏳ Sending OTP…' : '📨 Send OTP Now'}
          </button>

          {status === 'sent' && (
            <button className="btn btn-outline" style={{ width: '100%', justifyContent: 'center', marginTop: 10 }} onClick={() => { setStatus('idle'); setMsg(''); }}>
              🔄 Send Again
            </button>
          )}
        </div>

        {/* OTP Security Info */}
        <div className="card">
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>🛡️ OTP Security Policy</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[
              { icon: '⏱️', label: 'Expiry',       value: '10 minutes after generation' },
              { icon: '🔢', label: 'Length',       value: '6-digit numeric code' },
              { icon: '🎲', label: 'Generation',   value: 'crypto.randomInt (CSPRNG)' },
              { icon: '🔒', label: 'One-time use', value: 'Invalidated immediately on use' },
              { icon: '🚫', label: 'Lockout',      value: '3 failed attempts → 15 min lock' },
              { icon: '📧', label: 'Delivery',     value: 'SMTP Email (Nodemailer)' },
            ].map(({ icon, label, value }) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>{icon} {label}</span>
                <span style={{ fontWeight: 600, fontSize: 13, color: 'var(--text-primary)' }}>{value}</span>
              </div>
            ))}
          </div>

          <div className="alert alert-info" style={{ marginTop: 20 }}>
            OTPs are stored securely in the database and purged after use. Never share your OTP with anyone.
          </div>
        </div>
      </div>
    </div>
  );
}
