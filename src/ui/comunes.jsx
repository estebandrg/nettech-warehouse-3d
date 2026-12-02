/** Shared building blocks of the overlay: buttons, console frame, meters and demo visuals. */
import { useEffect, useRef } from 'react';
import { audio } from '../audio/AudioEngine.js';

const VARIANTES = {
  primario: 'border-neon-cyan/60 bg-neon-cyan/10 text-cyan-100 hover:bg-neon-cyan/20 hover:border-neon-cyan',
  neutro: 'border-white/10 bg-white/[0.04] text-slate-200 hover:border-neon-cyan/50 hover:bg-white/[0.08]',
  peligro: 'border-neon-red/50 bg-neon-red/10 text-red-200 hover:bg-neon-red/20 hover:border-neon-red',
  exito: 'border-neon-green/60 bg-neon-green/10 text-emerald-100 hover:bg-neon-green/20 hover:border-neon-green',
  fantasma: 'border-transparent bg-transparent text-slate-400 hover:text-slate-100 hover:bg-white/[0.06]',
};

const TAMANOS = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
  lg: 'px-5 py-2.5 text-sm sm:text-base',
};

export function Boton({ variante = 'neutro', tamano = 'md', sonido = 'uiClic', className = '', onClick, children, icono, ...resto }) {
  return (
    <button
      type="button"
      {...resto}
      onMouseEnter={() => !resto.disabled && audio.uiHover()}
      onClick={(ev) => {
        if (resto.disabled) return;
        audio[sonido]?.();
        onClick?.(ev);
      }}
      className={`pointer-events-auto inline-flex items-center justify-center gap-2 rounded-lg border font-mono font-semibold tracking-wide transition active:translate-y-px disabled:cursor-not-allowed disabled:opacity-40 ${VARIANTES[variante]} ${TAMANOS[tamano]} ${className}`}
    >
      {icono && <span aria-hidden="true" className="text-base leading-none">{icono}</span>}
      {children}
    </button>
  );
}

export function Tecla({ children, className = '' }) {
  return <kbd className={`ui-key ${className}`}>{children}</kbd>;
}

export function Chip({ children, color = '#22d3ee', activo = true, className = '' }) {
  return (
    <span
      className={`ui-chip ${className}`}
      style={{
        color: activo ? color : '#94a3b8',
        borderColor: activo ? `${color}66` : 'rgba(148,163,184,0.18)',
        background: activo ? `${color}14` : 'rgba(15,23,42,0.5)',
      }}
    >
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full" style={{ background: activo ? color : '#475569' }} />
      {children}
    </span>
  );
}

export function Barra({ valor = 0, max = 1, color = '#22d3ee', className = '' }) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (valor / max) * 100)) : 0;
  return (
    <div className={`h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07] ${className}`} role="progressbar" aria-valuemin={0} aria-valuemax={max} aria-valuenow={valor}>
      <div
        className="h-full rounded-full transition-all duration-500"
        style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${color}88, ${color})`, boxShadow: `0 0 12px ${color}88` }}
      />
    </div>
  );
}

export function AnilloProgreso({ valor = 0, max = 1, tamano = 64, grosor = 5, color = '#22d3ee', etiqueta }) {
  const pct = max > 0 ? Math.min(1, Math.max(0, valor / max)) : 0;
  const r = (tamano - grosor) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: tamano, height: tamano }} aria-hidden="true">
      <svg width={tamano} height={tamano} viewBox={`0 0 ${tamano} ${tamano}`} className="-rotate-90">
        <circle cx={tamano / 2} cy={tamano / 2} r={r} fill="none" stroke="rgba(148,163,184,0.16)" strokeWidth={grosor} />
        <circle
          cx={tamano / 2}
          cy={tamano / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={grosor}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          style={{ transition: 'stroke-dashoffset 0.6s cubic-bezier(0.2,0.8,0.2,1)', filter: `drop-shadow(0 0 6px ${color}aa)` }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center font-mono leading-none">
        <span className="text-sm font-bold" style={{ color }}>{etiqueta ?? `${Math.round(pct * 100)}%`}</span>
        <span className="mt-0.5 text-[9px] uppercase tracking-widest text-slate-500">{valor}/{max}</span>
      </div>
    </div>
  );
}

const FOCOS = 'button:not([disabled]), input:not([disabled]), select, textarea, [href], [tabindex]:not([tabindex="-1"])';

/** Dialog frame: glass console with an accent rail, focus trap and optional footer. */
export function Marco({ titulo, subtitulo, onCerrar, etiquetaCerrar = 'Cerrar', ancho = 'max-w-3xl', children, pie, acento = '#22d3ee', icono = '▣', estado = 'EN LÍNEA' }) {
  const ref = useRef(null);
  useEffect(() => {
    const cuerpo = ref.current?.querySelector('[data-cuerpo]');
    (cuerpo?.querySelector(FOCOS) ?? ref.current?.querySelector(FOCOS))?.focus();
  }, []);
  const atrapar = (ev) => {
    if (ev.code !== 'Tab') return;
    const els = [...ref.current.querySelectorAll(FOCOS)];
    if (els.length === 0) return;
    const primero = els[0];
    const ultimo = els[els.length - 1];
    if (ev.shiftKey && document.activeElement === primero) {
      ev.preventDefault();
      ultimo.focus();
    } else if (!ev.shiftKey && document.activeElement === ultimo) {
      ev.preventDefault();
      primero.focus();
    }
  };
  return (
    <div className="pointer-events-auto absolute inset-0 z-30 flex items-center justify-center p-2 sm:p-5">
      <div aria-hidden="true" className="absolute inset-0 bg-ink-950/70 backdrop-blur-[3px] ui-vignette" />
      <div aria-hidden="true" className="absolute inset-0 ui-grid opacity-40" />
      <section
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        onKeyDown={atrapar}
        style={{ '--acento': acento }}
        className={`ui-glass ui-frame ui-aparecer relative flex max-h-full w-full ${ancho} flex-col rounded-2xl text-slate-200 shadow-panel`}
      >
        <header className="relative flex items-start gap-3 border-b border-white/[0.07] px-4 py-3.5 sm:px-5">
          <div
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border font-mono text-lg"
            style={{ color: acento, borderColor: `${acento}55`, background: `${acento}12`, boxShadow: `0 0 22px -8px ${acento}` }}
            aria-hidden="true"
          >
            {icono}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-[9px] uppercase tracking-[0.2em] text-slate-500">
              <span>NETTECH · OPERACIONES</span>
              <span className="h-1 w-1 rounded-full bg-slate-600" />
              <span style={{ color: acento }}>{estado}</span>
            </div>
            <h2 className="mt-0.5 truncate text-base font-bold text-white sm:text-lg">{titulo}</h2>
            {subtitulo && <p className="mt-0.5 truncate text-xs text-slate-400">{subtitulo}</p>}
          </div>
          <div className="flex items-center gap-2">
            <span aria-hidden="true" className="hidden items-center gap-1.5 sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-neon-green ui-pulso" />
              <span className="h-1.5 w-1.5 rounded-full bg-slate-600" />
              <span className="h-1.5 w-1.5 rounded-full bg-slate-600" />
            </span>
            {onCerrar && (
              <Boton sonido="uiAtras" onClick={onCerrar} aria-label={`${etiquetaCerrar} (Esc)`} tamano="sm" variante="fantasma" className="!px-2.5 !py-1.5 text-base">
                ✕
              </Boton>
            )}
          </div>
        </header>
        <div data-cuerpo className="ui-scroll min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5">{children}</div>
        {pie && <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] bg-white/[0.015] px-4 py-3 sm:px-5">{pie}</footer>}
      </section>
    </div>
  );
}

/** Demo visual of the mentor: 'bloques' | 'lista' | 'bits'. `resaltar` = highlighted indexes. */
export function VisualDemo({ visual }) {
  if (!visual) return null;
  const res = new Set(visual.resaltar ?? []);
  const m = (i) => (res.has(i)
    ? 'border-neon-amber/70 bg-neon-amber/10 text-amber-100 shadow-[0_0_24px_-8px_rgba(251,191,36,0.8)]'
    : 'border-white/10 bg-white/[0.035] text-slate-300');

  if (visual.tipo === 'bloques') {
    return (
      <ol className="flex flex-wrap items-stretch gap-2" aria-label="Diagrama de bloques">
        {visual.bloques.map((b, i) => (
          <li key={i} className="flex items-center gap-2">
            <div className={`min-w-[5rem] rounded-lg border px-3 py-2 text-center text-sm transition ${m(i)}`}>
              <div className="font-bold leading-tight">{b.t}</div>
              {b.s && <div className="mt-0.5 text-[10px] uppercase tracking-widest opacity-70">{b.s}</div>}
            </div>
            {i < visual.bloques.length - 1 && (
              <span aria-hidden="true" className="flex items-center text-neon-cyan/70">
                <span className="h-px w-3 bg-current" />
                <span className="-ml-1">›</span>
              </span>
            )}
          </li>
        ))}
      </ol>
    );
  }
  if (visual.tipo === 'lista') {
    return (
      <ul className="space-y-1.5">
        {visual.filas.map((f, i) => (
          <li key={i} className={`flex items-center gap-3 rounded-lg border px-3 py-2 text-sm ${m(i)}`}>
            <span className="w-36 shrink-0 text-[10px] font-bold uppercase tracking-widest opacity-65">{f.k}</span>
            <span className="min-w-0 flex-1 font-mono">{f.v}</span>
          </li>
        ))}
      </ul>
    );
  }
  if (visual.tipo === 'bits') {
    const n = visual.bits.length;
    return (
      <div className="flex flex-wrap gap-1.5" role="group" aria-label={`Bits ${visual.bits}`}>
        {[...visual.bits].map((b, i) => (
          <div key={i} className={`flex w-10 flex-col items-center rounded-lg border py-1.5 ${m(i)}`}>
            <span className="font-mono text-lg font-bold">{b}</span>
            <span className="text-[9px] opacity-65">2^{n - 1 - i}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
}

export function Insignia({ children, color = '#22d3ee', title }) {
  return (
    <span title={title} className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider" style={{ borderColor: `${color}66`, color, background: `${color}12` }}>
      {children}
    </span>
  );
}
