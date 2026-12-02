/**
 * NIVEL 6 — Trabajo Práctico en 3D: arquitectura TCP/IP y protocolos.
 * Una cinta transportadora lleva un paquete con el nombre de un protocolo; el
 * jugador lo clasifica haciendo clic en el contenedor 3D de la capa correcta.
 */
import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, RoundedBox } from '@react-three/drei';
import { Vector3 } from 'three';
import { audio } from '../audio/AudioEngine.js';
import { Chip } from '../ui/comunes.jsx';
import { Entorno3D, Etiqueta3D, Piso3D, useCierreTP, useCursorLimpio, ZonaClic } from './tres.jsx';

const CAPAS = [
  { id: 'app', nombre: 'APLICACIÓN', color: '#34d399', x: -1.95 },
  { id: 'trans', nombre: 'TRANSPORTE', color: '#22d3ee', x: -0.65 },
  { id: 'inet', nombre: 'INTERNET', color: '#fbbf24', x: 0.65 },
  { id: 'red', nombre: 'INTERFAZ', color: '#f472b6', x: 1.95 },
];

const CASOS = [
  { protocolo: 'HTTPS', capa: 'app', pista: 'Protocolo de aplicación web seguro.' },
  { protocolo: 'TCP', capa: 'trans', pista: 'Transporte fiable con acuerdo en 3 pasos.' },
  { protocolo: 'IP', capa: 'inet', pista: 'Direccionamiento lógico y enrutamiento.' },
  { protocolo: 'ARP', capa: 'inet', pista: 'Resuelve una IP conocida a su MAC.' },
  { protocolo: 'Ethernet', capa: 'red', pista: 'Estándar 802.3 de interfaz de red.' },
  { protocolo: 'DNS', capa: 'app', pista: 'Traduce nombres de dominio a IP.' },
  { protocolo: 'UDP', capa: 'trans', pista: 'Transporte sin conexión, rápido.' },
  { protocolo: 'Wi-Fi', capa: 'red', pista: 'Estándar 802.11 de interfaz inalámbrica.' },
];

const PEDESTAL = [0, 0.42, 1.05];
const TMP = new Vector3();

function Paquete({ protocolo, destino }) {
  const ref = useRef();
  useFrame((_, dt) => {
    if (!ref.current) return;
    const k = 1 - Math.exp(-8 * dt);
    ref.current.position.lerp(TMP.set(...destino), k);
  });
  return (
    <group ref={ref} position={PEDESTAL}>
      <RoundedBox args={[0.62, 0.34, 0.5]} radius={0.03} smoothness={3} castShadow receiveShadow>
        <meshStandardMaterial color="#1b2a44" emissive="#22d3ee" emissiveIntensity={0.25} metalness={0.5} roughness={0.4} />
      </RoundedBox>
      <Etiqueta3D texto={protocolo} color="#22d3ee" ancho={0.56} alto={0.18} position={[0, 0, 0.251]} />
    </group>
  );
}

function Contenedor({ capa, onElegir, deshabilitado, activo, fallo }) {
  const gl = useThree((s) => s.gl);
  const [hover, setHover] = useState(false);
  const color = fallo ? '#f87171' : activo ? '#34d399' : capa.color;
  return (
    <group position={[capa.x, 0.32, -0.95]}>
      <group
        onClick={(e) => {
          e.stopPropagation();
          if (!deshabilitado) onElegir(capa.id);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          if (!deshabilitado) {
            setHover(true);
            gl.domElement.style.cursor = 'pointer';
          }
        }}
        onPointerOut={() => {
          setHover(false);
          gl.domElement.style.cursor = 'default';
        }}
      >
        <ZonaClic args={[1.06, 0.64, 0.8]} position={[0, 0.06, 0]} />
        <RoundedBox args={[0.98, 0.5, 0.62]} radius={0.03} smoothness={3} castShadow receiveShadow>
          <meshStandardMaterial color={activo ? '#0f3424' : fallo ? '#3a1212' : '#111c30'} emissive={color} emissiveIntensity={hover ? 0.6 : activo ? 0.7 : 0.2} metalness={0.5} roughness={0.45} />
        </RoundedBox>
        {/* boca del contenedor */}
        <mesh position={[0, 0.251, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.8, 0.46]} />
          <meshStandardMaterial color="#03080f" metalness={0.2} roughness={0.9} />
        </mesh>
        <Etiqueta3D texto={capa.nombre} color={capa.color} ancho={0.9} alto={0.16} position={[0, -0.34, 0.02]} />
      </group>
    </group>
  );
}

function Escena6({ protocolo, destino, acierto, fallo, onElegir, deshabilitado }) {
  return (
    <>
      <Entorno3D acento="#22d3ee" />
      <Piso3D />
      <Enfoque />
      {/* cinta */}
      <RoundedBox args={[4.7, 0.14, 0.8]} radius={0.03} smoothness={3} position={[0, 0.05, -0.15]} castShadow receiveShadow>
        <meshStandardMaterial color="#1b2638" metalness={0.6} roughness={0.4} />
      </RoundedBox>
      {Array.from({ length: 13 }).map((_, i) => (
        <mesh key={i} position={[-2.2 + i * 0.37, 0.13, -0.15]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.05, 0.05, 0.66, 12]} />
          <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.3} />
        </mesh>
      ))}
      {/* pedestal del paquete */}
      <RoundedBox args={[1.1, 0.18, 0.9]} radius={0.03} smoothness={3} position={[0, 0.18, 1.05]} castShadow receiveShadow>
        <meshStandardMaterial color="#0b1424" metalness={0.5} roughness={0.45} />
      </RoundedBox>

      {CAPAS.map((c) => (
        <Contenedor
          key={c.id}
          capa={c}
          onElegir={onElegir}
          deshabilitado={deshabilitado}
          activo={acierto === c.id}
          fallo={fallo === c.id}
        />
      ))}

      <Paquete key={protocolo} protocolo={protocolo} destino={destino} />
      <ContactShadows position={[0, 0.001, 0]} scale={9} resolution={1024} blur={2.6} far={3} opacity={0.5} color="#020617" />
    </>
  );
}

function Enfoque() {
  const { camera } = useThree();
  useEffect(() => {
    camera.lookAt(0, 0.25, -0.1);
    camera.updateProjectionMatrix();
  }, [camera]);
  return null;
}

function Hud6({ ronda, error, exito }) {
  const caso = CASOS[Math.min(ronda, CASOS.length - 1)];
  return (
    <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex flex-col gap-2 sm:inset-x-5 sm:top-5">
      <div className="ui-glass max-w-xl rounded-xl border border-white/10 px-3 py-2.5">
        <div className="mb-1 flex items-center gap-2 text-[9px] uppercase tracking-[0.18em] text-slate-500">
          <span>Protocolo {Math.min(ronda + 1, CASOS.length)}/{CASOS.length}</span>
          <span className="h-1 w-1 rounded-full bg-slate-600" />
          <span className="text-neon-cyan">TCP/IP 3D</span>
        </div>
        <p className="text-xs leading-snug text-slate-200">¿En qué capa de la pila TCP/IP va <span className="font-bold text-neon-cyan">{caso.protocolo}</span>?</p>
        <p className="mt-1 text-[11px] leading-snug text-amber-200/90"><span className="font-bold">Pista: </span>{caso.pista}</p>
        {error && <p className="mt-1 text-[11px] font-semibold text-neon-red">{error}</p>}
        {exito && <p className="mt-1 text-[11px] font-semibold text-neon-green">¡Contenedor correcto!</p>}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {CASOS.map((c, i) => (
          <Chip key={i} color={i < ronda ? '#34d399' : i === ronda ? '#22d3ee' : '#475569'}>{i < ronda ? '✓' : c.protocolo}</Chip>
        ))}
      </div>
    </div>
  );
}

export default function Nivel6Protocolos({ onCompletar }) {
  const [ronda, setRonda] = useState(0);
  const [error, setError] = useState(null);
  const [exito, setExito] = useState(false);
  const [acierto, setAcierto] = useState(null);
  const [fallo, setFallo] = useState(null);
  const [completo, setCompleto] = useState(false);
  const timer = useRef(null);

  useCursorLimpio();
  useEffect(() => () => clearTimeout(timer.current), []);
  useCierreTP(completo, onCompletar, 1500);

  const caso = CASOS[ronda] ?? null;
  const capaDestino = caso ? CAPAS.find((c) => c.id === caso.capa) : null;
  const destino = acierto && capaDestino ? [capaDestino.x, 0.35, -0.85] : PEDESTAL;

  const elegir = (id) => {
    if (!caso || exito || completo) return;
    if (id !== caso.capa) {
      audio.alerta();
      setError('Ese contenedor no corresponde. Repasá la capa del protocolo.');
      setFallo(id);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setFallo(null), 900);
      return;
    }
    audio.notificacion();
    setError(null);
    setFallo(null);
    setExito(true);
    setAcierto(id);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setExito(false);
      setAcierto(null);
      if (ronda + 1 >= CASOS.length) setCompleto(true);
      else setRonda((r) => r + 1);
    }, 900);
  };

  return (
    <div className="relative h-full w-full">
      <Canvas shadows dpr={[1, 1.75]} camera={{ position: [0, 1.55, 4.6], fov: 48, near: 0.1, far: 40 }} gl={{ antialias: true }}>
        <Escena6 protocolo={caso?.protocolo ?? ''} destino={destino} acierto={acierto} fallo={fallo} onElegir={elegir} deshabilitado={exito || completo} />
      </Canvas>
      <Hud6 ronda={ronda} error={error} exito={exito} />
    </div>
  );
}
