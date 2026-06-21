const mongoose = require('mongoose');

const InventorySchema = new mongoose.Schema({
  name: { type: String, required: true },
  formula: { type: String, required: true },
  brand: { type: String, required: true },
  category: { type: String },
  batch: { type: String },
  expiry: { type: String },
  stock: { type: Number, default: 0 },
  rack: { type: String },
  supplier: { type: String },
  costPrice: { type: Number },
  salePrice: { type: Number },
}, { timestamps: true });

module.exports = mongoose.model('Inventory', InventorySchema);
