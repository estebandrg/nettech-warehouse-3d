# Feature: tp-escenas-3d-niveles-3-8

Extender los trabajos prácticos (TP) en 3D a **todos** los niveles restantes (3–8): cada nivel se resuelve con un minijuego dentro de su propia escena `react-three-fiber`, reemplazando tareas/cuestionario. Los niveles 1–2 ya tienen su escena 3D.
Rama: `main`. Runner: `npm test` + `npm run validate` + `npm run build`.

## Specs

- S1 — Todos los niveles 1–8 se resuelven como TP 3D. El botón final del mentor abre el TP de cada nivel. `completarTP()` sigue siendo el único camino de recompensa (marca tareas + consulta y reutiliza `aprobarNivel`).
- S2 — Nivel 3 «Topologías de Red» (Sala de Topologías): minijuego de armado de red en 3D. Nodos (5 PCs + switch) sobre una plataforma; el jugador conecta/desconecta cables haciendo clic en dos nodos y verifica. Rondas: Estrella, Anillo y Bus.
- S3 — Nivel 4 «Medios de Transmisión y Dúplex» (Taller de Cableado): escena 3D con tres bobinas (UTP, coaxial, fibra) y una palanca de dúplex. Rondas que piden elegir el medio correcto o el modo (Simplex / Half / Full).
- S4 — Nivel 5 «Diagnóstico por Capas (OSI)» (Laboratorio OSI): torre 3D con las 7 capas; aparece una falla y el jugador hace clic en la capa correcta.
- S5 — Nivel 6 «Arquitectura TCP/IP y Protocolos» (Centro de Protocolos): cinta 3D con cuatro contenedores (Aplicación, Transporte, Internet, Interfaz de Red); el jugador clasifica cada protocolo en el contenedor correcto.
- S6 — Nivel 7 «Sistemas de Numeración» (Terminal de Numeración): consola 3D con banco de 8 interruptores de bits y pantalla; el jugador representa el decimal objetivo en binario y confirma con una palanca.
- S7 — Nivel 8 «Certificación Final» (Sala de Certificación): panel 3D de certificación con tres estaciones: elegir el primer equipo a revisar en una caída total, fijar la longitud máxima de segmento UTP y convertir 192 a binario con interruptores.
- S8 — Conservar datos (`src/data/**`), contrato de estado/recompensas (`useJuego`), tests y build; sin duplicar recompensas.
- S9 — Los minijuegos deben ser interacción 3D real (mallas clicables, animaciones), no formularios HTML. El HUD HTML se limita a instrucciones/estado.

## Tasks

- [x] T1 (S1) Base 3D compartida (`src/tp/tres.jsx`): entorno, etiquetas de textura, pantalla de texto dinámica, cierre automático.
- [x] T2 (S2) Nivel 3 — constructor de topologías 3D.
- [x] T3 (S3) Nivel 4 — taller de medios y dúplex 3D.
- [x] T4 (S4) Nivel 5 — torre OSI 3D.
- [x] T5 (S5) Nivel 6 — cinta de protocolos 3D.
- [x] T6 (S6) Nivel 7 — terminal de numeración 3D.
- [x] T7 (S7) Nivel 8 — panel de certificación 3D.
- [x] T8 (S1,S8) Registrar los 8 niveles como TP, rutear el mentor, verificar tests/validate/build.

## Log

- L1: "Segui haciendo todo 3D con minijuegos pue" (continuación de la corrección previa: nada de UI, todo en 3D y con minijuegos, escenarios distintos).
- Decisión: un minijuego 3D por nivel, escenario propio, reutilizando `completarTP()` para no duplicar recompensas. Se mantiene el HUD HTML mínimo solo para instrucciones.
- L2: se creó `src/tp/tres.jsx` con `Entorno3D`, `Etiqueta3D`, `PantallaTexto`, `useCierreTP` y `Piso3D` para evitar duplicación entre las seis escenas nuevas.
- L2 (escenas): Nivel 3 = grafo clickeable PC↔switch con verificación por rondas; Nivel 4 = bobinas y palanca de dúplex; Nivel 5 = torre de 7 capas clickeable; Nivel 6 = cinta con 4 contenedores; Nivel 7 = 8 interruptores de bits + palanca de confirmación; Nivel 8 = tres estaciones de certificación.
- L3 (registro): `registro.js` marca los 8 niveles como TP; `ShellTP` monta la escena de cada nivel. El mentor de todos los niveles abre el TP.
- L4 (verificación): `npm test` 33/33, `npm run validate` ✔, `npm run build` ✔ (682 módulos).
- L5 (pulido de los 8): se agregó `ZonaClic` (caja invisible) para ampliar la zona clickeable de nodos, bobinas, palancas, pisos OSI, contenedores, interruptores y equipos. Nivel 2: slot activo resaltado en ámbar, etiquetas U1–U3 y escala al hover. Nivel 3: anillo de selección en el nodo elegido. Nivel 8: más separación entre interruptores de bits y hitboxes más anchas. Nivel 1: hitboxes de cables/módem/deslizador ya ampliadas en el commit anterior.
- L6 (verificación final): `npm test` 33/33, `npm run validate` ✔, `npm run build` ✔ (682 módulos). Risk: item 6 (escenas WebGL; sin navegador/GPU en el entorno para smoke test visual).
- L7 (bug reportado): "en nivel 3 luego de conectar todos los cables al switch no pasa nada". Causa: el botón VERIFICAR estaba en `y=-0.62`, debajo de la plataforma circular (`y=0`, radio 3.1) y tapado por la cámara. Se movió a `[0, 0.3, 2.05]` y la ronda ahora se auto-verifica al alcanzar la topología exacta (`coinciden`/`aprobar`), con hint en el HUD.
- L8 (auditoría de bugs similares): (a) niveles 4/5/6 dejaban el resaltado rojo de una respuesta incorrecta pegado si se acertaba dentro de los 900 ms (se cancelaba el timer que limpiaba `fallo`); ahora el acierto limpia `fallo`. (b) Nivel 4: los objetos atenuados del tipo equivocado no respondían al clic; ahora dan un mensaje específico (medios vs. dúplex). (c) Nivel 5: los pisos ya diagnosticados tampoco respondían; ahora avisan. (d) Nivel 1: clic en módem o deslizador antes de tiempo no daba feedback; ahora muestra un aviso y el cursor correcto. (e) Nivel 8: los bits usaban `setBits` no funcional y podían perder toggles rápidos; ahora el éxito del octeto se deriva de `valor` con `useEffect`; también se limpia el error al girar/togglear y el `fallo` al acertar. (f) Nivel 8: etiquetas de equipos se superponían (0.7 en separación 0.65), ahora 0.6; el rótulo de la estación 3 ya no está siempre verde.
- L9 (verificación final): `npm test` 33/33, `npm run validate` ✔, `npm run build` ✔ (682 módulos). Risk: item 6 (escenas WebGL; sin navegador/GPU en el entorno para smoke test visual).
