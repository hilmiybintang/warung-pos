import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';

export default function POS() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState('');
  const [paid, setPaid] = useState('');
  const [diskon, setDiskon] = useState('');
  const [message, setMessage] = useState('');
  const [lastSale, setLastSale] = useState(null);

  const ambilHarga = (p) => Number(p.sellPrice) || 0;

  const loadProducts = async () => {
    const res = await api.get('/products');
    setProducts(res.data);
  };

  useEffect(() => {
    loadProducts();
    api.get('/categories').then(r => setCategories(r.data)).catch(() => {});
  }, []);

  const addToCart = (product) => {
    const harga = ambilHarga(product);
    setCart(prev => {
      const idx = prev.findIndex(i => String(i.productId) === String(product._id));
      const qtySekarang = idx >= 0 ? prev[idx].quantity : 0;
      if (qtySekarang + 1 > product.stock) {
        setMessage(`Stok ${product.name} tinggal ${product.stock}`);
        return prev;
      }
      if (idx >= 0) {
        const baru = [...prev];
        baru[idx] = { ...baru[idx], quantity: baru[idx].quantity + 1, unitPrice: harga };
        return baru;
      }
      return [...prev, {
        productId: product._id,
        name: product.name,
        unitPrice: harga,
        quantity: 1
      }];
    });
  };

  const changeQty = (productId, qty) => {
    let n = parseInt(qty) || 0;
    const p = products.find(x => String(x._id) === String(productId));
    const stok = p ? p.stock : 0;
    if (n > stok) {
      n = stok;
      setMessage(`Stok maksimal ${stok}`);
    }
    if (n <= 0) {
      setCart(prev => prev.filter(i => String(i.productId) !== String(productId)));
    } else {
      setCart(prev => prev.map(i =>
        String(i.productId) === String(productId) ? { ...i, quantity: n } : i
      ));
    }
  };

  const removeFromCart = (productId) => {
    setCart(prev => prev.filter(i => String(i.productId) !== String(productId)));
  };

  const subtotal = cart.reduce((sum, i) => {
    const h = Number(i.unitPrice) || 0;
    const q = Number(i.quantity) || 0;
    return sum + h * q;
  }, 0);

  const diskonNum = parseFloat(diskon) || 0;
  const total = Math.max(0, subtotal - diskonNum);
  const paidNum = parseFloat(paid) || 0;
  const change = paidNum - total;

  const checkout = async () => {
    if (cart.length === 0) return setMessage('Keranjang masih kosong');
    if (paidNum < total) return setMessage('Uang dibayar kurang');
    setMessage('');
    try {
      const res = await api.post('/sales', {
        items: cart.map(i => ({ productId: i.productId, quantity: i.quantity })),
        paymentMethod: 'cash',
        amountPaid: paidNum,
        totalDiscount: diskonNum
      });
      setLastSale(res.data);
      setMessage('Transaksi berhasil!');
      setCart([]);
      setPaid('');
      setDiskon('');
      await loadProducts();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Transaksi gagal');
    }
  };

  const cetakStruk = () => {
    if (!lastSale) return;
    const itemsHtml = lastSale.items.map(i => `
      <tr>
        <td>${i.name}</td>
        <td style="text-align:center">${i.quantity}</td>
        <td style="text-align:right">Rp ${(i.unitPrice * i.quantity).toLocaleString('id-ID')}</td>
      </tr>
    `).join('');

    const struk = `
      <html><head><title>Struk ${lastSale.receiptNo}</title>
      <style>
        body { font-family: monospace; font-size: 12px; width: 280px; margin: 0 auto; padding: 10px; }
        h2 { text-align: center; margin: 4px 0; font-size: 14px; }
        .line { border-top: 1px dashed #000; margin: 6px 0; }
        table { width: 100%; border-collapse: collapse; }
        td { padding: 2px 0; }
      </style></head><body>
        <h2>WARUNG</h2>
        <div style="text-align:center;font-size:10px">Struk Pembayaran</div>
        <div class="line"></div>
        <div>No: ${lastSale.receiptNo}</div>
        <div>Tanggal: ${new Date(lastSale.createdAt).toLocaleString('id-ID')}</div>
        <div class="line"></div>
        <table>${itemsHtml}</table>
        <div class="line"></div>
        <div>Subtotal: Rp ${lastSale.subtotal.toLocaleString('id-ID')}</div>
        <div>Diskon: Rp ${(lastSale.totalDiscount || 0).toLocaleString('id-ID')}</div>
        <div>Total: Rp ${lastSale.total.toLocaleString('id-ID')}</div>
        <div>Dibayar: Rp ${lastSale.amountPaid.toLocaleString('id-ID')}</div>
        <div>Kembalian: Rp ${lastSale.change.toLocaleString('id-ID')}</div>
        <div class="line"></div>
        <div style="text-align:center;font-size:10px">Terima kasih!</div>
      </body></html>`;

    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);
    const doc = iframe.contentWindow.document;
    doc.open();
    doc.write(struk);
    doc.close();
    iframe.contentWindow.focus();
    iframe.contentWindow.print();
    setTimeout(() => document.body.removeChild(iframe), 1000);
  };

  const filtered = products.filter(p => {
    const cocokCari = p.name.toLowerCase().includes(search.toLowerCase());
    const cocokKategori =
      activeCategory === 'all' ||
      (p.categoryId?._id || p.categoryId) === activeCategory;
    return cocokCari && cocokKategori;
  });

  return (
    <div style={{ minHeight: '100vh', background: '#eef1f5', fontFamily: 'system-ui, sans-serif', padding: '16px' }}>
      <button onClick={() => navigate('/dashboard')} style={{ marginBottom: 12, padding: '8px 14px', background: '#f1f5f9', color: '#1e293b', border: '1px solid #cbd5e1', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>← Kembali ke Dasbor</button>
      <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px' }}>
        <div style={{ background: '#fff', borderRadius: '12px', padding: '16px' }}>
          <h2 style={{ margin: '0 0 12px', color: '#1e293b' }}>Kasir</h2>
          <input
            placeholder="Cari produk..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: '100%', padding: '12px 14px', border: '1px solid #cbd5e1', borderRadius: '10px', marginBottom: '12px', boxSizing: 'border-box', background: '#f8fafc', color: '#1e293b' }}
          />
          <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
            <button onClick={() => setActiveCategory('all')} style={{ padding: '6px 12px', borderRadius: '8px', border: 'none', cursor: 'pointer', background: activeCategory === 'all' ? '#1e293b' : '#e2e8f0', color: activeCategory === 'all' ? '#fff' : '#1e293b', fontSize: '13px' }}>Semua</button>
            {categories.map(c => (
              <button key={c._id} onClick={() => setActiveCategory(c._id)} style={{ padding: '6px 12px', borderRadius: '8px', border: 'none', cursor: 'pointer', background: activeCategory === c._id ? '#1e293b' : '#e2e8f0', color: activeCategory === c._id ? '#fff' : '#1e293b', fontSize: '13px' }}>{c.name}</button>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '10px', maxHeight: '65vh', overflowY: 'auto' }}>
            {filtered.map(p => (
              <button key={p._id} onClick={() => addToCart(p)} style={{ padding: '12px', border: '1px solid #e2e8f0', borderRadius: '10px', background: '#f8fafc', cursor: 'pointer', textAlign: 'left', color: '#1e293b' }}>
                <div style={{ fontWeight: 600, fontSize: '13px' }}>{p.name}</div>
                <div style={{ color: '#0f172a', fontSize: '12px', marginTop: '4px' }}>Rp {ambilHarga(p).toLocaleString('id-ID')}</div>
                <div style={{ color: '#64748b', fontSize: '11px' }}>Stok: {p.stock}</div>
              </button>
            ))}
          </div>
        </div>

        <div style={{ background: '#fff', borderRadius: '12px', padding: '16px' }}>
          <h3 style={{ margin: '0 0 12px', color: '#1e293b' }}>Keranjang</h3>
          {cart.length === 0 && <p style={{ color: '#64748b', fontSize: '13px' }}>Belum ada item</p>}
          <div style={{ maxHeight: '40vh', overflowY: 'auto' }}>
            {cart.map(i => (
              <div key={String(i.productId)} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #e2e8f0' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: '#1e293b' }}>{i.name}</div>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>Rp {i.unitPrice.toLocaleString('id-ID')} x {i.quantity}</div>
                </div>
                <input type="number" min="0" value={i.quantity} onChange={(e) => changeQty(i.productId, e.target.value)} style={{ width: '50px', padding: '4px', textAlign: 'center' }} />
                <button onClick={() => removeFromCart(i.productId)} style={{ marginLeft: '6px', background: '#fee2e2', color: '#b91c1c', border: 'none', borderRadius: '6px', padding: '4px 8px', cursor: 'pointer' }}>×</button>
              </div>
            ))}
          </div>

          <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '2px solid #1e293b' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#334155' }}>
              <span>Subtotal</span>
              <span>Rp {subtotal.toLocaleString('id-ID')}</span>
            </div>
            <div style={{ marginTop: '8px' }}>
              <label style={{ fontSize: '12px', color: '#334155' }}>Diskon (Rp)</label>
              <input type="number" value={diskon} onChange={(e) => setDiskon(e.target.value)} style={{ width: '100%', padding: '10px', marginTop: '4px', border: '1px solid #cbd5e1', borderRadius: '8px', boxSizing: 'border-box', color: '#1e293b', background: '#f8fafc' }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '15px', fontWeight: 700, marginTop: '8px' }}>
              <span>Total</span>
              <span>Rp {total.toLocaleString('id-ID')}</span>
            </div>
            <div style={{ marginTop: '8px' }}>
              <label style={{ fontSize: '12px', color: '#334155' }}>Uang Dibayar</label>
              <input type="number" value={paid} onChange={(e) => setPaid(e.target.value)} style={{ width: '100%', padding: '10px', marginTop: '4px', border: '1px solid #cbd5e1', borderRadius: '8px', boxSizing: 'border-box', color: '#1e293b', background: '#f8fafc' }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', fontSize: '14px', color: change >= 0 ? '#15803d' : '#b91c1c' }}>
              <span>Kembalian</span>
              <span>Rp {change >= 0 ? change.toLocaleString('id-ID') : 0}</span>
            </div>
            <button onClick={checkout} style={{ width: '100%', marginTop: '12px', padding: '13px', background: '#1e293b', color: '#fff', border: 'none', borderRadius: '10px', fontSize: '15px', fontWeight: 600, cursor: 'pointer' }}>Bayar Tunai</button>

            {message && (
              <div style={{ marginTop: '10px', padding: '8px', borderRadius: '8px', fontSize: '13px', background: message.includes('berhasil') ? '#f0fdf4' : '#fef2f2', color: message.includes('berhasil') ? '#15803d' : '#b91c1c' }}>
                {message}
              </div>
            )}

            {lastSale && (
              <div style={{ marginTop: '10px', padding: '10px', background: '#f8fafc', borderRadius: '8px', fontSize: '12px', color: '#1e293b' }}>
                Struk: {lastSale.receiptNo}<br />
                Total: Rp {lastSale.total.toLocaleString('id-ID')}<br />
                Kembalian: Rp {lastSale.change.toLocaleString('id-ID')}
                <button onClick={cetakStruk} style={{ width: '100%', marginTop: '8px', padding: '8px', background: '#f1f5f9', color: '#1e293b', border: '1px solid #cbd5e1', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontSize: '13px' }}>
                  🖨 Cetak Struk
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}