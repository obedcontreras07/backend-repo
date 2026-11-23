const sectionService = require('../services/section.service');

async function listar(req, res) {
  try {
    const sections = await sectionService.obtenerSecciones(req.query.subjectId);
    return res.status(200).json({ success: true, total: sections.length, data: sections });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Error al obtener las secciones' });
  }
}

module.exports = { listar };
