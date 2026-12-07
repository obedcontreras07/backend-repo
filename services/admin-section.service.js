const mongoose = require('mongoose');
const Enrollment = require('../models/Enrollment');
const EnrollmentEvent = require('../models/EnrollmentEvent');
const Section = require('../models/Section');

function error(status, message) {
  const result = new Error(message);
  result.status = status;
  return result;
}

async function cancelarSeccion(sectionId, adminId, reason) {
  if (!mongoose.isValidObjectId(sectionId)) throw error(400, 'Identificador de sección inválido');
  if (typeof reason !== 'string' || !reason.trim() || reason.trim().length > 500) {
    throw error(400, 'El motivo es obligatorio y no puede superar 500 caracteres');
  }

  const session = await mongoose.startSession();
  let affectedEnrollments = 0;
  let sectionData;

  try {
    await session.withTransaction(async () => {
      affectedEnrollments = 0;
      sectionData = undefined;
      const section = await Section.findById(sectionId).session(session);
      if (!section) throw error(404, 'Sección no encontrada');
      if (section.cancelledAt) throw error(409, 'La sección ya fue cancelada');

      const enrollments = await Enrollment.find({ sections: section._id })
        .select('_id user sections')
        .session(session);
      const events = [];

      for (const enrollment of enrollments) {
        const remainingSections = enrollment.sections.filter(
          id => id.toString() !== section._id.toString()
        );
        const update = await Enrollment.updateOne(
          { _id: enrollment._id, sections: section._id },
          {
            $pull: { sections: section._id },
            $set: { status: remainingSections.length ? 'partial' : 'withdrawn' }
          },
          { session }
        );
        if (!update.modifiedCount) continue;

        events.push({
          enrollment: enrollment._id,
          student: enrollment.user,
          section: section._id,
          action: 'cancelled',
          reason: reason.trim(),
          performedBy: adminId
        });
        affectedEnrollments++;
      }

      if (events.length) await EnrollmentEvent.insertMany(events, { session });

      const cancelledAt = new Date();
      await Section.updateOne(
        { _id: section._id },
        {
          $set: {
            status: 'inactive',
            enrolledCount: 0,
            cancellationReason: reason.trim(),
            cancelledAt,
            cancelledBy: adminId
          }
        },
        { session }
      );
      sectionData = {
        _id: section._id,
        status: 'inactive',
        enrolledCount: 0,
        cancellationReason: reason.trim(),
        cancelledAt,
        cancelledBy: adminId
      };
    });
  } finally {
    await session.endSession();
  }

  return { section: sectionData, affectedEnrollments };
}

module.exports = { cancelarSeccion };