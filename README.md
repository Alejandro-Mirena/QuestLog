# QuestLog

Biblioteca personal de videojuegos hecha con Expo, React Native y TypeScript.

Los juegos, las horas y los filtros viven en memoria en la app. Las **reseñas** viven en una API (Express + TypeScript) que persiste en `backend/data/reviews.json`; al recargar se cargan desde el servidor. Estadísticas, filtros y feed se calculan siempre desde ese estado.

## Arrancar el proyecto

Necesitas dos terminales.

**Terminal 1 — API:**

```bash
cd backend
npm ci
npm run dev          # http://127.0.0.1:3001/api
```

**Terminal 2 — app móvil:**

```bash
cd mobile
npm ci
npm run web          # servidor de desarrollo
```

La app usa `http://127.0.0.1:3001/api` por defecto. Para el emulador de Android o un móvil físico, define `EXPO_PUBLIC_API_URL` antes de arrancar Expo:

```bash
# Emulador de Android
$env:EXPO_PUBLIC_API_URL="http://10.0.2.2:3001/api"; npm run web

# Móvil físico (misma red que el ordenador)
$env:EXPO_PUBLIC_API_URL="http://192.168.1.40:3001/api"; npm run web
```

En macOS/Linux se escribe `EXPO_PUBLIC_API_URL="..." npm run web`.

## Reseñas

- Una reseña por usuario y juego, con un máximo de **3 reseñas por usuario**.
- Nota entera de 1 a 5 y comentario de hasta 500 caracteres.
- Crear, editar y borrar desde Perfil, Social y el detalle del juego.
- Al llegar a `3/3` se oculta “Nueva reseña”: hay que borrar una para liberar cupo.
- La app aplica el cambio al instante (actualización optimista) y lo revierte si la API falla.
- Si la API no está disponible al arrancar, la app muestra las reseñas de ejemplo y avisa por consola.

### Endpoints

| Método | Ruta | Qué hace |
| --- | --- | --- |
| `GET` | `/api/health` | Comprobar que el servidor está vivo |
| `GET` | `/api/reviews` | Listar las reseñas del usuario |
| `POST` | `/api/reviews` | Crear una reseña (`{ gameId, rating, text }`) |
| `PUT` | `/api/reviews/:gameId` | Editar una reseña (`{ rating, text }`) |
| `DELETE` | `/api/reviews/:gameId` | Borrar una reseña |

Los errores devuelven `{ code, message }` con códigos como `LIMIT_REACHED`, `REVIEW_EXISTS`, `REVIEW_NOT_FOUND`, `INVALID_RATING`, `INVALID_TEXT`, `TEXT_TOO_LONG` o `UNKNOWN_GAME`.

## Scripts

```bash
cd mobile
npm test           # lógica pura con Vitest
npm run lint       # ESLint
npx tsc --noEmit   # comprobación de tipos
npm run build:web  # export estático en mobile/dist

cd ../backend
npm test           # tests de la API
npm run build      # compila a backend/dist
npm start          # ejecuta la API compilada
```

El export del móvil se despliega como sitio estático desde el `vercel.json` de la raíz. La API necesita un hosting con Node, no un hosting estático. No hay chat, notificaciones push ni feed infinito.
