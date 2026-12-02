/**
 * Player + camera controller (renders nothing).
 * - fase menu/ajustes/creditos: slow orbital camera around the warehouse.
 * - fase jugando: first person (WASD + pointer-lock mouse look) with collisions, footsteps and
 *   station interaction (E). Frozen when a panel is open or fase === 'pausa'.
 * The per-frame loop is allocation-free and reads the stores with getState().
 */
import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useJuego } from '../state/useJuego.js';
import { useAjustes } from '../state/useAjustes.js';
import { obtenerNivel } from '../data/niveles/index.js';
import { audio } from '../audio/AudioEngine.js';
import { instalarEscuchasPuntero, pedirPuntero, punteroBloqueado, registrarCanvas, soltarPuntero } from '../systems/puntero.js';
import { ALTURA_OJOS, ESTACIONES, NPC, SPAWN, estacionCercana, moverJugador } from './layout.js';

const VELOCIDAD = 3.6;
const FACTOR_CORRER = 1.6;
const LONGITUD_PASO = 1.9;
const RADIANES_POR_PIXEL = 0.0022;
const LIMITE_PITCH = 1.5;

// Static prompt texts, built once (the frame loop never builds strings).
const TEXTO_ABIERTA = ESTACIONES.map((e) => `E · Nivel ${e.nivel}`);
const TEXTO_REPETIR = ESTACIONES.map((e) => `E · Repetir ${e.nivel}`);
const TEXTO_NPC = 'E · Técnico Senior';

// Short tips from the Técnico Senior; each E press shows the next one.
const CONSEJOS = [
  'Empieza por la capa física: cable, energía, LEDs.',
  'Sin enlace no hay IP: sube de capa en orden.',
  'Un octeto de 8 bits llega como máximo a 255.',
  'El dúplex completo transmite en ambos sentidos.',
];
let siguienteConsejo = 0;

const TECLAS = {
  KeyW: 'w', ArrowUp: 'w', KeyS: 's', ArrowDown: 's', KeyA: 'a', ArrowLeft: 'a', KeyD: 'd', ArrowRight: 'd',
  ShiftLeft: 'shift', ShiftRight: 'shift',
};

export default function Controlador() {
  const camera = useThree((s) => s.camera);
  const gl = useThree((s) => s.gl);
  const est = useRef({
    pos: { x: SPAWN.x, z: SPAWN.z },
    yaw: SPAWN.yaw,
    pitch: 0,
    bob: 0,
    mov: 0,
    paso: 0,
    enPartida: false,
    faseAnt: null,
    pulsoE: false,
    indicacion: null,
    teclas: { w: false, a: false, s: false, d: false, shift: false },
  });

  useEffect(() => {
    camera.rotation.order = 'YXZ';
  }, [camera]);

  useEffect(() => {
    const s = est.current;
    const canvas = gl.domElement;
    registrarCanvas(canvas);

    const activo = () => {
      const j = useJuego.getState();
      return j.fase === 'jugando' && j.panel === null;
    };
    const limpiarTeclas = () => {
      const t = s.teclas;
      t.w = t.a = t.s = t.d = t.shift = false;
    };
    const alBajar = (e) => {
      if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      const k = TECLAS[e.code];
      if (k) {
        s.teclas[k] = true;
        if (activo() && k !== 'shift') e.preventDefault();
      } else if (e.code === 'KeyE' && !e.repeat && activo()) s.pulsoE = true;
    };
    const alSubir = (e) => {
      const k = TECLAS[e.code];
      if (k) s.teclas[k] = false;
    };
    const alMover = (e) => {
      if (!activo() || !punteroBloqueado()) return;
      const a = useAjustes.getState();
      const sens = a.sensibilidad * RADIANES_POR_PIXEL;
      s.yaw -= e.movementX * sens;
      s.pitch -= e.movementY * sens * (a.invertirY ? -1 : 1);
      if (s.pitch > LIMITE_PITCH) s.pitch = LIMITE_PITCH;
      else if (s.pitch < -LIMITE_PITCH) s.pitch = -LIMITE_PITCH;
    };
    const alClic = () => {
      if (activo()) pedirPuntero();
    };

    window.addEventListener('keydown', alBajar);
    window.addEventListener('keyup', alSubir);
    window.addEventListener('blur', limpiarTeclas);
    document.addEventListener('mousemove', alMover);
    canvas.addEventListener('click', alClic);

    // Pointer lost while playing without a panel (ESC) → pause. A panel opening releases it on purpose.
    const quitarPuntero = instalarEscuchasPuntero({
      alCambiar: (bloqueado) => {
        const j = useJuego.getState();
        if (!bloqueado && j.fase === 'jugando' && j.panel === null) {
          limpiarTeclas();
          j.pausar();
        }
      },
      alError: () => {},
    });

    // Release the pointer whenever a panel opens or the phase leaves 'jugando'.
    const soltarSiHaceFalta = () => {
      const j = useJuego.getState();
      if ((j.fase !== 'jugando' || j.panel !== null) && punteroBloqueado()) soltarPuntero();
    };
    const desuscribir = useJuego.subscribe(soltarSiHaceFalta);
    soltarSiHaceFalta();

    return () => {
      window.removeEventListener('keydown', alBajar);
      window.removeEventListener('keyup', alSubir);
      window.removeEventListener('blur', limpiarTeclas);
      document.removeEventListener('mousemove', alMover);
      canvas.removeEventListener('click', alClic);
      quitarPuntero();
      desuscribir();
      registrarCanvas(null);
    };
  }, [gl]);

  useFrame((state, delta) => {
    const s = est.current;
    const j = useJuego.getState();
    const fase = j.fase;
    const jugando = fase === 'jugando';

    if (fase !== s.faseAnt) {
      s.faseAnt = fase;
      if (fase === 'menu') s.enPartida = false;
      if (jugando && !s.enPartida) {
        s.enPartida = true;
        s.pos.x = SPAWN.x;
        s.pos.z = SPAWN.z;
        s.yaw = SPAWN.yaw;
        s.pitch = 0;
        s.paso = 0;
      }
      if (fase === 'pausa') s.enPartida = true;
      s.pulsoE = false;
      if (!jugando && s.indicacion !== null) {
        s.indicacion = null;
        j.fijarIndicacion(null);
      }
    }

    if (fase === 'jugando' || fase === 'pausa') {
      if (jugando) {
        if (j.panel === null) simular(s, j, Math.min(delta, 0.05));
        else {
          s.pulsoE = false;
          s.mov = 0;
          if (s.indicacion !== null) {
            s.indicacion = null;
            j.fijarIndicacion(null);
          }
        }
      }
      camera.position.set(s.pos.x, ALTURA_OJOS + Math.sin(s.bob) * 0.03 * s.mov, s.pos.z);
      camera.rotation.set(s.pitch, s.yaw, 0);
    } else {
      const t = state.clock.elapsedTime * 0.09;
      camera.position.set(Math.cos(t) * 15, 4.6 + Math.sin(t * 3) * 0.7, Math.sin(t) * 9.5);
      camera.lookAt(0, 1.2, 0);
    }
  });

  return null;
}

function simular(s, j, dt) {
  const t = s.teclas;
  const ix = (t.d ? 1 : 0) - (t.a ? 1 : 0);
  const iz = (t.s ? 1 : 0) - (t.w ? 1 : 0);
  let moved = 0;
  if (ix !== 0 || iz !== 0) {
    const norm = 1 / Math.sqrt(ix * ix + iz * iz);
    const vel = VELOCIDAD * (t.shift ? FACTOR_CORRER : 1) * dt * norm;
    const sen = Math.sin(s.yaw);
    const cos = Math.cos(s.yaw);
    const x0 = s.pos.x;
    const z0 = s.pos.z;
    moverJugador(s.pos, (ix * cos + iz * sen) * vel, (-ix * sen + iz * cos) * vel);
    const dx = s.pos.x - x0;
    const dz = s.pos.z - z0;
    moved = Math.sqrt(dx * dx + dz * dz);
  }
  s.mov += ((moved > 1e-4 ? 1 : 0) - s.mov) * Math.min(1, dt * 10);
  if (moved > 1e-4) {
    s.bob += moved * 3.3;
    s.paso += moved;
    if (s.paso >= LONGITUD_PASO) {
      s.paso -= LONGITUD_PASO;
      audio.paso();
    }
  }

  // Interaction
  const idx = estacionCercana(s.pos.x, s.pos.z);
  let texto = null;
  if (idx >= 0) {
    const nivel = ESTACIONES[idx].nivel;
    texto = j.completados.includes(nivel) ? TEXTO_REPETIR[idx] : TEXTO_ABIERTA[idx];
    if (s.pulsoE && j.iniciarNivel(nivel)) {
      j.abrirPanel('mentor');
      audio.uiClic();
    }
  } else {
    const dx = s.pos.x - NPC.x;
    const dz = s.pos.z - NPC.z;
    if (dx * dx + dz * dz < 6) {
      texto = TEXTO_NPC;
      if (s.pulsoE) {
        j.avisar(CONSEJOS[siguienteConsejo]);
        siguienteConsejo = (siguienteConsejo + 1) % CONSEJOS.length;
        audio.notificacion();
      }
    }
  }
  s.pulsoE = false;
  if (texto !== s.indicacion) {
    s.indicacion = texto;
    j.fijarIndicacion(texto);
  }
}
