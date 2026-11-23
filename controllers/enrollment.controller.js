const enrollmentService = require('../services/enrollment.service');

async function confirmar(req, res) {
  try {
    const enrollment = await enrollmentService.confirmarMatricula(req.user.sub, req.body);
    return res.status(201).json({ success: true, message: 'Matrícula confirmada correctamente', data: enrollment });
  } catch (error) {
    return res.status(error.status || 500).json({ success: false, message: error.status ? error.message : 'Error al confirmar la matrícula' });
  }
}

module.exports = { confirmar };
