# Feature: refactor-visual-interactivo

Refactor integral de presentación e interacción: escena 3D más realista, interfaz rediseñada y cuestionarios convertidos en minijuegos manipulables.
Rama: `feat/warehouse-completo`. Runner: `npm test` + `npm run build` + `npm run validate`.

## Specs

- S1 — "Antes de ello refactoriza para que se vea mas realista el juego. no tan pligonado." La escena 3D debe usar geometría suavizada, materiales con rugosidad/metalicidad, iluminación con entorno, sombras de contacto, texturas procedurales de mayor calidad y modelos con detalle. Sin assets externos.
- S2 — "Necesito que refuzcas el contenido de formato UI." El overlay HTML debe rediseñarse como consola industrial moderna: sistema visual coherente, tarjetas de vidrio, jerarquía tipográfica, menús, HUD, paneles y mapa rediseñados.
- S3 — "los cuestionarios no deben ser textos, debe ser interactivo." Los cinco tipos de tarea deben resolverse manipulando piezas: drag & drop para clasificar y ordenar, diales/deslizadores para rangos, interruptores de bits y teclados para conversiones, módulos seleccionables para opción múltiple. La consulta técnica se presenta como consola de despacho.
- S4 — Conservar el contrato de datos y estado (`evaluar.js`, `useJuego`, `niveles/*`), los tests existentes y el build de Vite.

## Tasks

- [x] T1 (S1,S4) Realismo de escena 3D (`src/scene/**`, `src/state/useAjustes` intacto) — inline
- [x] T2 (S2,S4) Sistema visual UI + pantallas + HUD (`src/ui/ui.css`, `Pantallas`, `Hud`, `comunes`, `PanelMapa`) — inline
- [x] T3 (S3,S4) Solvers interactivos + paneles (`Tareas`, `Paneles`) — inline
- [x] T4 (S4) `npm test`, `npm run validate`, `npm run build` verdes — inline
- [x] T5 (S1) Calidad gráfica: bloom/SMAA, PCSS, materiales físicos, texturas extra, ventiladores y ductos — inline

## Log

- L1: "Cambia todo. Necesito que refuzcas el contenido de formato UI y hagas que el juego sea interactivo. los cuestionarios no deben ser textos, debe ser interactivo. Antes de ello refactoriza para que se vea mas realista el juego. no tan pligonado."
- Decisión: se mantiene todo el contenido didáctico y el contrato de datos; solo cambia presentación, escena e interacción.
- L2 (evidence): escena con `Environment`/`Lightformer`, `ContactShadows`, `Sparkles` y tone mapping ACES; texturas procedurales de piso/pared/pantalla; `RoundedBox` y segmentos suavizados en equipos, estaciones, mesa y técnico.
- L3 (evidence): sistema visual `ui-*` (glass, frames, grid, keycaps, modules, zones, bits), `comunes` con `Boton/Marco/Chip/Barra/AnilloProgreso/Tecla/VisualDemo`, menú/pausa/créditos/ajustes, HUD y mapa rediseñados.
- L4 (evidence): `Tareas` resuelve los cinco tipos sin texto libre (drag & drop, flechas, sliders, interruptores de bits + teclado, módulos); `Paneles` reconstruidos sobre el nuevo sistema conservando el contrato de `Interfaz`.
- L5 (verification): `npm test` 32/32, `npm run validate` ✔, `npm run build` ✔ (658 módulos). Risk: none (sin cambios de datos, estado ni contrato).
- L6 (request): "Hace los graficos tipo mas de calidad. realista".
- L6 (evidence): cadena de post-proceso propia con `EffectComposer` + `UnrealBloomPass` + `OutputPass` + `SMAA` (sin dependencias nuevas); `SoftShadows`/PCSS en sombras direccionales; piso de hormigón pulido con `meshPhysicalMaterial` (clearcoat), bump y anisotropía 16; paredes con relieve; madera procedural en la mesa; mostrador y racks con clearcoat; ventiladores de techo animados, ductos HVAC y extintores; entorno 256 px con más lightformers y exposición ACES ajustada. Preset medio subido a 1536 px de sombra y 5 luces.
- L6 (verification): `npm test` 32/32, `npm run validate` ✔, `npm run build` ✔ (671 módulos). Risk: item 6 (la ruta visual GPU no está cubierta por tests automáticos; validar en el navegador).
