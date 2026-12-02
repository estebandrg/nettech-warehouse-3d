/**
 * MOTOR DE AUDIO PROCEDURAL (Web Audio API) — cero archivos de sonido.
 *
 *   maestro ← busSfx / busNotif / busAmbiente ← osciladores y ruido
 *
 * Los volúmenes se leen de `useAjustes` y se actualizan en vivo.
 * El navegador exige un gesto del usuario antes de reproducir: `instalarDesbloqueoAudio()`
 * crea/reanuda el AudioContext en el primer clic o tecla.
 */
import { useAjustes } from '../state/useAjustes.js';

const ContextoAudio = typeof window !== 'undefined' ? window.AudioContext || window.webkitAudioContext : null;
const curva = (v) => v * v; // percepción logarítmica aproximada

class MotorAudio {
  constructor() {
    this.ctx = null;
    this.ruido = null;
    this.ambiente = null;
    useAjustes.subscribe(() => this.aplicarVolumenes());
  }

  /** Crea el contexto la primera vez y lo reanuda si el navegador lo suspendió. */
  asegurar() {
    if (!ContextoAudio) return false;
    if (!this.ctx) {
      try {
        this.ctx = new ContextoAudio();
      } catch {
        return false;
      }
      const ctx = this.ctx;
      this.compresor = ctx.createDynamicsCompressor();
      this.compresor.connect(ctx.destination);
      this.maestro = ctx.createGain();
      this.maestro.connect(this.compresor);
      this.busSfx = ctx.createGain();
      this.busSfx.connect(this.maestro);
      this.busNotif = ctx.createGain();
      this.busNotif.connect(this.maestro);
      this.busAmbiente = ctx.createGain();
      this.busAmbiente.connect(this.maestro);
      this.ruido = this.crearRuido();
      this.aplicarVolumenes();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return true;
  }

  crearRuido() {
    const ctx = this.ctx;
    const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const datos = buffer.getChannelData(0);
    for (let i = 0; i < datos.length; i++) datos[i] = Math.random() * 2 - 1;
    return buffer;
  }

  aplicarVolumenes() {
    if (!this.ctx) return;
    const a = useAjustes.getState();
    const t = this.ctx.currentTime;
    this.maestro.gain.setTargetAtTime(curva(a.volumenMaestro), t, 0.02);
    this.busSfx.gain.setTargetAtTime(curva(a.volumenSfx), t, 0.02);
    this.busAmbiente.gain.setTargetAtTime(curva(a.volumenSfx) * 0.6, t, 0.02);
    this.busNotif.gain.setTargetAtTime(curva(a.volumenNotificaciones), t, 0.02);
  }

  destino(bus) {
    return bus === 'notif' ? this.busNotif : this.busSfx;
  }

  /** Un tono con envolvente (ataque rápido + caída exponencial). */
  tono({ tipo = 'sine', f0, f1 = f0, inicio = 0, dur = 0.15, vol = 0.3, ataque = 0.005, bus = 'sfx' }) {
    if (!this.asegurar()) return;
    const t0 = this.ctx.currentTime + inicio;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = tipo;
    osc.frequency.setValueAtTime(f0, t0);
    if (f1 !== f0) osc.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + ataque);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(this.destino(bus));
    osc.start(t0);
    osc.stop(t0 + dur + 0.03);
  }

  /** Ráfaga de ruido filtrado (chasquidos, pasos, soplidos). */
  rafaga({ filtro = 'highpass', frec = 2000, q = 1, inicio = 0, dur = 0.05, vol = 0.3, bus = 'sfx' }) {
    if (!this.asegurar()) return;
    const t0 = this.ctx.currentTime + inicio;
    const fuente = this.ctx.createBufferSource();
    fuente.buffer = this.ruido;
    const f = this.ctx.createBiquadFilter();
    f.type = filtro;
    f.frequency.value = frec;
    f.Q.value = q;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    fuente.connect(f);
    f.connect(g);
    g.connect(this.destino(bus));
    fuente.start(t0, Math.random() * 0.5);
    fuente.stop(t0 + dur + 0.03);
  }

  /* ---------------------------------------------------------------- efectos del juego */

  /** Clic de un conector RJ-45 al encajar la lengüeta. */
  clicRJ45() {
    this.rafaga({ filtro: 'bandpass', frec: 2800, q: 3, dur: 0.03, vol: 0.5 });
    this.tono({ tipo: 'square', f0: 1900, f1: 1200, dur: 0.025, vol: 0.1 });
    this.rafaga({ filtro: 'bandpass', frec: 1800, q: 2, inicio: 0.05, dur: 0.05, vol: 0.35 });
    this.tono({ tipo: 'triangle', f0: 150, f1: 70, inicio: 0.045, dur: 0.09, vol: 0.35 });
  }

  /** Pitido corto de multímetro (continuidad). */
  pitidoMultimetro() {
    this.tono({ tipo: 'square', f0: 2400, dur: 0.12, vol: 0.1 });
    this.tono({ tipo: 'sine', f0: 2400, dur: 0.12, vol: 0.2 });
  }

  /** Notificación del teléfono (dos notas). */
  notificacion() {
    this.tono({ tipo: 'sine', f0: 988, dur: 0.18, vol: 0.28, bus: 'notif' });
    this.tono({ tipo: 'sine', f0: 1319, inicio: 0.12, dur: 0.32, vol: 0.28, bus: 'notif' });
    this.tono({ tipo: 'sine', f0: 2638, inicio: 0.12, dur: 0.2, vol: 0.06, bus: 'notif' });
  }

  /** Alerta de error (dos zumbidos descendentes). */
  alerta() {
    this.tono({ tipo: 'sawtooth', f0: 330, f1: 200, dur: 0.22, vol: 0.2 });
    this.tono({ tipo: 'sawtooth', f0: 330, f1: 190, inicio: 0.27, dur: 0.26, vol: 0.2 });
  }

  /** Fanfarria de nivel completado. */
  fanfarria() {
    const notas = [523.25, 659.25, 783.99, 1046.5];
    notas.forEach((f, i) => {
      this.tono({ tipo: 'triangle', f0: f, inicio: i * 0.13, dur: 0.24, vol: 0.28 });
      this.tono({ tipo: 'square', f0: f, inicio: i * 0.13, dur: 0.24, vol: 0.05 });
    });
    [523.25, 659.25, 783.99, 1046.5].forEach((f) => {
      this.tono({ tipo: 'triangle', f0: f, inicio: 0.6, dur: 1.0, vol: 0.18, ataque: 0.02 });
    });
  }

  /** Paso sobre el piso de concreto. */
  paso() {
    this.rafaga({ filtro: 'lowpass', frec: 520, q: 0.7, dur: 0.07, vol: 0.2 });
    this.tono({ tipo: 'sine', f0: 75, f1: 45, dur: 0.09, vol: 0.18 });
  }

  /** Sonidos de interfaz. */
  uiClic() {
    this.tono({ tipo: 'sine', f0: 700, f1: 520, dur: 0.06, vol: 0.14 });
  }

  uiHover() {
    this.tono({ tipo: 'sine', f0: 920, dur: 0.035, vol: 0.05 });
  }

  uiAtras() {
    this.tono({ tipo: 'sine', f0: 520, f1: 380, dur: 0.07, vol: 0.12 });
  }

  /** Muestra de prueba para los deslizadores de volumen del menú de configuración. */
  muestra(canal) {
    if (canal === 'notif') this.notificacion();
    else if (canal === 'sfx') this.clicRJ45();
    else this.uiClic();
  }

  /* ----------------------------------------------------------------------- ambiente */

  /** Zumbido de almacén: transformadores + aire acondicionado. */
  iniciarAmbiente() {
    if (!this.asegurar() || this.ambiente) return;
    const ctx = this.ctx;
    const salida = ctx.createGain();
    salida.gain.setValueAtTime(0.0001, ctx.currentTime);
    salida.gain.exponentialRampToValueAtTime(0.5, ctx.currentTime + 1.5);
    salida.connect(this.busAmbiente);

    const grave = ctx.createBiquadFilter();
    grave.type = 'lowpass';
    grave.frequency.value = 170;
    const gGrave = ctx.createGain();
    gGrave.gain.value = 0.1;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc2.type = 'sawtooth';
    osc1.frequency.value = 50;
    osc2.frequency.value = 50.7;
    osc1.connect(grave);
    osc2.connect(grave);
    grave.connect(gGrave);
    gGrave.connect(salida);

    const aire = ctx.createBufferSource();
    aire.buffer = this.ruido;
    aire.loop = true;
    const fAire = ctx.createBiquadFilter();
    fAire.type = 'bandpass';
    fAire.frequency.value = 420;
    fAire.Q.value = 0.4;
    const gAire = ctx.createGain();
    gAire.gain.value = 0.05;
    aire.connect(fAire);
    fAire.connect(gAire);
    gAire.connect(salida);

    osc1.start();
    osc2.start();
    aire.start();
    this.ambiente = { salida, fuentes: [osc1, osc2, aire] };
  }

  detenerAmbiente() {
    if (!this.ambiente || !this.ctx) return;
    const { salida, fuentes } = this.ambiente;
    const t = this.ctx.currentTime;
    salida.gain.cancelScheduledValues(t);
    salida.gain.setValueAtTime(Math.max(salida.gain.value, 0.0001), t);
    salida.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
    fuentes.forEach((f) => f.stop(t + 0.7));
    this.ambiente = null;
  }
}

export const audio = new MotorAudio();

/** Llamar una vez al arrancar: desbloquea el audio en el primer gesto del usuario. */
export function instalarDesbloqueoAudio() {
  const desbloquear = () => {
    audio.asegurar();
    window.removeEventListener('pointerdown', desbloquear);
    window.removeEventListener('keydown', desbloquear);
  };
  window.addEventListener('pointerdown', desbloquear);
  window.addEventListener('keydown', desbloquear);
  return () => {
    window.removeEventListener('pointerdown', desbloquear);
    window.removeEventListener('keydown', desbloquear);
  };
}
