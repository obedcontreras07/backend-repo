function requiereEstudiante(req, res, next) {
  if (req.user?.role !== 'student') return res.status(403).json({ success: false, message: 'Esta operación es exclusiva para estudiantes' });
  return next();
}
module.exports = requiereEstudiante;
