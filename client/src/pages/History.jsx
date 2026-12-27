import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';

export default function History() {
  const navigate = useNavigate();
  const [sales, setSales] = useState([]);
  const [err, setErr] = useState('');
  const [filterDari, setFilterDari] = useState('');
  const [filterSampai, setFilterSampai] = useState('');

  useEffect(() => {
    api.get('/sales').then(r => setSales(r.data)).catch(() => setErr('Gagal memuat riwayat'));
  }, []);

  const filtered = sales.filter(s => {
    if (!filterDari && !filterSampai) return true;
    const tgl = new Date(s.createdAt);
    if (filterDari && tgl < new Date(filterDari)) return false;
    if (filterSampai && tgl > new Date(filterSampai + 'T23:59:59')) return false;
    return true;
  });

  const totalOmzet = filtered.reduce((s, x) => s + (Number(x.total) || 0), 0);
  const totalLaba = filtered.reduce((s, x) => s + (Number(x.profit) || 0), 0);

  const eksporCSV = () => {
    const rows = [
      ['No Struk', 'Tanggal', 'Total', 'Laba', 'Metode', 'Jumlah Item']
    ];
    filtered.forEach(s => {
      rows.push([
        s.receiptNo,
        new Date(s.createdAt).toLocaleString('id-ID'),
        s.total,
        s.profit,
        s.paymentMethod,
        s.items.reduce((a, b) => a + b.quantity, 0)
      ]);
    });
    const csv = rows.map(r => r.join(';')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `riwayat_${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#eef1f5', padding: 16, fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        <button onClick={() => navigate('/dashboard')} style={{ marginBottom: 12, padding: '8px 14px', background: '#f1f5f9', color: '#1e293b', border: '1px solid #cbd5e1', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>← Kembali ke Dasbor</button>
        <h1 style={{ color: '#1e293b' }}>Riwayat Transaksi</h1>
        {err && <div style={{ color: '#b91c1c' }}>{err}</div>}

        <div style={{ display: 'flex', gap: 12, alignItems: 'end', marginBottom: 16, flexWrap: 'wrap' }}>
          <div>
            <label style={{ fontSize: 12, color: '#334155' }}>Dari Tanggal</label>
            <input type="date" value={filterDari} onChange={(e) => setFilterDari(e.target.value)} style={{ display: 'block', padding: 8, border: '1px solid #cbd5e1', borderRadius: 8, marginTop: 4 }} />
          </div>
          <div>
            <label style={{ fontSize: 12, color: '#334155' }}>Sampai Tanggal</label>
            <input type="date" value={filterSampai} onChange={(e) => setFilterSampai(e.target.value)} style={{ display: 'block', padding: 8, border: '1px solid #cbd5e1', borderRadius: 8, marginTop: 4 }} />
          </div>
          <button onClick={eksporCSV} style={{ padding: '10px 18px', background: '#15803d', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>📥 Ekspor CSV</button>
        </div>

        <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
          <div style={{ flex: 1, background: '#fff', padding: 16, borderRadius: 12 }}><div style={{ fontSize: 12, color: '#64748b' }}>Total Transaksi</div><div style={{ fontSize: 22, fontWeight: 700, color: '#1e293b' }}>{filtered.length}</div></div>
          <div style={{ flex: 1, background: '#fff', padding: 16, borderRadius: 12 }}><div style={{ fontSize: 12, color: '#64748b' }}>Total Omzet</div><div style={{ fontSize: 22, fontWeight: 700, color: '#1e293b' }}>Rp {totalOmzet.toLocaleString('id-ID')}</div></div>
          <div style={{ flex: 1, background: '#fff', padding: 16, borderRadius: 12 }}><div style={{ fontSize: 12, color: '#64748b' }}>Total Laba</div><div style={{ fontSize: 22, fontWeight: 700, color: '#15803d' }}>Rp {totalLaba.toLocaleString('id-ID')}</div></div>
        </div>

        <div style={{ background: '#fff', borderRadius: 12, padding: 16 }}>
          {filtered.length === 0 && <p style={{ color: '#64748b' }}>Belum ada transaksi.</p>}
          {filtered.map(s => (
            <div key={s._id} style={{ padding: '10px 0', borderBottom: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontWeight: 600, color: '#1e293b' }}>{s.receiptNo}</div>
                  <div style={{ fontSize: 12, color: '#64748b' }}>{new Date(s.createdAt).toLocaleString('id-ID')} · {s.paymentMethod}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 700 }}>Rp {(s.total || 0).toLocaleString('id-ID')}</div>
                  <div style={{ fontSize: 12, color: '#15803d' }}>Laba Rp {(s.profit || 0).toLocaleString('id-ID')}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}