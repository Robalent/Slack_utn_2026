# ecco — Frontend

Frontend de **ecco**, una aplicación web de mensajería colaborativa inspirada en Slack, desarrollada para el proyecto **UTN Backend 2026**. Provee la interfaz para autenticarse y organizar la comunicación en espacios de trabajo, canales y mensajes, consumiendo la API del backend.

## Tecnologías

- **React 19** — biblioteca de interfaces.
- **React Router 8** — ruteo del lado del cliente.
- **Vite 8** — entorno de desarrollo y build.
- **JavaScript (JSX)** — lenguaje de la aplicación.
- **CSS** — estilos globales y por componente.
- **ESLint 10** — análisis estático del código.
- **Vercel** — plataforma de despliegue.

## Funcionalidades

- Registro de usuarios e inicio de sesión con token almacenado en `localStorage`.
- Verificación de email y reenvío del enlace de verificación.
- Recuperación y restablecimiento de contraseña mediante tokens enviados por email.
- Protección de rutas privadas mediante validación de sesión.
- Listado de espacios de trabajo con sus miembros y el rol del usuario.
- Creación, edición y eliminación de espacios de trabajo (edición y borrado para roles `admin` y `owner`).
- Creación, edición y eliminación de canales dentro de un espacio de trabajo.
- Listado de miembros y alta de nuevos miembros por email; el rol `owner` puede asignarles rol.
- Visualización y envío de mensajes en cada canal, con autor y hora.
- Estados de carga, error y recarga de datos en las vistas principales.
- Diseño responsive con menú lateral desplegable en la vista de espacio de trabajo.

## Instalación y ejecución

### Requisitos

- **Node.js 22.22 o superior** y **npm**.
- Backend de la API disponible en la URL configurada.

### Pasos

```bash
npm install
npm run dev
```

La aplicación se ejecuta por defecto en `http://localhost:5173`.

### Scripts disponibles

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Inicia el servidor de desarrollo con HMR. |
| `npm run build` | Genera la build de producción en `dist/`. |
| `npm run preview` | Previsualiza la build de producción. |
| `npm run lint` | Ejecuta ESLint sobre el proyecto. |

## Variables de entorno

La aplicación consume la API mediante la variable `VITE_APP_URL_BACKEND`. Copiá `.env.example` a `.env` en la raíz de `Frontend` y definí la URL base del backend:

```env
VITE_APP_URL_BACKEND=http://localhost:8080
```

En Vercel, la misma variable debe configurarse en el panel del proyecto.

## Estructura

```
Frontend/
├── public/           Recursos estáticos (logos).
├── src/
│   ├── Components/   Componentes reutilizables (listas, formularios, mensajes).
│   ├── Context/      Contextos de workspace y canal.
│   ├── hooks/        Hooks para formularios, peticiones y obtención de datos.
│   ├── Middlewares/  Protección de rutas privadas.
│   ├── screens/      Pantallas asociadas a cada ruta.
│   ├── services/     Funciones de comunicación con la API.
│   ├── App.jsx       Definición de rutas.
│   ├── main.jsx      Punto de entrada de React.
│   └── Global.css    Estilos globales.
├── index.html        Documento base.
├── package.json      Dependencias y scripts.
├── vite.config.js    Configuración de Vite.
└── vercel.json       Rewrites para el despliegue SPA.
```

## Deploy

La aplicación está desplegada en Vercel:

**https://slack-utn-2026.vercel.app/register**

El archivo `vercel.json` redirige todas las rutas a `index.html` para el funcionamiento del ruteo del lado del cliente.
