const Section = require('../models/Section');

async function obtenerSecciones(subjectId) {
  const filtro = { status: 'active' };
  if (subjectId) filtro.subject = subjectId;
  return Section.find(filtro).populate('subject', 'code name credits').sort({ 'subject.code': 1, sectionCode: 1 });
}

module.exports = { obtenerSecciones };
