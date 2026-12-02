/**
 * Rangos, placas de reputación y acceso a los niveles.
 * Desde la v2 el jugador elige el orden: todas las estaciones están abiertas desde el inicio.
 * El rango depende de cuántos niveles distintos aprobó, no del orden en que los aprobó.
 */

export const RANGO_INICIAL = 'Pasante de Cableado';

/** Rangos de la carrera: índice n = cantidad de niveles aprobados. */
export const ESCALERA_RANGOS = [
  'Pasante de Cableado',
  'Pasante Certificado',
  'Técnico Nivel 1',
  'Técnico Nivel 2',
  'Técnico de Campo',
  'Especialista de Red',
  'Especialista Senior',
  'Ingeniero de Red',
  'Ingeniero Senior',
];

export const TOTAL_NIVELES = 8;

/** Umbrales de reputación → placa que se muestra sobre la mesa de trabajo. */
export const PLACAS_REPUTACION = [
  { min: 0, id: 'ninguna', nombre: 'Sin placa', color: '#475569' },
  { min: 60, id: 'bronce', nombre: 'Placa de Bronce', color: '#cd7f32' },
  { min: 160, id: 'plata', nombre: 'Placa de Plata', color: '#cbd5e1' },
  { min: 300, id: 'oro', nombre: 'Placa de Oro', color: '#facc15' },
];

export function placaPorReputacion(reputacion) {
  let actual = PLACAS_REPUTACION[0];
  for (const p of PLACAS_REPUTACION) if (reputacion >= p.min) actual = p;
  return actual;
}

/** Todo nivel válido está disponible: el jugador recorre las estaciones en el orden que quiera. */
export function nivelDesbloqueado(idNivel) {
  return Number.isInteger(idNivel) && idNivel >= 1 && idNivel <= TOTAL_NIVELES;
}

/** Primer nivel aún no aprobado (o null si la carrera terminó). Solo orienta al jugador. */
export function siguienteNivel(completados) {
  for (let i = 1; i <= TOTAL_NIVELES; i++) if (!completados.includes(i)) return i;
  return null;
}

/** Rango según la cantidad de niveles distintos aprobados. */
export function rangoActual(completados) {
  const n = new Set(completados.filter((x) => Number.isInteger(x) && x >= 1 && x <= TOTAL_NIVELES)).size;
  return ESCALERA_RANGOS[n];
}

/** Sanea una lista cargada de localStorage: ids únicos, válidos y ordenados. */
export function sanearCompletados(lista) {
  if (!Array.isArray(lista)) return [];
  const set = new Set(lista.filter((x) => Number.isInteger(x) && x >= 1 && x <= TOTAL_NIVELES));
  return [...set].sort((a, b) => a - b);
}
