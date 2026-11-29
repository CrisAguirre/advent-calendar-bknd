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
```

## Endpoints disponibles
- `GET /api/health` — Estado del servidor y conexión a MongoDB.
- `GET /api/progress/:themeId` — Obtiene el progreso (`dark-gothic`, `dark-synth`, `anime`).
- `PUT /api/progress/:themeId` — Reemplaza/guarda `brokenDays` y `unlockedBooks`.
- `POST /api/progress/:themeId/unlock-day` — Desbloquea un día (`{ "day": 1 }`).
- `POST /api/progress/:themeId/unlock-book` — Desbloquea un libro (`{ "day": 1 }`).
- `DELETE /api/progress/:themeId` — Reinicia el progreso de la temática.
