# Backend — API de colaboración

API REST para gestionar usuarios, workspaces, miembros con roles, canales y mensajes de canal. Está construida con Node.js, Express 5 y MongoDB/Mongoose, con autenticación JWT y verificación de email.

> Documento basado en el código actual. No incluye valores reales de `.env` ni secretos.

## Índice

1. [Alcance](#1-alcance)
2. [Tecnologías](#2-tecnologías)
3. [Estructura](#3-estructura)
4. [Configuración y ejecución](#4-configuración-y-ejecución)
5. [Convenciones de la API](#5-convenciones-de-la-api)
6. [Middlewares](#6-middlewares)
7. [Roles y permisos](#7-roles-y-permisos)
8. [Endpoints](#8-endpoints)
9. [Modelo de datos](#9-modelo-de-datos)
10. [Limitaciones y pendientes](#10-limitaciones-y-pendientes)

## 1. Alcance

**Incluye**

- Registro de usuarios y verificación de email.
- Login con JWT, recuperación y restablecimiento de contraseña.
- Consulta de usuarios.
- CRUD de workspaces y listado de memberships del usuario.
- Miembros por workspace con roles `user`, `admin` y `owner`.
- Alta y listado de miembros.
- CRUD de canales.
- Listado y creación de mensajes de canal.
- Autorización por membresía y por rol.
- Borrado en cascada de workspaces y canales.
- Envío de emails transaccionales con Nodemailer.
- Despliegue serverless en Vercel.

**Pendiente o fuera de alcance**

- Mensajes directos: existe el modelo, pero no hay endpoints.
- Tiempo real (WebSockets/SSE).
- Adjuntos en mensajes.
- Actualización, eliminación o cambio de rol de miembros.
- Paginación, filtros y búsqueda.
- Tests automatizados.
- Rate limiting y cabeceras de seguridad.

## 2. Tecnologías

| Tecnología | Uso |
|---|---|
| Node.js | Entorno de ejecución |
| Express 5 | Servidor HTTP, rutas y middlewares |
| MongoDB + Mongoose | Base de datos y modelado |
| JSON Web Token | Autenticación y tokens de verificación/reset |
| bcrypt | Hash de contraseñas |
| Nodemailer | Envío de emails por Gmail |
| CORS | Acceso desde otros orígenes |
| dotenv | Variables de entorno |
| Vercel | Despliegue |

## 3. Estructura

Arquitectura por capas:

```text
Router → Middlewares → Controller → Service → Repository → Model → MongoDB
```

```text
Backend/
├── Docs/
├── src/
│   ├── config/          # Entorno, MongoDB y mailer
│   ├── controllers/     # Capa HTTP
│   ├── middlewares/     # Auth, workspace y errores
│   ├── models/          # Esquemas de Mongoose
│   ├── repositories/    # Acceso a datos
│   ├── routes/          # Definición de endpoints
│   ├── services/        # Lógica de negocio
│   ├── utils/           # bcrypt, errores y templates de email
│   └── main.js          # Punto de entrada
├── .env                 # No se versiona
├── .env.example
├── package.json
└── vercel.json
```

## 4. Configuración y ejecución

### Variables de entorno

Crear `.env` en `Backend` con estas variables. Los ejemplos son placeholders, no credenciales reales.

| Variable | Requerida | Uso | Ejemplo |
|---|---|---|---|
| `PORT` | Sí | Puerto HTTP | `8080` |
| `MONGO_DB_URI` | Sí | URI base de MongoDB, sin base ni barra final | `mongodb+srv://<usuario>:<password>@<cluster>.mongodb.net` |
| `MONGO_DB_NAME` | Sí | Nombre de la base; se concatena a la URI | `utn_backend` |
| `JWT_SECRET_KEY` | Sí | Firma y verificación de JWT | `<cadena_larga_aleatoria>` |
| `GMAIL_USER` | Sí | Cuenta remitente | `tu_cuenta@gmail.com` |
| `GMAIL_PASSWORD` | Sí | App Password de Gmail | `<app_password>` |
| `URL_BACKEND` | Opcional | Definida, pero sin uso directo actual | `http://localhost:8080` |
| `URL_FRONTEND` | Sí para emails | Base de enlaces de verificación/reset | `http://localhost:5173` |

El `.env` está excluido por `.gitignore`. El `.env.example` actual solo contiene `URL_BACKEND` y `URL_FRONTEND`; completar el resto en el `.env` local.

### Instalación y ejecución

```bash
cd Backend
npm install
npm run dev
```

| Script | Descripción |
|---|---|
| `npm run dev` | Inicia con recarga automática (`node --watch`). |
| `npm start` | Inicia el servidor en modo normal. |
| `npm test` | Placeholder; no hay tests. |

### Despliegue

`vercel.json` compila `src/main.js` con `@vercel/node` y redirige todas las rutas a ese archivo. Las variables de entorno se configuran en Vercel. La conexión a MongoDB se resuelve en cada petición mediante un middleware que reutiliza la conexión existente.

## 5. Convenciones de la API

- URL base: `http://localhost:<PORT>/api`.
- Endpoints protegidos: `Authorization: Bearer <auth_token>`.
- El token de sesión expira en **1 hora**.
- CORS habilitado para cualquier origen.

Respuesta exitosa:

```json
{ "ok": true, "status": 200, "message": "...", "data": {} }
```

Error controlado:

```json
{ "ok": false, "status": 400, "message": "..." }
```

Códigos usados: `200` OK, `201` creado, `400` datos/token inválidos, `401` credenciales o token inválido, `403` sin permisos o email no verificado, `404` no encontrado, `500` error inesperado, `503` sin conexión a MongoDB.

## 6. Middlewares

| Middleware | Alcance | Responsabilidad |
|---|---|---|
| `cors()` | Todas las rutas | Permite peticiones desde cualquier origen. |
| `express.json()` | Todas las rutas | Parsea el body JSON en `request.body`. |
| Conexión a MongoDB | Todas las rutas | Ejecuta `connectMongoDB()`; si falla responde `503`. |
| `authMiddleware` | Rutas protegidas | Exige `Authorization: Bearer <token>`, valida el JWT y carga `request.user` (`id`, `name`, `email`). Responde `400` si el header falta o está mal formado y `401` si el token es inválido o expiró. |
| `workspaceMiddleware(valid_roles)` | Rutas con `:workspace_id` | Verifica que el workspace exista (`404`), que el usuario sea miembro (`403`) y, si se indican roles, que su rol esté permitido (`403`). Carga `request.workspace` y `request.membership`. |
| `errorHandlerMiddleware` | Todas las rutas, al final | Centraliza errores. Los controlados (`ServerError`) usan su código; los inesperados devuelven un mensaje genérico. |

`workspaceMiddleware` siempre se usa después de `authMiddleware`.

## 7. Roles y permisos

| Rol | Alcance |
|---|---|
| `user` | Miembro básico. |
| `admin` | Actualiza el workspace, administra canales y agrega usuarios con rol `user`. |
| `owner` | Todas las acciones, incluido eliminar el workspace y agregar `admin`. |

| Acción | `user` | `admin` | `owner` |
|---|:---:|:---:|:---:|
| Consultar workspace, miembros, canales y mensajes | Sí | Sí | Sí |
| Crear canales y enviar mensajes | Sí | Sí | Sí |
| Actualizar workspace | No | Sí | Sí |
| Eliminar workspace | No | No | Sí |
| Agregar miembro `user` | No | Sí | Sí |
| Agregar miembro `admin` | No | No | Sí |
| Actualizar o eliminar canales | No | Sí | Sí |

Cualquier usuario autenticado puede crear un workspace y queda como `owner`.

## 8. Endpoints

Leyenda de **Middlewares**:

- `—`: solo globales.
- `auth`: `authMiddleware`.
- `workspace([])`: `authMiddleware` + `workspaceMiddleware([])` (cualquier miembro).
- `workspace(['owner'])`: solo owner.
- `workspace(['owner','admin'])`: owner o admin.

### Estado

| Método | Ruta | Middlewares | Acceso | Finalidad |
|---|---|---|---|---|
| GET | `/api/status` | — | Público | Comprobar que el servidor responde. Devuelve HTML simple. |

### Autenticación

| Método | Ruta | Middlewares | Acceso | Finalidad |
|---|---|---|---|---|
| POST | `/api/auth/register` | — | Público | Crear usuario y enviar email de verificación. |
| POST | `/api/auth/login` | — | Público | Iniciar sesión y devolver `auth_token`. |
| GET | `/api/auth/verify-email` | — | Público | Verificar email con `?verification_token=...`. |
| GET | `/api/auth/verify-email/:email/resend` | — | Público | Reenviar email de verificación. |
| POST | `/api/auth/forgot-password` | — | Público | Enviar enlace de restablecimiento si el email existe. |
| POST | `/api/auth/reset-password` | — | Público | Restablecer contraseña con `reset_token`. |

Datos y reglas:

- `register`: body `{ username, email, password }`. Valida campos, email único y formato; hashea la contraseña y envía un token de verificación de 7 días.
- `login`: body `{ email, password }`. Requiere email verificado; devuelve un JWT de 1 hora.
- `verify-email`: query `verification_token`. Marca `email_verificado` y falla si el usuario no existe o ya estaba verificado.
- `resend`: parámetro `:email`. El usuario debe existir, estar activo y no estar verificado.
- `forgot-password`: body `{ email }`. Responde siempre de forma genérica para no revelar si el email está registrado. El token de reset dura 1 hora.
- `reset-password`: body `{ reset_token, password }`. Valida el token y guarda la nueva contraseña hasheada.

### Usuarios

| Método | Ruta | Middlewares | Acceso | Finalidad |
|---|---|---|---|---|
| GET | `/api/users` | — | Público | Listar todos los usuarios. |
| GET | `/api/users/:user_id` | — | Público | Obtener un usuario por ID. Responde `404` si no existe. |

### Workspaces

| Método | Ruta | Middlewares | Acceso | Finalidad |
|---|---|---|---|---|
| POST | `/api/workspaces` | `auth` | Autenticado | Crear workspace y membresía `owner` del creador. |
| GET | `/api/workspaces` | `auth` | Autenticado | Listar los workspaces del usuario con su rol y miembros. |
| GET | `/api/workspaces/:workspace_id` | `workspace([])` | Miembro | Obtener workspace y membresía actual. |
| PUT | `/api/workspaces/:workspace_id` | `workspace(['owner','admin'])` | Owner/Admin | Actualizar nombre y descripción. |
| DELETE | `/api/workspaces/:workspace_id` | `workspace(['owner'])` | Owner | Eliminar workspace, canales, mensajes y membresías. |
| POST | `/api/workspaces/:workspace_id/members` | `workspace(['owner','admin'])` | Owner/Admin | Agregar un miembro por email. |

Datos y reglas:

- Crear workspace: body `{ name, description }`. `name` es obligatorio (máx. 30); `description` máx. 1000.
- Actualizar workspace: body `{ name, description }`; ambos obligatorios.
- Agregar miembro: body `{ rol, email }`. El usuario debe existir y no ser miembro. `admin` solo puede asignar `user`; `owner` puede asignar `user` o `admin`.
- Eliminar workspace borra en cascada mensajes, canales y membresías.

### Miembros

| Método | Ruta | Middlewares | Acceso | Finalidad |
|---|---|---|---|---|
| GET | `/api/workspaces/:workspace_id/members` | `workspace([])` | Miembro | Listar miembros con `nombre` y `email`. |

### Canales

| Método | Ruta | Middlewares | Acceso | Finalidad |
|---|---|---|---|---|
| GET | `/api/workspaces/:workspace_id/channels` | `workspace([])` | Miembro | Listar canales del workspace. |
| POST | `/api/workspaces/:workspace_id/channels` | `workspace([])` | Miembro | Crear un canal. |
| GET | `/api/workspaces/:workspace_id/channels/:channel_id` | `workspace([])` | Miembro | Obtener un canal por ID. |
| PUT | `/api/workspaces/:workspace_id/channels/:channel_id` | `workspace(['owner','admin'])` | Owner/Admin | Actualizar nombre y descripción. |
| DELETE | `/api/workspaces/:workspace_id/channels/:channel_id` | `workspace(['owner','admin'])` | Owner/Admin | Eliminar el canal y sus mensajes. |

Datos y reglas:

- Crear canal: body `{ name, description }`. `name` obligatorio; `description` opcional (máx. 1000). Cualquier miembro puede crearlo.
- Obtener canal: valida ObjectId (`400`) y que pertenezca al workspace (`404`).
- Actualizar canal: body `{ name, description }`; `name` obligatorio.
- Eliminar canal: borra primero sus mensajes.

### Mensajes de canal

| Método | Ruta | Middlewares | Acceso | Finalidad |
|---|---|---|---|---|
| GET | `/api/workspaces/:workspace_id/channels/:channel_id/messages` | `workspace([])` | Miembro | Listar mensajes del canal. |
| POST | `/api/workspaces/:workspace_id/channels/:channel_id/messages` | `workspace([])` | Miembro | Crear un mensaje en el canal. |

Datos y reglas:

- Crear mensaje: body `{ content }`. `content` es obligatorio.
- El emisor se obtiene del JWT (`request.user.id`), no del body.

## 9. Modelo de datos

| Colección | Campos principales |
|---|---|
| `Usuario` | `nombre`, `email` único, `password` hash, `fecha_creacion`, `activo`, `email_verificado` |
| `EspacioTrabajo` | `nombre` (máx. 30), `descripcion` (máx. 1000), `fecha_creacion` |
| `Miembro` | `fk_id_usuario`, `fk_id_espacio_trabajo`, `rol` (`user`/`admin`/`owner`), `fecha_creacion` |
| `Canal` | `nombre`, `fk_id_espacio_trabajo`, `descripcion` (máx. 1000), `fecha_creacion` |
| `MensajeCanal` | `contenido` (máx. 5000), `fk_id_emisor`, `fk_id_canal`, `fecha_creacion` |
| `MensajeDirecto` | `contenido`, `fk_id_receptor`, `fk_id_emisor`, `fecha_creacion` (sin rutas) |

Relaciones: un usuario tiene muchas membresías; un workspace tiene muchas membresías y canales; un canal tiene muchos mensajes; cada mensaje pertenece a un usuario y a un canal.

## 10. Limitaciones y pendientes

- **Mensajes directos:** solo existe el modelo; no hay endpoints. Además, `directMessage.model.js` contiene `mongoose.modelI` y un import sin `.js`, por lo que fallaría si se cargara.
- **Usuarios públicos:** `GET /api/users` y `GET /api/users/:user_id` no requieren autenticación y devuelven el documento completo, incluido el hash de contraseña.
- **Miembros incompletos:** no hay endpoints para actualizar rol, eliminar membresías o abandonar un workspace.
- **Creación de canales:** cualquier miembro puede crear canales; actualizar y eliminar está restringido a `owner`/`admin`.
- **Estado inconsistente al crear mensajes:** responde HTTP `200`, pero el body indica `status: 201`.
- **Errores inesperados:** el middleware de errores responde HTTP `200` con `status: 500` en el body.
- **`.env.example` incompleto:** solo incluye `URL_BACKEND` y `URL_FRONTEND`.
- **Sin tests:** `npm test` es un placeholder.
- **Sin paginación ni filtros:** los listados devuelven todos los registros.
- **Sin seguridad adicional:** no hay rate limiting, Helmet ni restricciones de CORS.
- **`URL_BACKEND` sin uso directo:** está definida en la configuración, pero no se referencia en el código.
- **Conexión por petición:** el middleware global asegura la conexión a MongoDB antes de cada request y responde `503` si falla.

## Referencias

- Entrada: `src/main.js`
- Rutas: `src/routes/`
- Middlewares: `src/middlewares/`
- Configuración: `src/config/`
- Documentación adicional: `Docs/pasos-proyecto-node.md`