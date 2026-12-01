function requiereAdmin(req, res, next) {
  if (req.user?.role !== 'admin') return res.status(403).json({ success: false, message: 'Acceso restringido a administradores' });
  return next();
}
module.exports = requiereAdmin;
