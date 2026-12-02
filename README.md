# Backend Sistema Registro UNAH

API REST para el Sistema Integral de Matrícula Universitaria. Usa Node.js, Express y MongoDB/Mongoose y separa rutas, controladores, servicios, modelos y middleware.

## Inicio local

1. Instala dependencias: `npm install`.
2. Copia `.env.example` a `.env` y configura `MONGO_URI` y un `JWT_SECRET` aleatorio.
3. Carga los datos ficticios: `npm run seed`.
4. Inicia el servidor: `npm run dev`.

La API queda en `http://localhost:3000`; `GET /api/health` confirma que el servidor está activo y `GET /api/subjects` permite consultar el catálogo. El seed crea un período activo configurable (`ACADEMIC_PERIOD`, por defecto `II-2026`), un administrador y un estudiante de demostración. Puedes reemplazar las credenciales de demostración mediante las variables `ADMIN_*` y `STUDENT_*` del archivo `.env`; el seed no imprime contraseñas.

El seed es repetible: conserva las matrículas existentes y recalcula los cupos ocupados desde los documentos de matrícula. No uses datos personales reales.

El catálogo curricular se basa únicamente en el plan 2024 entregado para este proyecto. `data/curriculum-2024.js` conserva código, nombre, créditos, período sugerido y prerrequisitos; crea cinco secciones con horario ficticio para demostración. Los códigos `ELEC-*` y `OPT-*-2024` identifican internamente los espacios electivos/optativos que el trifolio no codifica. El documento declara 56 asignaturas y 215 UV, pero las filas visibles transcritas producen 61 registros incluyendo seis espacios optativos/electivos y 229 UV; se conserva la información por fila y esa diferencia debe confirmarse con la versión oficial antes de usarla fuera de la demostración.

## Rutas

Todas las respuestas incluyen `success`; las colecciones devuelven `{ success, total, data }`. Las rutas privadas reciben `Authorization: Bearer <token>`.

| Método y ruta | Uso | Acceso |
| --- | --- | --- |
| `POST /api/auth/register` | Crear cuenta de estudiante | Público |
| `POST /api/auth/login` | Iniciar sesión por número de cuenta y contraseña | Público |
| `GET /api/auth/me` | Consultar el perfil autenticado | Autenticado |
| `PATCH /api/auth/me` | Actualizar nombre, apellidos, correo o carrera | Autenticado |
| `GET /api/subjects?q=<texto>` | Buscar asignaturas por código o nombre | Público |
| `GET /api/sections?subjectId=<id>&q=<texto>&available=true` | Consultar secciones, cupos, aula, docente y horarios | Público |
| `POST /api/enroll` o `POST /api/enrollments` | Confirmar matrícula con `{ "period": "II-2026", "sectionIds": ["..."] }` | Estudiante |
| `GET /api/enroll/me?period=II-2026` | Consultar matrícula propia | Estudiante |
| `GET /api/enroll/history` | Consultar matrículas y movimientos de retiro | Estudiante |
| `POST /api/enroll/:id/withdraw` | Retirar una sección con `{ "sectionId": "...", "reason": "..." }` | Estudiante propietario |
| `GET /api/enroll/:id/receipt` | Consultar comprobante actualizado | Estudiante propietario |
| `GET /api/admin/subjects?all=true` | Listar asignaturas, incluidas inactivas | Administrador |
| `POST /api/admin/subjects`, `PUT /api/admin/subjects/:id` | Crear o actualizar asignaturas (incluye prerrequisitos) | Administrador |
| `PATCH /api/admin/subjects/:id/deactivate` | Desactivar asignatura sin borrarla del historial | Administrador |
| `GET /api/admin/sections?all=true`, `POST /api/admin/sections`, `PUT /api/admin/sections/:id` | Consultar, crear o actualizar secciones | Administrador |
| `PATCH /api/admin/sections/:id/deactivate` | Desactivar sección | Administrador |
| `GET /api/admin/periods`, `PUT /api/admin/period` | Consultar y abrir/cerrar período con fechas y máximo de créditos | Administrador |
| `GET /api/admin/students`, `GET /api/admin/enrollments?period=II-2026` | Consultar estudiantes y matrículas | Administrador |
| `PUT /api/admin/students/:id/completed-subjects` | Registrar asignaturas aprobadas `{ "subjectIds": ["..."] }` para validar prerrequisitos | Administrador |
| `GET /api/admin/reports/sections`, `GET /api/admin/reports/demand` | Reportes de ocupación y demanda | Administrador |

Al abrir un período se puede enviar:

```json
{
  "code": "II-2026",
  "status": "open",
  "enrollmentStart": "2026-11-01T00:00:00.000Z",
  "enrollmentEnd": "2026-12-15T23:59:59.000Z",
  "withdrawalDeadline": "2026-12-20T23:59:59.000Z",
  "maxCredits": 18
}
```

Solo puede haber un período abierto. Si las fechas de matrícula o retiro no se envían, esas ventanas no se restringen por fecha. Las secciones se vinculan al período con su `period` (id de MongoDB); campos relevantes: `subject`, `sectionCode`, `teacherName`, `schedule`, `classroom`, `capacity` y `status`.

## Reglas académicas del servidor

La confirmación comprueba que el período esté abierto y dentro de fechas, que las secciones y asignaturas estén activas y pertenezcan al período, que haya cupo, que no se repitan asignaturas, que no se exceda `maxCredits` y que no haya choques de horario. Los horarios deben incluir día y rango, por ejemplo `Lunes 08:00 - 09:30`; se admiten rangos como `Lunes a Jueves 08:00 - 09:00` y varios días. Las operaciones de cupo usan una actualización condicional atómica por sección.

Los prerrequisitos se guardan como `prerequisiteIds` en asignaturas y las aprobadas del estudiante como `completedSubjects`; el segundo campo solo lo cambia un administrador. El retiro conserva el evento, recalcula el estado y libera un cupo únicamente antes de `withdrawalDeadline`. El comprobante calcula créditos y secciones desde los datos vigentes.

Las cuentas registradas públicamente siempre reciben rol `student`. No se aceptan roles enviados desde el cliente. Un estudiante recibe HTTP 403 en rutas admin y solo puede consultar o cambiar su propia matrícula. Las contraseñas se guardan con bcrypt.

## Variables de entorno

Consulta `.env.example`. `FRONTEND_ORIGIN` admite una lista separada por comas. El archivo `.env` no se versiona.

## Colección Postman

Importa `postman/Registro_UNAH.postman_collection.json` y, opcionalmente, `postman/Registro_UNAH_Local.postman_environment.json.example`. El entorno de ejemplo contiene campos de usuario, contraseña y token vacíos: complétalos únicamente en tu Postman local. No guardes credenciales reales en la colección ni subas un entorno ya configurado al repositorio. Las peticiones no incluyen scripts de pruebas automatizadas.
