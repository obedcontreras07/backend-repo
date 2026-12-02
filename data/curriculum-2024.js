// Plan de estudios de Ingeniería en Sistemas, revisión marzo 2024.
// Los códigos ELEC/OPT son identificadores internos para las franjas sin código en el trifolio.
module.exports = [
  { code:'IS-110', name:'Introducción a la Ingeniería en Sistemas', credits:3, term:1 },
  { code:'MM-110', name:'Matemática I', credits:5, term:1 },
  { code:'MM-111', name:'Geometría y Trigonometría', credits:5, term:1 },
  { code:'SC-101', name:'Sociología', credits:4, term:1 },

  { code:'MM-211', name:'Vectores y Matrices', credits:3, term:2, prerequisites:['MM-110'] },
  { code:'IN-101', name:'Inglés I', credits:4, term:2 },
  { code:'MM-201', name:'Cálculo I', credits:5, term:2, prerequisites:['MM-110','MM-111'] },
  { code:'ELEC-DEP-2024', name:'Electiva: Campo de los Deportes', credits:3, term:2, elective:true },

  { code:'MM-202', name:'Cálculo II', credits:5, term:3, prerequisites:['MM-201'] },
  { code:'IN-102', name:'Inglés II', credits:4, term:3, prerequisites:['IN-101'] },
  { code:'MM-314', name:'Programación I', credits:3, term:3, prerequisites:['MM-110','IS-110'] },
  { code:'EG-011', name:'Español General', credits:4, term:3 },

  { code:'FS-100', name:'Física I', credits:5, term:4, prerequisites:['MM-201','MM-211'] },
  { code:'MM-411', name:'Ecuaciones Diferenciales', credits:3, term:4, prerequisites:['MM-202'] },
  { code:'IS-210', name:'Programación II', credits:4, term:4, prerequisites:['MM-314'] },
  { code:'FF-101', name:'Filosofía', credits:4, term:4 },

  { code:'IN-103', name:'Inglés III', credits:4, term:5, prerequisites:['IN-102'] },
  { code:'DQ-101', name:'Dibujo I', credits:2, term:5, prerequisites:['MM-211'] },
  { code:'FS-200', name:'Física II', credits:5, term:5, prerequisites:['FS-100'] },
  { code:'IS-311', name:'Circuitos Eléctricos para Ingeniería en Sistemas', credits:3, term:5, prerequisites:['MM-411','FS-100'] },

  { code:'MM-420', name:'Matemática Discreta', credits:4, term:6, prerequisites:['MM-314','FF-101'] },
  { code:'DQ-102', name:'Dibujo II', credits:2, term:6, prerequisites:['DQ-101'] },
  { code:'MM-401', name:'Estadística', credits:3, term:6, prerequisites:['MM-202'] },
  { code:'IS-310', name:'Algoritmos y Estructura de Datos', credits:4, term:6, prerequisites:['IS-210'] },

  { code:'IS-410', name:'Programación Orientada a Objetos', credits:5, term:7, prerequisites:['IS-310'] },
  { code:'IS-411', name:'Electrónica para Ingeniería en Sistemas', credits:3, term:7, prerequisites:['IS-311'] },
  { code:'IS-412', name:'Sistemas Operativos I', credits:4, term:7, prerequisites:['IS-310','MM-420'] },
  { code:'ELEC-CIEN-2024', name:'Electiva: Campo de las Ciencias Naturales', credits:3, term:7, elective:true },

  { code:'IS-501', name:'Base de Datos I', credits:5, term:8, prerequisites:['MM-401','IS-410'] },
  { code:'HH-101', name:'Historia de Honduras', credits:4, term:8 },
  { code:'IS-510', name:'Instalaciones Eléctricas', credits:3, term:8, prerequisites:['IS-311'] },
  { code:'IS-511', name:'Redes de Datos I', credits:4, term:8, prerequisites:['IS-411'] },

  { code:'IS-512', name:'Sistemas Operativos II', credits:5, term:9, prerequisites:['IS-412'] },
  { code:'IS-601', name:'Base de Datos II', credits:4, term:9, prerequisites:['IS-501'] },
  { code:'IS-603', name:'Arquitectura de Computadoras', credits:4, term:9, prerequisites:['IS-511'] },
  { code:'IS-513', name:'Lenguajes de Programación', credits:4, term:9, prerequisites:['IS-410'] },

  { code:'IS-611', name:'Redes de Datos II', credits:4, term:10, prerequisites:['IS-511'] },
  { code:'IS-711', name:'Diseño Digital', credits:4, term:10, prerequisites:['IS-603'] },
  { code:'IS-602', name:'Sistemas de Información', credits:4, term:10, prerequisites:['IS-513'] },
  { code:'ELEC-HUM-2024', name:'Electiva: Campo de las Humanidades', credits:3, term:10, elective:true },

  { code:'IS-811', name:'Seguridad Informática', credits:4, term:11, prerequisites:['IS-711','IS-512'] },
  { code:'IS-720', name:'Administración I', credits:4, term:11, prerequisites:['MM-420'] },
  { code:'IS-702', name:'Análisis y Diseño de Sistemas', credits:4, term:11, prerequisites:['IS-602'] },
  { code:'OPT-I-2024', name:'Optativa I', credits:3, term:11, elective:true, requirementsNote:'Ver requisito específico de la optativa en el plan oficial.' },

  { code:'IS-721', name:'Contabilidad I', credits:4, term:12, prerequisites:['IS-720'] },
  { code:'IS-903', name:'Auditoría Informática', credits:3, term:12, prerequisites:['IS-811'] },
  { code:'IS-701', name:'Inteligencia Artificial', credits:4, term:12, requirementsNote:'El trifolio escribe IS-601/IS-602; el sistema conserva la barra como alternativa.', prerequisiteGroups:[['IS-601','IS-602']] },
  { code:'IS-802', name:'Ingeniería del Software', credits:4, term:12, prerequisites:['IS-702'] },

  { code:'IS-820', name:'Finanzas Administrativas', credits:4, term:13, prerequisites:['IS-721'] },
  { code:'IS-902', name:'Industria del Software', credits:4, term:13, prerequisites:['IS-802'] },
  { code:'IS-904', name:'Gerencia Informática', credits:4, term:13, prerequisites:['IS-811'] },
  { code:'OPT-II-2024', name:'Optativa II', credits:3, term:13, elective:true, requirementsNote:'Ver requisito específico de la optativa en el plan oficial.' },

  { code:'IS-906', name:'Tópicos Especiales y Avanzados', credits:3, term:14, prerequisites:['IS-904'] },
  { code:'IS-905', name:'Economía Digital', credits:5, term:14, prerequisites:['IS-820'] },
  { code:'OPT-III-2024', name:'Optativa III', credits:3, term:14, elective:true, requirementsNote:'Ver requisito específico de la optativa en el plan oficial.' },
  { code:'IS-115', name:'Seminario de Investigación', credits:4, term:14, requirementsNote:'El trifolio remite a los requisitos específicos del seminario.' },

  { code:'IS-910', name:'Teoría de la Simulación', credits:3, term:15, prerequisites:['IS-904'] },
  { code:'IS-911', name:'Microprocesadores', credits:3, term:15, prerequisites:['IS-603'] },
  { code:'IS-914', name:'Liderazgo para el Cambio', credits:3, term:15, prerequisites:['IS-820'] },
  { code:'IS-912', name:'Sistemas Expertos', credits:3, term:15, prerequisites:['IS-701'] },
  { code:'IS-913', name:'Diseño de Compiladores', credits:3, term:15, prerequisites:['IS-603'] }
];
