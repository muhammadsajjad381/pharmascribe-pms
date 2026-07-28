const mongoose = require('mongoose');

const CustomerSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  phone: { type: String },
  cnic: { type: String },
  city: { type: String },
  type: { type: String },
  registered: { type: String },
  lastVisit: { type: String },
  totalSpend: { type: Number, default: 0 },
  rx: { type: Boolean, default: false },
  rxFiles: [{ type: String }],
}, { timestamps: true });  

module.exports = mongoose.model('Customer', CustomerSchema);
