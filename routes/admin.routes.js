const router = require('express').Router();
const auth = require('../middlewares/auth.middleware');
const admin = require('../middlewares/admin.middleware');
const c = require('../controllers/admin.controller');
router.use(auth, admin);
router.get('/subjects', c.listarAsignaturas); router.post('/subjects', c.crearAsignatura); router.put('/subjects/:id', c.editarAsignatura); router.patch('/subjects/:id/deactivate', c.desactivarAsignatura);
router.get('/sections', c.listarSecciones); router.post('/sections', c.crearSeccion); router.put('/sections/:id', c.editarSeccion); router.patch('/sections/:id/deactivate', c.desactivarSeccion);
router.get('/occupancy', c.ocupacion); router.put('/period', c.periodo);
module.exports = router;
