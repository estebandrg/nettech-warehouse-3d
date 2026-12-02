/**
 * Progresión lineal estricta, rangos y niveles de reputación.
 * El desbloqueo se calcula SOLO a partir de `completados` (lista de ids aprobados al 100 %).
 */

export const RANGO_INICIAL = 'Pasante de Cableado';

/** Rangos de la carrera: índice 0 = inicio, índice n = tras aprobar el nivel n. */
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

/** Un nivel está disponible si es el 1 o si el anterior está aprobado. Es imposible saltarse niveles. */
export function nivelDesbloqueado(idNivel, completados) {
  if (idNivel === 1) return true;
  return completados.includes(idNivel - 1);
}

/** Primer nivel aún no aprobado (o null si la carrera terminó). */
export function siguienteNivel(completados) {
  for (let i = 1; i <= TOTAL_NIVELES; i++) if (!completados.includes(i)) return i;
  return null;
}

/** Rango actual según los niveles aprobados de forma consecutiva desde el 1. */
export function rangoActual(completados) {
  let n = 0;
  while (completados.includes(n + 1) && n < TOTAL_NIVELES) n++;
  return ESCALERA_RANGOS[n];
}

/** Sanea una lista cargada de localStorage: solo conserva el prefijo consecutivo válido. */
export function sanearCompletados(lista) {
  if (!Array.isArray(lista)) return [];
  const set = new Set(lista.filter((x) => Number.isInteger(x) && x >= 1 && x <= TOTAL_NIVELES));
  const out = [];
  for (let i = 1; i <= TOTAL_NIVELES && set.has(i); i++) out.push(i);
  return out;
}
