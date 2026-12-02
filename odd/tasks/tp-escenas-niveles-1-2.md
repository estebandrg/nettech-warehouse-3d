# Feature: tp-escenas-niveles-1-2

Cada nivel 1 y 2 se resuelve como un trabajo práctico (TP) en su propia escena 3D interactiva, en lugar del cuestionario de tareas. Los niveles 3–8 conservan el flujo actual.
Rama: `main`. Runner: `npm test` + `npm run validate` + `npm run build`.

## Specs

- S1 — Nivel 1: Instalación de Módem y Filtro. Escena realista con roseta telefónica de pared, microfiltro, teléfono de escritorio, módem con LEDs (POWER, DSL, INTERNET) y osciloscopio. El jugador conecta los cables RJ-11 (pared→filtro, filtro→teléfono, filtro→módem) con animación, ajusta con un deslizador la frecuencia hasta la Banda Vocal (300–3000 Hz) y al lograrlo el módem modula, los LEDs pasan a verde y el nivel se completa.
- S2 — Nivel 2: Montaje en Rack. Gabinete de 19" con 3 espacios vacíos y una bandeja con Repetidor, Hub, Switch, Router y Gateway. Tres casos consecutivos: regenerar señal a 100 m en Capa 1 (Repetidor), conectar 15 PCs sin colisiones (Switch), unir dos sucursales con IP (Router). Al acertar, el equipo se desliza al rack, se atornilla y enciende LEDs verdes.
- S3 — "Hace solo hasta el 2": solo los niveles 1 y 2 usan TP. Los niveles 3–8 mantienen el flujo mentor→tareas→consulta sin cambios.
- S4 — Conservar datos (`src/data/**`), contrato de estado y recompensas (`useJuego`), tests y build. El TP completa las tareas y la consulta del nivel para reutilizar `aprobarNivel`, sin duplicar recompensas.

## Tasks

- [x] T1 (S3,S4) Base TP: acción `completarTP`, panel `tp`, ruteo desde mentor, test de progresión — inline
- [x] T2 (S1,S4) Escena y mecánica del Nivel 1 — inline
- [x] T3 (S2,S4) Escena y mecánica del Nivel 2 — inline
- [x] T4 (S4) `npm test`, `npm run validate`, `npm run build` verdes — inline

## Log

- L1: "que cada minijuego sea en escena diferente. cuando vaya a hacer un cuestionario que me haga una especie de tp. Hace solo hasta el 2." + especificaciones de los niveles 1 y 2 (Instalación de Módem y Banda Vocal; Montaje de Equipos en Rack).
- Decisión: TP = escena dedicada a pantalla completa + mecánica guiada; al completar marca las tareas del nivel y la consulta excelente, y reutiliza `aprobarNivel` para entregar recompensas.
- L2 (implementación): `src/tp/registro.js` acota los TP a los niveles 1–2. `src/tp/ShellTP.jsx` monta la escena del nivel y, al completar, llama `completarTP()` y abre `resultado`. `PanelMentor` rutea a `tp` en niveles 1–2 y a `tarea` en el resto. `Interfaz.jsx` agrega el panel `tp`.
- L2 (escenas): Nivel 1 en SVG/CSS con roseta, microfiltro, teléfono, módem con LEDs y osciloscopio animado por canvas; conexión de RJ-11 con animación de trazo, deslizador 0–4000 Hz con banda vocal 300–3000 Hz resaltada y modulación final. Nivel 2 con rack de 3 U, bandeja de 5 dispositivos y 3 casos; acierto → montaje animado con LEDs verdes, error → vibración y pista.
- L3 (alineación de árbol): el árbol ya traía cambios sin commitear que amplían los niveles a 6 tareas y hacen la progresión lineal consecutiva (`progresion.js`, `index.js`, `niveles/*`). Se conservaron y se actualizaron los tests de progresión para reflejarlos (ya no es orden libre). Se restauró el script `npm test` en `package.json`.
- L4 (verificación inicial): `npm test` 33/33, `npm run validate` ✔, `npm run build` ✔ (676 módulos).
- L5 (corrección del usuario): "Ok, pero bastardo, en el nombre de diamoniclol como vas a hacer eso en UI. todo deberia ser en 3D, en diferentes escenarios." → Se descartó la primera versión DOM/SVG/CSS de las escenas. Se reescribieron `src/tp/Nivel1Modem.jsx` y `src/tp/Nivel2Rack.jsx` como escenas reales de react-three-fiber (`<Canvas>` propio por nivel), sin overlay HTML salvo el HUD mínimo de instrucciones.
- L5 (Nivel 1 3D): banco de trabajo, pared, roseta, microfiltro, teléfono, módem con LEDs y osciloscopio con pantalla canvas-texture; tres cables RJ-11 físicos (`TubeGeometry`) con volumen de clic ampliado; deslizador 3D de frecuencia sobre el banco (banda vocal 300–3000 Hz); al modular, LEDs en verde y cierre automático reutilizando `completarTP()`.
- L5 (Nivel 2 3D): rack de 19" con tres bahías y tornillos, bandeja con cinco equipos etiquetados; el equipo correcto se desliza con interpolación a la bahía y enciende LEDs; el incorrecto vibra con aviso en el HUD; cierre automático tras el tercer montaje.
- L5 (limpieza): `ShellTP` usa un `main` sin scroll de altura completa para que el canvas llene la escena; se eliminó `src/tp/componentes.jsx` y las clases CSS TP que quedaron sin uso.
- L5 (verificación): `npm test` 33/33, `npm run validate` ✔, `npm run build` ✔ (675 módulos). Risk: item 6 (escenas WebGL; no hay navegador/GPU en este entorno para smoke test visual, aunque compilan y la lógica de estado/datos está cubierta por tests).
- L6 (hitboxes): el usuario pidió arreglar las hitbox del primer minijuego. Se amplió el volumen de clic de los cables RJ-11 (radio 0.14) y se agregaron esferas de 0.18 en ambos conectores (los tubos quedaban abiertos en las puntas). El módem ahora tiene una caja invisible de 0.98×0.72×0.78. El deslizador usa un plano de interacción más grande (1.7×0.85) con arrastre por estado (funciona con mouse y touch), en lugar de depender de `e.buttons`.
