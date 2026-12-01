const mongoose = require('mongoose');
const periodSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, trim: true },
  status: { type: String, enum: ['open', 'closed'], default: 'closed' },
  enrollmentStart: Date,
  enrollmentEnd: Date,
  withdrawalDeadline: Date,
  startDate: Date,
  maxCredits: { type: Number, min: 1, default: 18 }
}, { timestamps: true });
module.exports = mongoose.model('Period', periodSchema);
