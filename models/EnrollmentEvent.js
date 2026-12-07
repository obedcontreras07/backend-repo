const mongoose = require('mongoose');
const enrollmentEventSchema = new mongoose.Schema({
  enrollment: { type: mongoose.Schema.Types.ObjectId, ref: 'Enrollment', required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  section: { type: mongoose.Schema.Types.ObjectId, ref: 'Section', required: true },
  action: { type: String, enum: ['enrolled', 'withdrawn', 'cancelled'], required: true },
  reason: { type: String, trim: true, maxlength: 500, default: '' },
  performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });
enrollmentEventSchema.index({ student: 1, createdAt: -1 });
module.exports = mongoose.model('EnrollmentEvent', enrollmentEventSchema);
