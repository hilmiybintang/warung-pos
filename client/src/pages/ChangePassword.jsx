import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';

export default function ChangePassword() {
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    try {
      await api.post('/auth/change-password', { oldPassword, newPassword });
      setMsg('Password berhasil diganti');
      setTimeout(() => navigate('/dashboard'), 1000);
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal ganti password');
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#eef1f5',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      padding: '16px'
    }}>
      <div style={{
        background: '#ffffff',
        padding: '40px 36px',
        borderRadius: '16px',
        boxShadow: '0 12px 40px rgba(15,23,42,0.12)',
        width: '100%',
        maxWidth: '380px',
        borderTop: '4px solid #1e293b'
      }}>
        <h2 style={{ margin: '0 0 8px', color: '#1e293b', fontSize: '22px', textAlign: 'center' }}>
          Ganti Password
        </h2>
        <p style={{ margin: '0 0 24px', color: '#64748b', fontSize: '13px', textAlign: 'center' }}>
          Password sementara perlu diganti
        </p>

        {error && (
          <div style={{
            background: '#fef2f2', color: '#b91c1c',
            padding: '10px 14px', borderRadius: '10px',
            marginBottom: '16px', fontSize: '13px',
            border: '1px solid #fecaca'
          }}>
            {error}
          </div>
        )}
        {msg && (
          <div style={{
            background: '#f0fdf4', color: '#15803d',
            padding: '10px 14px', borderRadius: '10px',
            marginBottom: '16px', fontSize: '13px',
            border: '1px solid #bbf7d0'
          }}>
            {msg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: '#334155', fontWeight: 500 }}>
              Password Lama
            </label>
            <input
              type="password"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              required
              style={{
                width: '100%', padding: '12px 14px',
                border: '1px solid #cbd5e1', borderRadius: '10px',
                fontSize: '14px', boxSizing: 'border-box',
                outline: 'none', background: '#f8fafc', color: '#1e293b'
              }}
            />
          </div>
          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: '#334155', fontWeight: 500 }}>
              Password Baru
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              style={{
                width: '100%', padding: '12px 14px',
                border: '1px solid #cbd5e1', borderRadius: '10px',
                fontSize: '14px', boxSizing: 'border-box',
                outline: 'none', background: '#f8fafc', color: '#1e293b'
              }}
            />
          </div>
          <button
            type="submit"
            style={{
              width: '100%', padding: '13px',
              background: '#1e293b', color: '#ffffff',
              border: 'none', borderRadius: '10px',
              fontSize: '15px', fontWeight: 600, cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(30,41,59,0.3)'
            }}
          >
            Simpan
          </button>
        </form>
      </div>
    </div>
  );
}