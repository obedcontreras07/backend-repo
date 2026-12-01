require('dotenv').config();

const cors = require('cors');
const express = require('express');
const authRoutes = require('./routes/auth.routes');
const adminRoutes = require('./routes/admin.routes');
const enrollmentRoutes = require('./routes/enrollment.routes');
const healthRoutes = require('./routes/health.routes');
const sectionRoutes = require('./routes/section.routes');
const subjectRoutes = require('./routes/subject.routes');

const app = express();
const allowedOrigins = (process.env.FRONTEND_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',').map((origin) => origin.trim());

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/subjects', subjectRoutes);
app.use('/api/sections', sectionRoutes);
app.use('/api/enroll', enrollmentRoutes);

app.use((req, res) => res.status(404).json({ success: false, message: 'Ruta no encontrada' }));
app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ success: false, message: 'Error interno del servidor' });
});

module.exports = app;
