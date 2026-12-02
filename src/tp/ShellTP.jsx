/**
 * Shell del Trabajo Práctico: ocupa toda la pantalla con la escena propia del nivel.
 * Al completarse, cierra el nivel reutilizando `completarTP()` (tareas + consulta + recompensa).
 */
import { useJuego } from '../state/useJuego.js';
import { obtenerNivel } from '../data/niveles/index.js';
import { audio } from '../audio/AudioEngine.js';
import { Boton, Tecla } from '../ui/comunes.jsx';
import { tieneTP } from './registro.js';
import Nivel1Modem from './Nivel1Modem.jsx';
import Nivel2Rack from './Nivel2Rack.jsx';
import Nivel3Topologias from './Nivel3Topologias.jsx';
import Nivel4Medios from './Nivel4Medios.jsx';
import Nivel5Osi from './Nivel5Osi.jsx';
import Nivel6Protocolos from './Nivel6Protocolos.jsx';
import Nivel7Numeracion from './Nivel7Numeracion.jsx';
import Nivel8Certificacion from './Nivel8Certificacion.jsx';

const ESCENAS = {
  1: Nivel1Modem,
  2: Nivel2Rack,
  3: Nivel3Topologias,
  4: Nivel4Medios,
  5: Nivel5Osi,
  6: Nivel6Protocolos,
  7: Nivel7Numeracion,
  8: Nivel8Certificacion,
};

export default function ShellTP({ cerrar, alAprobar }) {
  const nivelActivo = useJuego((s) => s.nivelActivo);
  const nivel = obtenerNivel(nivelActivo);
  const Escena = ESCENAS[nivelActivo];

  if (!nivel || !tieneTP(nivelActivo) || !Escena) {
    return (
      <div className="pointer-events-auto absolute inset-0 z-30 flex items-center justify-center p-4">
        <div aria-hidden="true" className="absolute inset-0 bg-ink-950/80 backdrop-blur-[3px] ui-vignette" />
        <div className="ui-glass ui-frame relative w-full max-w-md rounded-2xl p-5 text-center" style={{ '--acento': '#fbbf24' }}>
          <p className="text-sm text-slate-300">Este nivel no tiene un trabajo práctico propio.</p>
          <Boton variante="primario" className="mt-3" onClick={cerrar}>Volver</Boton>
        </div>
      </div>
    );
  }

  const finalizar = () => {
    const r = useJuego.getState().completarTP();
    if (!r.ok) {
      audio.alerta();
      return;
    }
    audio.notificacion();
    alAprobar?.(r);
    useJuego.getState().abrirPanel('resultado');
  };

  return (
    <div className="pointer-events-auto absolute inset-0 z-30 flex flex-col bg-ink-950/85 backdrop-blur-[3px] ui-vignette">
      <div aria-hidden="true" className="absolute inset-0 ui-grid opacity-30" />

      <header className="relative flex items-start gap-3 border-b border-white/[0.07] px-3 py-3 sm:px-5">
        <div aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-neon-cyan/50 bg-neon-cyan/10 font-mono text-lg text-neon-cyan" style={{ boxShadow: '0 0 22px -8px #22d3ee' }}>
          ⚙
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-[9px] uppercase tracking-[0.2em] text-slate-500">
            <span>NETTECH · OPERACIONES</span>
            <span className="h-1 w-1 rounded-full bg-slate-600" />
            <span className="text-neon-cyan">TRABAJO PRÁCTICO</span>
          </div>
          <h2 className="mt-0.5 truncate text-base font-bold text-white sm:text-lg">Nivel {nivel.id}: {nivel.titulo}</h2>
          <p className="truncate text-xs text-slate-400">{nivel.estacion.nombre} · Escena propia de práctica</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden items-center gap-1 font-mono text-[10px] text-slate-500 sm:flex"><Tecla>Esc</Tecla> salir</span>
          <Boton sonido="uiAtras" onClick={cerrar} tamano="sm" variante="fantasma" className="!px-2.5 !py-1.5 text-base" aria-label="Cerrar trabajo práctico">✕</Boton>
        </div>
      </header>

      <main className="relative min-h-0 flex-1 overflow-hidden">
        <Escena onCompletar={finalizar} />
      </main>
    </div>
  );
}
