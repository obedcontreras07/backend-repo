const authService = require('../services/auth.service');

async function registrar(req, res) {
  try {
    const user = await authService.registrarUsuario(req.body);
    return res.status(201).json({ success: true, message: 'Usuario registrado correctamente', user });
  } catch (error) {
    return res.status(error.status || 500).json({ success: false, message: error.status ? error.message : 'Error al registrar el usuario' });
  }
}

async function login(req, res) {
  try {
    const { accountNumber, password } = req.body;
    const data = await authService.iniciarSesion(accountNumber, password);
    return res.status(200).json({ success: true, ...data });
  } catch (error) {
    return res.status(error.status || 500).json({ success: false, message: error.status ? error.message : 'Error al iniciar sesión' });
  }
}

module.exports = { registrar, login };
