const mongoose = require('mongoose');
const { parsearHorario } = require('../services/schedule.service');

const sectionSchema = new mongoose.Schema({
  subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
  period: { type: mongoose.Schema.Types.ObjectId, ref: 'Period', required: true },
  sectionCode: { type: String, required: true, trim: true },
  teacherName: { type: String, required: true, trim: true },
  schedule: { type: [String], required: true, validate: { validator: value => Array.isArray(value) && value.length > 0 && value.every(item => parsearHorario(item)), message: 'Cada horario debe incluir día y rango válido, por ejemplo Lunes 08:00 - 09:30' } },
  classroom: { type: String, trim: true, default: '' },
  capacity: { type: Number, required: true, min: 1, validate: Number.isInteger },
  enrolledCount: { type: Number, default: 0, min: 0 },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  cancellationReason: { type: String, trim: true, maxlength: 500, default: '' },
  cancelledAt: Date,
  cancelledBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

sectionSchema.index({ subject: 1, period: 1, sectionCode: 1 }, { unique: true, partialFilterExpression: { period: { $exists: true } } });
module.exports = mongoose.model('Section', sectionSchema);
