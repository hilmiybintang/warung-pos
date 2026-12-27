import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';

export default function Debts() {
  const navigate = useNavigate();
  const [debts, setDebts] = useState([]);
  const [form, setForm] = useState({ customerName: '', customerPhone: '', amount: '', dueDate: '' });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [bayarId, setBayarId] = useState(null);
  const [bayarJumlah, setBayarJumlah] = useState('');

  const load = async () => {
    try { const r = await api.get('/debts'); setDebts(r.data); } catch (e) { setErr('Gagal memuat kasbon'); }
  };

  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault(); setErr(''); setMsg('');
    try {
      await api.post('/debts', { customerName: form.customerName, customerPhone: form.customerPhone, amount: Number(form.amount), dueDate: form.dueDate || null });
      setMsg('Kasbon ditambahkan');
      setForm({ customerName: '', customerPhone: '', amount: '', dueDate: '' });
      load();
    } catch (e) { setErr(e.response?.data?.message || 'Gagal tambah kasbon'); }
  };

  const bayar = async (id) => {
    setErr(''); setMsg('');
    try {
      await api.post(`/debts/${id}/pay`, { amount: Number(bayarJumlah) });
      setMsg('Cicilan dicatat'); setBayarId(null); setBayarJumlah(''); load();
    } catch (e) { setErr(e.response?.data?.message || 'Gagal bayar'); }
  };

  const hapus = async (id) => {
    if (!confirm('Hapus kasbon ini?')) return;
    try { await api.delete(`/debts/${id}`); load(); } catch (e) { setErr('Gagal hapus'); }
  };

  const tagihWA = (debt) => {
    if (!debt.customerPhone) { setErr('Nomor HP pelanggan belum diisi'); return; }
    let phone = debt.customerPhone.replace(/\D/g, '');
    if (phone.startsWith('0')) phone = '62' + phone.slice(1);
    const pesan = encodeURIComponent(
      `Halo ${debt.customerName}, ini dari Warung.\n\n` +
      `Kami ingatkan utang Anda:\n` +
      `Total utang: Rp ${(debt.amount || 0).toLocaleString('id-ID')}\n` +
      `Sudah dibayar: Rp ${(debt.paidAmount || 0).toLocaleString('id-ID')}\n` +
      `Sisa utang: Rp ${(debt.remaining || 0).toLocaleString('id-ID')}\n` +
      (debt.dueDate ? `Jatuh tempo: ${new Date(debt.dueDate).toLocaleDateString('id-ID')}\n` : '') +
      `\nMohon segera dilunasi. Terima kasih 🙏`
    );
    window.open(`https://wa.me/${phone}?text=${pesan}`, '_blank');
  };

  const inputStyle = { width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box', background: '#f8fafc', color: '#1e293b' };

  return (
    <div style={{ minHeight: '100vh', background: '#eef1f5', padding: 16, fontFamily: 'system-ui, sans-serif' }}>
      <button onClick={() => navigate('/dashboard')} style={{ marginBottom: 12, padding: '8px 14px', background: '#f1f5f9', color: '#1e293b', border: '1px solid #cbd5e1', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>← Kembali ke Dasbor</button>
      <div style={{ maxWidth: 1100, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: 16 }}>
        <form onSubmit={submit} style={{ background: '#fff', borderRadius: 12, padding: 20, borderTop: '4px solid #1e293b' }}>
          <h2 style={{ margin: '0 0 16px', color: '#1e293b', fontSize: 18 }}>Catat Kasbon</h2>
          {err && <div style={{ color: '#b91c1c', fontSize: 13, marginBottom: 8 }}>{err}</div>}
          {msg && <div style={{ color: '#15803d', fontSize: 13, marginBottom: 8 }}>{msg}</div>}
          <label style={{ fontSize: 12, color: '#334155' }}>Nama Pelanggan</label>
          <input style={inputStyle} value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} required />
          <label style={{ fontSize: 12, color: '#334155', display: 'block', marginTop: 10 }}>No HP (opsional)</label>
          <input style={inputStyle} value={form.customerPhone} onChange={(e) => setForm({ ...form, customerPhone: e.target.value })} />
          <label style={{ fontSize: 12, color: '#334155', display: 'block', marginTop: 10 }}>Jumlah Utang</label>
          <input type="number" style={inputStyle} value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
          <label style={{ fontSize: 12, color: '#334155', display: 'block', marginTop: 10 }}>Jatuh Tempo</label>
          <input type="date" style={inputStyle} value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
          <button type="submit" style={{ width: '100%', marginTop: 16, padding: 11, background: '#1e293b', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, cursor: 'pointer' }}>Simpan Kasbon</button>
        </form>

        <div style={{ background: '#fff', borderRadius: 12, padding: 20 }}>
          <h2 style={{ margin: '0 0 12px', color: '#1e293b', fontSize: 18 }}>Daftar Kasbon ({debts.length})</h2>
          <div style={{ maxHeight: '70vh', overflowY: 'auto' }}>
            {debts.map(d => (
              <div key={d._id} style={{ padding: '12px 0', borderBottom: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <div>
                    <div style={{ fontWeight: 600, color: '#1e293b' }}>{d.customerName}</div>
                    <div style={{ fontSize: 12, color: '#64748b' }}>Utang: Rp {(d.amount || 0).toLocaleString('id-ID')} · Sisa: Rp {(d.remaining || 0).toLocaleString('id-ID')}</div>
                    {d.dueDate && <div style={{ fontSize: 11, color: '#b91c1c' }}>Jatuh tempo: {new Date(d.dueDate).toLocaleDateString('id-ID')}</div>}
                    <div style={{ fontSize: 11, color: d.status === 'paid' ? '#15803d' : '#d97706' }}>Status: {d.status === 'paid' ? 'LUNAS' : 'AKTIF'}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {d.status !== 'paid' && (
                      <>
                        <button onClick={() => setBayarId(d._id)} style={{ padding: '6px 10px', background: '#f0fdf4', color: '#15803d', border: '1px solid #bbf7d0', borderRadius: 6, fontSize: 12, cursor: 'pointer' }}>Cicil</button>
                        <button onClick={() => tagihWA(d)} style={{ padding: '6px 10px', background: '#25D366', color: '#fff', border: 'none', borderRadius: 6, fontSize: 12, cursor: 'pointer' }}>Tagih WA</button>
                      </>
                    )}
                    <button onClick={() => hapus(d._id)} style={{ padding: '6px 10px', background: '#fee2e2', color: '#b91c1c', border: 'none', borderRadius: 6, fontSize: 12, cursor: 'pointer' }}>Hapus</button>
                  </div>
                </div>
                {bayarId === d._id && (
                  <div style={{ marginTop: 8, display: 'flex', gap: 6 }}>
                    <input type="number" placeholder="Jumlah cicilan" value={bayarJumlah} onChange={(e) => setBayarJumlah(e.target.value)} style={{ flex: 1, padding: 8, border: '1px solid #cbd5e1', borderRadius: 6 }} />
                    <button onClick={() => bayar(d._id)} style={{ padding: '8px 14px', background: '#15803d', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' }}>Bayar</button>
                    <button onClick={() => { setBayarId(null); setBayarJumlah(''); }} style={{ padding: '8px 14px', background: '#f1f5f9', color: '#1e293b', border: '1px solid #cbd5e1', borderRadius: 6, cursor: 'pointer' }}>Batal</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}