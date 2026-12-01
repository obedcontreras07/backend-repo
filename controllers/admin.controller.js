const Subject = require('../models/Subject');
const Section = require('../models/Section');
const Period = require('../models/Period');

function fail(res, error) {
  const status = error.status || (error.code === 11000 ? 409 : 500);
  return res.status(status).json({ success: false, message: status === 500 ? 'Error interno del servidor' : (error.message || 'Registro duplicado') });
}
async function listarAsignaturas(req, res) { try { const data = await Subject.find().sort({ code: 1 }); res.json({ success: true, total: data.length, data }); } catch (e) { fail(res, e); } }
async function crearAsignatura(req, res) { try { const data = await Subject.create(req.body); res.status(201).json({ success: true, data }); } catch (e) { fail(res, e); } }
async function editarAsignatura(req, res) { try { const data = await Subject.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }); if (!data) return res.status(404).json({ success: false, message: 'Asignatura no encontrada' }); res.json({ success: true, data }); } catch (e) { fail(res, e); } }
async function desactivarAsignatura(req, res) { try { const subject = await Subject.findById(req.params.id); if (!subject) return res.status(404).json({ success: false, message: 'Asignatura no encontrada' }); await Section.updateMany({ subject: subject._id }, { status: 'inactive' }); await subject.deleteOne(); res.json({ success: true, message: 'Asignatura eliminada y secciones desactivadas' }); } catch (e) { fail(res, e); } }
async function listarSecciones(req, res) { try { const data = await Section.find(req.query.all === 'true' ? {} : { status: 'active' }).populate('subject', 'code name credits').sort({ sectionCode: 1 }); res.json({ success: true, total: data.length, data }); } catch (e) { fail(res, e); } }
async function crearSeccion(req, res) { try { const data = await Section.create(req.body); res.status(201).json({ success: true, data }); } catch (e) { fail(res, e); } }
async function editarSeccion(req, res) { try { const data = await Section.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate('subject', 'code name credits'); if (!data) return res.status(404).json({ success: false, message: 'Sección no encontrada' }); res.json({ success: true, data }); } catch (e) { fail(res, e); } }
async function desactivarSeccion(req, res) { try { const data = await Section.findByIdAndUpdate(req.params.id, { status: 'inactive' }, { new: true }); if (!data) return res.status(404).json({ success: false, message: 'Sección no encontrada' }); res.json({ success: true, data }); } catch (e) { fail(res, e); } }
async function ocupacion(req, res) { try { const data = await Section.find().populate('subject', 'code name').select('subject sectionCode capacity enrolledCount status'); res.json({ success: true, total: data.length, data: data.map(s => ({ id: s._id, subject: s.subject, sectionCode: s.sectionCode, capacity: s.capacity, enrolledCount: s.enrolledCount, available: s.capacity - s.enrolledCount, status: s.status })) }); } catch (e) { fail(res, e); } }
async function periodo(req, res) { try { const { code, status } = req.body; if (!code || !['open', 'closed'].includes(status)) return res.status(400).json({ success: false, message: 'Envía code y status open/closed' }); await Period.updateMany({}, { status: 'closed' }); const data = await Period.findOneAndUpdate({ code }, { code, status }, { new: true, upsert: true, runValidators: true }); res.json({ success: true, data }); } catch (e) { fail(res, e); } }
module.exports = { listarAsignaturas, crearAsignatura, editarAsignatura, desactivarAsignatura, listarSecciones, crearSeccion, editarSeccion, desactivarSeccion, ocupacion, periodo };
