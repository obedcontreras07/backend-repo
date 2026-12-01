const DAY_PATTERN = 'lunes|lun|martes|mar|miércoles|miercoles|mié|mie|jueves|jue|viernes|vie|sábado|sabado|sáb|sab|domingo|dom';
const DAYS = {
  lunes: 1, lun: 1, martes: 2, mar: 2, miércoles: 3, miercoles: 3, mié: 3, mie: 3,
  jueves: 4, jue: 4, viernes: 5, vie: 5, sábado: 6, sabado: 6, sáb: 6, sab: 6, domingo: 7, dom: 7
};
function parsearHorario(text) {
  const value = String(text).toLowerCase();
  const timeMatch = value.match(/(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})/);
  if (!timeMatch) return null;
  const header = value.slice(0, timeMatch.index);
  const names = [...header.matchAll(new RegExp(`\\b(${DAY_PATTERN})\\b`, 'g'))].map(match => match[1]);
  if (!names.length) return null;
  let days = [...new Set(names.map(name => DAYS[name]))];
  if (names.length >= 2 && /\ba\s+$/.test(header.slice(header.indexOf(names[0]) + names[0].length, header.lastIndexOf(names[1])))) {
    const first = DAYS[names[0]], last = DAYS[names[1]];
    days = Array.from({ length: Math.abs(last - first) + 1 }, (_, i) => Math.min(first, last) + i);
  }
  const toMinutes = (time) => { const [h, m] = time.split(':').map(Number); if (h > 23 || m > 59) return NaN; return h * 60 + m; };
  const start = toMinutes(timeMatch[1]), end = toMinutes(timeMatch[2]);
  if (!Number.isFinite(start) || !Number.isFinite(end) || start >= end) return null;
  return { days, start, end };
}
function horariosChocan(left, right) {
  const a = (left || []).map(parsearHorario);
  const b = (right || []).map(parsearHorario);
  return a.some(x => x && b.some(y => y && x.days.some(day => y.days.includes(day)) && x.start < y.end && y.start < x.end));
}
module.exports = { parsearHorario, horariosChocan };
