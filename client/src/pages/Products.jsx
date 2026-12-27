import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';

export default function Products() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ _id: null, name: '', categoryId: '', costPrice: '', sellPrice: '', stock: '', minStock: 5, unit: 'pcs' });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [newCategory, setNewCategory] = useState('');

  const load = async () => {
    try {
      const [p, c] = await Promise.all([api.get('/products'), api.get('/categories')]);
      setProducts(p.data);
      setCategories(c.data);
    } catch (e) {
      setErr('Gagal memuat data');
    }
  };

  useEffect(() => { load(); }, []);

  const resetForm = () => setForm({ _id: null, name: '', categoryId: '', costPrice: '', sellPrice: '', stock: '', minStock: 5, unit: 'pcs' });

  const submit = async (e) => {
    e.preventDefault();
    setErr(''); setMsg('');
    try {
      const payload = {
        name: form.name, categoryId: form.categoryId,
        costPrice: Number(form.costPrice), sellPrice: Number(form.sellPrice),
        stock: Number(form.stock), minStock: Number(form.minStock) || 5, unit: form.unit || 'pcs'
      };
      if (form._id) { await api.put(`/products/${form._id}`, payload); setMsg('Produk diperbarui'); }
      else { await api.post('/products', payload); setMsg('Produk ditambahkan'); }
      resetForm(); load();
    } catch (e) {
      setErr(e.response?.data?.message || 'Gagal menyimpan');
    }
  };

  const edit = (p) => {
    setForm({ _id: p._id, name: p.name, categoryId: p.categoryId?._id || p.categoryId, costPrice: p.costPrice, sellPrice: p.sellPrice, stock: p.stock, minStock: p.minStock, unit: p.unit || 'pcs' });
    setMsg(''); setErr('');
  };

  const hapus = async (id) => {
    if (!confirm('Hapus produk ini?')) return;
    try { await api.delete(`/products/${id}`); load(); setMsg('Produk dihapus'); } catch (e) { setErr('Gagal hapus'); }
  };

  const tambahKategori = async () => {
    if (!newCategory.trim()) return;
    setErr(''); setMsg('');
    try {
      await api.post('/categories', { name: newCategory.trim() });
      setNewCategory('');
      setMsg('Kategori ditambahkan');
      load();
    } catch (e) {
      setErr(e.response?.data?.message || 'Gagal tambah kategori');
    }
  };

  const hapusKategori = async (id) => {
    if (!confirm('Hapus kategori ini?')) return;
    try {
      await api.delete(`/categories/${id}`);
      load();
      setMsg('Kategori dihapus');
    } catch (e) {
      setErr('Gagal hapus kategori');
    }
  };

  const inputStyle = { width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box', background: '#f8fafc', color: '#1e293b' };

  return (
    <div style={{ minHeight: '100vh', background: '#eef1f5', fontFamily: 'system-ui, sans-serif', padding: '16px' }}>
      <button onClick={() => navigate('/dashboard')} style={{ marginBottom: 12, padding: '8px 14px', background: '#f1f5f9', color: '#1e293b', border: '1px solid #cbd5e1', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>← Kembali ke Dasbor</button>

      <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: '16px' }}>
        {/* FORM PRODUK */}
        <form onSubmit={submit} style={{ background: '#fff', borderRadius: '12px', padding: '20px', boxShadow: '0 4px 20px rgba(15,23,42,0.08)', borderTop: '4px solid #1e293b' }}>
          <h2 style={{ margin: '0 0 16px', color: '#1e293b', fontSize: '18px' }}>{form._id ? 'Edit Produk' : 'Tambah Produk'}</h2>
          {err && <div style={{ color: '#b91c1c', fontSize: '13px', marginBottom: '8px' }}>{err}</div>}
          {msg && <div style={{ color: '#15803d', fontSize: '13px', marginBottom: '8px' }}>{msg}</div>}

          <label style={{ fontSize: '12px', color: '#334155' }}>Nama Produk</label>
          <input style={inputStyle} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />

          <label style={{ fontSize: '12px', color: '#334155', display: 'block', marginTop: '10px' }}>Kategori</label>
          <select style={inputStyle} value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} required>
            <option value="">-- Pilih --</option>
            {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '10px' }}>
            <div><label style={{ fontSize: '12px', color: '#334155' }}>Harga Beli (HPP)</label><input type="number" style={inputStyle} value={form.costPrice} onChange={(e) => setForm({ ...form, costPrice: e.target.value })} required /></div>
            <div><label style={{ fontSize: '12px', color: '#334155' }}>Harga Jual</label><input type="number" style={inputStyle} value={form.sellPrice} onChange={(e) => setForm({ ...form, sellPrice: e.target.value })} required /></div>
            <div><label style={{ fontSize: '12px', color: '#334155' }}>Stok</label><input type="number" style={inputStyle} value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} required /></div>
            <div><label style={{ fontSize: '12px', color: '#334155' }}>Satuan</label><input style={inputStyle} value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} /></div>
          </div>

          <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
            <button type="submit" style={{ flex: 1, padding: '11px', background: '#1e293b', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer' }}>{form._id ? 'Simpan Perubahan' : 'Tambah'}</button>
            {form._id && <button type="button" onClick={resetForm} style={{ padding: '11px 16px', background: '#f1f5f9', color: '#1e293b', border: '1px solid #cbd5e1', borderRadius: '8px', cursor: 'pointer' }}>Batal</button>}
          </div>

          {/* KELOLA KATEGORI */}
          <div style={{ marginTop: '24px', paddingTop: '20px', borderTop: '2px solid #e2e8f0' }}>
            <h3 style={{ margin: '0 0 12px', color: '#1e293b', fontSize: '15px' }}>Kelola Kategori</h3>
            <div style={{ display: 'flex', gap: '6px', marginBottom: '12px' }}>
              <input
                placeholder="Nama kategori baru"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                style={{ ...inputStyle, flex: 1 }}
              />
              <button type="button" onClick={tambahKategori} style={{ padding: '10px 16px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}>Tambah</button>
            </div>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {categories.map(c => (
                <div key={c._id} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#f1f5f9', padding: '6px 10px', borderRadius: '8px', fontSize: '13px' }}>
                  {c.name}
                  <button type="button" onClick={() => hapusKategori(c._id)} style={{ background: '#fee2e2', color: '#b91c1c', border: 'none', borderRadius: '50%', width: '20px', height: '20px', cursor: 'pointer', fontSize: '12px', lineHeight: 1 }}>×</button>
                </div>
              ))}
            </div>
          </div>
        </form>

        {/* DAFTAR PRODUK */}
        <div style={{ background: '#fff', borderRadius: '12px', padding: '20px' }}>
          <h2 style={{ margin: '0 0 12px', color: '#1e293b', fontSize: '18px' }}>Daftar Produk ({products.length})</h2>
          <div style={{ maxHeight: '70vh', overflowY: 'auto' }}>
            {products.map(p => (
              <div key={p._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #e2e8f0' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '14px', color: '#1e293b' }}>{p.name}</div>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>{p.categoryId?.name || '-'} · HPP Rp {(p.costPrice||0).toLocaleString('id-ID')} · Jual Rp {(p.sellPrice||0).toLocaleString('id-ID')} · Stok {p.stock} {p.unit}</div>
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button onClick={() => edit(p)} style={{ padding: '6px 10px', background: '#f1f5f9', color: '#1e293b', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '12px', cursor: 'pointer' }}>Edit</button>
                  <button onClick={() => hapus(p._id)} style={{ padding: '6px 10px', background: '#fee2e2', color: '#b91c1c', border: 'none', borderRadius: '6px', fontSize: '12px', cursor: 'pointer' }}>Hapus</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}