# Blog personal (estilo Instagram)

Página tipo Instagram con perfil y muro donde cualquier persona puede dejarte mensajes (título + texto). Sin autenticación.

## Stack
- **Frontend**: React 19 + Vite + TypeScript
- **Backend**: Express + mysql2
- **DB**: MariaDB / MySQL

## Setup

```bash
# 1. Dependencias
npm install

# 2. Crear la base de datos
mysql -u root -p < db/schema.sql

# 3. Configurar conexión a la DB
cp server/.env.example server/.env
# editá server/.env con tus credenciales

# 4. Editar tus datos del perfil
# en src/profile.ts
```

## Correr

En dos terminales:

```bash
# Backend (puerto 3001)
npm run server

# Frontend (puerto 5173, hace proxy de /api al 3001)
npm run dev
```

Abrí http://localhost:5173

## Endpoints

- `GET  /api/posts` — lista los últimos 200 mensajes
- `POST /api/posts` — body JSON `{ author?, title, body }`

## Archivos clave
- `db/schema.sql` — schema de la DB
- `server/index.js` — API
- `server/.env` — credenciales
- `src/profile.ts` — tus datos
- `src/App.tsx` — UI
