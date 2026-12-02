/** Interactive task solvers: drag & drop, dials, bit switches and keypads. */
import { useEffect, useMemo, useState } from 'react';
import { NOMBRE_BASE } from '../data/schema.js';
import { evaluarSeleccion, evaluarClasificar, evaluarOrdenar, evaluarRango, evaluarConversion, barajarElementos } from './evaluar.js';
import { Boton, Tecla } from './comunes.jsx';

const Aviso = ({ ok, children }) => (
  <p role="status" className={`mt-3 rounded-lg border px-3 py-2 text-sm ${ok ? 'border-neon-green/50 bg-neon-green/10 text-neon-green' : 'border-neon-red/50 bg-neon-red/10 text-neon-red'}`}>{children}</p>
);

const COLORES = ['#22d3ee', '#fbbf24', '#a78bfa', '#f472b6', '#34d399', '#fb923c'];

/* ------------------------------------------------------------------ seleccion */
function Seleccion({ tarea, onIntento }) {
  const [sel, setSel] = useState(null);
  const [falladas, setFalladas] = useState({}); // { opcionId: mensaje }

  useEffect(() => {
    const alTecla = (ev) => {
      if (ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      const tag = ev.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const n = Number(ev.key);
      if (Number.isInteger(n) && n >= 1 && n <= tarea.opciones.length) {
        const o = tarea.opciones[n - 1];
        if (!falladas[o.id]) setSel(o.id);
      }
    };
    window.addEventListener('keydown', alTecla);
    return () => window.removeEventListener('keydown', alTecla);
  }, [tarea.opciones, falladas]);

  const comprobar = () => {
    const r = evaluarSeleccion(tarea, sel);
    if (!r.correcta) setFalladas((f) => ({ ...f, [sel]: r.error ?? 'Esa opción no es correcta.' }));
    onIntento(r.correcta);
  };

  return (
    <div>
      <p className="mb-3 flex items-center gap-2 text-[11px] uppercase tracking-widest text-slate-500">
        <span>Selecciona un módulo</span><span className="text-slate-700">·</span><span>Teclas 1–{tarea.opciones.length}</span>
      </p>
      <div className="grid gap-2.5 sm:grid-cols-2" role="radiogroup" aria-label="Opciones">
        {tarea.opciones.map((o, i) => {
          const mala = falladas[o.id];
          const activa = sel === o.id;
          return (
            <div key={o.id}>
              <button
                type="button"
                role="radio"
                aria-checked={activa}
                disabled={!!mala}
                data-selected={activa}
                onClick={() => setSel(o.id)}
                className={`ui-module pointer-events-auto flex w-full items-start gap-3 rounded-xl border p-3.5 text-left text-sm transition disabled:cursor-not-allowed ${mala ? 'border-neon-red/50 bg-neon-red/[0.07] text-slate-500 line-through' : activa ? 'border-neon-cyan/80 bg-neon-cyan/10 text-cyan-50' : 'border-white/10 bg-white/[0.03] text-slate-200 hover:border-neon-cyan/50'}`}
              >
                <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-md border font-mono text-xs font-bold ${mala ? 'border-neon-red/40 text-neon-red' : activa ? 'border-neon-cyan bg-neon-cyan/20 text-neon-cyan' : 'border-white/15 text-slate-400'}`} aria-hidden="true">
                  {mala ? '✕' : String.fromCharCode(65 + i)}
                </span>
                <span className="min-w-0 flex-1 leading-snug">{o.texto}</span>
                {activa && !mala && <span className="text-neon-cyan" aria-hidden="true">◉</span>}
              </button>
              {mala && <p className="mt-1 px-1 text-xs leading-snug text-neon-red">✗ {mala}</p>}
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex items-center justify-between gap-3">
        <p className="text-[11px] text-slate-500">Módulo seleccionado: <span className="font-mono text-neon-cyan">{sel ? String.fromCharCode(65 + tarea.opciones.findIndex((o) => o.id === sel)) : '—'}</span></p>
        <Boton variante="primario" disabled={!sel || !!falladas[sel]} onClick={comprobar}>Comprobar módulo</Boton>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ clasificar */
function Clasificar({ tarea, onIntento }) {
  const [asig, setAsig] = useState({});
  const [sel, setSel] = useState(null);
  const [res, setRes] = useState(null);
  const [drag, setDrag] = useState(null);
  const [over, setOver] = useState(null);
  const completo = tarea.items.every((i) => asig[i.id]);
  const libres = tarea.items.filter((i) => !asig[i.id]);

  const asignar = (itemId, catId) => {
    setAsig((a) => ({ ...a, [itemId]: catId }));
    setRes(null);
    setSel(null);
  };
  const quitar = (itemId) => {
    setAsig((a) => {
      const copia = { ...a };
      delete copia[itemId];
      return copia;
    });
    setRes(null);
  };
  const comprobar = () => {
    const r = evaluarClasificar(tarea, asig);
    setRes(r);
    onIntento(r.correcta);
  };

  return (
    <div>
      <div className="rounded-xl border border-white/[0.08] bg-ink-950/40 p-3">
        <div className="mb-2 flex items-center justify-between text-[10px] uppercase tracking-widest text-slate-500">
          <span>Bandeja de pendientes</span>
          <span>{libres.length} sin ubicar</span>
        </div>
        {libres.length === 0 ? (
          <p className="py-2 text-xs text-slate-500">Todo ubicado. Pulsa comprobar para validar.</p>
        ) : (
          <ul className="flex flex-wrap gap-2" aria-label="Elementos sin clasificar">
            {libres.map((it) => (
              <li key={it.id}>
                <button
                  type="button"
                  draggable
                  onDragStart={(ev) => {
                    setDrag(it.id);
                    ev.dataTransfer.effectAllowed = 'move';
                    ev.dataTransfer.setData('text/plain', it.id);
                  }}
                  onDragEnd={() => { setDrag(null); setOver(null); }}
                  onClick={() => setSel((s) => (s === it.id ? null : it.id))}
                  aria-pressed={sel === it.id}
                  data-dragging={drag === it.id}
                  className={`ui-drag ui-module pointer-events-auto rounded-lg border px-2.5 py-1.5 text-left text-xs transition ${sel === it.id ? 'border-neon-cyan bg-neon-cyan/10 text-cyan-50' : 'border-white/10 bg-white/[0.04] text-slate-200 hover:border-neon-cyan/50'}`}
                >
                  <span className="mr-1.5 text-slate-500" aria-hidden="true">⠿</span>
                  {it.texto}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className="mt-3 flex items-center gap-2 text-[11px] text-slate-500">
        <span>Arrastra cada pieza a una zona</span>
        <span className="text-slate-700">·</span>
        <span>o selecciónala y pulsa una zona</span>
      </p>

      <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
        {tarea.categorias.map((c, ci) => {
          const color = COLORES[ci % COLORES.length];
          const dentro = tarea.items.filter((it) => asig[it.id] === c.id);
          return (
            <div
              key={c.id}
              role="group"
              aria-label={`Zona ${c.nombre}`}
              data-over={over === c.id}
              onDragOver={(ev) => { ev.preventDefault(); ev.dataTransfer.dropEffect = 'move'; setOver(c.id); }}
              onDragLeave={() => setOver((o) => (o === c.id ? null : o))}
              onDrop={(ev) => {
                ev.preventDefault();
                const id = ev.dataTransfer.getData('text/plain') || drag;
                if (id) asignar(id, c.id);
                setDrag(null);
                setOver(null);
              }}
              onClick={() => { if (sel) asignar(sel, c.id); }}
              className="ui-zone min-h-[7.5rem] cursor-pointer rounded-xl border border-white/10 bg-white/[0.025] p-3"
              style={{ borderTopColor: `${color}88`, borderTopWidth: 3 }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full" style={{ background: color }} aria-hidden="true" />
                  <span className="text-xs font-bold uppercase tracking-wider" style={{ color }}>{c.nombre}</span>
                </div>
                <span className="font-mono text-[10px] text-slate-500">{dentro.length}</span>
              </div>
              <div className="mt-2 space-y-1.5">
                {dentro.map((it) => {
                  const ok = res?.porItem[it.id];
                  return (
                    <div key={it.id} className={`ui-pop flex items-start gap-2 rounded-lg border px-2 py-1.5 text-xs ${res ? (ok ? 'border-neon-green/50 bg-neon-green/[0.08] text-emerald-100' : 'border-neon-red/50 bg-neon-red/[0.08] text-red-100') : 'border-white/10 bg-ink-950/50 text-slate-200'}`}>
                      <span className="mt-0.5 text-[11px]" aria-hidden="true">{res ? (ok ? '✓' : '✗') : '•'}</span>
                      <span className="min-w-0 flex-1 leading-snug">{it.texto}</span>
                      <button type="button" aria-label={`Quitar: ${it.texto}`} onClick={(ev) => { ev.stopPropagation(); quitar(it.id); }} className="pointer-events-auto shrink-0 text-slate-500 hover:text-neon-red">✕</button>
                    </div>
                  );
                })}
                {dentro.length === 0 && <p className="py-2 text-center text-[11px] text-slate-600">Suelta piezas aquí</p>}
              </div>
              <button
                type="button"
                disabled={!sel}
                onClick={(ev) => { ev.stopPropagation(); if (sel) asignar(sel, c.id); }}
                className="pointer-events-auto mt-2 w-full rounded-md border border-dashed border-white/10 py-1 text-[10px] uppercase tracking-widest text-slate-500 transition enabled:hover:border-neon-cyan/50 enabled:hover:text-neon-cyan disabled:opacity-40"
              >
                ＋ Asignar seleccionado
              </button>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <p className="text-[11px] text-slate-500">{res ? `${res.aciertos} de ${res.total} bien ubicados` : 'Completa las dos zonas para comprobar'}</p>
        <Boton variante="primario" disabled={!completo} onClick={comprobar}>Comprobar clasificación</Boton>
      </div>
      {res && !res.correcta && <Aviso ok={false}>Revisa las piezas marcadas con ✗: puedes quitarlas y reubicarlas.</Aviso>}
    </div>
  );
}

/* --------------------------------------------------------------------- ordenar */
function Ordenar({ tarea, onIntento }) {
  const [orden, setOrden] = useState(() => barajarElementos(tarea));
  const [res, setRes] = useState(null);
  const [drag, setDrag] = useState(null);
  const [over, setOver] = useState(null);
  const texto = useMemo(() => Object.fromEntries(tarea.elementos.map((e) => [e.id, e.texto])), [tarea]);

  const mover = (i, d) => {
    const j = i + d;
    if (j < 0 || j >= orden.length) return;
    const nuevo = [...orden];
    [nuevo[i], nuevo[j]] = [nuevo[j], nuevo[i]];
    setOrden(nuevo);
    setRes(null);
  };
  const soltar = (destino) => {
    if (drag === null || drag === destino) return;
    const nuevo = [...orden];
    const [item] = nuevo.splice(drag, 1);
    nuevo.splice(destino, 0, item);
    setOrden(nuevo);
    setRes(null);
    setDrag(null);
    setOver(null);
  };
  const comprobar = () => {
    const r = evaluarOrdenar(tarea, orden);
    setRes(r);
    onIntento(r.correcta);
  };

  return (
    <div>
      <p className="mb-3 flex items-center gap-2 text-[11px] uppercase tracking-widest text-slate-500">
        <span>Arrastra para reordenar</span><span className="text-slate-700">·</span><span>o usa ▲ ▼</span>
      </p>
      <ol className="relative space-y-1.5">
        <span aria-hidden="true" className="absolute bottom-2 left-[1.45rem] top-2 w-px bg-gradient-to-b from-neon-cyan/40 via-white/10 to-neon-cyan/40" />
        {orden.map((id, i) => {
          const ok = res?.porPosicion[i];
          return (
            <li
              key={id}
              draggable
              onDragStart={(ev) => { setDrag(i); ev.dataTransfer.effectAllowed = 'move'; ev.dataTransfer.setData('text/plain', id); }}
              onDragEnd={() => { setDrag(null); setOver(null); }}
              onDragOver={(ev) => { ev.preventDefault(); setOver(i); }}
              onDrop={(ev) => { ev.preventDefault(); soltar(i); }}
              data-dragging={drag === i}
              data-over={over === i && drag !== i}
              className={`ui-drag ui-zone relative flex items-center gap-2 rounded-xl border px-2.5 py-2 text-sm transition ${res ? (ok ? 'border-neon-green/40 bg-neon-green/[0.06]' : 'border-neon-red/50 bg-neon-red/[0.06]') : 'border-white/10 bg-white/[0.03]'} ${over === i && drag !== i ? 'border-neon-cyan/70' : ''}`}
            >
              <span className={`z-10 grid h-7 w-7 shrink-0 place-items-center rounded-full border font-mono text-xs font-bold ${res ? (ok ? 'border-neon-green/60 text-neon-green' : 'border-neon-red/60 text-neon-red') : 'border-neon-cyan/40 bg-ink-950 text-neon-cyan'}`}>{i + 1}</span>
              <span aria-hidden="true" className="text-slate-600">⠿</span>
              <span className="min-w-0 flex-1 leading-snug text-slate-100">{texto[id]}</span>
              {res && <span aria-hidden="true" className={ok ? 'text-neon-green' : 'text-neon-red'}>{ok ? '✓' : '✗'}</span>}
              <div className="flex shrink-0 gap-1">
                <button type="button" aria-label={`Subir: ${texto[id]}`} disabled={i === 0} onClick={() => mover(i, -1)} className="pointer-events-auto grid h-6 w-6 place-items-center rounded border border-white/10 text-[10px] text-slate-300 transition enabled:hover:border-neon-cyan/50 enabled:hover:text-neon-cyan disabled:opacity-25">▲</button>
                <button type="button" aria-label={`Bajar: ${texto[id]}`} disabled={i === orden.length - 1} onClick={() => mover(i, 1)} className="pointer-events-auto grid h-6 w-6 place-items-center rounded border border-white/10 text-[10px] text-slate-300 transition enabled:hover:border-neon-cyan/50 enabled:hover:text-neon-cyan disabled:opacity-25">▼</button>
              </div>
            </li>
          );
        })}
      </ol>
      <div className="mt-4 flex items-center justify-between gap-3">
        <p className="text-[11px] text-slate-500">{res ? `${res.aciertos} de ${res.total} en su posición` : 'Ordena la secuencia de arriba abajo'}</p>
        <Boton variante="primario" onClick={comprobar}>Comprobar orden</Boton>
      </div>
      {res && !res.correcta && <Aviso ok={false}>Los elementos marcados en rojo no están en su posición. Muévelos y vuelve a comprobar.</Aviso>}
    </div>
  );
}

/* ----------------------------------------------------------------------- rango */
function Rango({ tarea, onIntento }) {
  const [vals, setVals] = useState({});
  const [res, setRes] = useState(null);

  const limites = (c) => {
    const max = Math.max(10, Math.ceil((c.correcto * 1.4) / 10) * 10);
    const pasoBoton = c.correcto >= 100 && c.correcto % 10 === 0 ? 10 : 1;
    return { max, pasoBoton };
  };
  const fijar = (c, v) => {
    const { max } = limites(c);
    const n = Math.min(max, Math.max(0, Math.round(v)));
    setVals((x) => ({ ...x, [c.id]: n }));
    setRes(null);
  };
  const comprobar = () => {
    const r = evaluarRango(tarea, vals);
    setRes(r);
    onIntento(r.correcta);
  };

  return (
    <div>
      <p className="mb-3 flex items-center gap-2 text-[11px] uppercase tracking-widest text-slate-500">
        <span>Calibra cada instrumento</span><span className="text-slate-700">·</span><span>desliza o usa − / ＋</span>
      </p>
      <div className="grid gap-2.5 sm:grid-cols-2">
        {tarea.campos.map((c) => {
          const { max, pasoBoton } = limites(c);
          const v = vals[c.id] ?? 0;
          const pct = (v / max) * 100;
          const ok = res?.porCampo[c.id];
          return (
            <div key={c.id} className={`rounded-xl border p-3 ${res ? (ok ? 'border-neon-green/40 bg-neon-green/[0.05]' : 'border-neon-red/40 bg-neon-red/[0.05]') : 'border-white/10 bg-white/[0.025]'}`}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-slate-200">{c.etiqueta}</div>
                  <div className="text-[10px] uppercase tracking-widest text-slate-500">{c.unidad || 'valor'}</div>
                </div>
                {res && <span aria-hidden="true" className={ok ? 'text-neon-green' : 'text-neon-red'}>{ok ? '✓' : '✗'}</span>}
              </div>
              <div className="my-3 flex items-center justify-between gap-2">
                <button type="button" aria-label={`Restar a ${c.etiqueta}`} onClick={() => fijar(c, v - pasoBoton)} className="pointer-events-auto grid h-9 w-9 place-items-center rounded-lg border border-white/10 bg-ink-950 text-lg text-slate-300 transition hover:border-neon-cyan/50 hover:text-neon-cyan">−</button>
                <div className="ui-readout min-w-[5rem] rounded-lg border border-neon-cyan/30 bg-ink-950/80 px-3 py-1.5 text-center text-2xl font-bold text-neon-cyan">{v}</div>
                <button type="button" aria-label={`Sumar a ${c.etiqueta}`} onClick={() => fijar(c, v + pasoBoton)} className="pointer-events-auto grid h-9 w-9 place-items-center rounded-lg border border-white/10 bg-ink-950 text-lg text-slate-300 transition hover:border-neon-cyan/50 hover:text-neon-cyan">＋</button>
              </div>
              <div className="ui-ticks mb-1" aria-hidden="true" />
              <input
                type="range"
                aria-label={`Calibrar ${c.etiqueta}`}
                className="ui-range pointer-events-auto"
                style={{ '--pct': `${pct}%` }}
                min={0}
                max={max}
                step={1}
                value={v}
                onChange={(ev) => fijar(c, Number(ev.target.value))}
              />
              <div className="mt-1 flex justify-between text-[9px] text-slate-600"><span>0</span><span>{max}</span></div>
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex justify-end">
        <Boton variante="primario" onClick={comprobar}>Validar calibración</Boton>
      </div>
      {res && !res.correcta && <Aviso ok={false}>Algún instrumento quedó fuera de rango. Ajusta los valores marcados en rojo.</Aviso>}
    </div>
  );
}

/* ------------------------------------------------------------------ conversion */
const DIGITOS = { 2: '01', 8: '01234567', 10: '0123456789', 16: '0123456789ABCDEF' };

function Teclado({ base, valor, onChange }) {
  const permitidos = DIGITOS[base].split('');
  const escribir = (d) => onChange((valor + d).slice(0, 16));
  const borrar = () => onChange(valor.slice(0, -1));
  const limpiar = () => onChange('');

  useEffect(() => {
    const alTeclear = (ev) => {
      if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
      const k = ev.key.toUpperCase();
      if (k === 'BACKSPACE') { ev.preventDefault(); borrar(); return; }
      if (k === 'ESCAPE') { limpiar(); return; }
      if (permitidos.includes(k)) { ev.preventDefault(); escribir(k); }
    };
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  });

  return (
    <div className="rounded-xl border border-white/10 bg-ink-950/50 p-3">
      <div className="ui-readout mb-2 grid min-h-[3.5rem] place-items-center rounded-lg border border-neon-cyan/30 bg-black/40 px-3 text-3xl font-bold tracking-[0.2em] text-neon-cyan">
        {valor || <span className="text-slate-700">— — —</span>}
      </div>
      <div className="grid grid-cols-4 gap-1.5">
        {permitidos.map((d) => (
          <button key={d} type="button" onClick={() => escribir(d)} className="pointer-events-auto rounded-lg border border-white/10 bg-white/[0.04] py-2 font-mono text-base font-bold text-slate-100 transition hover:border-neon-cyan/60 hover:bg-neon-cyan/10 hover:text-neon-cyan">
            {d}
          </button>
        ))}
        <button type="button" onClick={borrar} className="pointer-events-auto rounded-lg border border-neon-amber/30 bg-neon-amber/[0.06] py-2 text-xs font-bold text-neon-amber transition hover:bg-neon-amber/15">⌫</button>
        <button type="button" onClick={limpiar} className="pointer-events-auto rounded-lg border border-neon-red/30 bg-neon-red/[0.06] py-2 text-xs font-bold text-neon-red transition hover:bg-neon-red/15">CLR</button>
      </div>
    </div>
  );
}

function InterruptorBits({ bits, onToggle }) {
  const n = bits.length;
  return (
    <div className="rounded-xl border border-white/10 bg-ink-950/50 p-3">
      <div className="mb-2 flex items-center justify-between text-[10px] uppercase tracking-widest text-slate-500">
        <span>Banco de bits</span>
        <span className="font-mono text-neon-cyan">{bits}</span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {bits.split('').map((b, i) => (
          <button key={i} type="button" data-on={b === '1'} onClick={() => onToggle(i)} aria-pressed={b === '1'} aria-label={`Bit ${n - 1 - i} en ${b}`} className="ui-bit">
            <span>{b}</span>
            <small>2^{n - 1 - i}</small>
          </button>
        ))}
      </div>
    </div>
  );
}

function Conversion({ tarea, onIntento }) {
  const longitudBits = Math.max(8, tarea.respuesta.length);
  const [bits, setBits] = useState(() => '0'.repeat(longitudBits));
  const [texto, setTexto] = useState('');
  const [res, setRes] = useState(null);
  const esBinario = tarea.hacia === 2;
  const valor = esBinario ? bits : texto;

  useEffect(() => {
    setRes(null);
  }, [valor]);

  const comprobar = () => {
    const r = evaluarConversion(tarea, valor);
    setRes(r);
    onIntento(r.correcta);
  };
  const alternarBit = (i) => setBits((b) => b.slice(0, i) + (b[i] === '1' ? '0' : '1') + b.slice(i + 1));
  const decimalBits = parseInt(bits, 2);

  return (
    <div>
      <div className="mb-3 grid gap-2 sm:grid-cols-2">
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
          <div className="text-[10px] uppercase tracking-widest text-slate-500">Entrada · {NOMBRE_BASE[tarea.desde.base]}</div>
          <div className="ui-readout mt-1 text-2xl font-bold text-neon-amber">{tarea.desde.valor}</div>
          <div className="mt-0.5 text-[10px] text-slate-500">base {tarea.desde.base}</div>
        </div>
        <div className="rounded-xl border border-neon-cyan/25 bg-neon-cyan/[0.04] p-3">
          <div className="text-[10px] uppercase tracking-widest text-slate-500">Salida · {NOMBRE_BASE[tarea.hacia]}</div>
          <div className="ui-readout mt-1 text-2xl font-bold text-neon-cyan">{esBinario ? bits : (texto || '—')}</div>
          <div className="mt-0.5 text-[10px] text-slate-500">{esBinario ? `decimal visual: ${decimalBits}` : `base ${tarea.hacia}`}</div>
        </div>
      </div>

      {esBinario ? (
        <>
          <p className="mb-2 text-[11px] text-slate-500">Conmuta los bits hasta representar el valor. El primer bit es el más significativo.</p>
          <InterruptorBits bits={bits} onToggle={alternarBit} />
        </>
      ) : (
        <>
          <p className="mb-2 text-[11px] text-slate-500">Escribe la respuesta con el teclado de la consola. También puedes usar tu teclado físico.</p>
          <Teclado base={tarea.hacia} valor={texto} onChange={setTexto} />
        </>
      )}

      <div className="mt-4 flex items-center justify-between gap-3">
        <p className="text-[11px] text-slate-500">Puedes escribir ceros a la izquierda; se normalizan al validar.</p>
        <Boton variante="primario" onClick={comprobar} disabled={!valor}>Validar conversión</Boton>
      </div>
      {res && !res.correcta && <Aviso ok={false}>No coincide. Revisa los pasos: divide o suma potencias según el sentido de la conversión.</Aviso>}
    </div>
  );
}

const SOLVERS = { seleccion: Seleccion, clasificar: Clasificar, ordenar: Ordenar, rango: Rango, conversion: Conversion };

export default function Solver({ tarea, onIntento }) {
  const Componente = SOLVERS[tarea.tipo];
  if (!Componente) return <p className="text-sm text-neon-red">Tipo de tarea desconocido: {tarea.tipo}</p>;
  return <Componente key={tarea.id} tarea={tarea} onIntento={onIntento} />;
}
