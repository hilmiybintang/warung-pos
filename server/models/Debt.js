const mongoose = require('mongoose');

const debtPaymentSchema = new mongoose.Schema({
  amount: { type: Number, required: true },
  note: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
}, { _id: false });

const debtSchema = new mongoose.Schema({
  customerName: { type: String, required: true, trim: true },
  customerPhone: { type: String, default: '' },
  amount: { type: Number, required: true },
  paidAmount: { type: Number, default: 0 },
  remaining: { type: Number, required: true },
  dueDate: { type: Date },
  status: { type: String, enum: ['active', 'paid'], default: 'active' },
  payments: [debtPaymentSchema]
}, { timestamps: true });

module.exports = mongoose.model('Debt', debtSchema);