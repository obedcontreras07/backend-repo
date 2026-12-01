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

async function me(req, res) {
  try { return res.json({ success: true, user: await authService.obtenerUsuario(req.user.sub) }); }
  catch (error) { return res.status(error.status || 500).json({ success: false, message: error.status ? error.message : 'Error al consultar el perfil' }); }
}

async function actualizarPerfil(req, res) {
  try { return res.json({ success: true, user: await authService.actualizarPerfil(req.user.sub, req.body) }); }
  catch (error) { const status = error.status || (error.code === 11000 ? 409 : 500); return res.status(status).json({ success: false, message: status === 500 ? 'Error al actualizar el perfil' : (error.message || 'El correo ya está registrado') }); }
}

module.exports = { registrar, login, me, actualizarPerfil };
