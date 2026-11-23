const Subject = require('../models/Subject');

async function obtenerAsignaturas() {
  return Subject.find().sort({ code: 1 });
}

module.exports = { obtenerAsignaturas };
