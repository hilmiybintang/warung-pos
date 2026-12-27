const express = require('express');
const Sale = require('../models/Sale');
const Product = require('../models/Product');
const Debt = require('../models/Debt');
const authMiddleware = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

router.get('/', async (req, res) => {
  try {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);

    const hariIni = await Sale.find({ createdAt: { $gte: start, $lte: end } });
    const omzetHariIni = hariIni.reduce((s, x) => s + (Number(x.total) || 0), 0);
    const labaHariIni = hariIni.reduce((s, x) => s + (Number(x.profit) || 0), 0);

    const semua = await Sale.find();
    const totalOmzet = semua.reduce((s, x) => s + (Number(x.total) || 0), 0);
    const totalLaba = semua.reduce((s, x) => s + (Number(x.profit) || 0), 0);

    const map = {};
    semua.forEach(s => {
      s.items.forEach(i => {
        map[i.name] = (map[i.name] || 0) + i.quantity;
      });
    });
    const terlaris = Object.entries(map)
      .map(([nama, qty]) => ({ nama, qty }))
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);

    const semuaProduk = await Product.find();
    const stokMenipis = semuaProduk
      .filter(p => p.stock <= (p.minStock || 5))
      .map(p => ({ nama: p.name, stok: p.stock, minStock: p.minStock }));

    const kasbon = await Debt.find({ status: 'active' });
    const totalKasbon = kasbon.reduce((s, x) => s + (Number(x.remaining) || 0), 0);

    res.json({
      omzetHariIni,
      labaHariIni,
      jumlahTransaksiHariIni: hariIni.length,
      totalOmzet,
      totalLaba,
      totalTransaksi: semua.length,
      terlaris,
      stokMenipis,
      totalKasbon,
      jumlahKasbon: kasbon.length
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/grafik', async (req, res) => {
  try {
    const hasil = [];
    for (let i = 6; i >= 0; i--) {
      const tgl = new Date();
      tgl.setHours(0, 0, 0, 0);
      tgl.setDate(tgl.getDate() - i);
      const besok = new Date(tgl);
      besok.setDate(besok.getDate() + 1);

      const sales = await Sale.find({ createdAt: { $gte: tgl, $lt: besok } });
      const omzet = sales.reduce((s, x) => s + (Number(x.total) || 0), 0);

      hasil.push({
        tanggal: tgl.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' }),
        omzet,
        jumlah: sales.length
      });
    }
    res.json(hasil);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;