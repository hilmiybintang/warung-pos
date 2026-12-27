import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import { theme, getTheme } from '../theme';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState(getTheme());
  const navigate = useNavigate();

  useEffect(() => {
    const onChange = () => setMode(getTheme());
    window.addEventListener('theme-changed', onChange);
    return () => window.removeEventListener('theme-changed', onChange);
  }, []);

  const t = theme[mode];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { username, password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      if (res.data.mustChangePassword) navigate('/change-password');
      else navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login gagal');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: t.bg, fontFamily: 'system-ui, sans-serif', padding: 16, transition: 'background 0.3s' }}>
      <div style={{ background: t.card, padding: '40px 36px', borderRadius: 16, boxShadow: '0 12px 40px rgba(15,23,42,0.12)', width: '100%', maxWidth: 380, borderTop: `4px solid ${t.btn}`, transition: 'background 0.3s' }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ width: 56, height: 56, margin: '0 auto 12px', borderRadius: 14, background: t.btn, display: 'flex', alignItems: 'center', justifyContent: 'center', color: t.btnText, fontSize: 24, fontWeight: 'bold' }}>K</div>
          <h2 style={{ margin: 0, color: t.text, fontSize: 22, fontWeight: 700 }}>Kasir Warung</h2>
          <p style={{ margin: '6px 0 0', color: t.textSoft, fontSize: 13 }}>Masuk untuk mengelola penjualan</p>
        </div>

        {error && <div style={{ background: t.dangerBg, color: t.danger, padding: '10px 14px', borderRadius: 10, marginBottom: 16, fontSize: 13, border: `1px solid ${t.danger}` }}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 6, fontSize: 13, color: t.text, fontWeight: 500 }}>Username</label>
            <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} required style={{ width: '100%', padding: '12px 14px', border: `1px solid ${t.border}`, borderRadius: 10, fontSize: 14, boxSizing: 'border-box', outline: 'none', background: t.inputBg, color: t.text }} />
          </div>
          <div style={{ marginBottom: 24 }}>
            <label style={{ display: 'block', marginBottom: 6, fontSize: 13, color: t.text, fontWeight: 500 }}>Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required style={{ width: '100%', padding: '12px 14px', border: `1px solid ${t.border}`, borderRadius: 10, fontSize: 14, boxSizing: 'border-box', outline: 'none', background: t.inputBg, color: t.text }} />
          </div>
          <button type="submit" disabled={loading} style={{ width: '100%', padding: 13, background: loading ? '#94a3b8' : t.btn, color: t.btnText, border: 'none', borderRadius: 10, fontSize: 15, fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', boxShadow: '0 4px 14px rgba(30,41,59,0.3)' }}>
            {loading ? 'Memproses...' : 'Masuk'}
          </button>
        </form>
      </div>
    </div>
  );
}