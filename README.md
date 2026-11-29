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

## Autenticación (panel de administración)

Sesión firmada en una cookie `HttpOnly`. En producción (front en Vercel, API en
Render) se usa `SameSite=None; Secure` y `FRONTEND_URL` debe ser el origen exacto
del frontend para que el navegador envíe la cookie.

| Método | Ruta | Descripción |
| --- | --- | --- |
| `POST` | `/api/auth/login` | `{ "username": "admin", "password": "…" }` |
| `GET` | `/api/auth/me` | Usuario actual (requiere sesión) |
| `POST` | `/api/auth/logout` | Cierra la sesión |
| `GET` | `/api/admin/progress` | Todo el progreso (requiere sesión) |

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

El frontend llama a la API con `credentials: 'include'` y normaliza
`VITE_API_URL` para añadir `/api` si aún no lo tiene.
