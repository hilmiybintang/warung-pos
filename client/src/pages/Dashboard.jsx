import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';

export default function Dashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const [data, setData] = useState(null);
  const [grafik, setGrafik] = useState([]);
  const [err, setErr] = useState('');

  useEffect(() => {
    api.get('/dashboard').then(r => setData(r.data)).catch(() => setErr('Gagal memuat data'));
    api.get('/dashboard/grafik').then(r => setGrafik(r.data)).catch(() => {});
  }, []);

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const kartu = (label, nilai, warna) => (
    <div style={{ flex: 1, minWidth: 150, background: '#fff', borderRadius: 12, padding: 16, borderTop: `4px solid ${warna}` }}>
      <div style={{ fontSize: 12, color: '#64748b' }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 700, color: warna }}>{nilai}</div>
    </div>
  );

  const maxOmzet = Math.max(1, ...grafik.map(g => g.omzet));

  return (
    <div style={{ minHeight: '100vh', background: '#eef1f5', padding: 16, fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ background: '#fff', borderRadius: 16, padding: 24, marginBottom: 16, borderTop: '4px solid #1e293b' }}>
          <h1 style={{ margin: '0 0 8px', color: '#1e293b' }}>Dasbor</h1>
          <p style={{ color: '#64748b', marginBottom: 16 }}>
            Selamat datang, <strong>{user.username}</strong> ({user.role})
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button onClick={() => navigate('/pos')} style={{ padding: '10px 18px', background: '#1e293b', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>Kasir</button>
            <button onClick={() => navigate('/products')} style={{ padding: '10px 18px', background: '#f1f5f9', color: '#1e293b', border: '1px solid #cbd5e1', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>Produk</button>
            <button onClick={() => navigate('/history')} style={{ padding: '10px 18px', background: '#f1f5f9', color: '#1e293b', border: '1px solid #cbd5e1', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>Riwayat</button>
            <button onClick={() => navigate('/debts')} style={{ padding: '10px 18px', background: '#f1f5f9', color: '#1e293b', border: '1px solid #cbd5e1', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>Kasbon</button>
            <button onClick={logout} style={{ padding: '10px 18px', background: '#fee2e2', color: '#b91c1c', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>Keluar</button>
          </div>
        </div>

        {err && <div style={{ color: '#b91c1c', marginBottom: 12 }}>{err}</div>}

        {data && (
          <>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
              {kartu('Omzet Hari Ini', 'Rp ' + (data.omzetHariIni || 0).toLocaleString('id-ID'), '#1e293b')}
              {kartu('Laba Hari Ini', 'Rp ' + (data.labaHariIni || 0).toLocaleString('id-ID'), '#15803d')}
              {kartu('Transaksi Hari Ini', data.jumlahTransaksiHariIni || 0, '#2563eb')}
            </div>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
              {kartu('Total Omzet', 'Rp ' + (data.totalOmzet || 0).toLocaleString('id-ID'), '#1e293b')}
              {kartu('Total Laba', 'Rp ' + (data.totalLaba || 0).toLocaleString('id-ID'), '#15803d')}
              {kartu('Total Transaksi', data.totalTransaksi || 0, '#2563eb')}
              {kartu('Total Kasbon', 'Rp ' + (data.totalKasbon || 0).toLocaleString('id-ID'), '#d97706')}
            </div>

            {/* GRAFIK OMZET 7 HARI */}
            <div style={{ background: '#fff', borderRadius: 12, padding: 20, marginBottom: 16 }}>
              <h3 style={{ marginTop: 0, color: '#1e293b' }}>Grafik Omzet 7 Hari Terakhir</h3>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height: 200, marginTop: 16 }}>
                {grafik.map((g, i) => (
                  <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div style={{ fontSize: 10, color: '#64748b', marginBottom: 4 }}>
                      {g.omzet > 0 ? 'Rp ' + (g.omzet / 1000).toFixed(0) + 'k' : ''}
                    </div>
                    <div style={{
                      width: '100%', maxWidth: 50, height: Math.max(4, (g.omzet / maxOmzet) * 150),
                      background: g.omzet > 0 ? '#1e293b' : '#e2e8f0',
                      borderRadius: 6, transition: 'height 0.3s'
                    }} />
                    <div style={{ fontSize: 11, color: '#64748b', marginTop: 6 }}>{g.tanggal}</div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div style={{ background: '#fff', borderRadius: 12, padding: 20 }}>
                <h3 style={{ marginTop: 0, color: '#1e293b' }}>Produk Terlaris</h3>
                {data.terlaris.length === 0 && <p style={{ color: '#64748b' }}>Belum ada penjualan</p>}
                {data.terlaris.map((t, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #e2e8f0' }}>
                    <span>{t.nama}</span><strong>{t.qty} terjual</strong>
                  </div>
                ))}
              </div>
              <div style={{ background: '#fff', borderRadius: 12, padding: 20 }}>
                <h3 style={{ marginTop: 0, color: '#1e293b' }}>Stok Menipis</h3>
                {data.stokMenipis.length === 0 && <p style={{ color: '#64748b' }}>Semua stok aman</p>}
                {data.stokMenipis.map((p, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #e2e8f0' }}>
                    <span>{p.nama}</span><strong style={{ color: '#b91c1c' }}>{p.stok} / {p.minStock}</strong>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}