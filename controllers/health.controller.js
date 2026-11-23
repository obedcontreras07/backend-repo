function verificar(req, res) {
  return res.status(200).json({ success: true, message: 'API disponible', timestamp: new Date().toISOString() });
}

module.exports = { verificar };
