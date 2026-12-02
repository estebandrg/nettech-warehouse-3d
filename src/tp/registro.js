/**
 * Registro de niveles que se resuelven como Trabajo Práctico (TP) con escena 3D propia.
 * Todos los niveles usan su propio minijuego 3D.
 */
export const NIVELES_TP = new Set([1, 2, 3, 4, 5, 6, 7, 8]);

export function tieneTP(id) {
  return NIVELES_TP.has(id);
}
