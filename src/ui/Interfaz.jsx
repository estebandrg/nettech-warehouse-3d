/**
 * HTML overlay of the game. The wrapper ignores pointer events so the canvas stays usable;
 * every interactive piece re-enables them with `pointer-events-auto`.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { useJuego } from '../state/useJuego.js';
import { pedirPuntero } from '../systems/puntero.js';
import { audio } from '../audio/AudioEngine.js';
import Hud from './Hud.jsx';
import { Menu, Pausa, Creditos, Ajustes } from './Pantallas.jsx';
import { PanelMentor, PanelTarea, PanelConsulta, PanelResultado, PanelWiki, PanelComms } from './Paneles.jsx';
import ShellTP from '../tp/ShellTP.jsx';
import PanelMapa from './PanelMapa.jsx';
import './ui.css';

const ES_CAMPO = (el) => el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);

export default function Interfaz() {
  const fase = useJuego((s) => s.fase);
  const panel = useJuego((s) => s.panel);
  const [resultado, setResultado] = useState(null);

  // Remember which screen opened the settings so "Volver" returns there (menu or pause).
  const origenAjustes = useRef('menu');
  const faseAnterior = useRef(fase);
  if (fase === 'ajustes' && faseAnterior.current !== 'ajustes') {
    origenAjustes.current = faseAnterior.current === 'pausa' ? 'pausa' : 'menu';
  }
  faseAnterior.current = fase;

  /** Closes the open panel (running the cleanup of 'resultado') and recaptures the pointer. */
  const cerrarPanel = useCallback(() => {
    const { panel: abierto, fase: f } = useJuego.getState();
    if (!abierto) return;
    if (abierto === 'resultado') {
      useJuego.getState().salirNivel();
      setResultado(null);
    }
    useJuego.getState().cerrarPanel();
    if (f === 'jugando') pedirPuntero();
  }, []);

  useEffect(() => {
    const alTecla = (ev) => {
      if (ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      const { fase: f, panel: p } = useJuego.getState();

      if (ev.code === 'Escape') {
        if (f === 'jugando' && p) {
          ev.preventDefault();
          audio.uiAtras();
          cerrarPanel();
        } else if (f === 'ajustes') {
          audio.uiAtras();
          useJuego.getState().irA(origenAjustes.current);
        } else if (f === 'creditos') {
          audio.uiAtras();
          useJuego.getState().irA('menu');
        }
        return;
      }

      if (f !== 'jugando' || ES_CAMPO(ev.target)) return;
      const destino = { KeyN: 'wiki', KeyC: 'comms', KeyM: 'mapa' }[ev.code] ?? null;
      if (!destino) return;
      if (p === destino) {
        audio.uiAtras();
        cerrarPanel();
      } else if (p === null || p === 'wiki' || p === 'comms' || p === 'mapa') {
        // Task panels are never replaced by the reference apps.
        audio.uiClic();
        useJuego.getState().abrirPanel(destino);
      }
    };
    window.addEventListener('keydown', alTecla);
    return () => window.removeEventListener('keydown', alTecla);
  }, [cerrarPanel]);

  const enJuego = fase === 'jugando';
  let pantalla = null;
  if (fase === 'menu') pantalla = <Menu />;
  else if (fase === 'pausa') pantalla = <Pausa />;
  else if (fase === 'ajustes') pantalla = <Ajustes origen={origenAjustes.current} />;
  else if (fase === 'creditos') pantalla = <Creditos />;

  let contenidoPanel = null;
  if (enJuego) {
    if (panel === 'mentor') contenidoPanel = <PanelMentor cerrar={cerrarPanel} />;
    else if (panel === 'tp') contenidoPanel = <ShellTP cerrar={cerrarPanel} alAprobar={setResultado} />;
    else if (panel === 'tarea') contenidoPanel = <PanelTarea cerrar={cerrarPanel} />;
    else if (panel === 'consulta') contenidoPanel = <PanelConsulta cerrar={cerrarPanel} alAprobar={setResultado} />;
    else if (panel === 'resultado') contenidoPanel = <PanelResultado cerrar={cerrarPanel} resultado={resultado} />;
    else if (panel === 'wiki') contenidoPanel = <PanelWiki cerrar={cerrarPanel} />;
    else if (panel === 'comms') contenidoPanel = <PanelComms cerrar={cerrarPanel} />;
    else if (panel === 'mapa') contenidoPanel = <PanelMapa cerrar={cerrarPanel} />;
  }

  return (
    <div className="ui-root pointer-events-none absolute inset-0 select-none overflow-hidden" data-fase={fase}>
      {enJuego && <Hud hayPanel={!!panel} />}
      {contenidoPanel}
      {pantalla}
    </div>
  );
}
