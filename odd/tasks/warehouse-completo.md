# Feature: warehouse-completo
Completar NetTech Warehouse 3D hasta que `npm run dev` muestre un juego funcional en vez de página en blanco.
Rama: `feat/warehouse-completo`. Contratos de datos: `src/data/schema.js`, `progresion.js`, `catalogo.js`, `validate.js`.

## Contrato de integración (T4 escena / T5 UI)
- Entradas: `src/scene/Escena.jsx` (default export `<Escena />`, contiene el `<Canvas>`) y `src/ui/Interfaz.jsx` (default export `<Interfaz />`, overlay HTML). `App.jsx` (T6) monta ambos.
- Estado: solo vía `useJuego` (`src/state/useJuego.js`; fases `menu|jugando|pausa|ajustes|creditos`; paneles `null|wiki|comms|mentor|tarea|consulta|resultado`) y `useAjustes`. Ninguno modifica el store ni los datos: si falta algo, se reporta.
- Escena (T4): cámara orbital en `menu|ajustes|creditos`; primera persona con colisiones en `jugando` (WASD, ratón con pointer lock vía `systems/puntero.js`, sensibilidad/invertirY de `useAjustes`); congelada en `pausa`. Al acercarse a una estación: `fijarIndicacion('E · ...')`; con E en la estación del nivel N desbloqueado: `iniciarNivel(N)` y `abrirPanel('mentor')`; en estación bloqueada, solo indicación. Con panel abierto la escena suelta el puntero y no procesa movimiento. Si el puntero se pierde en `jugando` sin panel: `pausar()`. Estaciones/herramientas/mesa se dibujan con `CATALOGO`; herramienta y mesa aparecen según `useJuego.herramientas`/`mesa`; placa según `placaPorReputacion(reputacion)`. Respeta `PRESETS_GRAFICOS`. Sonido con `audio`.
- UI (T5): menú principal (Nueva partida / Continuar si `hayGuardado` / Configuración / Créditos), configuración (todos los ajustes de `useAjustes`, con `restablecer`), pausa (Reanudar → `reanudar()` + `pedirPuntero()`, Configuración, Salir al menú), créditos, HUD (rango, créditos, reputación, placa, indicación, progreso de tareas, FPS si `mostrarFps`, mira central), y paneles con los 5 tipos de tarea + demo del mentor (3 visuales) + NetWiki (`nivelesConWikiVisible`) + Comms + consulta técnica + resultado (`aprobarNivel()`). Teclas N (NetWiki) y C (Comms) las maneja la UI. Al cerrar un panel durante `jugando` la UI llama `pedirPuntero()`.

## Specs
- S1: "Reparame el rpeo este, no anda, en dev se queda en blanco" — `npm run dev` debe renderizar la app (existe `src/main.jsx`, `src/App.jsx`, `src/index.css`).
- S2: "`src/data/niveles/nivel8.js` (por eso `index.js` y `npm run validate` sin argumentos aún fallan)" — `npm run validate` sin argumentos pasa. Reglas en `validate.js` (nivel 8: estacion `certificacion`, herramienta `maletin-senior`, mesa `trofeo`, rango `Ingeniero Senior`).
- S3: "Estado del juego (`useJuego`): progresión, guardado, recompensas." — `src/state/useJuego.js` usando `crearStore`, `progresion.js`, `almacenamiento.js`.
- S4: "Escena 3D: almacén, estaciones, racks/switches con LEDs, bobinas, osciloscopio, Técnico Senior, mesa de trabajo, jugador en primera persona con colisiones, cámara orbital del menú."
- S5: "Interfaz: menú principal, configuración, pausa, créditos, HUD y paneles."
- S6: "`src/main.jsx`, `src/App.jsx`, `src/index.css`, README final."

## Tasks
- [x] T1 (S1) main/App/index.css provisionales — inline — commit: 0236738
- [x] T2 (S2) nivel8.js + `npm run validate` verde — inline — commit: ad239e5
- [x] T3 (S3) useJuego (+ `npm test`, 12 tests verdes) — inline — commit: 057c4ad
- [ ] T4 (S4) escena 3D en `src/scene/**` — writer paralelo — commit: pendiente
- [ ] T5 (S5) UI en `src/ui/**` — writer paralelo — commit: pendiente
- [ ] T6 (S1,S6) App.jsx final + README + build — inline — commit: pendiente

## Log
- L1: "Reparame el rpeo este, no anda, en dev se queda en blanco"
- L2: "hace todo"
- L3: "Mejora la jugabilidad, aumenta la calidad. Mas interactivo, reduci textos. Que el jugador tenga libertad libre de ir por recorridos antes que ir desbloqueando uno a uno."
- L4 (decision): S7 reemplaza el desbloqueo lineal: todas las estaciones abiertas; el rango depende de cuántos niveles distintos se aprobaron. Tests de orden lineal reescritos (3 nuevos).
- L5 (decision): S8 textos: etiquetas de interacción cortas, teclas del HUD abreviadas, aviso breve en lugar de texto (aprobar nivel, consejos del Técnico con E).
- L6 (decision): S9 mapa del almacén con `M` (estado de las 8 estaciones).
- Pendiente: textos largos de los niveles 1-8 (mentor, wiki, comms) no se recortaron todavía.
- L7: "Reduci mas el contenido, muchas preguntas."
- L8 (decision): S10 máximo 3 tareas por nivel (mínimo que exige validate.js). Se quitaron 26 tareas (de 50 a 24) de los niveles 1-8; wiki, mentor y comms no cambiaron. Tests de evaluar apuntan a tareas que siguen existiendo.
