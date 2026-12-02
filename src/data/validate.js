/**
 * VALIDADOR DE LA BASE DE DATOS DE NIVELES — NetTech Warehouse 3D
 * ----------------------------------------------------------------------------
 * JavaScript puro (sin JSX ni alias) para que funcione igual en Node y en Vite.
 *
 *   npm run validate                 → valida los 8 niveles + reglas globales
 *   node scripts/validate-data.mjs 1 2   → valida solo los niveles indicados
 *
 * Cada función devuelve un arreglo de mensajes de error (vacío = todo correcto).
 */

import { TIPOS_TAREA, TIPOS_VISUAL, CALIDADES, CONTACTOS, convertirBase } from './schema.js';
import { ESCALERA_RANGOS, TOTAL_NIVELES, PLACAS_REPUTACION } from './progresion.js';
import { CATALOGO } from './catalogo.js';

const BASES = [2, 8, 10, 16];
const DIGITOS = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^[0-9]+$/, 16: /^[0-9A-Fa-f]+$/ };
const HEX = /^#[0-9a-fA-F]{6}$/;
const FUENTE = /^\d+(\.\d+)?$/;
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const esTexto = (v) => typeof v === 'string' && v.trim().length > 0;
const esNumero = (v) => typeof v === 'number' && Number.isFinite(v);
const esLista = (v, min = 0) => Array.isArray(v) && v.length >= min;

/* ------------------------------------------------------------------ visuales */

function validarVisual(v, ctx, err) {
  if (!v || !TIPOS_VISUAL.includes(v.tipo)) return err(`${ctx}: visual.tipo inválido (${v?.tipo})`);
  let largo = 0;
  if (v.tipo === 'bloques') {
    if (!esLista(v.bloques, 2) || !v.bloques.every((b) => esTexto(b?.t))) {
      err(`${ctx}: "bloques" requiere al menos 2 elementos { t, s? }`);
    }
    largo = esLista(v.bloques) ? v.bloques.length : 0;
  } else if (v.tipo === 'lista') {
    if (!esLista(v.filas, 1) || !v.filas.every((f) => esTexto(f?.k) && esTexto(f?.v))) {
      err(`${ctx}: "filas" requiere elementos { k, v } de texto`);
    }
    largo = esLista(v.filas) ? v.filas.length : 0;
  } else {
    if (!esTexto(v.bits) || !DIGITOS[2].test(v.bits)) err(`${ctx}: "bits" debe ser una cadena de 0 y 1`);
    largo = typeof v.bits === 'string' ? v.bits.length : 0;
  }
  if (!esLista(v.resaltar) || !v.resaltar.every((i) => Number.isInteger(i) && i >= 0 && i < largo)) {
    err(`${ctx}: "resaltar" debe ser una lista de índices válidos (puede ser [])`);
  }
}

/* -------------------------------------------------------------------- tareas */

function validarTarea(t, idsWiki, err) {
  if (!esTexto(t?.id)) return err('tarea sin id');
  const c = `tarea "${t.id}"`;
  if (!TIPOS_TAREA.includes(t.tipo)) return err(`${c}: tipo inválido "${t.tipo}"`);
  for (const k of ['titulo', 'enunciado', 'porQue']) if (!esTexto(t[k])) err(`${c}: falta "${k}"`);
  if (!esLista(t.wiki, 1)) err(`${c}: "wiki" debe listar al menos una ficha`);
  else for (const w of t.wiki) if (!idsWiki.has(w)) err(`${c}: la ficha wiki "${w}" no existe en este nivel`);

  switch (t.tipo) {
    case 'seleccion': {
      if (!esLista(t.opciones, 3)) { err(`${c}: requiere al menos 3 opciones`); break; }
      const ids = new Set();
      for (const o of t.opciones) {
        if (!esTexto(o?.id) || !esTexto(o?.texto)) { err(`${c}: opción sin id o texto`); continue; }
        if (ids.has(o.id)) err(`${c}: opción duplicada "${o.id}"`);
        ids.add(o.id);
      }
      if (!ids.has(t.correcta)) err(`${c}: "correcta" no coincide con ninguna opción`);
      for (const o of t.opciones) {
        if (o?.id !== t.correcta && !esTexto(o?.error)) err(`${c}: la opción incorrecta "${o?.id}" necesita "error"`);
      }
      break;
    }
    case 'clasificar': {
      if (!esLista(t.categorias, 2)) { err(`${c}: requiere al menos 2 categorías`); break; }
      if (!esLista(t.items, 4)) { err(`${c}: requiere al menos 4 ítems`); break; }
      const cats = new Set();
      for (const k of t.categorias) {
        if (!esTexto(k?.id) || !esTexto(k?.nombre)) { err(`${c}: categoría sin id o nombre`); continue; }
        if (cats.has(k.id)) err(`${c}: categoría duplicada "${k.id}"`);
        cats.add(k.id);
      }
      const ids = new Set();
      const usadas = new Set();
      for (const it of t.items) {
        if (!esTexto(it?.id) || !esTexto(it?.texto) || !esTexto(it?.porQue)) { err(`${c}: ítem requiere id, texto y porQue`); continue; }
        if (ids.has(it.id)) err(`${c}: ítem duplicado "${it.id}"`);
        ids.add(it.id);
        if (!cats.has(it.categoria)) err(`${c}: el ítem "${it.id}" usa una categoría inexistente "${it.categoria}"`);
        usadas.add(it.categoria);
      }
      for (const id of cats) if (!usadas.has(id)) err(`${c}: la categoría "${id}" no tiene ningún ítem`);
      break;
    }
    case 'ordenar': {
      if (!esLista(t.elementos, 3)) { err(`${c}: requiere al menos 3 elementos`); break; }
      const ids = new Set();
      for (const el of t.elementos) {
        if (!esTexto(el?.id) || !esTexto(el?.texto)) { err(`${c}: elemento sin id o texto`); continue; }
        if (ids.has(el.id)) err(`${c}: elemento duplicado "${el.id}"`);
        ids.add(el.id);
      }
      break;
    }
    case 'rango': {
      if (!esLista(t.campos, 1)) { err(`${c}: requiere al menos 1 campo`); break; }
      const ids = new Set();
      for (const k of t.campos) {
        if (!esTexto(k?.id) || !esTexto(k?.etiqueta) || typeof k?.unidad !== 'string') { err(`${c}: campo requiere id, etiqueta y unidad`); continue; }
        if (ids.has(k.id)) err(`${c}: campo duplicado "${k.id}"`);
        ids.add(k.id);
        if (!esNumero(k.correcto)) err(`${c}: el campo "${k.id}" necesita "correcto" numérico`);
        if (!esNumero(k.tolerancia) || k.tolerancia < 0) err(`${c}: el campo "${k.id}" necesita "tolerancia" numérica >= 0`);
      }
      break;
    }
    case 'conversion': {
      const d = t.desde;
      if (!BASES.includes(d?.base) || !BASES.includes(t.hacia)) { err(`${c}: bases válidas = 2, 8, 10, 16`); break; }
      if (d.base === t.hacia) err(`${c}: la base de origen y destino son la misma`);
      const valor = String(d.valor ?? '');
      if (!DIGITOS[d.base].test(valor)) { err(`${c}: el valor "${valor}" no es válido en base ${d.base}`); break; }
      const esperado = convertirBase(valor, d.base, t.hacia);
      if (String(t.respuesta ?? '').toUpperCase() !== esperado) {
        err(`${c}: respuesta "${t.respuesta}" ≠ ${esperado} (valor real de la conversión)`);
      }
      if (!esLista(t.pasos, 1) || !t.pasos.every(esTexto)) err(`${c}: "pasos" requiere al menos 1 texto`);
      break;
    }
    default:
      break;
  }
  return undefined;
}

/* --------------------------------------------------------------------- comms */

function validarMensajes(lista, ctx, minimo, err) {
  if (!esLista(lista, minimo)) return err(`${ctx}: requiere al menos ${minimo} mensaje(s)`);
  lista.forEach((m, i) => {
    if (!CONTACTOS[m?.de]) err(`${ctx}[${i}]: el contacto "${m?.de}" no existe en CONTACTOS`);
    if (!esTexto(m?.texto)) err(`${ctx}[${i}]: sin texto`);
    if (m?.tipo !== undefined && !['mensaje', 'llamada'].includes(m.tipo)) err(`${ctx}[${i}]: "tipo" debe ser 'mensaje' o 'llamada'`);
  });
  return undefined;
}

function validarConsulta(c, ctx, err) {
  if (!c) return err(`${ctx}: falta`);
  if (!CONTACTOS[c.de]) err(`${ctx}: el contacto "${c.de}" no existe`);
  if (!esTexto(c.pregunta)) err(`${ctx}: falta "pregunta"`);
  if (!esLista(c.opciones, 3)) return err(`${ctx}: requiere al menos 3 opciones`);
  const ids = new Set();
  for (const o of c.opciones) {
    if (!esTexto(o?.id) || !esTexto(o?.texto) || !esTexto(o?.feedback)) { err(`${ctx}: opción requiere id, texto y feedback`); continue; }
    if (ids.has(o.id)) err(`${ctx}: opción duplicada "${o.id}"`);
    ids.add(o.id);
    if (!CALIDADES.includes(o.calidad)) err(`${ctx}: la opción "${o.id}" tiene calidad inválida "${o.calidad}"`);
  }
  const cuenta = (q) => c.opciones.filter((o) => o?.calidad === q).length;
  if (cuenta('excelente') !== 1) err(`${ctx}: debe haber exactamente 1 opción 'excelente'`);
  if (cuenta('vaga') < 1) err(`${ctx}: debe haber al menos 1 opción 'vaga'`);
  if (cuenta('incorrecta') < 1) err(`${ctx}: debe haber al menos 1 opción 'incorrecta'`);
  return undefined;
}

/* --------------------------------------------------------------------- nivel */

export function validarNivel(n) {
  if (!n || typeof n !== 'object') return ['Nivel inválido: no es un objeto'];
  const e = [];
  const err = (m) => e.push(`Nivel ${n.id}: ${m}`);
  if (!Number.isInteger(n.id) || n.id < 1 || n.id > TOTAL_NIVELES) return [`Nivel inválido: id fuera de 1..${TOTAL_NIVELES}`];
  const cat = CATALOGO[n.id - 1];

  if (!SLUG.test(n.slug ?? '')) err('slug inválido (usa kebab-case)');
  for (const k of ['titulo', 'modulo']) if (!esTexto(n[k])) err(`falta "${k}"`);
  if (!esLista(n.fuente, 1) || !n.fuente.every((f) => FUENTE.test(f))) err('"fuente" debe ser una lista de secciones del cuaderno, p. ej. ["2.1"]');

  const est = n.estacion;
  if (!est || !esTexto(est.nombre) || !HEX.test(est.color ?? '')) err('estacion requiere { id, nombre, color "#rrggbb" }');
  else if (est.id !== cat.estacion) err(`estacion.id debe ser "${cat.estacion}"`);

  // Fichas NetWiki
  const idsWiki = new Set();
  if (!esLista(n.wiki, 3)) err('wiki requiere al menos 3 fichas');
  else {
    for (const w of n.wiki) {
      if (!esTexto(w?.id)) { err('ficha wiki sin id'); continue; }
      const c = `wiki "${w.id}"`;
      if (!w.id.startsWith(`n${n.id}-`)) err(`${c}: el id debe empezar por "n${n.id}-"`);
      if (idsWiki.has(w.id)) err(`${c}: id duplicado`);
      idsWiki.add(w.id);
      if (!esTexto(w.titulo) || !esTexto(w.resumen)) err(`${c}: requiere titulo y resumen`);
      if (!esLista(w.puntos, 1) || !w.puntos.every(esTexto)) err(`${c}: "puntos" requiere al menos 1 texto`);
      if (w.tabla !== undefined) {
        const t = w.tabla;
        if (!esLista(t?.cabeceras, 2) || !t.cabeceras.every(esTexto) || !esLista(t.filas, 1)) err(`${c}: tabla inválida`);
        else {
          t.filas.forEach((f, i) => {
            if (!esLista(f) || f.length !== t.cabeceras.length || !f.every(esTexto)) err(`${c}: la fila ${i} no coincide con las cabeceras`);
          });
        }
      }
    }
  }

  // Mentor y demostración in-engine
  if (!esTexto(n.mentor?.saludo)) err('mentor.saludo vacío');
  const demo = n.mentor?.demo;
  if (!esTexto(demo?.titulo) || !esLista(demo?.pasos, 4)) err('mentor.demo requiere titulo y al menos 4 pasos');
  else {
    demo.pasos.forEach((s, i) => {
      const c = `demo paso ${i + 1}`;
      if (!esTexto(s?.titulo) || !esTexto(s?.narracion)) err(`${c}: requiere titulo y narracion`);
      validarVisual(s?.visual, c, err);
    });
  }

  // Tareas
  if (!esLista(n.tareas, 3)) err('requiere al menos 3 tareas');
  else {
    const ids = new Set();
    for (const t of n.tareas) {
      if (esTexto(t?.id)) {
        if (!t.id.startsWith(`n${n.id}-`)) err(`tarea "${t.id}": el id debe empezar por "n${n.id}-"`);
        if (ids.has(t.id)) err(`tarea "${t.id}": id duplicado`);
        ids.add(t.id);
      }
      validarTarea(t, idsWiki, err);
    }
  }

  // Comms
  const cm = n.comms ?? {};
  validarMensajes(cm.inicio, 'comms.inicio', 2, err);
  validarMensajes(cm.durante, 'comms.durante', 1, err);
  validarMensajes(cm.final, 'comms.final', 1, err);
  validarConsulta(cm.consultaTecnica, 'comms.consultaTecnica', err);

  // Recompensa
  const r = n.recompensa;
  if (!r) err('falta "recompensa"');
  else {
    if (r.rango !== ESCALERA_RANGOS[n.id]) err(`recompensa.rango debe ser "${ESCALERA_RANGOS[n.id]}"`);
    const h = r.herramienta;
    if (!esTexto(h?.nombre) || !esTexto(h?.descripcion)) err('recompensa.herramienta requiere nombre y descripcion');
    else if (h.id !== cat.herramienta) err(`recompensa.herramienta.id debe ser "${cat.herramienta}"`);
    if (!esNumero(r.creditos) || r.creditos <= 0) err('recompensa.creditos debe ser un número > 0');
    if (!esNumero(r.reputacion) || r.reputacion <= 0) err('recompensa.reputacion debe ser un número > 0');
    const m = r.mesa;
    if (!esTexto(m?.nombre)) err('recompensa.mesa requiere nombre');
    else if (m.id !== cat.mesa) err(`recompensa.mesa.id debe ser "${cat.mesa}"`);
  }
  return e;
}

/* ---------------------------------------------------------------- base global */

export function validarBase(niveles) {
  if (!esLista(niveles) || niveles.length !== TOTAL_NIVELES) return [`Se esperaban ${TOTAL_NIVELES} niveles`];
  const e = [];
  niveles.forEach((n, i) => {
    if (n?.id !== i + 1) e.push(`Posición ${i + 1}: el nivel tiene id ${n?.id} (deben ir en orden 1..${TOTAL_NIVELES})`);
    e.push(...validarNivel(n));
  });
  const unico = (etiqueta, valores) => {
    const vistos = new Set();
    for (const v of valores) {
      if (vistos.has(v)) e.push(`${etiqueta} duplicado en toda la base: "${v}"`);
      vistos.add(v);
    }
  };
  unico('id de ficha wiki', niveles.flatMap((n) => (n?.wiki ?? []).map((w) => w?.id)));
  unico('id de tarea', niveles.flatMap((n) => (n?.tareas ?? []).map((t) => t?.id)));
  const reputacionTotal = niveles.reduce((s, n) => s + (n?.recompensa?.reputacion ?? 0), 0);
  const techo = PLACAS_REPUTACION[PLACAS_REPUTACION.length - 1].min;
  if (reputacionTotal < techo) e.push(`La reputación total de los niveles (${reputacionTotal}) no alcanza la placa máxima (${techo})`);
  return e;
}

/** Línea de resumen para la consola del validador. */
export function resumenNivel(n) {
  const tipos = {};
  for (const t of n.tareas ?? []) tipos[t.tipo] = (tipos[t.tipo] ?? 0) + 1;
  const tipoTxt = Object.entries(tipos).map(([k, v]) => `${k}×${v}`).join(', ');
  const cm = n.comms ?? {};
  return (
    `Nivel ${n.id} «${n.titulo}»: ${n.wiki?.length ?? 0} fichas wiki, ${n.mentor?.demo?.pasos?.length ?? 0} pasos de demo, ` +
    `${n.tareas?.length ?? 0} tareas (${tipoTxt}), comms ${cm.inicio?.length ?? 0}/${cm.durante?.length ?? 0}/${cm.final?.length ?? 0}, ` +
    `consulta de ${cm.consultaTecnica?.opciones?.length ?? 0} opciones`
  );
}
