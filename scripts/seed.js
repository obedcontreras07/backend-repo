require('dotenv').config();

const mongoose = require('mongoose');
const Section = require('../models/Section');
const Subject = require('../models/Subject');
const User = require('../models/User');
const bcrypt = require('bcryptjs');

const catalog = [
  { code: 'INF-310', name: 'Programación Web', credits: 4, teacherName: 'Ing. Carlos Mendoza', schedule: ['Lunes 08:00 - 09:30', 'Miércoles 08:00 - 09:30'], enrolledCount: 18, capacity: 30 },
  { code: 'INF-320', name: 'Base de Datos II', credits: 4, teacherName: 'Lic. María Flores', schedule: ['Martes 10:00 - 11:30', 'Jueves 10:00 - 11:30'], enrolledCount: 22, capacity: 25 },
  { code: 'INF-330', name: 'Ingeniería de Software', credits: 4, teacherName: 'Dr. Roberto Santos', schedule: ['Jueves 13:00 - 14:30', 'Viernes 13:00 - 14:30'], enrolledCount: 15, capacity: 30 },
  { code: 'MAT-210', name: 'Cálculo Avanzado', credits: 3, teacherName: 'MSc. Elena Paredes', schedule: ['Lunes a Jueves 07:00 - 08:00'], enrolledCount: 25, capacity: 35 },
  { code: 'HUM-102', name: 'Ética Profesional', credits: 2, teacherName: 'Lic. Juan Gómez', schedule: ['Viernes 09:00 - 11:00'], enrolledCount: 30, capacity: 40 }
];

async function cargarCatalogo() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const accountNumber = process.env.ADMIN_ACCOUNT_NUMBER || 'admin';
    const password = process.env.ADMIN_PASSWORD || 'Admin123!';
    await User.findOneAndUpdate({ accountNumber }, {
      firstName: 'Administrador', lastName: 'Académico', email: process.env.ADMIN_EMAIL || 'admin@unah.test',
      accountNumber, career: 'Administración Académica', role: 'admin', passwordHash: await bcrypt.hash(password, 12)
    }, { upsert: true, runValidators: true });
    for (const item of catalog) {
      const { teacherName, schedule, enrolledCount, capacity, ...subjectData } = item;
      const subject = await Subject.findOneAndUpdate(
        { code: item.code }, subjectData, { new: true, upsert: true, runValidators: true }
      );
      await Section.findOneAndUpdate(
        { subject: subject._id, sectionCode: 'A' },
        { subject: subject._id, sectionCode: 'A', teacherName, schedule, enrolledCount, capacity, status: 'active' },
        { upsert: true, runValidators: true }
      );
    }
    console.log(`${catalog.length} asignaturas y secciones cargadas. Admin de prueba: ${accountNumber} / ${password}`);
  } catch (error) {
    console.error('No se pudo cargar el catálogo:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

cargarCatalogo();
