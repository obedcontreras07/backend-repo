const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, trim: true },
  name: { type: String, required: true, trim: true },
  credits: { type: Number, required: true, min: 1, validate: Number.isInteger },
  curriculumPeriod: { type: Number, min: 1, max: 15 },
  description: { type: String, trim: true, default: '' },
  prerequisiteIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Subject' }],
  prerequisiteGroups: [[{ type: mongoose.Schema.Types.ObjectId, ref: 'Subject' }]],
  requirementsNote: { type: String, trim: true, default: '' },
  isElective: { type: Boolean, default: false },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' }
}, { timestamps: true });

module.exports = mongoose.model('Subject', subjectSchema);
