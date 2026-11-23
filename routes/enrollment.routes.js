const express = require('express');
const enrollmentController = require('../controllers/enrollment.controller');
const verificarToken = require('../middlewares/auth.middleware');

const router = express.Router();
router.post('/', verificarToken, enrollmentController.confirmar);
module.exports = router;
