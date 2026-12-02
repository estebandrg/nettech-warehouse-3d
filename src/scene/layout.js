/**
 * Pure layout + collision module for the warehouse (no three.js, no React, runs in node).
 * World units are meters, Y is up. The floor plan lives on the X/Z plane.
 *
 * Obstacles are either axis-aligned boxes  { t: 'box', minX, maxX, minZ, maxZ }
 * or circles                               { t: 'circle', x, z, r }.
 * The player is a circle (radius RADIO_JUGADOR) pushed out of every obstacle after each step,
 * which gives natural sliding along surfaces.
 */
import { CATALOGO } from '../data/catalogo.js';

export const LIMITES = { minX: -20, maxX: 20, minZ: -14, maxZ: 14 };
export const ALTURA_PAREDES = 7;
export const RADIO_JUGADOR = 0.4;
export const ALTURA_OJOS = 1.7;
export const RADIO_INTERACCION = 2.4;
export const SPAWN = { x: 0, z: 5, yaw: 0 };

const caja = (cx, cz, w, d) => ({ t: 'box', minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2 });
const circulo = (x, z, r) => ({ t: 'circle', x, z, r });

/* ------------------------------------------------------------------ stations */

const COLUMNAS_X = [-15, -5, 5, 15];

/** One entry per CATALOGO item: counter, sign, pad and the point the player must approach. */
export const ESTACIONES = CATALOGO.map((c, i) => {
  const norte = i < 4;
  const x = COLUMNAS_X[i % 4];
  const signo = norte ? -1 : 1; // which wall the station leans on
  return {
    indice: i,
    nivel: c.nivel,
    id: c.estacion,
    x,
    zMostrador: signo * 12.3,
    zCartel: signo * 13.6,
    zPad: signo * 9.5,
    rotY: norte ? 0 : Math.PI, // sign / counter front faces the room
    anchoMostrador: 3.2,
    anchoPad: 3.2,
  };
});

/* --------------------------------------------------------------------- props */

/** Racks along the west and east walls. `rotY` = direction the front faces (+z at 0). */
function crearRacks() {
  const racks = [];
  for (let i = 0; i < 5; i++) {
    const z = -2.3 + i * 1.15;
    racks.push({ x: -19.4, z, rotY: Math.PI / 2, w: 1, d: 0.9, h: 2.4 });
    racks.push({ x: 19.4, z, rotY: -Math.PI / 2, w: 1, d: 0.9, h: 2.4 });
  }
  return racks;
}
export const RACKS = crearRacks();

export const BOBINAS = [
  { x: 11, z: 3, r: 0.6, color: '#f97316' },
  { x: 13.2, z: 3.4, r: 0.55, color: '#22d3ee' },
  { x: 12.2, z: 1, r: 0.5, color: '#a3e635' },
  { x: -12, z: 4, r: 0.55, color: '#f472b6' },
];

export const OSCILOSCOPIO = { x: -8, z: 3, w: 1.3, d: 0.9 };
export const MESA = { x: 0, z: 0, w: 5, d: 1.5, h: 0.9 };
export const NPC = { x: -12.6, z: -8.2, r: 0.45 };

export const OBSTACULOS = [
  ...ESTACIONES.map((e) => caja(e.x, e.zMostrador, e.anchoMostrador, 0.9)),
  ...RACKS.map((r) => {
    const girado = Math.abs(Math.sin(r.rotY)) > 0.5;
    return caja(r.x, r.z, girado ? r.d : r.w, girado ? r.w : r.d);
  }),
  ...BOBINAS.map((b) => circulo(b.x, b.z, b.r)),
  caja(OSCILOSCOPIO.x, OSCILOSCOPIO.z, OSCILOSCOPIO.w, OSCILOSCOPIO.d),
  caja(MESA.x, MESA.z, MESA.w, MESA.d),
  circulo(NPC.x, NPC.z, NPC.r),
];

/* ---------------------------------------------------------------- collisions */

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

/** Pushes the circle (pos, radio) out of one obstacle. Mutates pos. Returns true if it moved. */
export function empujarFuera(pos, radio, o) {
  if (o.t === 'circle') {
    const dx = pos.x - o.x;
    const dz = pos.z - o.z;
    const min = radio + o.r;
    const d2 = dx * dx + dz * dz;
    if (d2 >= min * min) return false;
    const d = Math.sqrt(d2);
    if (d < 1e-6) {
      pos.x = o.x + min;
    } else {
      pos.x = o.x + (dx / d) * min;
      pos.z = o.z + (dz / d) * min;
    }
    return true;
  }
  const cx = clamp(pos.x, o.minX, o.maxX);
  const cz = clamp(pos.z, o.minZ, o.maxZ);
  const dx = pos.x - cx;
  const dz = pos.z - cz;
  const d2 = dx * dx + dz * dz;
  if (d2 >= radio * radio) return false;
  if (d2 > 1e-10) {
    const d = Math.sqrt(d2);
    pos.x = cx + (dx / d) * radio;
    pos.z = cz + (dz / d) * radio;
    return true;
  }
  // Center is inside the box: leave through the nearest face.
  const izq = pos.x - o.minX;
  const der = o.maxX - pos.x;
  const arr = pos.z - o.minZ;
  const aba = o.maxZ - pos.z;
  const m = Math.min(izq, der, arr, aba);
  if (m === izq) pos.x = o.minX - radio;
  else if (m === der) pos.x = o.maxX + radio;
  else if (m === arr) pos.z = o.minZ - radio;
  else pos.z = o.maxZ + radio;
  return true;
}

/** Keeps the circle inside the walls. Mutates pos. */
export function dentroDeLimites(pos, radio, lim = LIMITES) {
  pos.x = clamp(pos.x, lim.minX + radio, lim.maxX - radio);
  pos.z = clamp(pos.z, lim.minZ + radio, lim.maxZ - radio);
}

const PASO_MAX = 0.15;

/**
 * Moves pos by (dx, dz) with collisions against walls and obstacles (sub-stepped to avoid tunneling).
 * Allocation-free. Mutates and returns pos.
 */
export function moverJugador(pos, dx, dz, radio = RADIO_JUGADOR, obstaculos = OBSTACULOS, lim = LIMITES) {
  const largo = Math.sqrt(dx * dx + dz * dz);
  const pasos = largo > PASO_MAX ? Math.ceil(largo / PASO_MAX) : 1;
  const sx = dx / pasos;
  const sz = dz / pasos;
  for (let p = 0; p < pasos; p++) {
    pos.x += sx;
    pos.z += sz;
    for (let it = 0; it < 3; it++) {
      let movido = false;
      for (let i = 0; i < obstaculos.length; i++) if (empujarFuera(pos, radio, obstaculos[i])) movido = true;
      dentroDeLimites(pos, radio, lim);
      if (!movido) break;
    }
  }
  return pos;
}

/** True if a circle at (x, z) overlaps no obstacle and stays inside the walls. */
export function posicionLibre(x, z, radio = RADIO_JUGADOR, obstaculos = OBSTACULOS, lim = LIMITES) {
  if (x < lim.minX + radio || x > lim.maxX - radio || z < lim.minZ + radio || z > lim.maxZ - radio) return false;
  const p = { x, z };
  for (let i = 0; i < obstaculos.length; i++) {
    const a = p.x;
    const b = p.z;
    if (empujarFuera(p, radio - 1e-6, obstaculos[i]) && (p.x !== a || p.z !== b)) return false;
  }
  return true;
}

/** Index of the station whose pad center is within RADIO_INTERACCION of (x, z), or -1. Allocation-free. */
export function estacionCercana(x, z) {
  let mejor = -1;
  let mejorD2 = RADIO_INTERACCION * RADIO_INTERACCION;
  for (let i = 0; i < ESTACIONES.length; i++) {
    const e = ESTACIONES[i];
    const dx = x - e.x;
    const dz = z - e.zPad;
    const d2 = dx * dx + dz * dz;
    if (d2 < mejorD2) {
      mejorD2 = d2;
      mejor = i;
    }
  }
  return mejor;
}

/* ---------------------------------------------------------------------- LEDs */

export const UNIDADES_RACK = 8;

/** World-space positions of the rack LEDs. `porUnidad` = LEDs per rack unit (graphics presets scale it). */
export function generarLeds(porUnidad = 6) {
  const leds = [];
  for (const r of RACKS) {
    const c = Math.cos(r.rotY);
    const s = Math.sin(r.rotY);
    for (let u = 0; u < UNIDADES_RACK; u++) {
      const ly = 0.3 + u * 0.26;
      for (let k = 0; k < porUnidad; k++) {
        const lx = -0.36 + k * (0.72 / Math.max(1, porUnidad - 1));
        const lz = r.d / 2 + 0.03;
        leds.push({ x: r.x + lx * c + lz * s, y: ly, z: r.z - lx * s + lz * c });
      }
    }
  }
  return leds;
}
