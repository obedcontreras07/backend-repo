const mongoose = require('mongoose');
const Enrollment = require('../models/Enrollment');
const EnrollmentEvent = require('../models/EnrollmentEvent');
const Section = require('../models/Section');
const Subject = require('../models/Subject');
const Period = require('../models/Period');
const User = require('../models/User');
const { horariosChocan } = require('./schedule.service');

function error(status, message) { const e = new Error(message); e.status = status; return e; }
function validarFecha(periodo, field, message) {
  const fecha = periodo[field];
  if (fecha && Date.now() > fecha.getTime()) throw error(409, message);
}
async function datosCompletos(enrollment) {
  const result = await Enrollment.findById(enrollment._id).populate({
    path: 'sections', populate: { path: 'subject', select: 'code name credits prerequisiteIds' }
  }).populate('user', 'firstName lastName email accountNumber career');
  const data = result.toObject();
  data.totalCredits = data.sections.reduce((sum, section) => sum + (section.subject?.credits || 0), 0);
  return data;
}
async function confirmarMatricula(userId, datos) {
  const { sectionIds, period: periodCode } = datos;
  if (!Array.isArray(sectionIds) || !sectionIds.length || !periodCode) throw error(400, 'Envía period y una lista sectionIds con al menos una sección');
  if (!sectionIds.every(mongoose.isValidObjectId)) throw error(400, 'Una o más secciones tienen un identificador inválido');
  if (new Set(sectionIds).size !== sectionIds.length) throw error(400, 'La lista contiene secciones repetidas');

  const session = await mongoose.startSession();
  let enrollmentId;
  try {
    await session.withTransaction(async () => {
      const periodo = await Period.findOne({ code: String(periodCode).trim(), status: 'open' }).session(session);
      if (!periodo) throw error(409, 'El período indicado no está activo');
      if (periodo.enrollmentStart && Date.now() < periodo.enrollmentStart.getTime()) throw error(409, 'El período de matrícula todavía no inicia');
      validarFecha(periodo, 'enrollmentEnd', 'El plazo de matrícula ha finalizado');
      const existente = await Enrollment.findOne({ user: userId, period: periodo.code }).session(session);
      if (existente && existente.sections.length > 0) throw error(409, 'Ya existe una matrícula para este período');

      const user = await User.findById(userId).session(session);
      const secciones = await Section.find({ _id: { $in: sectionIds }, status: 'active' })
        .populate('subject')
        .session(session);
      if (!user) throw error(404, 'Usuario no encontrado');
      if (secciones.length !== sectionIds.length) throw error(400, 'Una o más secciones no existen o están inactivas');
      if (secciones.some(s => s.period && s.period.toString() !== periodo._id.toString())) throw error(400, 'Una o más secciones pertenecen a otro período');
      if (secciones.some(s => !s.subject || s.subject.status === 'inactive')) throw error(400, 'Una o más asignaturas están inactivas');

      const subjectIds = secciones.map(s => s.subject._id.toString());
      if (new Set(subjectIds).size !== subjectIds.length) throw error(400, 'No puedes matricular dos secciones de la misma asignatura');
      const maxCredits = periodo.maxCredits || Number(process.env.MAX_CREDITS) || 18;
      const credits = secciones.reduce((sum, section) => sum + section.subject.credits, 0);
      if (credits > maxCredits) throw error(400, `La matrícula supera el máximo de ${maxCredits} créditos`);
      const completed = new Set((user.completedSubjects || []).map(id => id.toString()));
      const alreadyApproved = secciones.filter(s => completed.has(s.subject._id.toString()));
      if (alreadyApproved.length) {
        const codes = [...new Set(alreadyApproved.map(s => s.subject.code))].join(', ');
        throw error(400, `No puedes matricular asignaturas ya aprobadas: ${codes}`);
      }
      for (const section of secciones) {
        const missing = (section.subject.prerequisiteIds || []).filter(id => !completed.has(id.toString()));
        if (missing.length) {
          const names = await Subject.find({ _id: { $in: missing } }).select('code').session(session);
          throw error(400, `Falta aprobar prerrequisitos: ${names.map(x => x.code).join(', ')}`);
        }
        for (const group of section.subject.prerequisiteGroups || []) {
          if (group.length && !group.some(id => completed.has(id.toString()))) {
            const alternatives = await Subject.find({ _id: { $in: group } }).select('code').session(session);
            throw error(400, `Falta aprobar uno de estos prerrequisitos: ${alternatives.map(x => x.code).join(' o ')}`);
          }
        }
      }
      for (let i = 0; i < secciones.length; i++) for (let j = i + 1; j < secciones.length; j++) {
        if (horariosChocan(secciones[i].schedule, secciones[j].schedule)) throw error(409, 'Hay un choque de horario entre las secciones seleccionadas');
      }

      for (const id of sectionIds) {
        const section = await Section.findOneAndUpdate(
          { _id: id, status: 'active', $expr: { $lt: ['$enrolledCount', '$capacity'] } },
          { $inc: { enrolledCount: 1 } },
          { returnDocument: 'after', session }
        );
        if (!section) throw error(409, 'Una o más secciones ya no tienen cupo');
      }
      let enrollment = existente;
      if (enrollment) {
        enrollment.sections = sectionIds;
        enrollment.status = 'confirmed';
        enrollment.enrolledAt = new Date();
      } else {
        enrollment = new Enrollment({ user: userId, period: periodo.code, sections: sectionIds, status: 'confirmed' });
      }
      await enrollment.save({ session });
      await EnrollmentEvent.insertMany(
        sectionIds.map(section => ({ enrollment: enrollment._id, student: userId, section, action: 'enrolled', performedBy: userId })),
        { session }
      );
      enrollmentId = enrollment._id;
    });
  } catch (e) {
    if (e.code === 11000) throw error(409, 'Ya existe una matrícula para este período');
    throw e;
  } finally {
    await session.endSession();
  }
  return datosCompletos({ _id: enrollmentId });
}
async function obtenerMatricula(userId, enrollmentId, periodCode) {
  const query = { user: userId };
  if (periodCode) query.period = periodCode;
  if (enrollmentId) {
    if (!mongoose.isValidObjectId(enrollmentId)) throw error(400, 'Identificador de matrícula inválido');
    query._id = enrollmentId;
  }
  const enrollment = await Enrollment.findOne(query).sort({ enrolledAt: -1 });
  if (!enrollment) throw error(404, 'No se encontró una matrícula');
  return datosCompletos(enrollment);
}
async function historial(userId) {
  const [enrollments, events] = await Promise.all([
    Enrollment.find({ user: userId }).sort({ enrolledAt: -1 }).populate({ path: 'sections', populate: { path: 'subject', select: 'code name credits' } }),
    EnrollmentEvent.find({ student: userId }).sort({ createdAt: -1 }).populate({ path: 'section', populate: { path: 'subject', select: 'code name credits' } }).populate('performedBy', 'firstName lastName role')
  ]);
  return { enrollments, events };
}
async function retirarSeccion(userId, enrollmentId, sectionId, reason = '') {
  if (!mongoose.isValidObjectId(enrollmentId) || !mongoose.isValidObjectId(sectionId)) throw error(400, 'Identificador inválido');
  const enrollment = await Enrollment.findOne({ _id: enrollmentId, user: userId });
  if (!enrollment || !enrollment.sections.some(id => id.toString() === sectionId)) throw error(404, 'La sección no forma parte de tu matrícula');
  const period = await Period.findOne({ code: enrollment.period });
  if (!period) throw error(409, 'No se encontró el período académico');
  if (period.withdrawalDeadline && Date.now() > period.withdrawalDeadline.getTime()) throw error(409, 'El plazo para retirar asignaturas ha finalizado');
  const section = await Section.findById(sectionId);
  if (!section) throw error(404, 'Sección no encontrada');
  const updated = await Enrollment.updateOne({ _id: enrollment._id, sections: sectionId }, { $pull: { sections: sectionId } });
  if (!updated.modifiedCount) throw error(409, 'La sección ya fue retirada');
  await Section.updateOne({ _id: sectionId, enrolledCount: { $gt: 0 } }, { $inc: { enrolledCount: -1 } });
  const remaining = enrollment.sections.filter(id => id.toString() !== sectionId).length;
  enrollment.status = remaining ? 'partial' : 'withdrawn';
  await enrollment.save();
  await EnrollmentEvent.create({ enrollment: enrollment._id, student: userId, section: sectionId, action: 'withdrawn', reason, performedBy: userId });
  return datosCompletos(enrollment);
}
module.exports = { confirmarMatricula, obtenerMatricula, historial, retirarSeccion };
