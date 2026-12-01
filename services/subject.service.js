const Subject = require('../models/Subject');

async function obtenerAsignaturas(query = {}) {
  const filter = { status: 'active' };
  if (query.q) { const escaped = query.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); filter.$or = [{ code: new RegExp(escaped, 'i') }, { name: new RegExp(escaped, 'i') }]; }
  return Subject.find(filter).sort({ code: 1 });
}

module.exports = { obtenerAsignaturas };
