const Subject = require('../models/Subject');
const Section = require('../models/Section');
const Period = require('../models/Period');
const User = require('../models/User');
const Enrollment = require('../models/Enrollment');
const mongoose = require('mongoose');
const adminSectionService = require('../services/admin-section.service');

function fail(res, error) {
  const status = error.status || (error.code === 11000 ? 409 : (error.name === 'ValidationError' || error.name === 'CastError' ? 400 : 500));
  return res.status(status).json({ success: false, message: status === 500 ? 'Error interno del servidor' : (error.message || 'Registro duplicado') });
}
async function listarAsignaturas(req, res) { try { const data = await Subject.find(req.query.all === 'true' ? {} : { status: 'active' }).sort({ code: 1 }); res.json({ success: true, total: data.length, data }); } catch (e) { fail(res, e); } }
async function validarRequisitos(body, ownId) { const required = body.prerequisiteIds === undefined ? [] : body.prerequisiteIds; const groups = body.prerequisiteGroups === undefined ? [] : body.prerequisiteGroups; if (!Array.isArray(required) || !Array.isArray(groups) || groups.some(group => !Array.isArray(group) || !group.length)) { const e = new Error('Las listas de prerrequisitos no son válidas'); e.status = 400; throw e; } const ids = [...required, ...groups.flat()]; if (ids.some(id => !mongoose.isValidObjectId(id) || (ownId && String(id) === String(ownId)))) { const e = new Error('Las listas de prerrequisitos no son válidas'); e.status = 400; throw e; } const unique = [...new Set(ids.map(String))]; if (unique.length !== ids.length || (unique.length && await Subject.countDocuments({ _id: { $in: unique } }) !== unique.length)) { const e = new Error('Hay prerrequisitos inexistentes o duplicados'); e.status = 400; throw e; } }
async function crearAsignatura(req, res) { try { await validarRequisitos(req.body); const data = await Subject.create(req.body); res.status(201).json({ success: true, data }); } catch (e) { fail(res, e); } }
async function editarAsignatura(req, res) { try { const fields = ['code', 'name', 'credits', 'description', 'prerequisiteIds', 'prerequisiteGroups', 'requirementsNote', 'curriculumPeriod', 'isElective', 'status']; const body = Object.fromEntries(Object.entries(req.body).filter(([key]) => fields.includes(key))); if (body.prerequisiteIds || body.prerequisiteGroups) await validarRequisitos(body, req.params.id); const data = await Subject.findByIdAndUpdate(req.params.id, body, { returnDocument: 'after', runValidators: true }); if (!data) return res.status(404).json({ success: false, message: 'Asignatura no encontrada' }); res.json({ success: true, data }); } catch (e) { fail(res, e); } }
async function desactivarAsignatura(req, res) { try { const subject = await Subject.findByIdAndUpdate(req.params.id, { status: 'inactive' }, { returnDocument: 'after', runValidators: true }); if (!subject) return res.status(404).json({ success: false, message: 'Asignatura no encontrada' }); await Section.updateMany({ subject: subject._id }, { status: 'inactive' }); res.json({ success: true, message: 'Asignatura desactivada y conservada en el historial', data: subject }); } catch (e) { fail(res, e); } }
async function listarSecciones(req, res) { try { const data = await Section.find(req.query.all === 'true' ? {} : { status: 'active' }).populate('subject', 'code name credits status').populate('period', 'code status').sort({ sectionCode: 1 }); res.json({ success: true, total: data.length, data }); } catch (e) { fail(res, e); } }
async function validarReferenciasSeccion(body) { for (const [field, Model, label] of [['subject', Subject, 'Asignatura'], ['period', Period, 'Período']]) { if (!body[field] || !mongoose.isValidObjectId(body[field]) || !(await Model.exists({ _id: body[field] }))) { const e = new Error(`${label} inválido o inexistente`); e.status = 400; throw e; } } }
async function crearSeccion(req, res) {
  try {
    const fields = ['subject', 'period', 'sectionCode', 'teacherName', 'schedule', 'classroom', 'capacity'];
    const body = Object.fromEntries(Object.entries(req.body).filter(([key]) => fields.includes(key)));
    await validarReferenciasSeccion(body);
    const subject = await Subject.findById(body.subject);
    if (subject.status !== 'active') return res.status(409).json({ success: false, message: 'No se pueden abrir secciones de una asignatura inactiva' });
    const data = await Section.create(body);
    res.status(201).json({ success: true, data });
  } catch (e) { fail(res, e); }
}
async function editarSeccion(req, res) {
  try {
    const fields = ['subject', 'period', 'sectionCode', 'teacherName', 'schedule', 'classroom', 'capacity', 'status'];
    const body = Object.fromEntries(Object.entries(req.body).filter(([key]) => fields.includes(key)));
    const current = await Section.findById(req.params.id);
    if (!current) return res.status(404).json({ success: false, message: 'Sección no encontrada' });
    if (current.cancelledAt) return res.status(409).json({ success: false, message: 'No se puede editar una sección cancelada' });
    if (body.status === 'inactive' && current.status !== 'inactive') return res.status(409).json({ success: false, message: 'Usa la acción de cancelar sección para desactivarla' });

    const merged = { subject: body.subject || current.subject, period: body.period || current.period };
    await validarReferenciasSeccion(merged);
    if (body.capacity !== undefined && Number(body.capacity) < current.enrolledCount) {
      return res.status(409).json({ success: false, message: 'El cupo no puede ser menor que los estudiantes matriculados' });
    }
    if (body.subject) {
      const subject = await Subject.findById(body.subject);
      if (subject.status !== 'active') return res.status(409).json({ success: false, message: 'No se puede asociar una sección a una asignatura inactiva' });
    }

    const data = await Section.findOneAndUpdate(
      { _id: req.params.id, cancelledAt: { $exists: false } },
      body,
      { returnDocument: 'after', runValidators: true }
    ).populate('subject', 'code name credits').populate('period', 'code status');
    if (!data) return res.status(409).json({ success: false, message: 'No se puede editar una sección cancelada' });
    res.json({ success: true, data });
  } catch (e) { fail(res, e); }
}
async function desactivarSeccion(req, res) { try { const result = await adminSectionService.cancelarSeccion(req.params.id, req.user.sub, req.body?.reason); res.json({ success: true, message: `Sección cancelada y retirada de ${result.affectedEnrollments} matrícula(s)`, data: result }); } catch (e) { fail(res, e); } }
async function ocupacion(req, res) { try { const data = await Section.find().populate('subject', 'code name').select('subject sectionCode capacity enrolledCount status cancelledAt'); res.json({ success: true, total: data.length, data: data.map(s => ({ id: s._id, subject: s.subject, sectionCode: s.sectionCode, capacity: s.capacity, enrolledCount: s.enrolledCount, available: s.capacity - s.enrolledCount, status: s.status, cancelled: Boolean(s.cancelledAt) })) }); } catch (e) { fail(res, e); } }
async function periodo(req, res) { try {
  const { code, status, enrollmentStart, enrollmentEnd, withdrawalDeadline, startDate, maxCredits } = req.body;
  if (!code || !['open', 'closed'].includes(status)) return res.status(400).json({ success: false, message: 'Envía code y status open/closed' });
  const dates = { enrollmentStart, enrollmentEnd, withdrawalDeadline, startDate };
  for (const [key, value] of Object.entries(dates)) if (value && Number.isNaN(Date.parse(value))) return res.status(400).json({ success: false, message: `La fecha ${key} no es válida` });
  if (enrollmentStart && enrollmentEnd && Date.parse(enrollmentStart) > Date.parse(enrollmentEnd)) return res.status(400).json({ success: false, message: 'La fecha de inicio de matrícula debe ser anterior al cierre' });
  if (maxCredits !== undefined && (!Number.isInteger(Number(maxCredits)) || Number(maxCredits) < 1)) return res.status(400).json({ success: false, message: 'maxCredits debe ser un entero positivo' });
  const current = await Period.findOne({ code });
  if (status === 'open' && !current) await Period.updateMany({}, { status: 'closed' });
  const update = { code, status };
  for (const [key, value] of Object.entries(dates)) if (value !== undefined) update[key] = value || null;
  if (maxCredits !== undefined) update.maxCredits = Number(maxCredits);
  const data = await Period.findOneAndUpdate({ code }, update, { returnDocument: 'after', upsert: true, runValidators: true });
  if (status === 'open') await Period.updateMany({ _id: { $ne: data._id } }, { status: 'closed' });
  res.json({ success: true, data });
} catch (e) { fail(res, e); } }
async function estudiantes(req, res) { try { const data = await User.find({ role: 'student' }).select('firstName lastName email accountNumber career completedSubjects createdAt').sort({ lastName: 1 }); res.json({ success: true, total: data.length, data }); } catch (e) { fail(res, e); } }
async function actualizarAprobadas(req, res) { try { const { subjectIds } = req.body; if (!Array.isArray(subjectIds)) return res.status(400).json({ success: false, message: 'Envía subjectIds como una lista' }); const subjects = await Subject.find({ _id: { $in: subjectIds } }).select('_id'); if (subjects.length !== new Set(subjectIds).size) return res.status(400).json({ success: false, message: 'La lista contiene asignaturas inexistentes o duplicadas' }); const student = await User.findOneAndUpdate({ _id: req.params.id, role: 'student' }, { completedSubjects: subjectIds }, { returnDocument: 'after', runValidators: true }).select('firstName lastName accountNumber completedSubjects'); if (!student) return res.status(404).json({ success: false, message: 'Estudiante no encontrado' }); res.json({ success: true, data: student }); } catch (e) { fail(res, e); } }
async function matriculas(req, res) { try { const filter = req.query.period ? { period: req.query.period } : {}; const data = await Enrollment.find(filter).sort({ enrolledAt: -1 }).populate('user', 'firstName lastName accountNumber email career').populate({ path: 'sections', populate: { path: 'subject', select: 'code name credits' } }); res.json({ success: true, total: data.length, data }); } catch (e) { fail(res, e); } }
async function periodos(req, res) { try { const data = await Period.find().sort({ createdAt: -1 }); res.json({ success: true, total: data.length, data }); } catch (e) { fail(res, e); } }
async function eliminarPeriodo(req, res) { try {
  const period = await Period.findById(req.params.id);
  if (!period) return res.status(404).json({ success: false, message: 'Período no encontrado' });
  if (period.status === 'open') return res.status(409).json({ success: false, message: 'No puedes eliminar un período abierto. Ciérralo primero.' });
  const hasEnrollments = await Enrollment.exists({ period: period.code });
  if (hasEnrollments) return res.status(409).json({ success: false, message: 'No puedes eliminar un período que ya tiene matrículas registradas' });
  await Section.deleteMany({ period: period._id });
  await Period.deleteOne({ _id: period._id });
  res.json({ success: true, message: `Período ${period.code} eliminado correctamente` });
} catch (e) { fail(res, e); } }
async function demanda(req, res) { try { const data = await Section.aggregate([{ $match: { status: 'active' } }, { $group: { _id: '$subject', sections: { $sum: 1 }, enrolledCount: { $sum: '$enrolledCount' }, capacity: { $sum: '$capacity' } } }, { $sort: { enrolledCount: -1 } }, { $lookup: { from: 'subjects', localField: '_id', foreignField: '_id', as: 'subject' } }, { $unwind: '$subject' }, { $project: { _id: 0, subject: { code: '$subject.code', name: '$subject.name' }, sections: 1, enrolledCount: 1, capacity: 1 } }]); res.json({ success: true, total: data.length, data }); } catch (e) { fail(res, e); } }
module.exports = { listarAsignaturas, crearAsignatura, editarAsignatura, desactivarAsignatura, listarSecciones, crearSeccion, editarSeccion, desactivarSeccion, ocupacion, periodo, periodos, eliminarPeriodo, estudiantes, actualizarAprobadas, matriculas, demanda };
