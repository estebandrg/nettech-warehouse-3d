/** Piezas visuales compartidas por las escenas de Trabajo Práctico (TP). */
import { Chip } from '../ui/comunes.jsx';

/** LED de un equipo: apagado (gris) o encendido con halo de color. */
export function Led({ color = '#34d399', on = false, label }) {
  return (
    <span className="inline-flex items-center gap-1.5" title={label}>
      <span
        aria-hidden="true"
        className={`tp-led h-2.5 w-2.5 shrink-0 rounded-full ${on ? 'tp-led-on' : ''}`}
        style={on ? { background: color, boxShadow: `0 0 10px 1px ${color}` } : { background: '#334155' }}
      />
      {label && <span className={`font-mono text-[9px] uppercase tracking-wider ${on ? 'text-slate-200' : 'text-slate-500'}`}>{label}</span>}
    </span>
  );
}

/** Íconos SVG sencillos de los cinco dispositivos del rack. */
export function IconoDispositivo({ id, color = '#22d3ee' }) {
  const trazo = { stroke: color, strokeWidth: 1.6, fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' };
  return (
    <svg viewBox="0 0 40 32" className="h-8 w-10 shrink-0" aria-hidden="true">
      {id === 'repetidor' && (
        <>
          <path d="M6 16h10M24 16h10" {...trazo} />
          <path d="M14 11l4 5-4 5M26 11l-4 5 4 5" {...trazo} />
          <circle cx="20" cy="16" r="3" {...trazo} />
        </>
      )}
      {id === 'hub' && (
        <>
          <circle cx="20" cy="16" r="8" {...trazo} />
          <path d="M20 8v16M12 16h16M14 10l12 12M26 10L14 22" {...trazo} strokeWidth={0.9} opacity={0.7} />
          <circle cx="20" cy="16" r="1.6" fill={color} stroke="none" />
        </>
      )}
      {id === 'switch' && (
        <>
          <rect x="5" y="10" width="30" height="14" rx="2" {...trazo} />
          <path d="M11 17h4M19 17h4M27 17h2" {...trazo} />
          <circle cx="9" cy="21" r="1" fill={color} stroke="none" />
          <circle cx="30" cy="21" r="1" fill={color} stroke="none" />
        </>
      )}
      {id === 'router' && (
        <>
          <rect x="6" y="15" width="28" height="9" rx="2" {...trazo} />
          <path d="M12 15V9M28 15V9M12 9l-3-3M12 9l3-3M28 9l-3-3M28 9l3-3" {...trazo} />
          <circle cx="20" cy="20" r="1.4" fill={color} stroke="none" />
        </>
      )}
      {id === 'gateway' && (
        <>
          <path d="M5 22h8a4 4 0 0 1 4-4h2a4 4 0 0 0 4-4h8" {...trazo} />
          <path d="M5 10h8a4 4 0 0 0 4 4h2a4 4 0 0 1 4 4h8" {...trazo} opacity={0.55} />
          <circle cx="20" cy="14" r="1.6" fill={color} stroke="none" />
        </>
      )}
    </svg>
  );
}

/** Tira de pasos numerados con estado pendiente / activo / hecho. */
export function Pasos({ pasos, activo = 0 }) {
  return (
    <ol className="flex flex-wrap items-center gap-1.5" aria-label="Progreso del trabajo práctico">
      {pasos.map((p, i) => {
        const hecho = i < activo;
        const esActivo = i === activo;
        return (
          <li key={p} className="flex-1">
            <div className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-[11px] transition ${hecho ? 'border-neon-green/50 bg-neon-green/10 text-emerald-200' : esActivo ? 'border-neon-cyan/60 bg-neon-cyan/10 text-cyan-100' : 'border-white/10 bg-white/[0.03] text-slate-500'}`}>
              <span aria-hidden="true" className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border font-mono text-[10px] font-bold ${hecho ? 'border-neon-green/60 text-neon-green' : esActivo ? 'border-neon-cyan text-neon-cyan' : 'border-white/15 text-slate-500'}`}>
                {hecho ? '✓' : i + 1}
              </span>
              <span className="min-w-0 truncate">{p}</span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/** Encabezado de sección dentro de una escena TP. */
export function RotuloTP({ children, color = '#22d3ee', extra }) {
  return (
    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
      <Chip color={color}>{children}</Chip>
      {extra}
    </div>
  );
}
