# NetTech Warehouse 3D

Juego educativo en primera persona para aprender fundamentos de redes. Eres un pasante en un almacén de telecomunicaciones: recorres 8 estaciones, aprendes con el Técnico Senior, resuelves tareas y subes de rango hasta **Ingeniero Senior**. El contenido sale del cuaderno `guia_fundamentos_redes.ipynb`.

## Requisitos

- Node 20 o superior (o Bun).
- Un navegador con WebGL.

## Uso

```bash
npm install          # o: bun install
npm run dev          # servidor de desarrollo en http://localhost:5173
npm run build        # build de producción en dist/
npm run preview      # sirve el build
npm test             # tests de lógica (estado, colisiones, evaluación de tareas)
npm run validate     # valida la base de datos de niveles
```

## Controles

| Tecla | Acción |
| --- | --- |
| `W A S D` / flechas | Moverse |
| `Shift` | Correr |
| Ratón | Mirar (el puntero se captura al jugar) |
| `E` | Interactuar con la estación o el Técnico Senior |
| `N` | NetWiki (guías de los niveles desbloqueados) |
| `C` | Comms (mensajes de la Jefa y los clientes) |
| `Esc` | Cerrar panel / soltar el puntero (pausa) |

## Cómo se progresa

1. Acércate a la estación del nivel y pulsa `E`: el mentor te muestra una demo.
2. Resuelve todas las tareas del nivel (selección, clasificar, ordenar, rangos y conversión de bases).
3. Responde la consulta técnica; una respuesta excelente da reputación extra.
4. Al aprobar recibes rango, herramienta, mejora de la mesa, créditos y reputación.

Los niveles se desbloquean en orden estricto; el avance se guarda en `localStorage` y se puede continuar desde el menú.

## Estructura

```
src/data/     base de datos de niveles (schema, progresión, catálogo, validador, nivel1..8)
src/state/    stores: useJuego (progresión, guardado, recompensas) y useAjustes
src/scene/    escena 3D (almacén, estaciones, racks, jugador, colisiones)
src/ui/       interfaz HTML (menús, HUD, paneles de tareas, NetWiki, Comms)
src/audio/    audio procedural (sin archivos de sonido)
src/systems/  pointer lock
```

Todo es geométrico y procedural: no hay modelos, texturas ni sonidos externos.

## Ajustes

Menú o pausa → Configuración: volúmenes, preset gráfico (Bajo/Medio/Alto), resolución adaptativa, contador de FPS, sensibilidad e inversión del eje Y.
