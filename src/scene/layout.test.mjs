import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LIMITES,
  OBSTACULOS,
  ESTACIONES,
  RADIO_JUGADOR,
  RADIO_INTERACCION,
  SPAWN,
  MESA,
  moverJugador,
  posicionLibre,
  estacionCercana,
  generarLeds,
  RACKS,
} from './layout.js';
import { CATALOGO } from '../data/catalogo.js';

const R = RADIO_JUGADOR;

function solapa(x, z, o) {
  if (o.t === 'circle') return Math.hypot(x - o.x, z - o.z) < R + o.r - 1e-4;
  const cx = Math.min(Math.max(x, o.minX), o.maxX);
  const cz = Math.min(Math.max(z, o.minZ), o.maxZ);
  return Math.hypot(x - cx, z - cz) < R - 1e-4;
}

test('one station per CATALOGO entry, in order', () => {
  assert.equal(ESTACIONES.length, CATALOGO.length);
  ESTACIONES.forEach((e, i) => {
    assert.equal(e.id, CATALOGO[i].estacion);
    assert.equal(e.nivel, CATALOGO[i].nivel);
  });
});

test('walking into the work table is blocked', () => {
  const pos = { x: 0, z: MESA.z + MESA.d / 2 + 1 };
  for (let i = 0; i < 100; i++) moverJugador(pos, 0, -0.05);
  assert.ok(pos.z >= MESA.z + MESA.d / 2 + R - 1e-6, `z=${pos.z}`);
  assert.ok(pos.z < MESA.z + MESA.d / 2 + R + 0.01, 'stops flush against the table');
});

test('walking diagonally into a box slides along it', () => {
  const pos = { x: -1, z: MESA.z + MESA.d / 2 + 1 };
  for (let i = 0; i < 40; i++) moverJugador(pos, 0.05, -0.05);
  assert.ok(pos.x > 0.5, `kept moving in x, x=${pos.x}`);
  assert.ok(Math.abs(pos.z - (MESA.z + MESA.d / 2 + R)) < 0.01, `z held at the face, z=${pos.z}`);
});

test('sliding along a circle obstacle keeps the player outside it', () => {
  const o = OBSTACULOS.find((x) => x.t === 'circle');
  const pos = { x: o.x - 3, z: o.z + 0.1 };
  for (let i = 0; i < 120; i++) moverJugador(pos, 0.05, 0);
  assert.ok(!solapa(pos.x, pos.z, o));
  assert.ok(pos.x > o.x + 0.5, 'went around the obstacle');
});

test('walls block the player in every direction', () => {
  const pos = { x: 0, z: 0 };
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const p = { x: 0, z: 5 };
    moverJugador(p, dx * 100, dz * 100);
    assert.ok(p.x >= LIMITES.minX + R - 1e-9 && p.x <= LIMITES.maxX - R + 1e-9);
    assert.ok(p.z >= LIMITES.minZ + R - 1e-9 && p.z <= LIMITES.maxZ - R + 1e-9);
  }
  assert.equal(pos.x, 0);
});

test('a huge single step cannot tunnel through any obstacle', () => {
  for (const o of OBSTACULOS) {
    const cx = o.t === 'circle' ? o.x : (o.minX + o.maxX) / 2;
    const cz = o.t === 'circle' ? o.z : (o.minZ + o.maxZ) / 2;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const sx = cx - dx * 3;
      const sz = cz - dz * 3;
      if (!posicionLibre(sx, sz)) continue;
      const p = { x: sx, z: sz };
      moverJugador(p, dx * 6, dz * 6);
      for (const q of OBSTACULOS) assert.ok(!solapa(p.x, p.z, q), `inside obstacle after crossing ${JSON.stringify(o)}`);
    }
  }
});

test('every station is inside the walls', () => {
  for (const e of ESTACIONES) {
    for (const z of [e.zMostrador, e.zPad, e.zCartel]) {
      assert.ok(z > LIMITES.minZ && z < LIMITES.maxZ, `${e.id} z=${z}`);
    }
    assert.ok(e.x - e.anchoPad / 2 > LIMITES.minX && e.x + e.anchoPad / 2 < LIMITES.maxX, `${e.id} x`);
    assert.ok(Math.abs(e.zPad) + e.anchoPad / 2 < Math.abs(LIMITES.maxZ));
  }
});

test('spawn is free and every station is reachable from it', () => {
  assert.ok(posicionLibre(SPAWN.x, SPAWN.z));
  const paso = 0.25;
  const nx = Math.round((LIMITES.maxX - LIMITES.minX) / paso) + 1;
  const nz = Math.round((LIMITES.maxZ - LIMITES.minZ) / paso) + 1;
  const px = (i) => LIMITES.minX + i * paso;
  const pz = (j) => LIMITES.minZ + j * paso;
  const libre = new Uint8Array(nx * nz);
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) libre[i * nz + j] = posicionLibre(px(i), pz(j)) ? 1 : 0;
  const vis = new Uint8Array(nx * nz);
  const si = Math.round((SPAWN.x - LIMITES.minX) / paso);
  const sj = Math.round((SPAWN.z - LIMITES.minZ) / paso);
  const cola = [[si, sj]];
  vis[si * nz + sj] = 1;
  while (cola.length) {
    const [i, j] = cola.pop();
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const ni = i + a;
      const nj = j + b;
      if (ni < 0 || nj < 0 || ni >= nx || nj >= nz) continue;
      const k = ni * nz + nj;
      if (vis[k] || !libre[k]) continue;
      vis[k] = 1;
      cola.push([ni, nj]);
    }
  }
  for (const e of ESTACIONES) {
    let alcanzable = false;
    for (let i = 0; i < nx && !alcanzable; i++) {
      for (let j = 0; j < nz; j++) {
        if (vis[i * nz + j] && Math.hypot(px(i) - e.x, pz(j) - e.zPad) < RADIO_INTERACCION * 0.7) {
          alcanzable = true;
          break;
        }
      }
    }
    assert.ok(alcanzable, `station ${e.id} is not reachable`);
    assert.equal(estacionCercana(e.x, e.zPad), e.indice);
  }
});

test('estacionCercana returns -1 far from every station', () => {
  assert.equal(estacionCercana(0, 0), -1);
});

test('LED generation scales with density and stays inside the warehouse', () => {
  const a = generarLeds(3);
  const b = generarLeds(6);
  assert.equal(b.length, a.length * 2);
  assert.equal(b.length, RACKS.length * 8 * 6);
  for (const l of b) assert.ok(l.x > LIMITES.minX && l.x < LIMITES.maxX && l.z > LIMITES.minZ && l.z < LIMITES.maxZ);
});
