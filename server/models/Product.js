const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  barcode: { type: String, trim: true, default: '' },
  categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  costPrice: { type: Number, required: true, min: 0 },   // HPP (harga beli)
  sellPrice: { type: Number, required: true, min: 0 },   // harga jual
  stock: { type: Number, required: true, min: 0, default: 0 },
  minStock: { type: Number, default: 5 },                // batas stok menipis
  unit: { type: String, default: 'pcs' }                 // satuan: pcs, botol, bungkus, dll
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);