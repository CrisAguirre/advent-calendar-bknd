# advent-calendar-bknd

Backend en **Node.js + Express + Mongoose (MongoDB)** para el Calendario de Adviento.

## Requisitos
- Node.js 18+
- MongoDB local o MongoDB Atlas (`MONGODB_URI`)

## Instalación
```bash
npm install
cp .env.example .env
```

Edita `.env` con tu cadena de conexión `MONGODB_URI`.

## Ejecución
```bash
# Desarrollo (auto-recarga)
npm run dev

# Producción
npm start

# Linter
npm run lint
```

## Endpoints disponibles

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/api/health` | Estado del servidor y conexión a MongoDB |
| `GET` | `/api/progress` | Todo el progreso del cliente (`x-client-id`) |
| `GET` | `/api/progress/:themeId` | Progreso de una temática |
| `PUT` | `/api/progress/:themeId` | Reemplaza `brokenDays` y `unlockedBooks` |
| `POST` | `/api/progress/:themeId/unlock-day` | Desbloquea un día (`{ "day": 1 }`) |
| `POST` | `/api/progress/:themeId/unlock-book` | Desbloquea un libro (`{ "day": 1 }`) |
| `DELETE` | `/api/progress/:themeId` | Reinicia el progreso de la temática |

Todas las rutas de progreso requieren el header `x-client-id` (8–64 caracteres
`[A-Za-z0-9_-]`).

## Autenticación (cuentas de usuario)

Sesión firmada (HMAC-SHA256) enviada como `Authorization: Bearer <token>`.
`POST /api/auth/login` devuelve `{ ok, user, token }`; el frontend lo guarda en
`localStorage` y lo reenvía en cada petición. Así se evita el bloqueo de cookies
de terceros cuando el front está en Vercel y la API en Render.

CORS refleja el origen de la petición (`credentials: false`), por lo que funciona
también con URLs de preview de Vercel sin configurar dominios exactos.
`FRONTEND_URL` se conserva por compatibilidad pero ya no es obligatorio.

| Método | Ruta | Descripción |
| --- | --- | --- |
| `POST` | `/api/auth/register` | `{ "email", "password", "name"? }` → crea cuenta y devuelve token |
| `POST` | `/api/auth/login` | `{ "username": "correo", "password": "…" }` (también acepta `admin`) |
| `GET` | `/api/auth/me` | Usuario actual (requiere sesión) |
| `POST` | `/api/auth/logout` | Cierra la sesión |
| `GET` | `/api/account/progress` | Progreso del usuario autenticado |

Los usuarios se guardan en MongoDB (`User`) con contraseña hasheada con scrypt.
La cuenta inicial configurada por entorno (`admin`) sigue funcionando como
acceso de respaldo. `/api/admin/progress` se mantiene como alias de
`/api/account/progress` pero ya solo devuelve el progreso propio.

El login tiene un límite de 6 intentos cada 15 minutos por IP.

### Variables de entorno

```bash
FRONTEND_URL=https://tu-app.vercel.app   # origen permitido por CORS
ADMIN_USER=admin
ADMIN_PASSWORD_HASH=scrypt$<salt>$<hash>  # recomendado
AUTH_SECRET=<secreto-aleatorio-largo>
AUTH_TOKEN_TTL=28800                       # 8 h (opcional)
```

Genera el hash de la contraseña (no guardes la contraseña en el repo):

```bash
npm run hash:password -- "tu-contraseña"
# pega la salida en ADMIN_PASSWORD_HASH
```

`ADMIN_PASSWORD` se admite como alternativa **solo en desarrollo local**;
en producción usa siempre el hash. Si falta `AUTH_SECRET` en producción, el
login responde `503` en lugar de firmar sesiones con un secreto débil.

El frontend envía el token como Bearer, no usa cookies, y normaliza
`VITE_API_URL` para añadir `/api` si aún no lo tiene.
