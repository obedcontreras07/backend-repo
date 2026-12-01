const mongoose = require('mongoose');
const periodSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, trim: true },
  status: { type: String, enum: ['open', 'closed'], default: 'closed' }
}, { timestamps: true });
module.exports = mongoose.model('Period', periodSchema);
