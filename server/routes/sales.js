const express = require('express');
const Sale = require('../models/Sale');
const Product = require('../models/Product');
const authMiddleware = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

// POST /api/sales — buat transaksi baru
router.post('/', async (req, res) => {
  try {
    const { items, paymentMethod, amountPaid, totalDiscount } = req.body;
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Keranjang kosong' });
    }

    let subtotal = 0;
    let totalCost = 0;
    const saleItems = [];

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) return res.status(400).json({ message: 'Produk tidak ditemukan' });
      if (product.stock < item.quantity) {
        return res.status(400).json({ message: `Stok ${product.name} tidak cukup` });
      }
      const unitPrice = product.sellPrice;
      const costPrice = product.costPrice;
      subtotal += unitPrice * item.quantity;
      totalCost += costPrice * item.quantity;
      saleItems.push({
        productId: product._id,
        name: product.name,
        unitPrice,
        costPrice,
        quantity: item.quantity,
        discount: item.discount || 0
      });
    }

    const discount = totalDiscount || 0;
    const total = subtotal - discount;
    const paid = paymentMethod === 'cash' ? amountPaid : total;
    const change = paymentMethod === 'cash' ? paid - total : 0;
    if (paymentMethod === 'cash' && paid < total) {
      return res.status(400).json({ message: 'Uang dibayar kurang' });
    }

    const profit = total - totalCost;
    const receiptNo = 'INV' + Date.now();

    for (const item of saleItems) {
      await Product.findByIdAndUpdate(
        item.productId,
        { $inc: { stock: -item.quantity } }
      );
    }

    const sale = await Sale.create({
      receiptNo,
      items: saleItems,
      subtotal,
      totalDiscount: discount,
      total,
      paymentMethod,
      paymentStatus: 'paid',
      amountPaid: paid,
      change,
      profit,
      cashierId: req.user.id
    });

    res.status(201).json(sale);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// GET /api/sales — riwayat penjualan
router.get('/', async (req, res) => {
  try {
    const list = await Sale.find().sort({ createdAt: -1 }).limit(50);
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;