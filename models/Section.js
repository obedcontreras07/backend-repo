const mongoose = require('mongoose');

const sectionSchema = new mongoose.Schema({
  subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
  sectionCode: { type: String, required: true, trim: true },
  teacherName: { type: String, required: true, trim: true },
  schedule: { type: [String], required: true },
  capacity: { type: Number, required: true, min: 1 },
  enrolledCount: { type: Number, default: 0, min: 0 },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' }
}, { timestamps: true });

sectionSchema.index({ subject: 1, sectionCode: 1 }, { unique: true });
module.exports = mongoose.model('Section', sectionSchema);
