const jwt = require('jsonwebtoken');

function verificarToken(req, res, next) {
  const authorization = req.header('Authorization');
  const token = authorization && authorization.startsWith('Bearer ') ? authorization.slice(7) : null;
  if (!token) return res.status(401).json({ success: false, message: 'Token no proporcionado' });

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    return next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Token inválido o vencido' });
  }
}

module.exports = verificarToken;
