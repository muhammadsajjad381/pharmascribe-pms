const mongoose = require('mongoose');

const SaleSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  customer: { type: String, required: true },
  items: [{
    name: String,
    qty: Number,
    unit: String,
    total: Number,
  }],
  subtotal: { type: Number, required: true },
  gstAmt: { type: Number, required: true },
  discountAmt: { type: Number, default: 0 },
  sponsorAmt: { type: Number, default: 0 },
  total: { type: Number, required: true },
  payment: { type: String, required: true },
  cashier: { type: String, required: true },
  date: { type: String, required: true },
  time: { type: String, required: true },
}, { timestamps: true });

module.exports = mongoose.model('Sale', SaleSchema);
