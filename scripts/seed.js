require('dotenv').config();

const mongoose = require('mongoose');
const Section = require('../models/Section');
const Subject = require('../models/Subject');
const User = require('../models/User');
const Period = require('../models/Period');
const Enrollment = require('../models/Enrollment');
const bcrypt = require('bcryptjs');

const catalog = [
  { code: 'INF-310', name: 'Programación Web', credits: 4, teacherName: 'Ing. Carlos Mendoza', schedule: ['Lunes 08:00 - 09:30', 'Miércoles 08:00 - 09:30'], classroom: 'Lab 1', capacity: 30 },
  { code: 'INF-320', name: 'Base de Datos II', credits: 4, teacherName: 'Lic. María Flores', schedule: ['Martes 10:00 - 11:30', 'Jueves 10:00 - 11:30'], classroom: 'Lab 2', capacity: 25 },
  { code: 'INF-330', name: 'Ingeniería de Software', credits: 4, teacherName: 'Dr. Roberto Santos', schedule: ['Jueves 13:00 - 14:30', 'Viernes 13:00 - 14:30'], classroom: 'Aula 204', capacity: 30 },
  { code: 'MAT-210', name: 'Cálculo Avanzado', credits: 3, teacherName: 'MSc. Elena Paredes', schedule: ['Lunes a Jueves 07:00 - 08:00'], classroom: 'Aula 101', capacity: 35 },
  { code: 'HUM-102', name: 'Ética Profesional', credits: 2, teacherName: 'Lic. Juan Gómez', schedule: ['Viernes 09:00 - 11:00'], classroom: 'Aula 105', capacity: 40 }
];

async function cargarCatalogo() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Section.syncIndexes();
    const accountNumber = process.env.ADMIN_ACCOUNT_NUMBER || 'admin';
    const password = process.env.ADMIN_PASSWORD || 'Admin123!';
    const periodCode = process.env.ACADEMIC_PERIOD || 'II-2026';
    const period = await Period.findOneAndUpdate({ code: periodCode }, { $setOnInsert: { code: periodCode, status: 'open', maxCredits: Number(process.env.MAX_CREDITS) || 18 } }, { upsert: true, returnDocument: 'after' });
    await User.findOneAndUpdate({ accountNumber }, {
      firstName: 'Administrador', lastName: 'Académico', email: process.env.ADMIN_EMAIL || 'admin@unah.test',
      accountNumber, career: 'Administración Académica', role: 'admin', passwordHash: await bcrypt.hash(password, 12)
    }, { upsert: true, runValidators: true });
    const studentAccount = process.env.STUDENT_ACCOUNT_NUMBER || '20260000000';
    const studentPassword = process.env.STUDENT_PASSWORD || 'Estudiante123!';
    await User.findOneAndUpdate({ accountNumber: studentAccount }, {
      firstName: 'Estudiante', lastName: 'Demostración', email: process.env.STUDENT_EMAIL || 'estudiante@unah.test',
      accountNumber: studentAccount, career: 'Ingeniería en Sistemas', role: 'student', passwordHash: await bcrypt.hash(studentPassword, 12)
    }, { upsert: true, runValidators: true });
    for (const item of catalog) {
      const { teacherName, schedule, classroom, capacity, ...subjectData } = item;
      const subject = await Subject.findOneAndUpdate(
        { code: item.code }, { $set: subjectData, $setOnInsert: { status: 'active' } }, { returnDocument: 'after', upsert: true, runValidators: true }
      );
      await Section.findOneAndUpdate(
        { subject: subject._id, sectionCode: 'A' },
        { $set: { subject: subject._id, period: period._id, sectionCode: 'A', teacherName, schedule, classroom, capacity, status: 'active' }, $setOnInsert: { enrolledCount: 0 } },
        { upsert: true, returnDocument: 'after', runValidators: true }
      );
    }
    const sectionCounts = await Enrollment.aggregate([{ $unwind: '$sections' }, { $group: { _id: '$sections', count: { $sum: 1 } } }]);
    await Section.updateMany({}, { $set: { enrolledCount: 0 } });
    for (const row of sectionCounts) await Section.updateOne({ _id: row._id }, { $set: { enrolledCount: row.count } });
    console.log(`${catalog.length} asignaturas y secciones cargadas para ${periodCode}. Admin: ${accountNumber} / ${password}. Estudiante: ${studentAccount} / ${studentPassword}`);
  } catch (error) {
    console.error('No se pudo cargar el catálogo:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

cargarCatalogo();
