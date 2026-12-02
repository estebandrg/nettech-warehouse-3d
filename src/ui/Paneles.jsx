/** In-game panels: mentor, tarea, consulta, resultado, wiki and comms. */
import { useEffect, useState } from 'react';
import { useJuego } from '../state/useJuego.js';
import { obtenerNivel, nivelesConWikiVisible } from '../data/niveles/index.js';
import { CONTACTOS } from '../data/schema.js';
import { audio } from '../audio/AudioEngine.js';
import { tieneTP } from '../tp/registro.js';
import { AnilloProgreso, Barra, Boton, Chip, Insignia, Marco, Tecla, VisualDemo } from './comunes.jsx';
import Solver from './Tareas.jsx';

const SinNivel = ({ cerrar }) => (
  <Marco titulo="Sin nivel activo" subtitulo="No hay una estación en curso" onCerrar={cerrar} ancho="max-w-md" acento="#fbbf24" icono="⚠" estado="EN ESPERA" pie={<Boton onClick={cerrar}>Cerrar</Boton>}>
    <div className="flex items-start gap-3 rounded-xl border border-white/[0.08] bg-white/[0.03] p-4">
      <span aria-hidden="true" className="text-lg">🧭</span>
      <p className="text-sm leading-relaxed text-slate-300">Acércate a una estación en el almacén y pulsa <Tecla>E</Tecla> para iniciar un nivel.</p>
    </div>
  </Marco>
);

/* --------------------------------------------------------------------- mentor */
export function PanelMentor({ cerrar }) {
  const nivelActivo = useJuego((s) => s.nivelActivo);
  const nivel = obtenerNivel(nivelActivo);
  const [paso, setPaso] = useState(-1); // -1 = greeting
  if (!nivel) return <SinNivel cerrar={cerrar} />;
  const { saludo, demo } = nivel.mentor;
  const total = demo.pasos.length;
  const actual = paso >= 0 ? demo.pasos[paso] : null;
  const ultimo = paso === total - 1;
  const mostrados = paso + 1;

  return (
    <Marco
      titulo={`Ing. Don Rufino · ${nivel.estacion.nombre}`}
      subtitulo={`Nivel ${nivel.id}: ${nivel.titulo}`}
      onCerrar={cerrar}
      ancho="max-w-3xl"
      acento="#fbbf24"
      icono="🎓"
      estado="TUTORIAL"
      pie={
        <>
          <div className="flex items-center gap-3">
            <Boton sonido="uiAtras" tamano="sm" disabled={paso < 0} onClick={() => setPaso((p) => p - 1)} icono="‹">Anterior</Boton>
            <span className="font-mono text-[11px] text-slate-500">{Math.max(0, mostrados)}/{total}</span>
          </div>
          {ultimo ? (
            tieneTP(nivel.id) ? (
              <Boton variante="exito" onClick={() => useJuego.getState().abrirPanel('tp')} icono="⚙">Ir al trabajo práctico</Boton>
            ) : (
              <Boton variante="exito" onClick={() => useJuego.getState().abrirPanel('tarea')} icono="▶">Ir a las tareas</Boton>
            )
          ) : (
            <Boton variante="primario" onClick={() => setPaso((p) => p + 1)} icono={paso < 0 ? '▶' : '›'}>{paso < 0 ? 'Ver demostración' : 'Siguiente'}</Boton>
          )}
        </>
      }
    >
      <div className="mb-4 flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.025] p-3">
        <div aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-neon-amber/50 bg-neon-amber/10 text-lg">👷</div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold text-white">Ing. Don Rufino</span>
            <Insignia color="#fbbf24">Técnico Senior</Insignia>
          </div>
          <p className="mt-0.5 text-[11px] text-slate-400">Te guía paso a paso antes de que manipules el equipo.</p>
        </div>
        <div className="hidden w-28 shrink-0 sm:block"><Barra valor={Math.max(0, mostrados)} max={total} color="#fbbf24" /></div>
      </div>

      {actual ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-neon-amber"><span aria-hidden="true">▸</span>{demo.titulo}</span>
            <Chip color="#fbbf24">Paso {paso + 1} de {total}</Chip>
          </div>
          <h3 className="text-base font-bold text-white">{actual.titulo}</h3>
          <div className="ui-scan rounded-xl border border-white/[0.08] bg-ink-950/50 p-3.5">
            <VisualDemo visual={actual.visual} />
          </div>
          <p className="text-sm leading-relaxed text-slate-300">{actual.narracion}</p>
          <ol className="flex items-center gap-1.5" aria-label={`Paso ${paso + 1} de ${total}`}>
            {demo.pasos.map((p, i) => (
              <li key={i} className="flex-1">
                <button
                  type="button"
                  aria-label={`Ir al paso ${i + 1}: ${p.titulo}`}
                  aria-current={i === paso ? 'step' : undefined}
                  onClick={() => setPaso(i)}
                  className={`pointer-events-auto h-1.5 w-full rounded-full transition ${i === paso ? 'bg-neon-amber shadow-[0_0_12px_rgba(251,191,36,0.8)]' : i < paso ? 'bg-neon-amber/40' : 'bg-white/10 hover:bg-white/20'}`}
                />
              </li>
            ))}
          </ol>
        </div>
      ) : (
        <div className="space-y-4">
          <blockquote className="relative rounded-xl border border-white/[0.07] bg-white/[0.025] p-4 text-sm leading-relaxed text-slate-300">
            <span aria-hidden="true" className="absolute left-0 top-0 h-full w-0.5 rounded-full bg-neon-amber/70" />
            {saludo}
          </blockquote>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <div className="rounded-lg border border-white/[0.07] bg-ink-950/40 p-3">
              <div className="text-[10px] uppercase tracking-widest text-slate-500">Demostración</div>
              <div className="mt-0.5 truncate text-xs font-bold text-slate-200">{demo.titulo}</div>
            </div>
            <div className="rounded-lg border border-white/[0.07] bg-ink-950/40 p-3">
              <div className="text-[10px] uppercase tracking-widest text-slate-500">Pasos</div>
              <div className="mt-0.5 font-mono text-sm font-bold text-neon-amber">{total}</div>
            </div>
            <div className="col-span-2 rounded-lg border border-white/[0.07] bg-ink-950/40 p-3 sm:col-span-1">
              <div className="text-[10px] uppercase tracking-widest text-slate-500">Tareas</div>
              <div className="mt-0.5 font-mono text-sm font-bold text-neon-cyan">{nivel.tareas.length}</div>
            </div>
          </div>
        </div>
      )}
    </Marco>
  );
}

/* ---------------------------------------------------------------------- tarea */
function EntradasWiki({ ids, nivel }) {
  const entradas = nivel.wiki.filter((w) => ids.includes(w.id));
  if (entradas.length === 0) return null;
  return (
    <div className="mt-4 space-y-2">
      <h4 className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-neon-amber"><span aria-hidden="true">📚</span>NetWiki relacionada</h4>
      {entradas.map((w) => (
        <details key={w.id} className="group rounded-lg border border-white/[0.08] bg-white/[0.025] p-3 text-sm open:border-neon-cyan/40">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-neon-cyan">
            <span>{w.titulo}</span>
            <span aria-hidden="true" className="text-slate-500 transition group-open:rotate-90">›</span>
          </summary>
          <p className="mt-2 leading-relaxed text-slate-300">{w.resumen}</p>
        </details>
      ))}
    </div>
  );
}

function Resuelta({ tarea, nivel }) {
  return (
    <div className="space-y-3">
      <p role="status" className="ui-pop flex items-center gap-2 rounded-xl border border-neon-green/50 bg-neon-green/10 px-3 py-2.5 text-sm font-semibold text-neon-green"><span aria-hidden="true">✓</span>¡Tarea resuelta!</p>
      {tarea.tipo === 'conversion' && (
        <div className="rounded-xl border border-white/[0.08] bg-ink-950/50 p-3 text-xs">
          <div className="mb-1.5 flex items-center gap-2 font-mono text-neon-amber"><span aria-hidden="true">∑</span>Respuesta: {tarea.respuesta}</div>
          <ul className="ui-scroll ui-readout space-y-1 overflow-x-auto text-slate-300">{tarea.pasos.map((p, i) => <li key={i}>{p}</li>)}</ul>
        </div>
      )}
      {tarea.tipo === 'clasificar' && (
        <ul className="space-y-1.5 text-xs">
          {tarea.items.map((it) => (
            <li key={it.id} className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2">
              <span className="font-bold text-neon-cyan">{tarea.categorias.find((c) => c.id === it.categoria)?.nombre}:</span> {it.texto} — <span className="text-slate-400">{it.porQue}</span>
            </li>
          ))}
        </ul>
      )}
      <p className="rounded-xl border border-neon-amber/30 bg-neon-amber/[0.06] px-3 py-2 text-sm leading-relaxed"><span className="font-bold text-neon-amber">¿Por qué? </span>{tarea.porQue}</p>
      <EntradasWiki ids={tarea.wiki} nivel={nivel} />
    </div>
  );
}

export function PanelTarea({ cerrar }) {
  const nivelActivo = useJuego((s) => s.nivelActivo);
  const progreso = useJuego((s) => s.progreso);
  const nivel = obtenerNivel(nivelActivo);
  const [indice, setIndice] = useState(() => {
    const n = obtenerNivel(useJuego.getState().nivelActivo);
    const i = n ? n.tareas.findIndex((t) => !useJuego.getState().progreso[t.id]?.resuelta) : 0;
    return Math.max(i, 0);
  });
  if (!nivel) return <SinNivel cerrar={cerrar} />;
  const tarea = nivel.tareas[Math.min(indice, nivel.tareas.length - 1)];
  const resueltas = nivel.tareas.filter((t) => progreso[t.id]?.resuelta).length;
  const todas = resueltas === nivel.tareas.length;
  const estaResuelta = !!progreso[tarea.id]?.resuelta;

  const intento = (correcta) => {
    useJuego.getState().registrarTarea(tarea.id, correcta);
    if (correcta) audio.clicRJ45();
    else audio.alerta();
  };
  const irConsulta = () => useJuego.getState().abrirPanel('consulta');

  return (
    <Marco
      titulo={`Tareas · ${nivel.titulo}`}
      subtitulo={`${resueltas}/${nivel.tareas.length} resueltas`}
      onCerrar={cerrar}
      ancho="max-w-5xl"
      acento={todas ? '#34d399' : '#22d3ee'}
      icono="🛠"
      estado={todas ? 'COMPLETO' : 'EN CURSO'}
      pie={
        todas ? (
          <Boton variante="exito" onClick={irConsulta} icono="▶" className="ml-auto">Continuar: consulta técnica</Boton>
        ) : (
          <span className="ml-auto text-[11px] text-slate-500">Completa las {nivel.tareas.length} tareas para cerrar el nivel.</span>
        )
      }
    >
      <div className="mb-4 flex items-center gap-4 rounded-xl border border-white/[0.07] bg-white/[0.025] p-3">
        <AnilloProgreso valor={resueltas} max={nivel.tareas.length} tamano={60} color={todas ? '#34d399' : '#22d3ee'} />
        <div className="min-w-0 flex-1">
          <div className="text-[10px] uppercase tracking-[0.18em] text-slate-500">Avance del nivel</div>
          <div className="text-sm font-bold text-white">{nivel.estacion.nombre}</div>
          <div className="mt-1 text-[11px] text-slate-400">{todas ? 'Todo resuelto. Pasa a la consulta técnica.' : `Siguiente: ${nivel.tareas.find((t) => !progreso[t.id]?.resuelta)?.titulo ?? tarea.titulo}`}</div>
        </div>
        <div className="hidden gap-1 sm:flex">
          {nivel.tareas.map((t) => (
            <span key={t.id} aria-hidden="true" className={`h-1.5 w-8 rounded-full ${progreso[t.id]?.resuelta ? 'bg-neon-green' : 'bg-white/10'}`} />
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-4 md:flex-row">
        <nav aria-label="Lista de tareas" className="md:w-64 md:shrink-0">
          <ul className="flex gap-2 overflow-x-auto pb-1 md:flex-col md:overflow-visible md:pb-0">
            {nivel.tareas.map((t, i) => {
              const hecha = !!progreso[t.id]?.resuelta;
              const errores = progreso[t.id]?.errores ?? 0;
              const activa = t.id === tarea.id;
              return (
                <li key={t.id} className="shrink-0 md:shrink">
                  <button
                    type="button"
                    aria-current={activa ? 'true' : undefined}
                    onClick={() => setIndice(i)}
                    className={`ui-module pointer-events-auto flex w-56 items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-xs transition md:w-full ${activa ? 'border-neon-cyan/70 bg-neon-cyan/10 text-cyan-50' : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-neon-cyan/50'}`}
                  >
                    <span aria-hidden="true" className={`grid h-6 w-6 shrink-0 place-items-center rounded-md border font-mono text-[11px] font-bold ${hecha ? 'border-neon-green/50 bg-neon-green/10 text-neon-green' : activa ? 'border-neon-cyan bg-neon-cyan/20 text-neon-cyan' : 'border-white/15 text-slate-500'}`}>{hecha ? '✓' : i + 1}</span>
                    <span className="min-w-0 flex-1 truncate">{t.titulo}</span>
                    {!hecha && errores > 0 && <span className="shrink-0 font-mono text-[10px] text-neon-red">{errores} ✗</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
        <article className="min-w-0 flex-1 rounded-xl border border-white/[0.07] bg-ink-950/30 p-3.5 sm:p-4" aria-label={tarea.titulo}>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Chip color={estaResuelta ? '#34d399' : '#22d3ee'}>{estaResuelta ? 'Resuelta' : `Tarea ${indice + 1}`}</Chip>
            <Chip color="#a78bfa">{tarea.tipo}</Chip>
            {(progreso[tarea.id]?.errores ?? 0) > 0 && !estaResuelta && <Chip color="#f87171">{progreso[tarea.id].errores} intento(s) fallido(s)</Chip>}
          </div>
          <h3 className="text-base font-bold text-white">{tarea.titulo}</h3>
          <p className="mb-4 mt-1 text-sm leading-relaxed text-slate-300">{tarea.enunciado}</p>
          {estaResuelta ? <Resuelta tarea={tarea} nivel={nivel} /> : <Solver tarea={tarea} onIntento={intento} />}
          {todas && <p className="mt-4 flex items-center gap-2 text-sm font-semibold text-neon-green"><span aria-hidden="true">★</span>¡Resolviste todas las tareas! Continúa con la consulta técnica.</p>}
        </article>
      </div>
    </Marco>
  );
}

/* ------------------------------------------------------------------- consulta */
export function PanelConsulta({ cerrar, alAprobar }) {
  const nivelActivo = useJuego((s) => s.nivelActivo);
  const consulta = useJuego((s) => s.consulta);
  const nivel = obtenerNivel(nivelActivo);
  if (!nivel) return <SinNivel cerrar={cerrar} />;
  const { de, pregunta, opciones } = nivel.comms.consultaTecnica;
  const contacto = CONTACTOS[de] ?? { nombre: de };
  const elegida = consulta ? opciones.find((o) => o.id === consulta.opcionId) : null;

  const responder = (id) => {
    const calidad = useJuego.getState().responderConsulta(id);
    if (calidad === 'excelente') audio.notificacion();
    else audio.alerta();
  };
  const finalizar = () => {
    const r = useJuego.getState().aprobarNivel();
    if (!r.ok) {
      audio.alerta();
      useJuego.getState().abrirPanel('tarea');
      return;
    }
    alAprobar(r);
    useJuego.getState().abrirPanel('resultado');
  };
  const color = { excelente: ['#34d399', 'border-neon-green/50 bg-neon-green/10 text-neon-green', '✔'], vaga: ['#fbbf24', 'border-neon-amber/50 bg-neon-amber/10 text-neon-amber', '△'], incorrecta: ['#f87171', 'border-neon-red/50 bg-neon-red/10 text-neon-red', '✕'] };

  return (
    <Marco
      titulo="Consulta técnica"
      subtitulo={`${contacto.nombre}${contacto.rol ? ` · ${contacto.rol}` : ''}`}
      onCerrar={cerrar}
      ancho="max-w-2xl"
      acento="#a78bfa"
      icono="📡"
      estado="COMUNICACIÓN"
      pie={elegida ? <Boton variante="exito" onClick={finalizar} icono="★" className="ml-auto">Terminar nivel</Boton> : <span className="ml-auto text-[11px] text-slate-500">Elige una respuesta para cerrar el nivel.</span>}
    >
      <div className="mb-4 flex items-start gap-3 rounded-xl border border-white/[0.08] bg-white/[0.025] p-3.5">
        <div aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-full border text-sm font-bold" style={{ borderColor: `${contacto.color ?? '#22d3ee'}66`, color: contacto.color ?? '#22d3ee', background: `${contacto.color ?? '#22d3ee'}14` }}>
          {contacto.nombre?.[0] ?? '?'}
        </div>
        <div className="min-w-0 flex-1">
          <div className="mb-0.5 flex items-center gap-2 text-[10px] uppercase tracking-widest text-slate-500"><span className="h-1.5 w-1.5 rounded-full bg-neon-green ui-pulso" />Llamada entrante</div>
          <p className="text-sm leading-relaxed text-slate-200">{pregunta}</p>
        </div>
      </div>
      <div className="space-y-2" role="radiogroup" aria-label="Respuestas">
        {opciones.map((o, i) => {
          const activa = consulta?.opcionId === o.id;
          return (
            <button
              key={o.id}
              type="button"
              role="radio"
              aria-checked={activa}
              disabled={!!consulta}
              data-selected={activa}
              onClick={() => responder(o.id)}
              className={`ui-module pointer-events-auto flex w-full items-start gap-3 rounded-xl border p-3 text-left text-sm transition disabled:cursor-default ${activa ? 'border-neon-cyan/80 bg-neon-cyan/10 text-cyan-50' : 'border-white/10 bg-white/[0.03] text-slate-200 hover:border-neon-cyan/50 disabled:opacity-50'}`}
            >
              <span aria-hidden="true" className={`grid h-6 w-6 shrink-0 place-items-center rounded-md border font-mono text-[11px] font-bold ${activa ? 'border-neon-cyan bg-neon-cyan/20 text-neon-cyan' : 'border-white/15 text-slate-500'}`}>{String.fromCharCode(65 + i)}</span>
              <span className="min-w-0 flex-1 leading-snug">{o.texto}</span>
            </button>
          );
        })}
      </div>
      {elegida && (
        <div role="status" className={`ui-pop mt-3 rounded-xl border px-3 py-2.5 text-sm ${color[elegida.calidad][1]}`}>
          <div className="flex items-center gap-2 font-bold uppercase tracking-wide"><span aria-hidden="true">{color[elegida.calidad][2]}</span>{elegida.calidad}</div>
          <p className="mt-1 leading-relaxed text-slate-200">{elegida.feedback}</p>
        </div>
      )}
    </Marco>
  );
}

/* ------------------------------------------------------------------ resultado */
export function PanelResultado({ cerrar, resultado }) {
  const nivelActivo = useJuego((s) => s.nivelActivo);
  const nivel = resultado?.nivel ?? obtenerNivel(nivelActivo);
  const primera = !!resultado?.primeraVez;
  useEffect(() => {
    if (primera) audio.fanfarria();
  }, [primera]);
  if (!nivel) return <SinNivel cerrar={cerrar} />;
  const r = nivel.recompensa;
  const sig = resultado?.siguienteNivel != null ? obtenerNivel(resultado.siguienteNivel) : null;
  const filas = [
    ['Nuevo rango', r.rango, '🏅'],
    ['Herramienta', `${r.herramienta.nombre} — ${r.herramienta.descripcion}`, '🧰'],
    ['Mesa de trabajo', r.mesa.nombre, '🪑'],
    ['Créditos', `+${primera ? resultado.creditosGanados : r.creditos} cr`, '💳'],
    ['Reputación', `+${primera ? resultado.reputacionGanada : r.reputacion}`, '⭐'],
  ];
  return (
    <Marco titulo={`¡Nivel ${nivel.id} aprobado!`} subtitulo={nivel.titulo} onCerrar={cerrar} ancho="max-w-xl" acento="#34d399" icono="★" estado="APROBADO" pie={<Boton variante="primario" onClick={cerrar} className="ml-auto">Cerrar</Boton>}>
      <div className="relative mb-4 overflow-hidden rounded-xl border border-neon-green/40 bg-neon-green/[0.08] p-4 text-center">
        <div aria-hidden="true" className="absolute inset-0 ui-grid opacity-20" />
        <div aria-hidden="true" className="relative mx-auto mb-2 grid h-14 w-14 place-items-center rounded-full border border-neon-green/60 bg-neon-green/15 text-2xl">🏆</div>
        <div className="relative text-lg font-black tracking-wide text-white">{r.rango}</div>
        <div className="relative mt-1 text-xs text-emerald-200/80">{nivel.estacion.nombre}</div>
      </div>
      {!primera && <p className="mb-3 rounded-lg border border-neon-amber/40 bg-neon-amber/[0.07] px-3 py-2 text-xs text-neon-amber">Ya habías aprobado este nivel: las recompensas no se repiten.</p>}
      <dl className="space-y-2 text-sm">
        {filas.map(([k, v, icono]) => (
          <div key={k} className="flex items-start gap-3 rounded-lg border border-white/[0.07] bg-white/[0.025] px-3 py-2">
            <span aria-hidden="true" className="mt-0.5 text-base">{icono}</span>
            <div className="min-w-0 flex-1">
              <dt className="text-[10px] uppercase tracking-widest text-slate-500">{k}</dt>
              <dd className="text-slate-200">{v}</dd>
            </div>
          </div>
        ))}
      </dl>
      <p className="mt-4 flex items-start gap-2 rounded-lg border border-neon-cyan/30 bg-neon-cyan/[0.06] px-3 py-2 text-sm text-neon-cyan">
        <span aria-hidden="true">▸</span>
        <span>{sig ? `Siguiente: Nivel ${sig.id} · ${sig.titulo}. Dirígete a la ${sig.estacion.nombre}.` : resultado && resultado.siguienteNivel == null && primera ? '¡Completaste toda la carrera!' : 'Vuelve al almacén para seguir avanzando.'}</span>
      </p>
    </Marco>
  );
}

/* ----------------------------------------------------------------------- wiki */
function Tabla({ tabla }) {
  return (
    <div className="ui-scroll mt-2 overflow-x-auto rounded-lg border border-white/[0.08]">
      <table className="w-full border-collapse text-xs">
        <thead>
          <tr>{tabla.cabeceras.map((c) => <th key={c} scope="col" className="border-b border-white/[0.08] bg-white/[0.04] px-2.5 py-1.5 text-left font-bold uppercase tracking-wider text-neon-cyan">{c}</th>)}</tr>
        </thead>
        <tbody>
          {tabla.filas.map((f, i) => (
            <tr key={i} className="odd:bg-white/[0.015]">{f.map((c, j) => <td key={j} className="border-b border-white/[0.05] px-2.5 py-1.5 text-slate-300">{c}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function PanelWiki({ cerrar }) {
  const completados = useJuego((s) => s.completados);
  const niveles = nivelesConWikiVisible(completados);
  const [id, setId] = useState(niveles[niveles.length - 1].id);
  const nivel = niveles.find((n) => n.id === id) ?? niveles[niveles.length - 1];
  return (
    <Marco titulo="NetWiki" subtitulo="Guías de referencia (N para cerrar)" onCerrar={cerrar} ancho="max-w-4xl" acento="#22d3ee" icono="📚" estado="BASE DE DATOS">
      <div role="tablist" aria-label="Niveles" className="ui-scroll mb-4 flex gap-1 overflow-x-auto">
        {niveles.map((n) => (
          <button
            key={n.id}
            type="button"
            role="tab"
            id={`wiki-tab-${n.id}`}
            aria-selected={n.id === nivel.id}
            aria-controls="wiki-panel"
            onClick={() => setId(n.id)}
            className={`pointer-events-auto shrink-0 rounded-lg border px-3 py-1.5 font-mono text-xs transition ${n.id === nivel.id ? 'border-neon-cyan bg-neon-cyan/15 text-neon-cyan' : 'border-white/10 bg-white/[0.03] text-slate-400 hover:border-neon-cyan/50 hover:text-slate-200'}`}
          >
            Nivel {n.id}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="wiki-panel" aria-labelledby={`wiki-tab-${nivel.id}`} className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/[0.07] bg-white/[0.025] px-3 py-2">
          <div>
            <h3 className="font-bold text-white">{nivel.titulo}</h3>
            <p className="text-[11px] text-slate-400">{nivel.modulo}</p>
          </div>
          <Chip color="#22d3ee">{nivel.wiki.length} entradas</Chip>
        </div>
        {nivel.wiki.map((w) => (
          <article key={w.id} className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-3.5">
            <h4 className="flex items-center gap-2 font-bold text-neon-cyan"><span aria-hidden="true" className="text-slate-600">▸</span>{w.titulo}</h4>
            <p className="mt-1 text-sm leading-relaxed text-slate-300">{w.resumen}</p>
            {w.puntos?.length > 0 && <ul className="mt-2 space-y-1 text-sm text-slate-300">{w.puntos.map((p, i) => <li key={i} className="flex items-start gap-2"><span aria-hidden="true" className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-neon-cyan/60" />{p}</li>)}</ul>}
            {w.tabla && <Tabla tabla={w.tabla} />}
          </article>
        ))}
      </div>
    </Marco>
  );
}

/* ---------------------------------------------------------------------- comms */
const ETAPAS = [['inicio', 'Inicio'], ['durante', 'Durante'], ['final', 'Final']];

export function PanelComms({ cerrar }) {
  const completados = useJuego((s) => s.completados);
  const niveles = nivelesConWikiVisible(completados);

  // Messages per contact, in level order. The "final" stage only appears once the level is approved.
  const porContacto = {};
  for (const n of niveles) {
    for (const [etapa, nombreEtapa] of ETAPAS) {
      if (etapa === 'final' && !completados.includes(n.id)) continue;
      for (const m of n.comms[etapa]) {
        (porContacto[m.de] ??= []).push({ ...m, nivel: n.id, etapa: nombreEtapa });
      }
    }
  }
  const contactos = Object.keys(CONTACTOS).filter((k) => porContacto[k]);
  const [sel, setSel] = useState(contactos[contactos.length - 1] ?? null);
  const actual = porContacto[sel] ? sel : contactos[0];
  const c = CONTACTOS[actual];

  return (
    <Marco titulo="Comms" subtitulo="Mensajes y llamadas (C para cerrar)" onCerrar={cerrar} ancho="max-w-4xl" acento="#34d399" icono="💬" estado="ENLACE">
      <div className="flex flex-col gap-3 sm:flex-row">
        <ul aria-label="Contactos" className="ui-scroll flex gap-2 overflow-x-auto pb-1 sm:w-56 sm:shrink-0 sm:flex-col sm:overflow-visible sm:pb-0">
          {contactos.map((k) => (
            <li key={k} className="shrink-0 sm:shrink">
              <button
                type="button"
                aria-current={k === actual ? 'true' : undefined}
                onClick={() => setSel(k)}
                className={`pointer-events-auto flex w-52 items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left text-xs transition sm:w-full ${k === actual ? 'border-neon-cyan/70 bg-neon-cyan/10' : 'border-white/10 bg-white/[0.03] hover:border-neon-cyan/50'}`}
              >
                <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center rounded-full border text-[11px] font-bold" style={{ borderColor: `${CONTACTOS[k].color}66`, color: CONTACTOS[k].color, background: `${CONTACTOS[k].color}14` }}>{CONTACTOS[k].nombre?.[0] ?? '?'}</span>
                <span className="min-w-0">
                  <span className="block truncate font-bold text-slate-100">{CONTACTOS[k].nombre}</span>
                  <span className="block truncate text-slate-400">{CONTACTOS[k].rol}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <section className="ui-scroll min-w-0 flex-1 space-y-2 sm:max-h-[55vh] sm:overflow-y-auto" aria-label={c ? `Conversación con ${c.nombre}` : 'Conversación'}>
          {!c && <p className="rounded-lg border border-dashed border-white/10 bg-white/[0.02] p-3 text-sm text-slate-400">Aún no tienes mensajes.</p>}
          {c && porContacto[actual].map((m, i) => (
            <div key={i} className="ui-aparecer max-w-[92%] rounded-2xl rounded-tl-sm border bg-white/[0.03] p-2.5 text-sm text-slate-200" style={{ borderColor: `${c.color}55` }}>
              <div className="mb-1 flex items-center justify-between gap-2 text-[10px] uppercase tracking-wider text-slate-500">
                <span className="flex items-center gap-1.5"><span aria-hidden="true">{m.tipo === 'llamada' ? '📞' : '💬'}</span>{m.tipo === 'llamada' ? 'Llamada' : 'Mensaje'}</span>
                <span className="font-mono">N{m.nivel} · {m.etapa}</span>
              </div>
              <p className="leading-relaxed">{m.texto}</p>
            </div>
          ))}
        </section>
      </div>
    </Marco>
  );
}
