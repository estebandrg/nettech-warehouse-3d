/** 3D scene entry point: owns the <Canvas>. Everything is procedural (no external assets). */
import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, PerformanceMonitor, SoftShadows, Sparkles } from '@react-three/drei';
import { ACESFilmicToneMapping } from 'three';
import { PRESETS_GRAFICOS, useAjustes } from '../state/useAjustes.js';
import { registrarCanvas } from '../systems/puntero.js';
import Almacen, { Luces } from './Almacen.jsx';
import Estaciones from './Estaciones.jsx';
import Equipos from './Equipos.jsx';
import Tecnico from './Tecnico.jsx';
import Mesa from './Mesa.jsx';
import Controlador from './Controlador.jsx';
import Efectos from './Efectos.jsx';

/** Local studio-style environment for realistic reflections (no CDN / HDR download). */
function Entorno() {
  return (
    <Environment resolution={256} frames={1}>
      <Lightformer form="rect" intensity={3.4} color="#dbeafe" position={[0, 7, 0]} scale={[30, 12, 1]} rotation={[Math.PI / 2, 0, 0]} />
      <Lightformer form="rect" intensity={1.9} color="#7dd3fc" position={[-14, 4, -8]} scale={[12, 6, 1]} rotation={[0, Math.PI / 3, 0]} />
      <Lightformer form="rect" intensity={1.5} color="#fbbf24" position={[14, 3, 6]} scale={[10, 5, 1]} rotation={[0, -Math.PI / 3, 0]} />
      <Lightformer form="ring" intensity={2.2} color="#e0f2fe" position={[0, 2, 14]} scale={[7, 7, 1]} />
      <Lightformer form="rect" intensity={1.1} color="#a78bfa" position={[-16, 2, 10]} scale={[6, 4, 1]} rotation={[0, Math.PI / 2, 0]} />
      <Lightformer form="rect" intensity={0.9} color="#34d399" position={[16, 2, -10]} scale={[6, 4, 1]} rotation={[0, -Math.PI / 2, 0]} />
    </Environment>
  );
}

export default function Escena() {
  const idPreset = useAjustes((s) => s.preset);
  const adaptativa = useAjustes((s) => s.resolucionAdaptativa);
  const preset = PRESETS_GRAFICOS[idPreset] ?? PRESETS_GRAFICOS.medio;
  const [factor, setFactor] = useState(1);

  const [dprMin, dprMax] = preset.dpr;
  const dispositivo = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  const dpr = Math.min(dispositivo, adaptativa ? dprMin + (dprMax - dprMin) * factor : dprMax);
  const ledsPorUnidad = preset.luces === 0 ? 3 : 6;
  const pesado = preset.id === 'alto';

  return (
    // The Canvas is re-created when the preset changes because `antialias` is fixed at context creation.
    <div style={{ position: 'absolute', inset: 0 }}>
      <Canvas
        key={preset.id}
        shadows={preset.sombras ? 'soft' : false}
        dpr={dpr}
        camera={{ fov: 68, near: 0.08, far: 130, position: [0, 4, 12] }}
        gl={{ antialias: preset.antialias, powerPreference: 'high-performance', toneMapping: ACESFilmicToneMapping, toneMappingExposure: 1.08 }}
        onCreated={({ gl }) => registrarCanvas(gl.domElement)}
      >
        {adaptativa && <PerformanceMonitor onChange={({ factor: f }) => setFactor(f)} />}
        <Entorno />
        <Luces preset={preset} />
        {preset.sombras && (
          <ContactShadows position={[0, 0.025, 0]} scale={44} resolution={pesado ? 1024 : 512} blur={2.4} far={6} opacity={0.55} frames={1} color="#020617" />
        )}
        <Almacen preset={preset} />
        <Estaciones sombras={preset.sombras} />
        <Equipos sombras={preset.sombras} ledsPorUnidad={ledsPorUnidad} />
        <Tecnico sombras={preset.sombras} />
        <Mesa sombras={preset.sombras} />
        <Sparkles count={pesado ? 140 : 70} scale={[36, 6, 24]} position={[0, 3.6, 0]} size={pesado ? 2.4 : 1.8} speed={0.18} opacity={0.32} color="#a5f3fc" noise={1} />
        <Controlador />
      </Canvas>
    </div>
  );
}
