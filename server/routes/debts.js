const express = require('express');
const Debt = require('../models/Debt');
const authMiddleware = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

// GET semua kasbon
router.get('/', async (req, res) => {
  try {
    const list = await Debt.find().sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST tambah kasbon
router.post('/', async (req, res) => {
  try {
    const { customerName, customerPhone, amount, dueDate } = req.body;
    if (!customerName || !amount || amount <= 0) {
      return res.status(400).json({ message: 'Nama dan jumlah wajib diisi' });
    }
    const debt = await Debt.create({
      customerName,
      customerPhone: customerPhone || '',
      amount,
      remaining: amount,
      dueDate: dueDate || null,
      status: 'active'
    });
    res.status(201).json(debt);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST bayar cicilan
router.post('/:id/pay', async (req, res) => {
  try {
    const { amount, note } = req.body;
    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'Jumlah cicilan wajib diisi' });
    }
    const debt = await Debt.findById(req.params.id);
    if (!debt) return res.status(404).json({ message: 'Kasbon tidak ditemukan' });
    if (amount > debt.remaining) {
      return res.status(400).json({ message: 'Cicilan melebihi sisa utang' });
    }
    debt.paidAmount += amount;
    debt.remaining -= amount;
    debt.payments.push({ amount, note: note || '' });
    if (debt.remaining <= 0) {
      debt.remaining = 0;
      debt.status = 'paid';
    }
    await debt.save();
    res.json(debt);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE kasbon
router.delete('/:id', async (req, res) => {
  try {
    await Debt.findByIdAndDelete(req.params.id);
    res.json({ message: 'Kasbon dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;