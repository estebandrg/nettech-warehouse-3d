/**
 * Pure task checking: decides whether the player's answer to a task is correct.
 * No React, no stores, no audio: it can be tested with `node --test`.
 */
import { normalizarRespuesta } from '../data/schema.js';
import { semilla } from '../utils/mate.js';

/** seleccion: `opcionId` is the chosen option id. */
export function evaluarSeleccion(tarea, opcionId) {
  const opcion = tarea.opciones.find((o) => o.id === opcionId);
  if (!opcion) return { correcta: false, error: null };
  const correcta = opcionId === tarea.correcta;
  return { correcta, error: correcta ? null : opcion.error ?? null };
}

/** clasificar: `asignaciones` is { [itemId]: categoriaId }. Every item must be placed. */
export function evaluarClasificar(tarea, asignaciones = {}) {
  const porItem = {};
  let aciertos = 0;
  for (const it of tarea.items) {
    const dada = asignaciones[it.id];
    porItem[it.id] = dada == null ? null : dada === it.categoria;
    if (porItem[it.id]) aciertos++;
  }
  return { correcta: aciertos === tarea.items.length, aciertos, total: tarea.items.length, porItem };
}

/** ordenar: `orden` is the list of element ids in the order chosen by the player. */
export function evaluarOrdenar(tarea, orden = []) {
  const esperado = tarea.elementos.map((e) => e.id);
  const porPosicion = esperado.map((id, i) => orden[i] === id);
  const correcta = orden.length === esperado.length && porPosicion.every(Boolean);
  return { correcta, porPosicion, aciertos: porPosicion.filter(Boolean).length, total: esperado.length };
}

/** Parses a numeric field ("1 500", "2,5"); returns NaN when empty or not a number. */
export function leerNumero(texto) {
  const limpio = String(texto ?? '').trim().replace(/\s/g, '').replace(',', '.');
  if (limpio === '') return NaN;
  return Number(limpio);
}

/** rango: `valores` is { [campoId]: texto }. A field passes when |valor - correcto| <= tolerancia. */
export function evaluarRango(tarea, valores = {}) {
  const porCampo = {};
  for (const c of tarea.campos) {
    const v = leerNumero(valores[c.id]);
    porCampo[c.id] = Number.isFinite(v) && Math.abs(v - c.correcto) <= (c.tolerancia ?? 0) + 1e-9;
  }
  return { correcta: tarea.campos.every((c) => porCampo[c.id]), porCampo };
}

/** conversion: compares after normalizing spaces, case and leading zeros in the target base. */
export function evaluarConversion(tarea, texto) {
  const dado = normalizarRespuesta(texto, tarea.hacia);
  if (dado === '') return { correcta: false };
  return { correcta: dado === normalizarRespuesta(tarea.respuesta, tarea.hacia) };
}

/** Dispatches by task type. */
export function evaluarTarea(tarea, respuesta) {
  switch (tarea.tipo) {
    case 'seleccion':
      return evaluarSeleccion(tarea, respuesta);
    case 'clasificar':
      return evaluarClasificar(tarea, respuesta);
    case 'ordenar':
      return evaluarOrdenar(tarea, respuesta);
    case 'rango':
      return evaluarRango(tarea, respuesta);
    case 'conversion':
      return evaluarConversion(tarea, respuesta);
    default:
      return { correcta: false };
  }
}

/** Numeric hash of a string (FNV-1a) to seed the shuffle. */
export function hashTexto(texto) {
  let h = 2166136261;
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Deterministic shuffle of ordenar ids (same task → same order); never returns the solved order. */
export function barajarElementos(tarea) {
  const ids = tarea.elementos.map((e) => e.id);
  if (ids.length < 2) return ids;
  const azar = semilla(hashTexto(tarea.id));
  const orden = [...ids];
  for (let i = orden.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [orden[i], orden[j]] = [orden[j], orden[i]];
  }
  if (orden.every((id, i) => id === ids[i])) orden.push(orden.shift());
  return orden;
}
