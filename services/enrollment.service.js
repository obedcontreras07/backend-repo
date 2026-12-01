const Enrollment = require('../models/Enrollment');
const Section = require('../models/Section');
const Period = require('../models/Period');

async function confirmarMatricula(userId, datos) {
  const { sectionIds, period } = datos;
  if (!Array.isArray(sectionIds) || sectionIds.length === 0 || !period) {
    const error = new Error('Envía period y una lista sectionIds con al menos una sección');
    error.status = 400;
    throw error;
  }
  const periodoAbierto = await Period.findOne({ code: period, status: 'open' });
  if (!periodoAbierto) {
    const error = new Error('El período indicado no está activo');
    error.status = 409;
    throw error;
  }
  if (new Set(sectionIds).size !== sectionIds.length) {
    const error = new Error('La lista contiene secciones repetidas');
    error.status = 400;
    throw error;
  }

  const existente = await Enrollment.findOne({ user: userId, period });
  if (existente) {
    const error = new Error('Ya existe una matrícula para este período');
    error.status = 409;
    throw error;
  }
  const secciones = await Section.find({ _id: { $in: sectionIds }, status: 'active' });
  if (secciones.length !== sectionIds.length) {
    const error = new Error('Una o más secciones no existen o están inactivas');
    error.status = 400;
    throw error;
  }
  const cursos = secciones.map((section) => section.subject.toString());
  if (new Set(cursos).size !== cursos.length) {
    const error = new Error('No puedes matricular dos secciones de la misma asignatura');
    error.status = 400;
    throw error;
  }
  if (secciones.some((section) => section.enrolledCount >= section.capacity)) {
    const error = new Error('Una o más secciones ya no tienen cupo');
    error.status = 409;
    throw error;
  }

  const reservadas = [];
  try {
    for (const id of sectionIds) {
      const reservada = await Section.findOneAndUpdate(
        { _id: id, status: 'active', $expr: { $lt: ['$enrolledCount', '$capacity'] } },
        { $inc: { enrolledCount: 1 } },
        { new: true }
      );
      if (!reservada) {
        const error = new Error('Una o más secciones ya no tienen cupo');
        error.status = 409;
        throw error;
      }
      reservadas.push(id);
    }

    const enrollment = await Enrollment.create({ user: userId, period, sections: sectionIds });
    return Enrollment.findById(enrollment._id).populate({ path: 'sections', populate: { path: 'subject', select: 'code name credits' } });
  } catch (error) {
    if (reservadas.length) await Section.updateMany({ _id: { $in: reservadas } }, { $inc: { enrolledCount: -1 } });
    if (error.code === 11000) {
      error.status = 409;
      error.message = 'Ya existe una matrícula para este período';
    }
    throw error;
  }
}

module.exports = { confirmarMatricula };
