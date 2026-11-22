# QuestLog

Biblioteca personal de videojuegos hecha con Expo, React Native y TypeScript.

La app es local y derivada: juegos, horas y reseñas viven en memoria y se reinician al recargar. Estadísticas, filtros y feed se calculan siempre desde ese estado. Sin backend previsto en esta demo.

```bash
cd mobile
npm ci
npm run web        # servidor de desarrollo
npm test           # lógica pura con Vitest
npm run build:web  # export estático en mobile/dist
```

El export se despliega como sitio estático desde el `vercel.json` de la raíz. No hay chat, notificaciones push ni feed infinito.
