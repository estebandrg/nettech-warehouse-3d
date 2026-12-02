/**
 * ESTADO DEL JUEGO — progresión, guardado y recompensas.
 * ----------------------------------------------------------------------------
 * Fuente de verdad del avance. El desbloqueo se calcula SOLO desde `completados`
 * (ver `progresion.js`), así que no hay forma de saltarse niveles.
 *
 * Uso:
 *   const fase = useJuego((s) => s.fase);       // en componentes
 *   useJuego.getState().iniciarNivel(3);        // fuera de React (p. ej. en la escena)
 *
 * Fases: 'menu' | 'jugando' | 'pausa' | 'ajustes' | 'creditos'.
 * Paneles (cuando se juega): null | 'wiki' | 'comms' | 'mentor' | 'tarea' | 'consulta' | 'resultado'.
 */
import { crearStore } from './crearStore.js';
import { leerJSON, guardarJSON, borrarClave } from '../utils/almacenamiento.js';
import { obtenerNivel } from '../data/niveles/index.js';
import { BONO_REPUTACION, PUNTOS_TAREA } from '../data/schema.js';
import { nivelDesbloqueado, rangoActual, sanearCompletados, siguienteNivel } from '../data/progresion.js';

export const CLAVE_PARTIDA = 'nettech3d.partida.v1';

const numeroNoNegativo = (v) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);
const listaDeTextos = (v) => (Array.isArray(v) ? [...new Set(v.filter((x) => typeof x === 'string'))] : []);

/** Convierte un guardado cualquiera en un estado de progreso válido. */
function sanearPartida(c) {
  const base = c && typeof c === 'object' ? c : {};
  const completados = sanearCompletados(base.completados);
  return {
    completados,
    reputacion: numeroNoNegativo(base.reputacion),
    creditos: numeroNoNegativo(base.creditos),
    herramientas: listaDeTextos(base.herramientas),
    mesa: listaDeTextos(base.mesa),
    rango: rangoActual(completados),
  };
}

const PROGRESO_VACIO = {
  nivelActivo: null,
  progreso: {}, // { [tareaId]: { resuelta, errores, puntos } }
  consulta: null, // { opcionId, calidad } del nivel activo
  panel: null,
  indicacion: null,
  aviso: null, // { id, texto } efímero, lo consume el HUD
};

const PARTIDA_VACIA = sanearPartida({});

function guardar(s) {
  guardarJSON(CLAVE_PARTIDA, {
    completados: s.completados,
    reputacion: s.reputacion,
    creditos: s.creditos,
    herramientas: s.herramientas,
    mesa: s.mesa,
  });
}

export const useJuego = crearStore((set, get) => ({
  fase: 'menu',
  ...PARTIDA_VACIA,
  ...PROGRESO_VACIO,
  hayGuardado: leerJSON(CLAVE_PARTIDA, null) != null,

  /** Muestra un aviso corto en el HUD (feedback breve en lugar de paneles de texto). */
  avisar(texto) {
    set({ aviso: { id: Date.now() + Math.random(), texto } });
  },

  /* ----------------------------------------------------------- navegación */
  irA(fase) {
    set({ fase, panel: fase === 'jugando' ? get().panel : null });
  },

  abrirPanel(panel) {
    set({ panel });
  },

  cerrarPanel() {
    set({ panel: null });
  },

  /** Texto corto de ayuda para el HUD ("Pulsa E para hablar con Don Rufino"). */
  fijarIndicacion(texto) {
    if (get().indicacion !== texto) set({ indicacion: texto });
  },

  pausar() {
    if (get().fase === 'jugando') set({ fase: 'pausa' });
  },

  reanudar() {
    if (get().fase === 'pausa') set({ fase: 'jugando' });
  },

  /* -------------------------------------------------------------- partidas */
  nuevaPartida() {
    borrarClave(CLAVE_PARTIDA);
    set({ ...PARTIDA_VACIA, ...PROGRESO_VACIO, fase: 'jugando', hayGuardado: false });
  },

  /** Carga el guardado (saneado). Devuelve false si no hay ninguno. */
  continuar() {
    const crudo = leerJSON(CLAVE_PARTIDA, null);
    if (crudo == null) return false;
    set({ ...sanearPartida(crudo), ...PROGRESO_VACIO, fase: 'jugando', hayGuardado: true });
    return true;
  },

  reiniciarProgreso() {
    borrarClave(CLAVE_PARTIDA);
    set({ ...PARTIDA_VACIA, ...PROGRESO_VACIO, hayGuardado: false });
  },

  /* ---------------------------------------------------------------- niveles */
  /** Abre un nivel. Falla (false) si está bloqueado o no existe. */
  iniciarNivel(id) {
    const s = get();
    if (!obtenerNivel(id) || !nivelDesbloqueado(id, s.completados)) return false;
    set({ ...PROGRESO_VACIO, nivelActivo: id, fase: s.fase === 'menu' ? 'jugando' : s.fase });
    return true;
  },

  salirNivel() {
    set({ ...PROGRESO_VACIO });
  },

  /** Registra un intento de tarea. Una tarea resuelta no vuelve a puntuar. */
  registrarTarea(tareaId, correcta) {
    const s = get();
    const nivel = obtenerNivel(s.nivelActivo);
    if (!nivel || !nivel.tareas.some((t) => t.id === tareaId)) return null;
    const previo = s.progreso[tareaId] ?? { resuelta: false, errores: 0, puntos: 0 };
    if (previo.resuelta) return previo;
    const siguiente = correcta
      ? { resuelta: true, errores: previo.errores, puntos: previo.errores === 0 ? PUNTOS_TAREA.limpia : PUNTOS_TAREA.conErrores }
      : { ...previo, errores: previo.errores + 1 };
    set({ progreso: { ...s.progreso, [tareaId]: siguiente } });
    return siguiente;
  },

  /** Responde la consulta técnica del nivel. Devuelve la calidad ('excelente' | 'vaga' | 'incorrecta') o null. */
  responderConsulta(opcionId) {
    const s = get();
    const nivel = obtenerNivel(s.nivelActivo);
    const opcion = nivel?.comms.consultaTecnica.opciones.find((o) => o.id === opcionId);
    if (!opcion || s.consulta) return s.consulta?.calidad ?? null;
    set({ consulta: { opcionId, calidad: opcion.calidad } });
    return opcion.calidad;
  },

  /**
   * Completa un nivel resuelto como trabajo práctico (TP): marca sus tareas, registra la
   * consulta excelente y aprueba el nivel reutilizando el flujo de recompensas existente.
   */
  completarTP() {
    const s = get();
    const nivel = obtenerNivel(s.nivelActivo);
    if (!nivel) return { ok: false, motivo: 'sin-nivel' };
    for (const t of nivel.tareas) {
      if (!get().progreso[t.id]?.resuelta) get().registrarTarea(t.id, true);
    }
    if (!get().consulta) {
      const mejor = nivel.comms.consultaTecnica.opciones.find((o) => o.calidad === 'excelente');
      if (mejor) get().responderConsulta(mejor.id);
    }
    return get().aprobarNivel();
  },

  /**
   * Aprueba el nivel activo si TODAS sus tareas están resueltas. La primera vez entrega la
   * recompensa (rango, herramienta, mesa, créditos y reputación); repetirlo no la duplica.
   */
  aprobarNivel() {
    const s = get();
    const nivel = obtenerNivel(s.nivelActivo);
    if (!nivel) return { ok: false, motivo: 'sin-nivel' };
    const pendientes = nivel.tareas.filter((t) => !s.progreso[t.id]?.resuelta);
    if (pendientes.length > 0) return { ok: false, motivo: 'tareas-pendientes', pendientes: pendientes.map((t) => t.id) };

    if (s.completados.includes(nivel.id)) return { ok: true, primeraVez: false, nivel };

    const puntosTareas = nivel.tareas.reduce((suma, t) => suma + s.progreso[t.id].puntos, 0);
    const bono = s.consulta ? BONO_REPUTACION[s.consulta.calidad] ?? 0 : 0;
    const reputacionGanada = nivel.recompensa.reputacion + puntosTareas + bono;
    const completados = sanearCompletados([...s.completados, nivel.id]);
    const siguiente = {
      completados,
      rango: rangoActual(completados),
      creditos: s.creditos + nivel.recompensa.creditos,
      reputacion: s.reputacion + reputacionGanada,
      herramientas: listaDeTextos([...s.herramientas, nivel.recompensa.herramienta.id]),
      mesa: listaDeTextos([...s.mesa, nivel.recompensa.mesa.id]),
      hayGuardado: true,
    };
    set(siguiente);
    guardar(get());
    get().avisar(`Nivel ${nivel.id} aprobado: ${siguiente.rango}`);
    return {
      ok: true,
      primeraVez: true,
      nivel,
      reputacionGanada,
      creditosGanados: nivel.recompensa.creditos,
      siguienteNivel: siguienteNivel(completados),
    };
  },
}));

/* ------------------------------------------------------------ derivados */

/** Cantidad de tareas resueltas del nivel activo. */
export function tareasResueltas(estado) {
  return Object.values(estado.progreso).filter((p) => p.resuelta).length;
}
