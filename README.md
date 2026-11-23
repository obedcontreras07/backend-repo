# Backend Sistema Registro UNAH

API REST en Node.js, Express y MongoDB/Mongoose. El código separa configuración, rutas, controladores, servicios, modelos y middleware siguiendo la estructura del backend de referencia.

## Inicio local

1. Instala dependencias: `npm install`.
2. Copia `.env.example` a `.env` y configura `MONGO_URI` y un `JWT_SECRET` propio.
3. Carga el catálogo de demostración: `npm run seed`.
4. Inicia el servidor: `npm run dev`.

La API queda en `http://localhost:3000`; el endpoint de estado es `GET /api/health`.

El catálogo cargado por `seed` usa datos de demostración que están en el frontend actual. Se puede volver a ejecutar para actualizar esos registros.

## Contrato inicial

Todas las rutas usan el prefijo `/api`. Las respuestas incluyen `success`; las listas devuelven `{ success, total, data }`.

| Método y ruta | Uso | Acceso |
| --- | --- | --- |
| `POST /api/auth/register` | Crear cuenta de estudiante | Público |
| `POST /api/auth/login` | Iniciar sesión con cuenta y contraseña | Público |
| `GET /api/subjects` | Listar asignaturas | Público |
| `GET /api/sections?subjectId=<id>` | Listar secciones activas, opcionalmente por asignatura | Público |
| `POST /api/enroll` | Confirmar matrícula para un período | Token Bearer |

Registro recibe `firstName`, `lastName`, `email`, `accountNumber`, `career` y `password`. Login recibe `accountNumber` y `password`, y responde con `{ success, token, user }`; `user` contiene `name`, `accountNumber` y `career`, además de los datos básicos de perfil. La contraseña se guarda como hash.

Para confirmar matrícula envía `Authorization: Bearer <token>` y un cuerpo como:

```json
{
  "period": "II-2026",
  "sectionIds": ["<id-de-seccion>"]
}
```

El backend valida que las secciones existan, estén activas, tengan cupo y no se repita una asignatura. Cada cuenta puede confirmar una matrícula por período.

## Variables de entorno

Consulta `.env.example`. `FRONTEND_ORIGIN` admite varios orígenes separados por coma; por defecto permite los servidores locales del frontend en el puerto 5173.
