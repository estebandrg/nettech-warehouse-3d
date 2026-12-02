/**
 * NIVEL 4 — Trabajo Práctico en 3D: taller de medios de transmisión y dúplex.
 * Escena con tres bobinas de cable (UTP, coaxial, fibra) y una palanca de modo.
 * Cada consigna pide elegir el medio correcto o el modo de transmisión correcto
 * haciendo clic sobre el objeto 3D.
 */
import { useEffect, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { ContactShadows, RoundedBox } from '@react-three/drei';
import { audio } from '../audio/AudioEngine.js';
import { Chip } from '../ui/comunes.jsx';
import { Entorno3D, Etiqueta3D, Piso3D, useCierreTP, useCursorLimpio, ZonaClic } from './tres.jsx';

const MEDIOS = [
  { id: 'utp', nombre: 'UTP', detalle: 'Cobre trenzado + RJ-45', color: '#22d3ee', pos: [-1.55, 0.2, 0.1] },
  { id: 'coaxial', nombre: 'COAXIAL', detalle: 'Cobre + malla', color: '#fbbf24', pos: [0, 0.2, 0.1] },
  { id: 'fibra', nombre: 'FIBRA', detalle: 'Pulsos de luz', color: '#34d399', pos: [1.55, 0.2, 0.1] },
];
const MODOS = [
  { id: 'simplex', nombre: 'SIMPLEX', pos: [-1.2, 0.1, 1.15] },
  { id: 'half', nombre: 'HALF', pos: [0, 0.1, 1.15] },
  { id: 'full', nombre: 'FULL', pos: [1.2, 0.1, 1.15] },
];

const CASOS = [
  { tipo: 'medio', necesita: 'fibra', texto: 'Unir dos edificios muy lejanos con alta velocidad, sin interferencia electromagnética y con inmunidad a escuchas.', pista: 'Es el medio que transmite pulsos de luz por vidrio o plástico.' },
  { tipo: 'medio', necesita: 'coaxial', texto: 'Un cable antiguo con núcleo de cobre, aislante dieléctrico, malla metálica protectora y cubierta exterior.', pista: 'Se usa en CATV y en Ethernet antiguas (10Base2 / 10Base5).' },
  { tipo: 'medio', necesita: 'utp', texto: 'Cable de cobre trenzado con conector RJ-45 para la LAN del aula.', pista: 'Es el par trenzado que cancela interferencias y diafonía.' },
  { tipo: 'modo', necesita: 'full', texto: 'Ethernet moderna: transmite y recibe datos al mismo tiempo.', pista: 'Dos canales simultáneos, uno por sentido.' },
  { tipo: 'modo', necesita: 'half', texto: 'Walkie-talkie: uno habla mientras el otro escucha, por turnos.', pista: 'Comparten un solo canal y deben turnarse.' },
  { tipo: 'modo', necesita: 'simplex', texto: 'Radiofrecuencia comercial: la señal va solo del emisor al receptor.', pista: 'Un único sentido, sin retorno.' },
];

function Bobina({ medio, atenuado, onElegir, resaltado, fallo }) {
  const gl = useThree((s) => s.gl);
  return (
    <group position={medio.pos}>
      <group
        onClick={(e) => {
          e.stopPropagation();
          // Aunque esté atenuada (tipo equivocado para esta consigna) damos
          // feedback; antes el clic no hacía nada y parecía un bug.
          onElegir(medio.id);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          gl.domElement.style.cursor = 'pointer';
        }}
        onPointerOut={() => { gl.domElement.style.cursor = 'default'; }}
      >
        <ZonaClic args={[0.9, 0.6, 0.6]} position={[0, 0.05, 0]} />
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.38, 0.38, 0.22, 32]} />
          <meshStandardMaterial color={fallo ? '#f87171' : medio.color} emissive={fallo ? '#f87171' : resaltado ? medio.color : '#000000'} emissiveIntensity={fallo ? 1 : resaltado ? 0.9 : 0.1} metalness={0.5} roughness={0.45} transparent opacity={atenuado ? 0.35 : 1} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.13, 0.13, 0.26, 20]} />
          <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.3} transparent opacity={atenuado ? 0.4 : 1} />
        </mesh>
        <Etiqueta3D texto={medio.nombre} color={medio.color} ancho={0.66} alto={0.17} position={[0, 0.55, 0]} />
        <Etiqueta3D texto={medio.detalle} color="#94a3b8" ancho={0.82} alto={0.13} position={[0, 0.42, 0]} />
      </group>
    </group>
  );
}

function Palanca({ modo, atenuado, fallo, onElegir }) {
  const gl = useThree((s) => s.gl);
  return (
    <group position={modo.pos}>
      <group
        onClick={(e) => {
          e.stopPropagation();
          // Igual que en las bobinas: un clic sobre una palanca atenuada
          // responde con un mensaje en vez de no hacer nada.
          onElegir(modo.id);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          gl.domElement.style.cursor = 'pointer';
        }}
        onPointerOut={() => { gl.domElement.style.cursor = 'default'; }}
      >
        <ZonaClic args={[0.42, 0.6, 0.42]} position={[0, 0.16, 0]} />
        <RoundedBox args={[0.32, 0.14, 0.32]} radius={0.03} smoothness={3} castShadow receiveShadow>
          <meshStandardMaterial color={fallo ? '#3a1212' : '#1e293b'} emissive={fallo ? '#f87171' : '#000000'} emissiveIntensity={fallo ? 1 : 0} metalness={0.6} roughness={0.35} transparent opacity={atenuado ? 0.35 : 1} />
        </RoundedBox>
        <mesh position={[0, 0.2, 0]} rotation={[fallo ? -0.45 : 0.35, 0, 0]} castShadow>
          <boxGeometry args={[0.05, 0.38, 0.05]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.3} transparent opacity={atenuado ? 0.4 : 1} />
        </mesh>
        <Etiqueta3D texto={modo.nombre} color={atenuado ? '#475569' : '#22d3ee'} ancho={0.5} alto={0.14} position={[0, 0.5, 0]} />
      </group>
    </group>
  );
}

function Escena4({ caso, onElegir, exito, fallo }) {
  const esMedio = caso?.tipo === 'medio';
  return (
    <>
      <Entorno3D acento="#fbbf24" />
      <Piso3D />
      <Enfoque />

      {/* banco de trabajo */}
      <RoundedBox args={[5.0, 0.12, 2.2]} radius={0.03} smoothness={4} position={[0, 0.0, 0.2]} castShadow receiveShadow>
        <meshPhysicalMaterial color="#5b3d18" roughness={0.42} metalness={0.08} clearcoat={0.4} clearcoatRoughness={0.4} />
      </RoundedBox>
      {[-2.2, 2.2].map((x) => (
        <mesh key={x} position={[x, -0.45, 0.2]} castShadow>
          <boxGeometry args={[0.16, 0.9, 1.8]} />
          <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
        </mesh>
      ))}

      {MEDIOS.map((m) => (
        <Bobina key={m.id} medio={m} atenuado={!esMedio} resaltado={esMedio} fallo={esMedio && fallo === m.id} onElegir={onElegir} />
      ))}

      {/* panel de modos */}
      <RoundedBox args={[3.4, 0.1, 0.6]} radius={0.02} smoothness={3} position={[0, 0.03, 1.15]} castShadow receiveShadow>
        <meshStandardMaterial color="#0b1424" metalness={0.5} roughness={0.4} />
      </RoundedBox>
      {MODOS.map((m) => (
        <Palanca key={m.id} modo={m} atenuado={esMedio} fallo={esMedio ? false : fallo === m.id} onElegir={onElegir} />
      ))}

      <ContactShadows position={[0, -0.9, 0.2]} scale={9} resolution={1024} blur={2.6} far={3.2} opacity={0.55} color="#020617" />
      {exito && <pointLight position={[0, 1.6, 1]} intensity={6} distance={5} color="#34d399" />}
    </>
  );
}

function Enfoque() {
  const { camera } = useThree();
  useEffect(() => {
    camera.lookAt(0, 0.25, 0.2);
    camera.updateProjectionMatrix();
  }, [camera]);
  return null;
}

function Hud4({ ronda, error, exito }) {
  const caso = CASOS[Math.min(ronda, CASOS.length - 1)];
  return (
    <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex flex-col gap-2 sm:inset-x-5 sm:top-5">
      <div className="ui-glass max-w-xl rounded-xl border border-white/10 px-3 py-2.5">
        <div className="mb-1 flex items-center gap-2 text-[9px] uppercase tracking-[0.18em] text-slate-500">
          <span>Consigna {Math.min(ronda + 1, CASOS.length)}/{CASOS.length}</span>
          <span className="h-1 w-1 rounded-full bg-slate-600" />
          <span className="text-neon-amber">MEDIOS 3D</span>
        </div>
        <p className="text-xs leading-snug text-slate-200">{caso.texto}</p>
        <p className="mt-1 text-[11px] leading-snug text-amber-200/90"><span className="font-bold">Pista: </span>{caso.pista}</p>
        {error && <p className="mt-1 text-[11px] font-semibold text-neon-red">{error}</p>}
        {exito && <p className="mt-1 text-[11px] font-semibold text-neon-green">¡Correcto!</p>}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {CASOS.map((c, i) => (
          <Chip key={i} color={i < ronda || (i === ronda && exito) ? '#34d399' : i === ronda ? '#fbbf24' : '#475569'}>
            {i < ronda ? '✓' : i + 1}
          </Chip>
        ))}
      </div>
    </div>
  );
}

export default function Nivel4Medios({ onCompletar }) {
  const [ronda, setRonda] = useState(0);
  const [error, setError] = useState(null);
  const [exito, setExito] = useState(false);
  const [fallo, setFallo] = useState(null);
  const [completo, setCompleto] = useState(false);
  const timer = useRef(null);

  useCursorLimpio();
  useEffect(() => () => clearTimeout(timer.current), []);
  useCierreTP(completo, onCompletar, 1500);

  const caso = CASOS[ronda] ?? null;

  const elegir = (id) => {
    if (!caso || exito || completo) return;
    if (id !== caso.necesita) {
      audio.alerta();
      const esMedioElegido = MEDIOS.some((m) => m.id === id);
      const necesitaMedio = caso.tipo === 'medio';
      setError(
        esMedioElegido !== necesitaMedio
          ? necesitaMedio
            ? 'Esta consigna es sobre medios: elegí una bobina de cable.'
            : 'Esta consigna es sobre dúplex: elegí una palanca de modo.'
          : 'Ese no es. Volvé a leer la consigna y elegí otro objeto del taller.',
      );
      setFallo(id);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setFallo(null), 900);
      return;
    }
    audio.notificacion();
    setError(null);
    setFallo(null);
    setExito(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setExito(false);
      if (ronda + 1 >= CASOS.length) setCompleto(true);
      else setRonda((r) => r + 1);
    }, 900);
  };

  return (
    <div className="relative h-full w-full">
      <Canvas shadows dpr={[1, 1.75]} camera={{ position: [0, 1.7, 4.2], fov: 48, near: 0.1, far: 40 }} gl={{ antialias: true }}>
        <Escena4 caso={caso} onElegir={elegir} exito={exito} fallo={fallo} />
      </Canvas>
      <Hud4 ronda={ronda} error={error} exito={exito} />
    </div>
  );
}
