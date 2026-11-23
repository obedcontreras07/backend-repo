const mongoose = require('mongoose');

const enrollmentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  period: { type: String, required: true, trim: true },
  sections: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Section', required: true }],
  status: { type: String, enum: ['confirmed'], default: 'confirmed' }
}, { timestamps: true });

enrollmentSchema.index({ user: 1, period: 1 }, { unique: true });
module.exports = mongoose.model('Enrollment', enrollmentSchema);
