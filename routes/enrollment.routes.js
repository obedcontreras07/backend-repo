const express = require('express');
const enrollmentController = require('../controllers/enrollment.controller');
const verificarToken = require('../middlewares/auth.middleware');
const requiereEstudiante = require('../middlewares/student.middleware');

const router = express.Router();
router.use(verificarToken, requiereEstudiante);
router.post('/', enrollmentController.confirmar);
router.get('/me', enrollmentController.miMatricula);
router.get('/history', enrollmentController.historial);
router.post('/:id/withdraw', enrollmentController.retirar);
router.get('/:id/receipt', enrollmentController.comprobante);
module.exports = router;
