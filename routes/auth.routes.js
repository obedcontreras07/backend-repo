const express = require('express');
const authController = require('../controllers/auth.controller');
const auth = require('../middlewares/auth.middleware');

const router = express.Router();
router.post('/register', authController.registrar);
router.post('/login', authController.login);
router.get('/me', auth, authController.me);
router.patch('/me', auth, authController.actualizarPerfil);
module.exports = router;
