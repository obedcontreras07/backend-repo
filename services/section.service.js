const Section = require('../models/Section');
const Period = require('../models/Period');

async function obtenerSecciones(query = {}) {
  const filtro = { status: 'active' };
  if (query.subjectId) filtro.subject = query.subjectId;
  const openPeriods = await Period.find({ status: 'open' }).select('_id');
  filtro.$or = [{ period: { $in: openPeriods.map(p => p._id) } }, { period: { $exists: false } }, { period: null }];
  const sections = await Section.find(filtro).populate('subject', 'code name credits status').populate('period', 'code status').sort({ sectionCode: 1 });
  const search = query.q?.toLowerCase();
  const day = query.day?.toLowerCase();
  return sections.filter(section => {
    if (section.subject?.status === 'inactive') return false;
    if (search && !`${section.subject?.code} ${section.subject?.name} ${section.teacherName}`.toLowerCase().includes(search)) return false;
    if (query.available === 'true' && section.enrolledCount >= section.capacity) return false;
    if (day && !section.schedule.some(item => item.toLowerCase().includes(day))) return false;
    if (query.minCredits && section.subject?.credits < Number(query.minCredits)) return false;
    if (query.maxCredits && section.subject?.credits > Number(query.maxCredits)) return false;
    return true;
  });
}

module.exports = { obtenerSecciones };
