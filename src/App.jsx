import { useEffect } from 'react';
import Escena from './scene/Escena.jsx';
import Interfaz from './ui/Interfaz.jsx';
import { instalarDesbloqueoAudio } from './audio/AudioEngine.js';

/** Raíz: la escena 3D ocupa todo el fondo y la interfaz HTML se superpone. */
export default function App() {
  useEffect(() => instalarDesbloqueoAudio(), []);

  return (
    <div className="relative h-full w-full overflow-hidden bg-ink-950">
      <Escena />
      <div className="absolute inset-0 z-10 pointer-events-none">
        <Interfaz />
      </div>
    </div>
  );
}
