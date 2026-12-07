require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Section = require('../models/Section');
const Subject = require('../models/Subject');
const User = require('../models/User');
const Period = require('../models/Period');
const Enrollment = require('../models/Enrollment');
const curriculum = require('../data/curriculum-2024');

const demoSections = [
  { subjectCode: 'IS-110', schedule: ['Lunes 08:00 - 09:30'], classroom: 'Aula de demostración' },
  { subjectCode: 'MM-110', schedule: ['Martes 08:00 - 09:30'], classroom: 'Aula de demostración' },
  { subjectCode: 'IN-101', schedule: ['Miércoles 08:00 - 09:30'], classroom: 'Aula de demostración' },
  { subjectCode: 'SC-101', schedule: ['Jueves 08:00 - 09:30'], classroom: 'Aula de demostración' },
  { subjectCode: 'EG-011', schedule: ['Viernes 08:00 - 09:30'], classroom: 'Aula de demostración' }
];

async function cargarCatalogo() {
  try {
    const missingCodes = curriculum.flatMap(course => [
      ...(course.prerequisites || []),
      ...(course.prerequisiteGroups || []).flat()
    ]).filter(code => !curriculum.some(course => course.code === code));
    if (missingCodes.length) throw new Error(`El plan contiene prerrequisitos sin asignatura: ${[...new Set(missingCodes)].join(', ')}`);

    await mongoose.connect(process.env.MONGO_URI);
    await Section.syncIndexes();
    const accountNumber = process.env.ADMIN_ACCOUNT_NUMBER || 'admin';
    const password = process.env.ADMIN_PASSWORD || 'Admin123!';
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@unah.test';
    const periodCode = process.env.ACADEMIC_PERIOD || 'II-2026';
    const studentAccount = process.env.STUDENT_ACCOUNT_NUMBER || '20260000000';
    const studentPassword = process.env.STUDENT_PASSWORD || 'Estudiante123!';
    const studentEmail = process.env.STUDENT_EMAIL || 'estudiante@unah.test';

    const period = await Period.findOneAndUpdate(
      { code: periodCode },
      { $setOnInsert: { code: periodCode, status: 'open', maxCredits: Number(process.env.MAX_CREDITS) || 18 } },
      { upsert: true, returnDocument: 'after' }
    );
    await User.findOneAndUpdate({ accountNumber }, {
      firstName: 'Administrador', lastName: 'Académico', email: adminEmail,
      accountNumber, career: 'Ingeniería en Sistemas', role: 'admin', passwordHash: await bcrypt.hash(password, 12)
    }, { upsert: true, runValidators: true });
    await User.findOneAndUpdate({ accountNumber: studentAccount }, {
      firstName: 'Estudiante', lastName: 'Demostración', email: studentEmail,
      accountNumber: studentAccount, career: 'Ingeniería en Sistemas', role: 'student', passwordHash: await bcrypt.hash(studentPassword, 12)
    }, { upsert: true, runValidators: true });

    const codes = curriculum.map(course => course.code);
    const oldSubjects = await Subject.find({ code: { $nin: codes } }).select('_id');
    if (oldSubjects.length) await Section.updateMany({ subject: { $in: oldSubjects.map(s => s._id) } }, { status: 'inactive' });
    await Subject.updateMany({ code: { $nin: codes } }, { status: 'inactive' });

    const subjectsByCode = {};
    for (const course of curriculum) {
      subjectsByCode[course.code] = await Subject.findOneAndUpdate(
        { code: course.code },
        { $set: {
          code: course.code, name: course.name, credits: course.credits,
          curriculumPeriod: course.term, description: '', prerequisiteIds: [], prerequisiteGroups: [],
          requirementsNote: course.requirementsNote || '', isElective: Boolean(course.elective), status: 'active'
        } },
        { upsert: true, returnDocument: 'after', runValidators: true }
      );
    }
    for (const course of curriculum) {
      const prerequisiteIds = (course.prerequisites || []).map(code => subjectsByCode[code]._id);
      const prerequisiteGroups = (course.prerequisiteGroups || []).map(group => group.map(code => subjectsByCode[code]._id));
      await Subject.updateOne({ _id: subjectsByCode[course.code]._id }, { $set: { prerequisiteIds, prerequisiteGroups } });
    }

    const demoSubjectIds = demoSections.map(section => subjectsByCode[section.subjectCode]._id);
    await Section.updateMany({ subject: { $nin: demoSubjectIds } }, { status: 'inactive' });
    for (const item of demoSections) {
      const subject = subjectsByCode[item.subjectCode];
      const currentSection = await Section.findOne({ subject: subject._id, period: period._id, sectionCode: 'A' });
      if (currentSection?.cancelledAt) continue;
      await Section.findOneAndUpdate(
        { subject: subject._id, period: period._id, sectionCode: 'A' },
        { $set: {
          subject: subject._id, period: period._id, sectionCode: 'A',
          teacherName: 'Docente de demostración', schedule: item.schedule,
          classroom: item.classroom, capacity: 30, status: 'active'
        }, $setOnInsert: { enrolledCount: 0 } },
        { upsert: true, returnDocument: 'after', runValidators: true }
      );
    }

    const sectionCounts = await Enrollment.aggregate([{ $unwind: '$sections' }, { $group: { _id: '$sections', count: { $sum: 1 } } }]);
    await Section.updateMany({}, { $set: { enrolledCount: 0 } });
    for (const row of sectionCounts) await Section.updateOne({ _id: row._id }, { $set: { enrolledCount: row.count } });

    const electives = curriculum.filter(course => course.elective).length;
    const credits = curriculum.reduce((sum, course) => sum + course.credits, 0);
    console.log(`Plan 2024 cargado: ${curriculum.length} registros curriculares (${electives} espacios electivos), ${credits} UV en las filas importadas y ${demoSections.length} secciones demostrativas para ${periodCode}.`);
    console.log('Cuentas de demostración creadas/actualizadas; las credenciales no se muestran.');
  } catch (error) {
    console.error('No se pudo cargar el plan de estudios:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

cargarCatalogo();
