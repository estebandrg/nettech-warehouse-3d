import test from 'node:test';
import assert from 'node:assert/strict';
import { NIVELES } from '../data/niveles/index.js';
import {
  evaluarTarea, evaluarSeleccion, evaluarClasificar, evaluarOrdenar, evaluarRango, evaluarConversion,
  barajarElementos, leerNumero,
} from './evaluar.js';

const tareas = NIVELES.flatMap((n) => n.tareas);
const por = (tipo) => tareas.filter((t) => t.tipo === tipo);
const tarea = (id) => tareas.find((t) => t.id === id);

test('seleccion: correct, wrong with per-option error, unknown option', () => {
  const t = tarea('n1-t2-definicion');
  assert.deepEqual(evaluarSeleccion(t, 'a'), { correcta: true, error: null });
  const mala = evaluarSeleccion(t, 'b');
  assert.equal(mala.correcta, false);
  assert.equal(mala.error, t.opciones[1].error);
  assert.deepEqual(evaluarSeleccion(t, 'zzz'), { correcta: false, error: null });
  assert.deepEqual(evaluarSeleccion(t, undefined), { correcta: false, error: null });
});

test('seleccion: the correct option of every task is accepted and the others rejected', () => {
  for (const t of por('seleccion')) {
    for (const o of t.opciones) assert.equal(evaluarTarea(t, o.id).correcta, o.id === t.correcta, t.id);
  }
});

test('clasificar: all correct, partial, empty', () => {
  const t = tarea('n1-t1-enlaces');
  const ok = Object.fromEntries(t.items.map((i) => [i.id, i.categoria]));
  const r = evaluarClasificar(t, ok);
  assert.equal(r.correcta, true);
  assert.equal(r.aciertos, t.items.length);

  const parcial = { ...ok };
  const otra = t.categorias.find((c) => c.id !== t.items[0].categoria).id;
  parcial[t.items[0].id] = otra;
  const p = evaluarClasificar(t, parcial);
  assert.equal(p.correcta, false);
  assert.equal(p.aciertos, t.items.length - 1);
  assert.equal(p.porItem[t.items[0].id], false);

  const incompleto = { [t.items[1].id]: t.items[1].categoria };
  const i = evaluarClasificar(t, incompleto);
  assert.equal(i.correcta, false);
  assert.equal(i.porItem[t.items[0].id], null);
  assert.equal(evaluarClasificar(t, undefined).correcta, false);
});

test('ordenar: solved order, wrong order, incomplete, shuffle is deterministic and unsolved', () => {
  const t = tarea('n5-t1-orden');
  const ids = t.elementos.map((e) => e.id);
  assert.equal(evaluarOrdenar(t, ids).correcta, true);
  const mal = [...ids].reverse();
  const r = evaluarOrdenar(t, mal);
  assert.equal(r.correcta, false);
  assert.equal(r.aciertos, 1); // the middle element stays in place when reversing 5 items
  assert.equal(evaluarOrdenar(t, ids.slice(0, -1)).correcta, false);
  assert.equal(evaluarOrdenar(t, [...ids.slice(0, -1), 'x']).correcta, false);
  for (const o of por('ordenar')) {
    const a = barajarElementos(o);
    assert.deepEqual(a, barajarElementos(o));
    assert.deepEqual([...a].sort(), o.elementos.map((e) => e.id).sort());
    assert.equal(evaluarOrdenar(o, a).correcta, false, o.id);
  }
});

test('rango: exact values, wrong value, empty, tolerance boundary', () => {
  const t = tarea('n8-t4-datos-clave');
  assert.equal(evaluarRango(t, { utp: '100', ipv4: '32', https: '443' }).correcta, true);
  assert.equal(evaluarRango(t, { utp: ' 100 ', ipv4: '32', https: '443' }).correcta, true);
  const mal = evaluarRango(t, { utp: '100', ipv4: '32', https: '444' });
  assert.equal(mal.correcta, false);
  assert.deepEqual(mal.porCampo, { utp: true, ipv4: true, https: false });
  assert.equal(evaluarRango(t, { utp: '', ipv4: '32', https: '443' }).correcta, false);
  assert.equal(evaluarRango(t, {}).correcta, false);
  assert.equal(evaluarRango(t, { utp: 'abc', ipv4: '32', https: '443' }).correcta, false);

  const conTol = { campos: [{ id: 'x', correcto: 10, tolerancia: 0.5 }] };
  assert.equal(evaluarRango(conTol, { x: '10.5' }).correcta, true);
  assert.equal(evaluarRango(conTol, { x: '9,5' }).correcta, true);
  assert.equal(evaluarRango(conTol, { x: '10.51' }).correcta, false);
  assert.equal(evaluarRango(conTol, { x: '9.49' }).correcta, false);
  assert.ok(Number.isNaN(leerNumero('')));
});

test('conversion: spaces, leading zeros, lowercase hex, wrong answers, empty', () => {
  const dec2bin = tarea(NIVELES[6].tareas.find((t) => t.tipo === 'conversion' && t.hacia === 2).id);
  assert.equal(dec2bin.respuesta, '111111111111');
  assert.equal(evaluarConversion(dec2bin, '111111111111').correcta, true);
  assert.equal(evaluarConversion(dec2bin, '1111 1111 1111').correcta, true);
  assert.equal(evaluarConversion(dec2bin, '0000111111111111').correcta, true);
  assert.equal(evaluarConversion(dec2bin, '11111111111').correcta, false);
  assert.equal(evaluarConversion(dec2bin, '').correcta, false);
  assert.equal(evaluarConversion(dec2bin, '   ').correcta, false);
  assert.equal(evaluarConversion(dec2bin, '1111111111112').correcta, false);

  const hex = { tipo: 'conversion', desde: { base: 10, valor: '4095' }, hacia: 16, respuesta: 'FFF' };
  assert.equal(evaluarConversion(hex, 'fff').correcta, true);
  assert.equal(evaluarConversion(hex, '0fFf').correcta, true);
  assert.equal(evaluarConversion(hex, 'FFG').correcta, false);

  const bin2dec = tarea('n7-t3-bin-dec');
  assert.equal(evaluarConversion(bin2dec, '27').correcta, true);
  assert.equal(evaluarConversion(bin2dec, '027').correcta, true);
  assert.equal(evaluarConversion(bin2dec, '28').correcta, false);
});

test('evaluarTarea: every real task rejects an empty answer and accepts its own solution', () => {
  for (const t of tareas) {
    let buena;
    let vacia;
    if (t.tipo === 'seleccion') [buena, vacia] = [t.correcta, undefined];
    else if (t.tipo === 'clasificar') [buena, vacia] = [Object.fromEntries(t.items.map((i) => [i.id, i.categoria])), {}];
    else if (t.tipo === 'ordenar') [buena, vacia] = [t.elementos.map((e) => e.id), []];
    else if (t.tipo === 'rango') [buena, vacia] = [Object.fromEntries(t.campos.map((c) => [c.id, String(c.correcto)])), {}];
    else [buena, vacia] = [t.respuesta, ''];
    assert.equal(evaluarTarea(t, buena).correcta, true, `${t.id} correct`);
    assert.equal(evaluarTarea(t, vacia).correcta, false, `${t.id} empty`);
  }
  assert.equal(evaluarTarea({ tipo: 'otro' }, 1).correcta, false);
});
