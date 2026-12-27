const express = require('express');
const Product = require('../models/Product');
const authMiddleware = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

// GET semua produk (bisa cari ?search= & filter ?categoryId=)
router.get('/', async (req, res) => {
  try {
    const { search, categoryId } = req.query;
    const filter = {};
    if (categoryId) filter.categoryId = categoryId;
    if (search) filter.name = { $regex: search, $options: 'i' };
    const list = await Product.find(filter).populate('categoryId', 'name').sort({ name: 1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST tambah produk
router.post('/', async (req, res) => {
  try {
    const { name, barcode, categoryId, costPrice, sellPrice, stock, minStock, unit } = req.body;
    if (!name || !categoryId || costPrice == null || sellPrice == null) {
      return res.status(400).json({ message: 'Nama, kategori, harga beli, harga jual wajib diisi' });
    }
    const product = await Product.create({
      name, barcode, categoryId,
      costPrice, sellPrice,
      stock: stock ?? 0, minStock: minStock ?? 5, unit: unit ?? 'pcs'
    });
    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT edit produk
router.put('/:id', async (req, res) => {
  try {
    const updated = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!updated) return res.status(404).json({ message: 'Produk tidak ditemukan' });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE hapus produk
router.delete('/:id', async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: 'Produk dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;