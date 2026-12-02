/**
 * NIVEL 2 — Trabajo Práctico: montaje de equipos en rack de 19".
 * Tres casos consecutivos: elegir el dispositivo correcto y montarlo con
 * animación de deslizamiento, atornillado y LEDs verdes.
 */
import { useEffect, useRef, useState } from 'react';
import { audio } from '../audio/AudioEngine.js';
import { Boton, Chip } from '../ui/comunes.jsx';
import { IconoDispositivo, Led, Pasos, RotuloTP } from './componentes.jsx';

const DISPOSITIVOS = [
  { id: 'repetidor', nombre: 'Repetidor', capa: 'Capa 1 · Física', detalle: 'Regenera y amplifica la señal.' },
  { id: 'hub', nombre: 'Hub', capa: 'Capa 1 · Física', detalle: 'Reparte la señal sin filtrar.' },
  { id: 'switch', nombre: 'Switch', capa: 'Capa 2 · Enlace', detalle: 'Conmuta por dirección MAC.' },
  { id: 'router', nombre: 'Router', capa: 'Capa 3 · Red', detalle: 'Enruta entre redes por IP.' },
  { id: 'gateway', nombre: 'Gateway', capa: 'Capas superiores', detalle: 'Traduce entre protocolos.' },
];

const CASOS = [
  { necesita: 'repetidor', titulo: 'Caso 1 · Señal débil a 100 m', texto: 'La señal del cable se debilita a los 100 metros; necesitamos regenerarla en Capa 1.', pista: 'Trabaja en la capa física y regenera la señal.' },
  { necesita: 'switch', titulo: 'Caso 2 · LAN sin colisiones', texto: 'Conectar 15 PCs de una oficina (LAN) evitando colisiones de tráfico.', pista: 'Conmuta las tramas por dirección MAC en Capa 2.' },
  { necesita: 'router', titulo: 'Caso 3 · Unir dos sucursales', texto: 'Conectar nuestra red local con otra sucursal usando direcciones IP.', pista: 'Trabaja en Capa 3 y decide rutas por IP.' },
];

const PASOS = ['Caso 1', 'Caso 2', 'Caso 3'];

const porId = (id) => DISPOSITIVOS.find((d) => d.id === id);

export default function Nivel2Rack({ onCompletar }) {
  const [montados, setMontados] = useState([]); // ids en orden de colocación
  const [error, setError] = useState(null);
  const [sacudir, setSacudir] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const caso = CASOS[montados.length] ?? null;
  const completo = montados.length === CASOS.length;
  const usados = new Set(montados);

  const montar = (dispositivo) => {
    if (!caso) return;
    if (dispositivo.id !== caso.necesita) {
      audio.alerta();
      setError(`No es ${dispositivo.nombre}: ${dispositivo.detalle} ${caso.pista}`);
      setSacudir(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => { setSacudir(false); setError(null); }, 1400);
      return;
    }
    audio.clicRJ45();
    setError(null);
    setMontados((prev) => [...prev, dispositivo.id]);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[300px_minmax(0,1fr)]">
      {/* ------------------------------------------------------- rack 19" */}
      <section aria-label="Gabinete rack de 19 pulgadas" className="ui-glass ui-frame rounded-2xl p-3 sm:p-4" style={{ '--acento': '#fbbf24' }}>
        <RotuloTP color="#fbbf24" extra={<span className="font-mono text-[10px] text-slate-500">{montados.length}/3 U</span>}>
          Rack de telecomunicaciones
        </RotuloTP>
        <div className={`tp-rack rounded-xl border-2 border-slate-600/70 bg-gradient-to-b from-slate-800/50 to-ink-950/80 p-2 ${sacudir ? 'tp-shake' : ''}`}>
          <div className="mb-2 flex items-center justify-between px-1 font-mono text-[9px] uppercase tracking-widest text-slate-500">
            <span>19" · 12U</span>
            <span className="flex items-center gap-1"><Led color="#f87171" on={!completo} /> {completo ? 'OK' : 'ALERTA'}</span>
          </div>
          <div className="space-y-1.5">
            {CASOS.map((c, i) => {
              const id = montados[i];
              const d = id ? porId(id) : null;
              return (
                <div key={c.necesita} className="tp-slot relative flex h-16 items-center gap-3 rounded-md border border-white/10 bg-black/30 px-2.5">
                  {d ? (
                    <div key={d.id} className="ui-rack-in flex w-full items-center gap-3">
                      <IconoDispositivo id={d.id} color="#34d399" />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-xs font-bold text-white">{d.nombre}</div>
                        <div className="truncate text-[10px] text-slate-400">{d.capa}</div>
                      </div>
                      <div className="flex flex-col gap-1">
                        <Led color="#34d399" on label="PWR" />
                        <Led color="#34d399" on label="LNK" />
                      </div>
                    </div>
                  ) : (
                    <div className="flex w-full items-center justify-between text-[10px] uppercase tracking-widest text-slate-600">
                      <span>U{i + 1} · slot libre</span>
                      <span className="font-mono">— — —</span>
                    </div>
                  )}
                  {/* tornillos */}
                  <span aria-hidden="true" className="absolute left-1 top-1 h-1.5 w-1.5 rounded-full bg-slate-600" />
                  <span aria-hidden="true" className="absolute bottom-1 left-1 h-1.5 w-1.5 rounded-full bg-slate-600" />
                  <span aria-hidden="true" className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-slate-600" />
                  <span aria-hidden="true" className="absolute bottom-1 right-1 h-1.5 w-1.5 rounded-full bg-slate-600" />
                </div>
              );
            })}
          </div>
          <div className="mt-2 flex justify-between px-1 font-mono text-[8px] uppercase tracking-widest text-slate-600">
            <span>Riel izq.</span><span>Riel der.</span>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------- escritorio de trabajo */}
      <aside className="space-y-3">
        <Pasos pasos={PASOS} activo={montados.length} />

        <section className={`ui-glass rounded-xl border p-3 ${completo ? 'border-neon-green/40' : 'border-neon-amber/30'}`}>
          {completo ? (
            <div role="status" className="ui-pop text-center">
              <div className="text-lg font-black text-neon-green">¡Rack completo!</div>
              <p className="mt-1 text-xs text-slate-400">Repetidor, Switch y Router montados y en línea.</p>
              <Boton variante="exito" className="mt-3 w-full" onClick={onCompletar} icono="★">Dar por terminado el TP</Boton>
            </div>
          ) : (
            <>
              <RotuloTP color="#fbbf24" extra={<Chip color="#fbbf24">{caso.titulo}</Chip>}>Orden de trabajo</RotuloTP>
              <p className="text-sm leading-relaxed text-slate-200">{caso.texto}</p>
              <p className="mt-1.5 rounded-lg border border-neon-amber/25 bg-neon-amber/[0.06] px-2.5 py-1.5 text-[11px] leading-snug text-amber-200/90"><span className="font-bold">Pista: </span>{caso.pista}</p>
              {error && <p role="status" className="ui-shake mt-2 rounded-lg border border-neon-red/50 bg-neon-red/10 px-2.5 py-1.5 text-[11px] leading-snug text-neon-red">{error}</p>}
            </>
          )}
        </section>

        <section className="ui-glass rounded-xl border border-white/[0.07] p-3">
          <RotuloTP color="#22d3ee" extra={<span className="font-mono text-[10px] text-slate-500">Bandeja</span>}>Equipos disponibles</RotuloTP>
          <div className="grid gap-1.5 sm:grid-cols-2">
            {DISPOSITIVOS.map((d) => {
              const colocado = usados.has(d.id);
              return (
                <button
                  key={d.id}
                  type="button"
                  disabled={colocado || completo}
                  onClick={() => montar(d)}
                  onMouseEnter={() => !colocado && audio.uiHover()}
                  className={`ui-module pointer-events-auto flex items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition ${colocado ? 'border-neon-green/40 bg-neon-green/[0.07] opacity-70' : 'border-white/10 bg-white/[0.03] hover:border-neon-amber/60 hover:bg-amber-400/[0.06]'}`}
                >
                  <IconoDispositivo id={d.id} color={colocado ? '#34d399' : '#22d3ee'} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-bold text-slate-100">{d.nombre}</span>
                    <span className="block truncate text-[10px] text-slate-500">{d.capa}</span>
                  </span>
                  {colocado && <span aria-hidden="true" className="text-neon-green">✓</span>}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-[11px] leading-snug text-slate-500">Elegí el equipo correcto para cada caso. Si te equivocás, el rack te avisa y podés reintentar.</p>
        </section>
      </aside>
    </div>
  );
}
