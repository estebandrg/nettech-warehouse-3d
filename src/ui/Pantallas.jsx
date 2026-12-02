/** Full-screen views: main menu, settings, pause, credits. */
import { useState } from 'react';
import { useJuego } from '../state/useJuego.js';
import { useAjustes, PRESETS_GRAFICOS, GRUPOS_AJUSTES, AJUSTES_POR_DEFECTO } from '../state/useAjustes.js';
import { pedirPuntero } from '../systems/puntero.js';
import { audio } from '../audio/AudioEngine.js';
import { NIVELES } from '../data/niveles/index.js';
import { placaPorReputacion } from '../data/progresion.js';
import { AnilloProgreso, Barra, Boton, Chip, Insignia, Marco } from './comunes.jsx';

function Fondo({ children, ancho = 'max-w-5xl' }) {
  return (
    <div className="pointer-events-auto absolute inset-0 overflow-y-auto font-mono text-slate-200">
      <div aria-hidden="true" className="absolute inset-0 ui-grid opacity-25" />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-br from-ink-950/75 via-ink-950/45 to-ink-950/95" />
      <div aria-hidden="true" className="absolute inset-0 ui-vignette" />
      <div className={`relative mx-auto flex min-h-full w-full ${ancho} items-center justify-center p-4 sm:p-6`}>{children}</div>
    </div>
  );
}

const RASGOS = [
  ['🧭', '8 estaciones', 'Recorre el almacén en el orden que quieras.'],
  ['🛠️', 'Tareas manipulables', 'Arrastra, calibra y conmuta para resolver.'],
  ['🏅', 'Carrera de rangos', 'De Pasante de Cableado a Ingeniero Senior.'],
];

export function Menu() {
  const hayGuardado = useJuego((s) => s.hayGuardado);
  const completados = useJuego((s) => s.completados);
  const rango = useJuego((s) => s.rango);
  const creditos = useJuego((s) => s.creditos);
  const reputacion = useJuego((s) => s.reputacion);
  const herramientas = useJuego((s) => s.herramientas);
  const [confirmar, setConfirmar] = useState(false);
  const placa = placaPorReputacion(reputacion);

  const empezar = () => {
    useJuego.getState().nuevaPartida();
    pedirPuntero();
  };
  const continuar = () => {
    if (useJuego.getState().continuar()) pedirPuntero();
  };

  return (
    <Fondo ancho="max-w-6xl">
      <div className="grid w-full gap-5 lg:grid-cols-[1.12fr_.88fr]">
        <section className="ui-glass ui-aparecer relative overflow-hidden rounded-2xl border-white/10 p-5 sm:p-7" style={{ '--acento': '#22d3ee' }}>
          <div aria-hidden="true" className="absolute -right-20 -top-24 h-64 w-64 rounded-full bg-neon-cyan/10 blur-3xl" />
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-lg border border-neon-cyan/50 bg-neon-cyan/10 text-lg font-black text-neon-cyan">N</span>
            <div>
              <div className="text-[9px] uppercase tracking-[0.28em] text-slate-500">Simulador de campo · Redes</div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-neon-cyan/80">Terminal operativa</div>
            </div>
          </div>

          <h1 className="mt-6 text-4xl font-black leading-none tracking-[0.18em] text-white drop-shadow-[0_0_20px_rgba(34,211,238,0.35)] sm:text-5xl">NETTECH</h1>
          <p className="mt-1 text-sm font-bold tracking-[0.42em] text-neon-cyan/80 sm:text-base">WAREHOUSE 3D</p>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300/90">
            Eres pasante en un almacén de telecomunicaciones. Aprende con el Técnico Senior, resuelve trabajo real de campo y gana tu lugar como Ingeniero Senior.
          </p>

          <ul className="mt-5 grid gap-2 sm:grid-cols-3">
            {RASGOS.map(([icono, titulo, texto]) => (
              <li key={titulo} className="rounded-xl border border-white/[0.07] bg-white/[0.035] p-3">
                <div className="text-lg" aria-hidden="true">{icono}</div>
                <div className="mt-1.5 text-xs font-bold text-slate-100">{titulo}</div>
                <div className="mt-0.5 text-[11px] leading-snug text-slate-400">{texto}</div>
              </li>
            ))}
          </ul>

          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-white/[0.07] pt-4 text-[10px] uppercase tracking-[0.16em] text-slate-500">
            <span>React · Three.js</span>
            <span className="h-1 w-1 rounded-full bg-slate-700" />
            <span>Audio procedural</span>
            <span className="h-1 w-1 rounded-full bg-slate-700" />
            <span>Sin descargas</span>
          </div>
        </section>

        <section className="ui-glass ui-frame ui-aparecer relative flex flex-col rounded-2xl p-5 sm:p-6" style={{ '--acento': hayGuardado ? '#34d399' : '#22d3ee' }}>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[9px] uppercase tracking-[0.24em] text-slate-500">Terminal de acceso</div>
              <h2 className="mt-1 text-lg font-bold text-white">{hayGuardado ? 'Expediente encontrado' : 'Nueva incorporación'}</h2>
            </div>
            <Chip color={hayGuardado ? '#34d399' : '#22d3ee'}>{hayGuardado ? 'Partida guardada' : 'Listo'}</Chip>
          </div>

          {hayGuardado ? (
            <div className="mt-4 rounded-xl border border-white/[0.08] bg-ink-950/40 p-4">
              <div className="flex items-center gap-4">
                <AnilloProgreso valor={completados.length} max={NIVELES.length} tamano={72} color="#34d399" />
                <div className="min-w-0 flex-1">
                  <div className="text-[10px] uppercase tracking-[0.18em] text-slate-500">Rango actual</div>
                  <div className="truncate text-base font-bold text-white">{rango}</div>
                  <div className="mt-1.5"><Insignia color={placa.color} title="Placa de reputación">{placa.nombre}</Insignia></div>
                  <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-400">
                    <span>💳 {creditos} cr</span>
                    <span>⭐ {reputacion}</span>
                    <span>🧰 {herramientas.length} herramientas</span>
                  </div>
                </div>
              </div>
              <div className="mt-3">
                <div className="mb-1 flex justify-between text-[10px] uppercase tracking-widest text-slate-500"><span>Estaciones aprobadas</span><span>{completados.length}/{NIVELES.length}</span></div>
                <Barra valor={completados.length} max={NIVELES.length} color="#34d399" />
              </div>
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-dashed border-white/10 bg-ink-950/30 p-4 text-sm leading-relaxed text-slate-400">
              Todavía no hay progreso guardado. Al empezar recibirás tu kit de pasante y acceso a las ocho estaciones del almacén.
            </div>
          )}

          {confirmar ? (
            <div role="alertdialog" aria-label="Confirmar nueva partida" className="mt-4 space-y-3 rounded-xl border border-neon-amber/50 bg-neon-amber/[0.07] p-4">
              <p className="text-sm text-amber-100">Ya tienes una partida guardada. Si empiezas una nueva, se borrará tu progreso. ¿Continuar?</p>
              <div className="flex gap-2">
                <Boton variante="peligro" className="flex-1" onClick={empezar}>Sí, borrar y empezar</Boton>
                <Boton className="flex-1" sonido="uiAtras" onClick={() => setConfirmar(false)}>Cancelar</Boton>
              </div>
            </div>
          ) : (
            <nav aria-label="Menú principal" className="mt-4 flex flex-1 flex-col justify-end gap-2">
              {hayGuardado && <Boton variante="primario" tamano="lg" icono="▶" onClick={continuar}>Continuar partida</Boton>}
              <Boton variante={hayGuardado ? 'neutro' : 'primario'} tamano="lg" icono="＋" onClick={() => (hayGuardado ? setConfirmar(true) : empezar())}>Nueva partida</Boton>
              <div className="grid grid-cols-2 gap-2">
                <Boton icono="⚙" onClick={() => useJuego.getState().irA('ajustes')}>Configuración</Boton>
                <Boton icono="✎" onClick={() => useJuego.getState().irA('creditos')}>Créditos</Boton>
              </div>
            </nav>
          )}

          <p className="mt-4 text-[10px] leading-relaxed text-slate-500">
            Consejo: usa el ratón para mirar y <span className="ui-key !h-5 !min-w-5 !text-[9px]">E</span> para interactuar con cada estación.
          </p>
        </section>
      </div>
    </Fondo>
  );
}

export function Pausa() {
  const rango = useJuego((s) => s.rango);
  const completados = useJuego((s) => s.completados);
  const nivelActivo = useJuego((s) => s.nivelActivo);
  const nivel = nivelActivo ? NIVELES[nivelActivo - 1] : null;
  return (
    <Fondo ancho="max-w-lg">
      <section className="ui-glass ui-frame ui-aparecer w-full rounded-2xl p-6" style={{ '--acento': '#fbbf24' }}>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[9px] uppercase tracking-[0.26em] text-slate-500">Sistema en espera</div>
            <h2 className="mt-1 text-2xl font-black tracking-widest text-white">PAUSA</h2>
          </div>
          <Chip color="#fbbf24">Sesión activa</Chip>
        </div>

        <div className="mt-5 rounded-xl border border-white/[0.08] bg-ink-950/40 p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-[10px] uppercase tracking-widest text-slate-500">Rango</div>
              <div className="text-sm font-bold text-white">{rango}</div>
            </div>
            <div className="text-right">
              <div className="text-[10px] uppercase tracking-widest text-slate-500">Estaciones</div>
              <div className="text-sm font-bold text-neon-cyan">{completados.length}/{NIVELES.length}</div>
            </div>
          </div>
          <div className="mt-3"><Barra valor={completados.length} max={NIVELES.length} color="#22d3ee" /></div>
          {nivel && <p className="mt-3 truncate text-xs text-slate-400">Nivel en curso: <span className="text-slate-200">{nivel.titulo}</span></p>}
        </div>

        <nav aria-label="Menú de pausa" className="mt-4 flex flex-col gap-2">
          <Boton
            variante="primario"
            tamano="lg"
            icono="▶"
            onClick={() => {
              useJuego.getState().reanudar();
              pedirPuntero();
            }}
          >
            Reanudar
          </Boton>
          <div className="grid grid-cols-2 gap-2">
            <Boton icono="⚙" onClick={() => useJuego.getState().irA('ajustes')}>Configuración</Boton>
            <Boton
              variante="peligro"
              sonido="uiAtras"
              icono="⏻"
              onClick={() => {
                useJuego.getState().salirNivel();
                useJuego.getState().irA('menu');
              }}
            >
              Salir al menú
            </Boton>
          </div>
        </nav>
      </section>
    </Fondo>
  );
}

const CREDITOS = [
  ['Diseño y desarrollo', 'Equipo NetTech Warehouse', '▣'],
  ['Contenido didáctico', 'Guía de Fundamentos de Redes (cuaderno guia_fundamentos_redes.ipynb)', '✎'],
  ['Tecnología', 'React, Three.js, React Three Fiber, Tailwind CSS, Vite', '⚙'],
  ['Audio', 'Síntesis procedural con Web Audio API (sin archivos de sonido)', '♪'],
];

export function Creditos() {
  const volver = () => useJuego.getState().irA('menu');
  return (
    <Marco titulo="Créditos" subtitulo="Equipo y tecnología" onCerrar={volver} etiquetaCerrar="Volver al menú" ancho="max-w-2xl" acento="#a78bfa" icono="✎" pie={<Boton sonido="uiAtras" onClick={volver}>Volver</Boton>}>
      <div className="grid gap-2 sm:grid-cols-2">
        {CREDITOS.map(([k, v, icono]) => (
          <div key={k} className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-4">
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-neon-violet">
              <span aria-hidden="true">{icono}</span>{k}
            </div>
            <p className="mt-1.5 text-sm leading-snug text-slate-200">{v}</p>
          </div>
        ))}
      </div>
      <p className="mt-4 text-center text-xs text-slate-500">Todo el contenido y los recursos gráficos se generan proceduralmente.</p>
    </Marco>
  );
}

/* ------------------------------------------------------------------ settings */

const ETIQUETAS = {
  volumenMaestro: ['Volumen maestro', 'maestro', '🔊'],
  volumenSfx: ['Efectos de sonido', 'sfx', '🔉'],
  volumenNotificaciones: ['Notificaciones', 'notif', '🔔'],
  resolucionAdaptativa: ['Resolución adaptativa', 'Reduce la resolución si el rendimiento cae.', '📉'],
  mostrarFps: ['Mostrar FPS', 'Contador de fotogramas por segundo en pantalla.', '📈'],
  sensibilidad: ['Sensibilidad del ratón', null, '🖱'],
  invertirY: ['Invertir eje Y', 'Invierte la mirada arriba/abajo.', '↕'],
};
const TITULOS_GRUPO = {
  audio: ['Audio', '🔊'],
  graficos: ['Gráficos', '🖥'],
  controles: ['Controles', '🎮'],
};

function Deslizador({ clave, min = 0, max = 1, paso = 0.01, porcentaje = true }) {
  const valor = useAjustes((s) => s[clave]);
  const [etiqueta, canal] = ETIQUETAS[clave];
  const id = `aj-${clave}`;
  const muestra = () => canal && audio.muestra(canal);
  const pct = ((valor - min) / (max - min)) * 100;
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="flex items-center justify-between gap-2 text-sm">
        <span className="text-slate-200">{etiqueta}</span>
        <span className="ui-readout rounded-md border border-white/10 bg-ink-950/50 px-2 py-0.5 text-neon-cyan">{porcentaje ? `${Math.round(valor * 100)} %` : `${valor.toFixed(2)}×`}</span>
      </label>
      <input
        id={id}
        type="range"
        className="ui-range pointer-events-auto"
        style={{ '--pct': `${pct}%` }}
        min={min}
        max={max}
        step={paso}
        value={valor}
        onChange={(ev) => useAjustes.getState().fijar(clave, Number(ev.target.value))}
        onPointerUp={muestra}
        onKeyUp={muestra}
      />
    </div>
  );
}

function Interruptor({ clave }) {
  const valor = useAjustes((s) => s[clave]);
  const [etiqueta, ayuda, icono] = ETIQUETAS[clave];
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
      <div className="min-w-0">
        <div className="flex items-center gap-2 text-sm text-slate-200"><span aria-hidden="true">{icono}</span>{etiqueta}</div>
        {ayuda && <div className="mt-0.5 text-[11px] leading-snug text-slate-500">{ayuda}</div>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={valor}
        aria-label={etiqueta}
        onClick={() => {
          audio.uiClic();
          useAjustes.getState().fijar(clave, !valor);
        }}
        className={`pointer-events-auto relative h-6 w-11 shrink-0 rounded-full border transition ${valor ? 'border-neon-cyan/70 bg-neon-cyan/25' : 'border-white/15 bg-ink-950'}`}
      >
        <span className={`absolute top-0.5 h-4 w-4 rounded-full transition-all ${valor ? 'left-6 bg-neon-cyan shadow-[0_0_10px_rgba(34,211,238,0.8)]' : 'left-0.5 bg-slate-500'}`} />
      </button>
    </div>
  );
}

function SelectorPreset() {
  const preset = useAjustes((s) => s.preset);
  return (
    <fieldset className="space-y-2">
      <legend className="mb-1 text-sm text-slate-200">Calidad gráfica</legend>
      <div className="grid gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Calidad gráfica">
        {Object.values(PRESETS_GRAFICOS).map((p) => (
          <button
            key={p.id}
            type="button"
            role="radio"
            aria-checked={preset === p.id}
            onClick={() => {
              audio.uiClic();
              useAjustes.getState().fijar('preset', p.id);
            }}
            className={`pointer-events-auto relative overflow-hidden rounded-lg border px-3 py-2.5 text-left transition ${preset === p.id ? 'border-neon-cyan bg-neon-cyan/10 text-cyan-100 shadow-[0_0_24px_-10px_rgba(34,211,238,0.8)]' : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-neon-cyan/50'}`}
          >
            <span className="block text-sm font-bold">{p.etiqueta}</span>
            <span className="mt-0.5 block text-[10px] leading-snug text-slate-500">{p.id === 'alto' ? 'GPU dedicada' : p.id === 'medio' ? 'Recomendado' : 'Equipos modestos'}</span>
            {preset === p.id && <span className="absolute right-2 top-2 text-neon-cyan">✓</span>}
          </button>
        ))}
      </div>
      <p className="text-[11px] leading-snug text-slate-500">{PRESETS_GRAFICOS[preset].descripcion}</p>
    </fieldset>
  );
}

function Grupo({ id, children }) {
  const distinto = useAjustes((s) => GRUPOS_AJUSTES[id].some((k) => s[k] !== AJUSTES_POR_DEFECTO[k]));
  const [titulo, icono] = TITULOS_GRUPO[id];
  return (
    <section aria-labelledby={`grupo-${id}`} className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-3.5">
      <div className="mb-3 flex items-center justify-between">
        <h3 id={`grupo-${id}`} className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-neon-amber">
          <span aria-hidden="true">{icono}</span>{titulo}
        </h3>
        <Boton tamano="sm" variante="fantasma" disabled={!distinto} aria-label={`Restablecer ${titulo.toLowerCase()}`} onClick={() => useAjustes.getState().restablecer(id)}>
          Restablecer
        </Boton>
      </div>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

/** `origen`: phase to return to ('menu' | 'pausa'). */
export function Ajustes({ origen }) {
  const volver = () => useJuego.getState().irA(origen);
  return (
    <Marco titulo="Configuración" subtitulo={origen === 'pausa' ? 'Partida en pausa' : 'Menú principal'} onCerrar={volver} etiquetaCerrar="Volver" ancho="max-w-3xl" acento="#a78bfa" icono="⚙" pie={<Boton sonido="uiAtras" onClick={volver}>Volver</Boton>}>
      <div className="grid gap-3 md:grid-cols-2">
        <Grupo id="audio">
          <Deslizador clave="volumenMaestro" />
          <Deslizador clave="volumenSfx" />
          <Deslizador clave="volumenNotificaciones" />
        </Grupo>
        <Grupo id="graficos">
          <SelectorPreset />
          <Interruptor clave="resolucionAdaptativa" />
          <Interruptor clave="mostrarFps" />
        </Grupo>
        <div className="md:col-span-2">
          <Grupo id="controles">
            <div className="grid gap-3 sm:grid-cols-2">
              <Deslizador clave="sensibilidad" min={0.2} max={3} paso={0.05} porcentaje={false} />
              <Interruptor clave="invertirY" />
            </div>
          </Grupo>
        </div>
      </div>
    </Marco>
  );
}
