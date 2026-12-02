/**
 * ÍNDICE DE LA BASE DE DATOS DE NIVELES (8 módulos del cuaderno `guia_fundamentos_redes.ipynb`).
 * Cada archivo `nivelN.js` exporta por defecto un objeto con el formato descrito en `../schema.js`.
 */
import nivel1 from './nivel1.js';
import nivel2 from './nivel2.js';
import nivel3 from './nivel3.js';
import nivel4 from './nivel4.js';
import nivel5 from './nivel5.js';
import nivel6 from './nivel6.js';
import nivel7 from './nivel7.js';
import nivel8 from './nivel8.js';
import { TOTAL_NIVELES, siguienteNivel } from '../progresion.js';

export const NIVELES = [nivel1, nivel2, nivel3, nivel4, nivel5, nivel6, nivel7, nivel8];

export function obtenerNivel(id) {
  return NIVELES[id - 1] ?? null;
}

/** Niveles cuyas guías NetWiki ya están desbloqueadas: el actual y todos los anteriores. */
export function nivelesConWikiVisible(completados) {
  const tope = siguienteNivel(completados) ?? TOTAL_NIVELES;
  return NIVELES.filter((n) => n.id <= tope);
}
