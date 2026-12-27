const mongoose = require('mongoose');

const saleItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name: { type: String, required: true },
  unitPrice: { type: Number, required: true },
  costPrice: { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 },
  discount: { type: Number, default: 0, min: 0 }
}, { _id: false });

const saleSchema = new mongoose.Schema({
  receiptNo: { type: String, unique: true, required: true },
  items: [saleItemSchema],
  subtotal: { type: Number, required: true },
  totalDiscount: { type: Number, default: 0 },
  total: { type: Number, required: true },
  paymentMethod: { type: String, enum: ['cash', 'qris', 'dana'], required: true },
  paymentStatus: { type: String, enum: ['paid', 'pending', 'failed'], default: 'paid' },
  amountPaid: { type: Number },
  change: { type: Number },
  profit: { type: Number },
  cashierId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('Sale', saleSchema);