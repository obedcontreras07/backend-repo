const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

function usuarioPublico(user) {
  return {
    id: user._id,
    firstName: user.firstName,
    lastName: user.lastName,
    name: `${user.firstName} ${user.lastName}`,
    email: user.email,
    accountNumber: user.accountNumber,
    career: user.career,
    role: user.role
  };
}

async function registrarUsuario(datos) {
  const { firstName, lastName, email, accountNumber, career, password } = datos;
  if (![firstName, lastName, email, accountNumber, career, password].every((value) => typeof value === 'string' && value.trim())) {
    const error = new Error('Todos los campos son obligatorios');
    error.status = 400;
    throw error;
  }

  const existe = await User.findOne({ $or: [{ email: email.trim().toLowerCase() }, { accountNumber: accountNumber.trim() }] });
  if (existe) {
    const error = new Error('El correo o número de cuenta ya está registrado');
    error.status = 409;
    throw error;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ firstName, lastName, email, accountNumber, career, passwordHash });
  return usuarioPublico(user);
}

async function iniciarSesion(accountNumber, password) {
  const user = await User.findOne({ accountNumber: String(accountNumber || '').trim() }).select('+passwordHash');
  const coincide = user && typeof password === 'string' && await bcrypt.compare(password, user.passwordHash);
  if (!coincide) {
    const error = new Error('Número de cuenta o contraseña incorrectos');
    error.status = 401;
    throw error;
  }

  const token = jwt.sign(
    { sub: user._id.toString(), accountNumber: user.accountNumber, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );
  return { token, user: usuarioPublico(user) };
}

module.exports = { registrarUsuario, iniciarSesion };
