require('dotenv').config();

const cors = require('cors');
const express = require('express');
const authRoutes = require('./routes/auth.routes');
const adminRoutes = require('./routes/admin.routes');
const enrollmentRoutes = require('./routes/enrollment.routes');
const healthRoutes = require('./routes/health.routes');
const periodRoutes = require('./routes/period.routes');
const sectionRoutes = require('./routes/section.routes');
const subjectRoutes = require('./routes/subject.routes');

const app = express();
app.get('/', (req, res) => res.json({
  success: true,
  message: 'API Sistema Registro UNAH disponible',
  health: '/api/health'
}));
const allowedOrigins = (process.env.FRONTEND_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',').map((origin) => origin.trim());

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/subjects', subjectRoutes);
app.use('/api/sections', sectionRoutes);
app.use('/api/periods', periodRoutes);
app.use('/api/enroll', enrollmentRoutes);
app.use('/api/enrollments', enrollmentRoutes);

app.use((req, res) => res.status(404).json({ success: false, message: 'Ruta no encontrada' }));
app.use((error, req, res, next) => {
  console.error(error);
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) return res.status(400).json({ success: false, message: 'El cuerpo JSON de la solicitud no es válido' });
  if (error.name === 'ValidationError' || error.name === 'CastError') return res.status(400).json({ success: false, message: 'Los datos enviados no son válidos' });
  return res.status(500).json({ success: false, message: 'Error interno del servidor' });
});

module.exports = app;
