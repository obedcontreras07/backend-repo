const mongoose = require('mongoose');

const enrollmentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  period: { type: String, required: true, trim: true },
  sections: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Section', required: true }],
  status: { type: String, enum: ['confirmed', 'partial', 'withdrawn'], default: 'confirmed' },
  receiptCode: { type: String, unique: true, sparse: true },
  enrolledAt: { type: Date, default: Date.now }
}, { timestamps: true });

enrollmentSchema.pre('validate', function assignReceiptCode() {
  if (!this.receiptCode) this.receiptCode = `MAT-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
});

enrollmentSchema.index({ user: 1, period: 1 }, { unique: true });
module.exports = mongoose.model('Enrollment', enrollmentSchema);
