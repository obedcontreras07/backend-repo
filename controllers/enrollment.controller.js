const enrollmentService = require('../services/enrollment.service');

async function confirmar(req, res) {
  try {
    const enrollment = await enrollmentService.confirmarMatricula(req.user.sub, req.body);
    return res.status(201).json({ success: true, message: 'Matrícula confirmada correctamente', data: enrollment });
  } catch (error) {
    return res.status(error.status || 500).json({ success: false, message: error.status ? error.message : 'Error al confirmar la matrícula' });
  }
}

async function miMatricula(req, res) {
  try { const data = await enrollmentService.obtenerMatricula(req.user.sub, null, req.query.period); return res.json({ success: true, data }); }
  catch (e) { return res.status(e.status || 500).json({ success: false, message: e.status ? e.message : 'Error al consultar la matrícula' }); }
}
async function historial(req, res) {
  try { const data = await enrollmentService.historial(req.user.sub); return res.json({ success: true, data }); }
  catch (e) { return res.status(500).json({ success: false, message: 'Error al consultar el historial' }); }
}
async function retirar(req, res) {
  try {
    const data = await enrollmentService.retirarSeccion(req.user.sub, req.params.id, req.body.sectionId, req.body.reason);
    return res.json({ success: true, message: 'Asignatura retirada correctamente', data });
  } catch (e) { return res.status(e.status || 500).json({ success: false, message: e.status ? e.message : 'Error al retirar la asignatura' }); }
}
async function comprobante(req, res) {
  try {
    const enrollment = await enrollmentService.obtenerMatricula(req.user.sub, req.params.id);
    const sections = enrollment.sections || [];
    return res.json({ success: true, data: {
      receiptCode: enrollment.receiptCode, enrollmentId: enrollment._id, enrolledAt: enrollment.enrolledAt,
      student: enrollment.user, period: enrollment.period, status: enrollment.status,
      totalCredits: sections.reduce((sum, section) => sum + (section.subject?.credits || 0), 0), sections
    } });
  } catch (e) { return res.status(e.status || 500).json({ success: false, message: e.status ? e.message : 'Error al generar el comprobante' }); }
}

module.exports = { confirmar, miMatricula, historial, retirar, comprobante };
