/**
 * Registro de niveles que se resuelven como Trabajo Práctico (TP) con escena propia.
 * Solo los niveles 1 y 2 lo usan; el resto conserva mentor → tareas → consulta.
 */
export const NIVELES_TP = new Set([1, 2]);

export function tieneTP(id) {
  return NIVELES_TP.has(id);
}
