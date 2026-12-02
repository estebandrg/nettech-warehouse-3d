/** Heads-up display shown while playing: stats, mission, prompt, FPS, crosshair and key hints. */
import { useEffect, useState } from 'react';
import { useJuego, tareasResueltas } from '../state/useJuego.js';
import { useAjustes } from '../state/useAjustes.js';
import { obtenerNivel } from '../data/niveles/index.js';
import { NIVELES } from '../data/niveles/index.js';
import { placaPorReputacion } from '../data/progresion.js';
import { AnilloProgreso, Barra, Chip, Insignia, Tecla } from './comunes.jsx';

function Fps() {
  const [fps, setFps] = useState(0);
  useEffect(() => {
    let cuadros = 0;
    let t0 = performance.now();
    let id = requestAnimationFrame(function bucle(t) {
      cuadros++;
      if (t - t0 >= 500) {
        setFps(Math.round((cuadros * 1000) / (t - t0)));
        cuadros = 0;
        t0 = t;
      }
      id = requestAnimationFrame(bucle);
    });
    return () => cancelAnimationFrame(id);
  }, []);
  const color = fps >= 50 ? 'text-neon-green' : fps >= 30 ? 'text-neon-amber' : 'text-neon-red';
  return <div className={`ui-chip ${color}`} aria-label={`${fps} fotogramas por segundo`}>{fps} FPS</div>;
}

const TECLAS = [
  ['WASD', 'Mover'],
  ['E', 'Usar'],
  ['N', 'Wiki'],
  ['C', 'Comms'],
  ['M', 'Mapa'],
  ['Esc', 'Pausa'],
];

/** Aviso breve que desaparece solo; el store guarda el último y el HUD lo muestra. */
function Aviso() {
  const aviso = useJuego((s) => s.aviso);
  const [visible, setVisible] = useState(null);
  useEffect(() => {
    if (!aviso) return undefined;
    setVisible(aviso);
    const id = setTimeout(() => setVisible(null), 3200);
    return () => clearTimeout(id);
  }, [aviso]);
  if (!visible) return null;
  return (
    <div key={visible.id} className="ui-pop absolute left-1/2 top-24 z-20 max-w-[92vw] -translate-x-1/2">
      <div className="ui-glass flex items-center gap-2 rounded-full border-neon-green/40 px-4 py-2 text-sm text-neon-green shadow-[0_0_34px_-10px_rgba(52,211,153,0.8)]">
        <span aria-hidden="true" className="grid h-5 w-5 place-items-center rounded-full bg-neon-green/15">✓</span>
        <span className="truncate">{visible.texto}</span>
      </div>
    </div>
  );
}

export default function Hud({ hayPanel }) {
  const rango = useJuego((s) => s.rango);
  const creditos = useJuego((s) => s.creditos);
  const reputacion = useJuego((s) => s.reputacion);
  const indicacion = useJuego((s) => s.indicacion);
  const nivelActivo = useJuego((s) => s.nivelActivo);
  const completados = useJuego((s) => s.completados);
  const resueltas = useJuego(tareasResueltas);
  const mostrarFps = useAjustes((s) => s.mostrarFps);
  const placa = placaPorReputacion(reputacion);
  const nivel = obtenerNivel(nivelActivo);

  const textoIndicacion = indicacion?.startsWith('E · ') ? indicacion.slice(4) : indicacion;

  return (
    <div className="pointer-events-none absolute inset-0 font-mono text-slate-200" aria-live="polite">
      {/* identity */}
      <div className="absolute left-2 top-2 sm:left-4 sm:top-4">
        <div className="ui-glass flex items-center gap-3 rounded-xl px-3 py-2.5 shadow-panel">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-neon-cyan/40 bg-neon-cyan/10 text-lg font-black text-neon-cyan" aria-hidden="true">
            {rango.slice(0, 1)}
          </div>
          <div className="min-w-0">
            <div className="text-[9px] uppercase tracking-[0.2em] text-slate-500">Operador</div>
            <div className="truncate text-sm font-bold text-white">{rango}</div>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] text-slate-400">
              <span title="Estaciones aprobadas">🏭 {completados.length}/{NIVELES.length}</span>
              <span title="Créditos">💳 {creditos}</span>
              <span title="Reputación">⭐ {reputacion}</span>
              <Insignia color={placa.color} title="Placa de reputación">{placa.nombre}</Insignia>
            </div>
          </div>
        </div>
      </div>

      {/* mission */}
      <div className="absolute right-2 top-2 flex max-w-[62vw] flex-col items-end gap-1.5 sm:right-4 sm:top-4">
        {mostrarFps && <Fps />}
        <div className="ui-glass rounded-xl px-3 py-2.5 shadow-panel">
          {nivel ? (
            <div className="flex items-center gap-3">
              <div className="min-w-0 max-w-[34vw]">
                <div className="text-[9px] uppercase tracking-[0.18em] text-neon-amber">Estación activa · Nivel {nivel.id}</div>
                <div className="truncate text-sm font-bold text-white">{nivel.titulo}</div>
                <div className="mt-1 flex items-center gap-2">
                  <Barra valor={resueltas} max={nivel.tareas.length} color={resueltas === nivel.tareas.length ? '#34d399' : '#fbbf24'} className="w-24" />
                  <span className="text-[10px] text-slate-400">{resueltas}/{nivel.tareas.length}</span>
                </div>
              </div>
              <AnilloProgreso valor={resueltas} max={nivel.tareas.length} tamano={54} color={resueltas === nivel.tareas.length ? '#34d399' : '#fbbf24'} />
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <div>
                <div className="text-[9px] uppercase tracking-[0.18em] text-neon-cyan">Objetivo libre</div>
                <div className="text-sm font-bold text-white">Explora el almacén</div>
                <div className="mt-0.5 text-[10px] text-slate-400">Acércate a una estación y pulsa E</div>
              </div>
              <AnilloProgreso valor={completados.length} max={NIVELES.length} tamano={54} color="#22d3ee" />
            </div>
          )}
        </div>
      </div>

      {/* crosshair */}
      {!hayPanel && (
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" aria-hidden="true">
          <div className="relative h-6 w-6">
            <span className="absolute left-1/2 top-1/2 h-1 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-neon-cyan shadow-[0_0_8px_rgba(34,211,238,0.9)]" />
            {[0, 90, 180, 270].map((deg) => (
              <span key={deg} className="absolute left-1/2 top-1/2 h-1.5 w-px origin-bottom bg-neon-cyan/70" style={{ transform: `translate(-50%,-100%) rotate(${deg}deg) translateY(-7px)` }} />
            ))}
          </div>
        </div>
      )}

      {!hayPanel && <Aviso />}

      {/* interaction prompt */}
      {indicacion && !hayPanel && (
        <div className="absolute bottom-20 left-1/2 max-w-[92vw] -translate-x-1/2 sm:bottom-24">
          <div className="ui-glass ui-latido flex items-center gap-3 rounded-xl border-neon-cyan/40 px-3.5 py-2.5 shadow-[0_0_40px_-14px_rgba(34,211,238,0.9)]">
            <Tecla className="!h-8 !min-w-8 !text-sm">E</Tecla>
            <span className="max-w-[74vw] text-sm text-cyan-50">{textoIndicacion}</span>
          </div>
        </div>
      )}

      {/* controls */}
      <ul className="absolute bottom-2 left-1/2 flex max-w-[98vw] -translate-x-1/2 flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-full border border-white/[0.07] bg-ink-950/65 px-3 py-1.5 text-[10px] text-slate-400 backdrop-blur-sm sm:bottom-4 sm:text-xs" aria-label="Controles">
        {TECLAS.map(([k, d]) => (
          <li key={k} className="flex items-center gap-1.5">
            <Tecla className="!h-5 !min-w-5 !text-[9px]">{k}</Tecla> {d}
          </li>
        ))}
      </ul>
    </div>
  );
}
