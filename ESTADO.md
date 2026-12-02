# NetTech Warehouse 3D — Estado parcial (snapshot)

Este paquete es un avance, **no el proyecto terminado**. No corre todavía: falta `src/main.jsx`.

## Ya escrito
- Configuración: `package.json`, `vite.config.js`, `tailwind.config.js`, `postcss.config.js`, `index.html`.
- Base de datos de niveles (`src/data/`):
  - `schema.js` (formato, contactos, utilidades de numeración) y `progresion.js` (rangos, desbloqueo estricto, placas).
  - `catalogo.js` (IDs compartidos entre datos y escena 3D) y `validate.js` (validador).
  - `niveles/nivel1.js` … `nivel7.js` (validados). `niveles/index.js` ya importa también `nivel8.js`.
- Ajustes persistentes: `src/state/useAjustes.js` (audio, gráficos con presets Bajo/Medio/Alto, sensibilidad e inversión de eje Y) y `src/state/crearStore.js`.
- Audio procedural: `src/audio/AudioEngine.js` (clic RJ-45, multímetro, notificación, alerta, fanfarria, pasos, ambiente).
- Pointer lock: `src/systems/puntero.js`.
- Utilidades: `src/utils/`.
- Script de validación: `npm run validate` (tras `npm install`) o `node scripts/validate-data.mjs 1 2 3`.

## Falta
- `src/data/niveles/nivel8.js` (por eso `index.js` y `npm run validate` sin argumentos aún fallan).
- Estado del juego (`useJuego`): progresión, guardado, recompensas.
- Escena 3D: almacén, estaciones, racks/switches con LEDs, bobinas, osciloscopio, Técnico Senior, mesa de trabajo, jugador en primera persona con colisiones, cámara orbital del menú.
- Interfaz: menú principal, configuración, pausa, créditos, HUD y paneles.
- `src/main.jsx`, `src/App.jsx`, `src/index.css`, README final.

## Nota
Este entorno no tiene red: el proyecto no se ha podido instalar ni compilar con Three.js. Los datos sí están validados con Node.
