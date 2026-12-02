/**
 * NIVEL 5 — Trabajo Práctico en 3D: diagnóstico por capas del modelo OSI.
 * Una torre de siete pisos flotantes; el jugador hace clic en la capa donde
 * ocurre la falla descrita. La torre es geometría 3D clickeable.
 */
import { useEffect, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { ContactShadows, RoundedBox } from '@react-three/drei';
import { audio } from '../audio/AudioEngine.js';
import { Chip } from '../ui/comunes.jsx';
import { Entorno3D, Etiqueta3D, Piso3D, useCierreTP, useCursorLimpio, ZonaClic } from './tres.jsx';

const CAPAS = [
  { n: 1, nombre: 'FÍSICA', color: '#22d3ee' },
  { n: 2, nombre: 'ENLACE DE DATOS', color: '#38bdf8' },
  { n: 3, nombre: 'RED', color: '#818cf8' },
  { n: 4, nombre: 'TRANSPORTE', color: '#a78bfa' },
  { n: 5, nombre: 'SESIÓN', color: '#f472b6' },
  { n: 6, nombre: 'PRESENTACIÓN', color: '#fbbf24' },
  { n: 7, nombre: 'APLICACIÓN', color: '#34d399' },
];

const PASO_Y = 0.27;
const BASE_Y = -0.55;
const yDe = (n) => BASE_Y + (n - 1) * PASO_Y;

const CASOS = [
  { texto: 'Un conector tiene los pines doblados y no hace contacto.', capa: 1, pista: 'Voltajes, conectores y medio de transmisión.' },
  { texto: 'Una trama llega con una dirección MAC de destino equivocada.', capa: 2, pista: 'Tramas, direcciones MAC y acceso al medio.' },
  { texto: 'Un paquete no encuentra el camino hacia otra subred: falla el enrutamiento.', capa: 3, pista: 'Direcciones IP y enrutamiento entre redes.' },
  { texto: 'Los segmentos de un mensaje llegan, pero no se reensamblan bien en el destino.', capa: 4, pista: 'Segmentación, reensamblaje y puertos.' },
  { texto: 'Dos aplicaciones inician un diálogo que se corta sin sincronización ni cierre ordenado.', capa: 5, pista: 'Abrir, sincronizar y cerrar diálogos.' },
  { texto: 'Un paquete llega cifrado con SSL/TLS y el receptor no logra interpretarlo.', capa: 6, pista: 'Cifrado, formato y representación de los datos.' },
  { texto: 'Una consulta DNS nunca recibe respuesta en una estación de trabajo.', capa: 7, pista: 'Interfaz con el programa del usuario (DNS, HTTP...).' },
];

function Piso({ capa, resuelto, fallo, onElegir }) {
  const gl = useThree((s) => s.gl);
  const [hover, setHover] = useState(false);
  const color = resuelto ? '#34d399' : fallo ? '#f87171' : capa.color;
  return (
    <group position={[0, yDe(capa.n), 0]}>
      <group
        onClick={(e) => {
          e.stopPropagation();
          // También respondemos en pisos ya diagnosticados para no dejar
          // clics mudos, que parecen un bug.
          onElegir(capa.n);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHover(true);
          gl.domElement.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHover(false);
          gl.domElement.style.cursor = 'default';
        }}
      >
        <ZonaClic args={[2.1, 0.25, 1.1]} />
        <RoundedBox args={[2.0, 0.22, 1.0]} radius={0.03} smoothness={3} castShadow receiveShadow>
          <meshStandardMaterial
            color={resuelto ? '#0f3424' : fallo ? '#3a1212' : '#111c30'}
            emissive={color}
            emissiveIntensity={resuelto ? 0.7 : fallo ? 0.9 : hover ? 0.55 : 0.22}
            metalness={0.55}
            roughness={0.4}
          />
        </RoundedBox>
        <Etiqueta3D texto={`${capa.n} · ${capa.nombre}`} color={color} ancho={1.7} alto={0.17} position={[0, 0, 0.501]} />
        {/* borde luminoso */}
        <mesh position={[0, 0, -0.501]}>
          <planeGeometry args={[2.0, 0.22]} />
          <meshBasicMaterial color={color} transparent opacity={0.25} />
        </mesh>
      </group>
    </group>
  );
}

function Escena5({ resueltas, fallo, onElegir }) {
  return (
    <>
      <Entorno3D acento="#818cf8" />
      <Piso3D />
      <Enfoque />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.89, 0]} receiveShadow>
        <circleGeometry args={[3.0, 48]} />
        <meshStandardMaterial color="#0b1626" metalness={0.4} roughness={0.6} />
      </mesh>
      {CAPAS.map((c) => (
        <Piso key={c.n} capa={c} resuelto={resueltas.includes(c.n)} fallo={fallo === c.n} onElegir={onElegir} />
      ))}
      <ContactShadows position={[0, -0.88, 0]} scale={8} resolution={1024} blur={2.4} far={3} opacity={0.55} color="#020617" />
    </>
  );
}

function Enfoque() {
  const { camera } = useThree();
  useEffect(() => {
    camera.lookAt(0, 0.35, 0);
    camera.updateProjectionMatrix();
  }, [camera]);
  return null;
}

function Hud5({ ronda, error, exito }) {
  const caso = CASOS[Math.min(ronda, CASOS.length - 1)];
  return (
    <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex flex-col gap-2 sm:inset-x-5 sm:top-5">
      <div className="ui-glass max-w-xl rounded-xl border border-white/10 px-3 py-2.5">
        <div className="mb-1 flex items-center gap-2 text-[9px] uppercase tracking-[0.18em] text-slate-500">
          <span>Falla {Math.min(ronda + 1, CASOS.length)}/{CASOS.length}</span>
          <span className="h-1 w-1 rounded-full bg-slate-600" />
          <span className="text-neon-cyan">TORRE OSI 3D</span>
        </div>
        <p className="text-xs leading-snug text-slate-200">{caso.texto}</p>
        <p className="mt-1 text-[11px] leading-snug text-amber-200/90"><span className="font-bold">Pista: </span>{caso.pista}</p>
        {error && <p className="mt-1 text-[11px] font-semibold text-neon-red">{error}</p>}
        {exito && <p className="mt-1 text-[11px] font-semibold text-neon-green">¡Capa correcta!</p>}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {CASOS.map((c, i) => (
          <Chip key={i} color={i < ronda ? '#34d399' : i === ronda ? '#818cf8' : '#475569'}>{i < ronda ? '✓' : `Capa ${c.capa}`}</Chip>
        ))}
      </div>
    </div>
  );
}

export default function Nivel5Osi({ onCompletar }) {
  const [ronda, setRonda] = useState(0);
  const [resueltas, setResueltas] = useState([]);
  const [fallo, setFallo] = useState(null);
  const [error, setError] = useState(null);
  const [exito, setExito] = useState(false);
  const [completo, setCompleto] = useState(false);
  const timer = useRef(null);

  useCursorLimpio();
  useEffect(() => () => clearTimeout(timer.current), []);
  useCierreTP(completo, onCompletar, 1500);

  const caso = CASOS[ronda] ?? null;

  const elegir = (capa) => {
    if (!caso || exito || completo) return;
    if (resueltas.includes(capa)) {
      audio.alerta();
      setError('Esa capa ya está diagnosticada. Fijate en la falla actual.');
      return;
    }
    if (capa !== caso.capa) {
      audio.alerta();
      setError(`Esa no es la capa ${caso.capa}. Volvé a leer la falla.`);
      setFallo(capa);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setFallo(null), 900);
      return;
    }
    audio.notificacion();
    setError(null);
    setFallo(null);
    setExito(true);
    setResueltas((prev) => [...new Set([...prev, capa])]);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setExito(false);
      if (ronda + 1 >= CASOS.length) setCompleto(true);
      else setRonda((r) => r + 1);
    }, 900);
  };

  return (
    <div className="relative h-full w-full">
      <Canvas shadows dpr={[1, 1.75]} camera={{ position: [0, 1.5, 5.6], fov: 44, near: 0.1, far: 40 }} gl={{ antialias: true }}>
        <Escena5 resueltas={resueltas} fallo={fallo} onElegir={elegir} />
      </Canvas>
      <Hud5 ronda={ronda} error={error} exito={exito} />
    </div>
  );
}
