import test from 'node:test';
import assert from 'node:assert/strict';

// localStorage falso, instalado antes de importar el store.
const memoria = new Map();
globalThis.window = {
  localStorage: {
    getItem: (k) => (memoria.has(k) ? memoria.get(k) : null),
    setItem: (k, v) => memoria.set(k, String(v)),
    removeItem: (k) => memoria.delete(k),
  },
};

const { useJuego, CLAVE_PARTIDA } = await import('./useJuego.js');
const { obtenerNivel } = await import('../data/niveles/index.js');

const juego = () => useJuego.getState();

function resolverNivel(id, { conErrores = false } = {}) {
  const nivel = obtenerNivel(id);
  assert.equal(juego().iniciarNivel(id), true);
  for (const t of nivel.tareas) {
    if (conErrores) juego().registrarTarea(t.id, false);
    juego().registrarTarea(t.id, true);
  }
  return juego().aprobarNivel();
}

test.beforeEach(() => {
  memoria.clear();
  juego().nuevaPartida();
});

test('nueva partida: nivel 1 abierto, nada completado, rango inicial', () => {
  assert.deepEqual(juego().completados, []);
  assert.equal(juego().reputacion, 0);
  assert.equal(juego().creditos, 0);
  assert.equal(juego().fase, 'jugando');
});

test('la progresión es lineal: solo el nivel 1 está abierto al inicio', () => {
  assert.equal(juego().iniciarNivel(2), false);
  assert.equal(juego().iniciarNivel(1), true);
  assert.equal(juego().nivelActivo, 1);
  resolverNivel(1);
  assert.equal(juego().iniciarNivel(2), true);
  assert.equal(juego().nivelActivo, 2);
});

test('ids inválidos se rechazan', () => {
  assert.equal(juego().iniciarNivel(0), false);
  assert.equal(juego().iniciarNivel(9), false);
  assert.equal(juego().nivelActivo, null);
});

test('aprobar sin resolver todas las tareas se rechaza y no da recompensa', () => {
  juego().iniciarNivel(1);
  const primera = obtenerNivel(1).tareas[0];
  juego().registrarTarea(primera.id, true);
  const r = juego().aprobarNivel();
  assert.equal(r.ok, false);
  assert.deepEqual(juego().completados, []);
  assert.equal(juego().creditos, 0);
});

test('aprobar el nivel 1 entrega rango, herramienta, mesa, créditos y reputación', () => {
  const nivel = obtenerNivel(1);
  const r = resolverNivel(1);
  assert.equal(r.ok, true);
  assert.deepEqual(juego().completados, [1]);
  assert.equal(juego().creditos, nivel.recompensa.creditos);
  assert.equal(juego().reputacion, nivel.recompensa.reputacion + nivel.tareas.length * 10);
  assert.ok(juego().herramientas.includes(nivel.recompensa.herramienta.id));
  assert.ok(juego().mesa.includes(nivel.recompensa.mesa.id));
  assert.equal(juego().rango, 'Pasante Certificado');
});

test('los errores restan puntos de tarea (4 en vez de 10)', () => {
  const nivel = obtenerNivel(1);
  resolverNivel(1, { conErrores: true });
  assert.equal(juego().reputacion, nivel.recompensa.reputacion + nivel.tareas.length * 4);
});

test('repetir un nivel aprobado no duplica recompensas', () => {
  resolverNivel(1);
  const antes = { c: juego().creditos, r: juego().reputacion, h: [...juego().herramientas] };
  const r = resolverNivel(1);
  assert.equal(r.ok, true);
  assert.equal(juego().creditos, antes.c);
  assert.equal(juego().reputacion, antes.r);
  assert.deepEqual(juego().herramientas, antes.h);
  assert.deepEqual(juego().completados, [1]);
});

test('completarTP aprueba el nivel y entrega la recompensa una sola vez', () => {
  const nivel = obtenerNivel(1);
  juego().iniciarNivel(1);
  const r = juego().completarTP();
  assert.equal(r.ok, true);
  assert.deepEqual(juego().completados, [1]);
  assert.equal(juego().creditos, nivel.recompensa.creditos);
  assert.equal(juego().reputacion, nivel.recompensa.reputacion + nivel.tareas.length * 10 + 25);
  const repetido = juego().completarTP();
  assert.equal(repetido.primeraVez, false);
  assert.equal(juego().creditos, nivel.recompensa.creditos);
});

test('la respuesta excelente al Jefe suma el bono de reputación', () => {
  const nivel = obtenerNivel(1);
  const mejor = nivel.comms.consultaTecnica.opciones.find((o) => o.calidad === 'excelente');
  juego().iniciarNivel(1);
  assert.equal(juego().responderConsulta(mejor.id), 'excelente');
  nivel.tareas.forEach((t) => juego().registrarTarea(t.id, true));
  juego().aprobarNivel();
  assert.equal(juego().reputacion, nivel.recompensa.reputacion + nivel.tareas.length * 10 + 25);
});

test('la carrera se completa en orden y termina en Ingeniero Senior', () => {
  for (let i = 1; i <= 8; i++) assert.equal(resolverNivel(i).ok, true, `nivel ${i}`);
  assert.deepEqual(juego().completados, [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.equal(juego().rango, 'Ingeniero Senior');
});

test('el rango cuenta los niveles aprobados de forma consecutiva', () => {
  resolverNivel(1);
  assert.equal(juego().rango, 'Pasante Certificado');
  assert.equal(juego().iniciarNivel(3), false);
});

test('aprobar un nivel muestra un aviso breve', () => {
  resolverNivel(1);
  assert.match(juego().aviso.texto, /Nivel 1 aprobado/);
});

test('el progreso se guarda y continuar lo restaura', () => {
  resolverNivel(1);
  const guardado = JSON.parse(memoria.get(CLAVE_PARTIDA));
  assert.deepEqual(guardado.completados, [1]);
  juego().irA('menu');
  useJuego.setState({ completados: [], creditos: 0, reputacion: 0, herramientas: [], mesa: [] });
  assert.equal(juego().continuar(), true);
  assert.deepEqual(juego().completados, [1]);
  assert.equal(juego().rango, 'Pasante Certificado');
});

test('un guardado corrupto se sanea: solo el prefijo consecutivo válido', () => {
  memoria.set(CLAVE_PARTIDA, JSON.stringify({ completados: [1, 2, 2, 'x', 99], creditos: -50, reputacion: 'x' }));
  assert.equal(juego().continuar(), true);
  assert.deepEqual(juego().completados, [1, 2]);
  assert.equal(juego().rango, 'Técnico Nivel 1');
  assert.equal(juego().creditos, 0);
  assert.equal(juego().reputacion, 0);
});

test('continuar sin guardado devuelve false', () => {
  assert.equal(juego().continuar(), false);
});

test('reiniciarProgreso borra el guardado', () => {
  resolverNivel(1);
  juego().reiniciarProgreso();
  assert.equal(memoria.has(CLAVE_PARTIDA), false);
  assert.deepEqual(juego().completados, []);
});
