/**
 * AJUSTES DEL JUGADOR (audio, gráficos, controles) — persistidos en localStorage.
 * Lo consumen: el motor de audio, el Canvas 3D, el controlador de cámara y el menú de configuración.
 */
import { crearStore } from './crearStore.js';
import { leerJSON, guardarJSON } from '../utils/almacenamiento.js';
import { limitar } from '../utils/mate.js';

const CLAVE = 'nettech3d.ajustes.v1';

/**
 * Presets de calidad. `dpr` = [mínimo, máximo] de resolución de render.
 * `luces` = cuántas luces puntuales de color se encienden (las más costosas del forward renderer).
 */
export const PRESETS_GRAFICOS = {
  bajo: {
    id: 'bajo',
    etiqueta: 'Bajo',
    descripcion: 'Sin sombras, sin suavizado, resolución reducida. Para equipos modestos.',
    dpr: [0.7, 1],
    sombras: false,
    antialias: false,
    mapaSombra: 512,
    luces: 0,
  },
  medio: {
    id: 'medio',
    etiqueta: 'Medio',
    descripcion: 'Sombras suaves de 1536 px, suavizado, bloom y 5 luces de color. Equilibrio recomendado.',
    dpr: [1, 1.75],
    sombras: true,
    antialias: true,
    mapaSombra: 1536,
    luces: 5,
  },
  alto: {
    id: 'alto',
    etiqueta: 'Alto',
    descripcion: 'Sombras de 2048 px, PCSS, bloom, SMAA y 9 luces de color. Requiere GPU dedicada.',
    dpr: [1, 2],
    sombras: true,
    antialias: true,
    mapaSombra: 2048,
    luces: 9,
  },
};

export const AJUSTES_POR_DEFECTO = {
  volumenMaestro: 0.8,
  volumenSfx: 0.9,
  volumenNotificaciones: 0.9,
  preset: 'medio',
  resolucionAdaptativa: true,
  mostrarFps: false,
  sensibilidad: 1,
  invertirY: false,
};

export const GRUPOS_AJUSTES = {
  audio: ['volumenMaestro', 'volumenSfx', 'volumenNotificaciones'],
  graficos: ['preset', 'resolucionAdaptativa', 'mostrarFps'],
  controles: ['sensibilidad', 'invertirY'],
};

/** Devuelve SOLO claves de datos, con tipos y rangos válidos (protege contra un localStorage corrupto). */
function sanear(c = {}) {
  const d = AJUSTES_POR_DEFECTO;
  const num = (v, min, max, def) => (typeof v === 'number' && Number.isFinite(v) ? limitar(v, min, max) : def);
  const bool = (v, def) => (typeof v === 'boolean' ? v : def);
  return {
    volumenMaestro: num(c.volumenMaestro, 0, 1, d.volumenMaestro),
    volumenSfx: num(c.volumenSfx, 0, 1, d.volumenSfx),
    volumenNotificaciones: num(c.volumenNotificaciones, 0, 1, d.volumenNotificaciones),
    preset: PRESETS_GRAFICOS[c.preset] ? c.preset : d.preset,
    resolucionAdaptativa: bool(c.resolucionAdaptativa, d.resolucionAdaptativa),
    mostrarFps: bool(c.mostrarFps, d.mostrarFps),
    sensibilidad: num(c.sensibilidad, 0.2, 3, d.sensibilidad),
    invertirY: bool(c.invertirY, d.invertirY),
  };
}

let temporizador = null;
function persistir(estado) {
  clearTimeout(temporizador);
  temporizador = setTimeout(() => guardarJSON(CLAVE, sanear(estado)), 150);
}

export const useAjustes = crearStore((set, get) => ({
  ...sanear(leerJSON(CLAVE, {})),

  /** Cambia un ajuste (se valida y se guarda). */
  fijar(clave, valor) {
    set(sanear({ ...get(), [clave]: valor }));
    persistir(get());
  },

  /** Restablece un grupo ('audio' | 'graficos' | 'controles'). */
  restablecer(grupo) {
    const parcial = {};
    (GRUPOS_AJUSTES[grupo] ?? []).forEach((k) => {
      parcial[k] = AJUSTES_POR_DEFECTO[k];
    });
    set(parcial);
    persistir(get());
  },
}));

export function presetActual() {
  return PRESETS_GRAFICOS[useAjustes.getState().preset];
}
