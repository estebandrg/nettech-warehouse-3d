/** Mapa del almacén: estado de las 8 estaciones. Todas están abiertas; el mapa solo informa. */
import { useJuego } from '../state/useJuego.js';
import { NIVELES } from '../data/niveles/index.js';
import { AnilloProgreso, Barra, Boton, Chip, Marco } from './comunes.jsx';

export default function PanelMapa({ cerrar }) {
  const completados = useJuego((s) => s.completados);
  const restantes = NIVELES.length - completados.length;
  return (
    <Marco
      titulo="Mapa del almacén"
      subtitulo={restantes ? `Te faltan ${restantes} estaciones. Elige la que quieras.` : 'Todas las estaciones aprobadas.'}
      onCerrar={cerrar}
      ancho="max-w-3xl"
      acento="#22d3ee"
      icono="🗺"
      estado="NAVEGACIÓN"
      pie={
        <>
          <span className="text-[11px] text-slate-500">Recorre el almacén y pulsa <span className="ui-key !h-5 !min-w-5 !text-[9px]">E</span> en cada estación.</span>
          <Boton onClick={cerrar} className="ml-auto">Cerrar</Boton>
        </>
      }
    >
      <div className="mb-4 flex items-center gap-4 rounded-xl border border-white/[0.07] bg-white/[0.025] p-3.5">
        <AnilloProgreso valor={completados.length} max={NIVELES.length} tamano={68} color="#34d399" />
        <div className="min-w-0 flex-1">
          <div className="text-[10px] uppercase tracking-[0.18em] text-slate-500">Progreso de la carrera</div>
          <div className="text-sm font-bold text-white">{completados.length} de {NIVELES.length} estaciones aprobadas</div>
          <div className="mt-2"><Barra valor={completados.length} max={NIVELES.length} color="#34d399" /></div>
        </div>
        <Chip color={restantes ? '#fbbf24' : '#34d399'}>{restantes ? `${restantes} pendientes` : 'Completo'}</Chip>
      </div>

      <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4" aria-label="Estaciones">
        {NIVELES.map((n) => {
          const hecha = completados.includes(n.id);
          return (
            <li
              key={n.id}
              className="relative overflow-hidden rounded-xl border bg-white/[0.025] p-3 transition hover:bg-white/[0.04]"
              style={{ borderColor: hecha ? 'rgba(52,211,153,0.5)' : `${n.estacion.color}55` }}
            >
              <span aria-hidden="true" className="absolute inset-x-0 top-0 h-0.5" style={{ background: hecha ? '#34d399' : n.estacion.color }} />
              <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-wider">
                <span className="font-mono font-bold" style={{ color: hecha ? '#34d399' : n.estacion.color }}>N.{n.id}</span>
                <span className={`flex items-center gap-1 ${hecha ? 'text-neon-green' : 'text-slate-500'}`}>
                  <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${hecha ? 'bg-neon-green' : 'bg-slate-600'}`} />
                  {hecha ? 'Aprobada' : 'Pendiente'}
                </span>
              </div>
              <div className="mt-1.5 text-sm font-semibold leading-snug text-slate-100">{n.estacion.nombre}</div>
              <div className="mt-1 truncate text-[11px] text-slate-500">{n.titulo}</div>
            </li>
          );
        })}
      </ul>
    </Marco>
  );
}
