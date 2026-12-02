/**
 * NIVEL 1 — Trabajo Práctico: instalación de módem y filtro.
 * Escena propia (SVG) con tres pasos: conectar los RJ-11, ajustar la banda vocal
 * en el osciloscopio y dejar el módem modulando con sus LEDs en verde.
 */
import { useEffect, useRef, useState } from 'react';
import { audio } from '../audio/AudioEngine.js';
import { Boton, Chip } from '../ui/comunes.jsx';
import { Led, Pasos, RotuloTP } from './componentes.jsx';

const BANDA_MIN = 300;
const BANDA_MAX = 3000;
const FREC_MAX = 4000;

const CABLES = [
  { id: 'pared-filtro', desde: 'Roseta de pared', hasta: 'Microfiltro', d: 'M 131 159 C 158 150, 178 168, 200 180' },
  { id: 'filtro-telefono', desde: 'Microfiltro', hasta: 'Teléfono', d: 'M 318 226 C 352 250, 384 252, 420 240' },
  { id: 'filtro-modem', desde: 'Microfiltro', hasta: 'Módem', d: 'M 318 170 C 430 118, 560 118, 660 204' },
];

const PASOS = ['Conectar cables RJ-11', 'Ajustar banda vocal', 'Módem en línea'];

/** Osciloscopio animado: muestra ruido fuera de banda y una onda limpia dentro. */
function Osciloscopio({ enBanda, frecuencia }) {
  const ref = useRef(null);
  const estado = useRef({ enBanda, frecuencia });
  estado.current = { enBanda, frecuencia };

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return undefined;
    const ctx = cv.getContext('2d');
    if (!ctx) return undefined;
    let raf = 0;
    let t = 0;

    const dibujar = () => {
      const { enBanda: dentro, frecuencia: f } = estado.current;
      const w = cv.width;
      const h = cv.height;
      const alto = h / 2;
      ctx.clearRect(0, 0, w, h);

      // Retícula del osciloscopio.
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.14)';
      ctx.lineWidth = 1;
      for (let x = 0; x <= w; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y <= h; y += 30) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      // Línea central.
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
      ctx.beginPath();
      ctx.moveTo(0, alto);
      ctx.lineTo(w, alto);
      ctx.stroke();

      // Onda de la señal: más ciclos con más frecuencia, ruido si está fuera de banda.
      const ciclos = 1.4 + (f / FREC_MAX) * 4.2;
      const ruido = dentro ? 0 : 9;
      t += 0.07;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 2) {
        const fase = (x / w) * Math.PI * 2 * ciclos + t;
        const y = alto - Math.sin(fase) * alto * 0.62 + (Math.random() - 0.5) * ruido;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.lineWidth = 2;
      ctx.strokeStyle = dentro ? '#34d399' : '#22d3ee';
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.shadowBlur = 0;

      raf = requestAnimationFrame(dibujar);
    };
    dibujar();
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="tp-scope rounded-xl border border-neon-cyan/25 bg-black/60 p-2">
      <div className="mb-1 flex items-center justify-between px-1 font-mono text-[9px] uppercase tracking-widest text-slate-500">
        <span>Osciloscopio · CH1</span>
        <span className={enBanda ? 'text-neon-green' : 'text-neon-cyan'}>{enBanda ? 'SEÑAL LIMPIA' : 'CON RUIDO'}</span>
      </div>
      <canvas ref={ref} width={620} height={160} className="block h-auto w-full rounded-md" aria-label="Forma de onda de la señal telefónica" />
    </div>
  );
}

export default function Nivel1Modem({ onCompletar }) {
  const [conectados, setConectados] = useState({});
  const [frecuencia, setFrecuencia] = useState(3850);
  const [modulado, setModulado] = useState(false);

  const todas = CABLES.every((c) => conectados[c.id]);
  const enBanda = frecuencia >= BANDA_MIN && frecuencia <= BANDA_MAX;
  const paso = modulado ? 2 : todas ? 1 : 0;

  const conectar = (c) => {
    if (conectados[c.id]) return;
    audio.clicRJ45();
    setConectados((x) => ({ ...x, [c.id]: true }));
  };

  const aplicarFiltro = () => {
    if (!enBanda) return;
    audio.notificacion();
    setModulado(true);
  };

  const pctFrec = (frecuencia / FREC_MAX) * 100;
  const bandaIni = (BANDA_MIN / FREC_MAX) * 100;
  const bandaAncho = ((BANDA_MAX - BANDA_MIN) / FREC_MAX) * 100;
  const ledModem = modulado;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
      {/* ------------------------------------------------ escena del equipo */}
      <section aria-label="Escena de instalación" className="ui-glass ui-frame rounded-2xl p-3 sm:p-4" style={{ '--acento': '#22d3ee' }}>
        <RotuloTP color="#22d3ee" extra={<span className="font-mono text-[10px] text-slate-500">{CABLES.filter((c) => conectados[c.id]).length}/3 cables</span>}>
          Puesto de instalación · Café Aurora
        </RotuloTP>
        <div className="relative overflow-hidden rounded-xl border border-white/[0.07] bg-gradient-to-b from-slate-800/40 to-ink-950/60">
          <svg viewBox="0 0 900 330" className="block h-auto w-full" role="img" aria-label="Roseta telefónica, microfiltro, teléfono de escritorio y módem">
            {/* pared */}
            <defs>
              <linearGradient id="tp-pared" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1b2740" />
                <stop offset="100%" stopColor="#0b1424" />
              </linearGradient>
              <linearGradient id="tp-modem" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#243352" />
                <stop offset="100%" stopColor="#0d1728" />
              </linearGradient>
              <linearGradient id="tp-filtro" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#e2e8f0" />
                <stop offset="100%" stopColor="#94a3b8" />
              </linearGradient>
            </defs>
            <rect x="0" y="0" width="900" height="330" fill="url(#tp-pared)" />
            <g stroke="rgba(148,163,184,0.10)" strokeWidth="1">
              <line x1="0" y1="70" x2="900" y2="70" />
              <line x1="0" y1="270" x2="900" y2="270" />
              <line x1="450" y1="0" x2="450" y2="330" strokeDasharray="6 10" />
            </g>
            <rect x="0" y="286" width="900" height="44" fill="#0a1220" />
            <rect x="0" y="282" width="900" height="6" fill="#1e293b" />

            {/* cables RJ-11 (dibujo animado al conectar) */}
            {CABLES.map((c) => (
              <g key={c.id}>
                <path d={c.d} fill="none" stroke="rgba(148,163,184,0.30)" strokeWidth={3} strokeDasharray="5 6" strokeLinecap="round" />
                <path d={c.d} fill="none" stroke="#34d399" strokeWidth={3.4} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={conectados[c.id] ? 0 : 1} opacity={conectados[c.id] ? 1 : 0} style={{ transition: 'stroke-dashoffset 0.65s ease, opacity 0.2s ease' }} />
                <path d={c.d} fill="none" stroke="transparent" strokeWidth={18} style={{ pointerEvents: 'stroke', cursor: conectados[c.id] ? 'default' : 'pointer' }} onClick={() => conectar(c)}>
                  <title>{conectados[c.id] ? 'Cable conectado' : `Conectar ${c.desde} → ${c.hasta}`}</title>
                </path>
              </g>
            ))}

            {/* roseta de pared */}
            <g>
              <rect x="40" y="96" width="112" height="128" rx="10" fill="#cbd5e1" />
              <rect x="46" y="102" width="100" height="116" rx="7" fill="#e2e8f0" />
              <circle cx="58" cy="114" r="3" fill="#64748b" />
              <circle cx="134" cy="114" r="3" fill="#64748b" />
              <rect x="108" y="146" width="26" height="30" rx="3" fill="#0f172a" />
              <rect x="113" y="152" width="16" height="10" rx="2" fill="#334155" />
              <text x="96" y="196" textAnchor="middle" fontSize="10" fill="#475569" fontFamily="monospace">RJ-11</text>
              <text x="96" y="222" textAnchor="middle" fontSize="9" fill="#64748b" fontFamily="monospace">LÍNEA</text>
            </g>

            {/* microfiltro / splitter */}
            <g>
              <rect x="196" y="132" width="126" height="120" rx="12" fill="url(#tp-filtro)" />
              <rect x="204" y="140" width="110" height="74" rx="8" fill="#f8fafc" />
              <text x="259" y="164" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a" fontFamily="monospace">MICROFILTRO</text>
              <text x="259" y="180" textAnchor="middle" fontSize="8" fill="#64748b" fontFamily="monospace">SPLITTER</text>
              <text x="259" y="200" textAnchor="middle" fontSize="8" fill="#334155" fontFamily="monospace">VOZ · ADSL</text>
              <rect x="190" y="172" width="12" height="16" rx="2" fill="#334155" />
              <rect x="316" y="162" width="12" height="16" rx="2" fill="#334155" />
              <rect x="316" y="218" width="12" height="16" rx="2" fill="#334155" />
            </g>

            {/* teléfono de escritorio */}
            <g>
              <rect x="420" y="176" width="160" height="120" rx="14" fill="#111c30" stroke="#334155" strokeWidth="2" />
              <rect x="430" y="150" width="140" height="34" rx="17" fill="#1e293b" stroke="#475569" strokeWidth="2" />
              <rect x="430" y="150" width="38" height="34" rx="17" fill="#0f172a" />
              <rect x="532" y="150" width="38" height="34" rx="17" fill="#0f172a" />
              <g fill="#334155">
                {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={`${r}-${c}`} x={454 + c * 26} y={196 + r * 22} width="18" height="16" rx="3" fill="#28374f" />))}
              </g>
              <rect x="454" y="268" width="92" height="8" rx="4" fill="#1e293b" />
              <text x="500" y="188" textAnchor="middle" fontSize="8" fill="#64748b" fontFamily="monospace">TELÉFONO</text>
            </g>

            {/* módem */}
            <g>
              <rect x="660" y="128" width="200" height="142" rx="14" fill="url(#tp-modem)" stroke="#334155" strokeWidth="2" />
              <rect x="660" y="128" width="200" height="18" rx="9" fill="#1e293b" />
              <text x="760" y="142" textAnchor="middle" fontSize="9" fill="#94a3b8" fontFamily="monospace">NETTECH · MODEM ADSL</text>
              {/* antenas */}
              <rect x="676" y="104" width="5" height="26" rx="2.5" fill="#475569" />
              <rect x="838" y="104" width="5" height="26" rx="2.5" fill="#475569" />
              <circle cx="678" cy="104" r="4" fill="#64748b" />
              <circle cx="840" cy="104" r="4" fill="#64748b" />
              {/* LEDs */}
              {[
                { label: 'POWER', y: 162, on: true, color: '#34d399' },
                { label: 'DSL', y: 190, on: ledModem, color: '#34d399', alt: todas },
                { label: 'INTERNET', y: 218, on: ledModem, color: '#34d399', alt: false },
              ].map((l) => (
                <g key={l.label}>
                  <circle cx="690" cy={l.y} r="6" fill={l.on ? l.color : l.alt ? '#fbbf24' : '#7f1d1d'} opacity={l.on || l.alt ? 1 : 0.6} />
                  <text x="706" y={l.y + 4} fontSize="10" fill="#cbd5e1" fontFamily="monospace">{l.label}</text>
                </g>
              ))}
              <rect x="790" y="156" width="52" height="76" rx="6" fill="#0b1220" stroke="#334155" strokeWidth="1.5" />
              {[0, 1, 2, 3, 4].map((i) => <rect key={i} x="796" y={164 + i * 12} width="40" height="4" rx="2" fill="rgba(52,211,153,0.25)" />)}
              <rect x="660" y="196" width="12" height="16" rx="2" transform="translate(-6 0)" fill="#334155" />
            </g>

            {/* etiquetas de estado */}
            <text x="96" y="250" textAnchor="middle" fontSize="10" fill="#94a3b8" fontFamily="monospace">PARED</text>
            <text x="760" y="292" textAnchor="middle" fontSize="10" fill={ledModem ? '#34d399' : '#64748b'} fontFamily="monospace">{ledModem ? 'ENLACE ESTABLECIDO' : todas ? 'SINCRONIZANDO…' : 'SIN LÍNEA'}</text>
          </svg>
        </div>
      </section>

      {/* ------------------------------------------------ panel de control */}
      <aside className="space-y-3">
        <Pasos pasos={PASOS} activo={paso} />

        <section className="ui-glass rounded-xl border border-white/[0.07] p-3">
          <RotuloTP color={todas ? '#34d399' : '#22d3ee'} extra={<span className="font-mono text-[10px] text-slate-500">{Object.keys(conectados).length}/3</span>}>
            1 · Cables RJ-11
          </RotuloTP>
          <div className="space-y-1.5">
            {CABLES.map((c) => {
              const hecho = conectados[c.id];
              return (
                <button
                  key={c.id}
                  type="button"
                  disabled={hecho}
                  onClick={() => conectar(c)}
                  onMouseEnter={() => !hecho && audio.uiHover()}
                  className={`ui-module pointer-events-auto flex w-full items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition ${hecho ? 'border-neon-green/50 bg-neon-green/10 text-emerald-100' : 'border-white/10 bg-white/[0.03] text-slate-200 hover:border-neon-cyan/50'}`}
                >
                  <span aria-hidden="true" className={`grid h-6 w-6 shrink-0 place-items-center rounded-md border font-mono text-[11px] font-bold ${hecho ? 'border-neon-green/60 text-neon-green' : 'border-white/15 text-slate-400'}`}>{hecho ? '✓' : '▸'}</span>
                  <span className="min-w-0 flex-1 leading-snug"><span className="text-slate-400">{c.desde}</span> → {c.hasta}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className={`ui-glass rounded-xl border p-3 ${todas ? 'border-white/[0.07]' : 'border-white/[0.04] opacity-60'}`}>
          <RotuloTP color={enBanda ? '#34d399' : '#fbbf24'} extra={<Chip color={enBanda ? '#34d399' : '#fbbf24'}>{enBanda ? 'EN BANDA' : 'FUERA DE BANDA'}</Chip>}>
            2 · Banda vocal
          </RotuloTP>
          <Osciloscopio enBanda={enBanda} frecuencia={frecuencia} />
          <div className="mt-3">
            <div className="relative">
              <div className="absolute inset-x-0 top-1/2 h-2.5 -translate-y-1/2 rounded-full bg-white/10" />
              <div className="absolute top-1/2 h-2.5 -translate-y-1/2 rounded-full bg-neon-green/45" style={{ left: `${bandaIni}%`, width: `${bandaAncho}%` }} />
              <div aria-hidden="true" className="absolute top-1/2 h-4 w-0.5 -translate-y-1/2 rounded bg-neon-cyan" style={{ left: `calc(${pctFrec}% - 1px)` }} />
              <input
                type="range"
                aria-label="Frecuencia del filtro"
                className="ui-range pointer-events-auto relative w-full"
                style={{ background: 'transparent' }}
                min={0}
                max={FREC_MAX}
                step={10}
                value={frecuencia}
                disabled={!todas}
                onChange={(ev) => setFrecuencia(Number(ev.target.value))}
              />
            </div>
            <div className="mt-1 flex justify-between font-mono text-[9px] text-slate-600"><span>0</span><span className="text-neon-green">300–3000 Hz · VOZ</span><span>{FREC_MAX}</span></div>
            <div className="mt-2 flex items-center justify-between rounded-lg border border-white/[0.07] bg-ink-950/50 px-2.5 py-1.5">
              <span className="text-[10px] uppercase tracking-widest text-slate-500">Frecuencia</span>
              <span className={`ui-readout text-lg font-bold ${enBanda ? 'text-neon-green' : 'text-neon-amber'}`}>{frecuencia} Hz</span>
            </div>
          </div>
          <Boton variante={modulado ? 'exito' : 'primario'} className="mt-3 w-full" disabled={!todas || !enBanda || modulado} onClick={aplicarFiltro} icono={modulado ? '✓' : '≈'}>
            {modulado ? 'Filtro aplicado' : 'Aplicar filtro de banda vocal'}
          </Boton>
        </section>

        <section className={`ui-glass rounded-xl border p-3 ${modulado ? 'border-neon-green/40' : 'border-white/[0.05] opacity-70'}`}>
          <RotuloTP color={modulado ? '#34d399' : '#22d3ee'}>3 · Módem</RotuloTP>
          <div className="flex flex-wrap items-center gap-3">
            <Led color="#34d399" on label="POWER" />
            <Led color="#34d399" on={modulado} label="DSL" />
            <Led color="#34d399" on={modulado} label="INTERNET" />
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            {modulado ? 'El módem modula los datos sobre la onda portadora: los LEDs quedan en verde fijo.' : 'Al separar la voz de los datos, el módem podrá modular la señal digital sobre la línea analógica.'}
          </p>
          {modulado && (
            <Boton variante="exito" className="mt-3 w-full" onClick={onCompletar} icono="★">Dar por terminado el TP</Boton>
          )}
        </section>
      </aside>
    </div>
  );
}
