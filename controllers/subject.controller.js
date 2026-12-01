const subjectService = require('../services/subject.service');

async function listar(req, res) {
  try {
    const subjects = await subjectService.obtenerAsignaturas(req.query);
    return res.status(200).json({ success: true, total: subjects.length, data: subjects });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Error al obtener las asignaturas' });
  }
}

module.exports = { listar };
