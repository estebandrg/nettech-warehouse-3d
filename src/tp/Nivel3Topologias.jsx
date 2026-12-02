/**
 * NIVEL 3 — Trabajo Práctico en 3D: constructor de topologías.
 * Escena propia con react-three-fiber: una plataforma con cinco PCs y un switch.
 * El jugador hace clic en dos nodos para tender/quitar cables y verifica la
 * topología pedida (Estrella, Anillo o Bus).
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { ContactShadows, RoundedBox } from '@react-three/drei';
import { Quaternion, Vector3 } from 'three';
import { audio } from '../audio/AudioEngine.js';
import { Chip } from '../ui/comunes.jsx';
import { Entorno3D, Etiqueta3D, Piso3D, useCierreTP, useCursorLimpio, ZonaClic } from './tres.jsx';

const NODOS = [
  { id: 'H', nombre: 'SWITCH', pos: [0, 0.22, 0.55], central: true },
  { id: '0', nombre: 'PC 1', pos: [-1.95, 0.28, 0.15] },
  { id: '1', nombre: 'PC 2', pos: [-1.0, 0.28, -0.6] },
  { id: '2', nombre: 'PC 3', pos: [0, 0.28, -0.95] },
  { id: '3', nombre: 'PC 4', pos: [1.0, 0.28, -0.6] },
  { id: '4', nombre: 'PC 5', pos: [1.95, 0.28, 0.15] },
];

const porId = (id) => NODOS.find((n) => n.id === id);
const clave = (a, b) => [a, b].sort().join('-');

const RONDAS = [
  {
    nombre: 'Estrella',
    pista: 'Cada PC debe tener un cable directo al switch central.',
    esperado: ['0', '1', '2', '3', '4'].map((id) => clave(id, 'H')),
  },
  {
    nombre: 'Anillo',
    pista: 'Formá un circuito cerrado: PC1→PC2→PC3→PC4→PC5→PC1.',
    esperado: [clave('0', '1'), clave('1', '2'), clave('2', '3'), clave('3', '4'), clave('4', '0')],
  },
  {
    nombre: 'Bus',
    pista: 'Uní las PCs en línea sobre el troncal: PC1-PC2-PC3-PC4-PC5.',
    esperado: [clave('0', '1'), clave('1', '2'), clave('2', '3'), clave('3', '4')],
  },
];

const ARRIBA = new Vector3(0, 1, 0);

/** Cable cilíndrico entre dos posiciones. */
function Cable({ a, b, color = '#64748b' }) {
  const datos = useMemo(() => {
    const va = new Vector3(...a);
    const vb = new Vector3(...b);
    const dir = new Vector3().subVectors(vb, va);
    const len = dir.length();
    const mid = new Vector3().addVectors(va, vb).multiplyScalar(0.5);
    const quat = new Quaternion().setFromUnitVectors(ARRIBA, dir.normalize());
    return { mid, quat, len };
  }, [a, b]);
  return (
    <mesh position={datos.mid} quaternion={datos.quat} castShadow>
      <cylinderGeometry args={[0.017, 0.017, datos.len, 8]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.35} metalness={0.4} roughness={0.5} />
    </mesh>
  );
}

function Nodo({ nodo, seleccionado, onElegir }) {
  const gl = useThree((s) => s.gl);
  const alto = nodo.central ? 0.22 : 0.42;
  const color = nodo.central ? '#fbbf24' : '#22d3ee';
  return (
    <group position={nodo.pos}>
      <group
        onClick={(e) => {
          e.stopPropagation();
          onElegir(nodo.id);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          gl.domElement.style.cursor = 'pointer';
        }}
        onPointerOut={() => { gl.domElement.style.cursor = 'default'; }}
      >
        <ZonaClic args={[0.52, alto + 0.3, 0.52]} position={[0, 0.05, 0]} />
        <RoundedBox args={[nodo.central ? 0.42 : 0.3, alto, 0.3]} radius={0.03} smoothness={3} castShadow receiveShadow>
          <meshStandardMaterial color={nodo.central ? '#3a2a08' : '#16233a'} emissive={seleccionado ? color : '#000000'} emissiveIntensity={seleccionado ? 0.9 : 0} metalness={0.6} roughness={0.35} />
        </RoundedBox>
        <mesh position={[0, alto / 2 - 0.05, 0.151]}>
          <sphereGeometry args={[0.025, 12, 12]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2.4} />
        </mesh>
        <Etiqueta3D texto={nodo.nombre} color={color} ancho={0.52} alto={0.14} position={[0, alto / 2 + 0.13, 0]} />
        {seleccionado && (
          <mesh position={[0, -alto / 2 + 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.26, 0.016, 8, 32]} />
            <meshBasicMaterial color={color} toneMapped={false} />
          </mesh>
        )}
      </group>
    </group>
  );
}

function BotonVerificar({ onVerificar, activo }) {
  const gl = useThree((s) => s.gl);
  return (
    <group
      position={[0, 0.3, 2.05]}
      onClick={(e) => {
        e.stopPropagation();
        onVerificar();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        gl.domElement.style.cursor = 'pointer';
      }}
      onPointerOut={() => { gl.domElement.style.cursor = 'default'; }}
    >
      <ZonaClic args={[1.1, 0.5, 0.6]} position={[0, 0.05, 0]} />
      <RoundedBox args={[0.86, 0.22, 0.32]} radius={0.04} smoothness={3} castShadow>
        <meshStandardMaterial color={activo ? '#0f766e' : '#1e293b'} emissive={activo ? '#14b8a6' : '#000000'} emissiveIntensity={activo ? 0.8 : 0} metalness={0.5} roughness={0.4} />
      </RoundedBox>
      <Etiqueta3D texto="VERIFICAR" color={activo ? '#a7f3d0' : '#94a3b8'} ancho={0.74} alto={0.13} position={[0, 0, 0.161]} />
    </group>
  );
}

function Escena3({ ronda, aristas, seleccion, onElegir, onVerificar, exito }) {
  const pares = aristas.map((k) => k.split('-'));
  return (
    <>
      <Entorno3D acento="#22d3ee" />
      <Piso3D />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.0, 0]} receiveShadow>
        <circleGeometry args={[3.1, 48]} />
        <meshStandardMaterial color="#0b1626" metalness={0.4} roughness={0.6} />
      </mesh>

      {pares.map(([a, b]) => (
        <Cable key={`${a}-${b}`} a={porId(a).pos} b={porId(b).pos} color={exito ? '#34d399' : '#22d3ee'} />
      ))}

      {NODOS.map((n) => (
        <Nodo key={n.id} nodo={n} seleccionado={seleccion === n.id} onElegir={onElegir} />
      ))}

      <BotonVerificar onVerificar={onVerificar} activo={aristas.length > 0} />

      <ContactShadows position={[0, -0.9, 0]} scale={9} resolution={1024} blur={2.6} far={3.2} opacity={0.55} color="#020617" />
      <Enfoque />
    </>
  );
}

function Enfoque() {
  const { camera } = useThree();
  useEffect(() => {
    camera.lookAt(0, 0.15, -0.1);
    camera.updateProjectionMatrix();
  }, [camera]);
  return null;
}

function Hud3({ ronda, aristas, error, exito }) {
  const actual = RONDAS[ronda];
  return (
    <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex flex-col gap-2 sm:inset-x-5 sm:top-5">
      <div className="ui-glass max-w-xl rounded-xl border border-white/10 px-3 py-2.5">
        <div className="mb-1 flex items-center gap-2 text-[9px] uppercase tracking-[0.18em] text-slate-500">
          <span>Ronda {Math.min(ronda + 1, 3)}/3</span>
          <span className="h-1 w-1 rounded-full bg-slate-600" />
          <span className="text-neon-cyan">TOPOLOGÍAS 3D</span>
        </div>
        <p className="text-xs font-bold text-slate-100">Armá una red en {actual?.nombre ?? '—'}</p>
        <p className="mt-0.5 text-xs leading-snug text-slate-300">{actual?.pista}</p>
        <p className="mt-1 text-[10px] leading-snug text-slate-500">Elegí dos nodos para tender un cable (repetí el par para quitarlo). La ronda avanza sola al completar la topología; usá VERIFICAR si querés comprobar antes.</p>
        {error && <p className="mt-1 text-[11px] font-semibold text-neon-red">{error}</p>}
        {exito && <p className="mt-1 text-[11px] font-semibold text-neon-green">¡Topología correcta!</p>}
        <p className="mt-1 font-mono text-[10px] text-slate-500">Cables: {aristas.length}</p>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {RONDAS.map((r, i) => (
          <Chip key={r.nombre} color={i < ronda || (i === ronda && exito) ? '#34d399' : i === ronda ? '#22d3ee' : '#475569'}>{r.nombre}</Chip>
        ))}
      </div>
    </div>
  );
}

export default function Nivel3Topologias({ onCompletar }) {
  const [ronda, setRonda] = useState(0);
  const [aristas, setAristas] = useState([]);
  const [seleccion, setSeleccion] = useState(null);
  const [error, setError] = useState(null);
  const [exito, setExito] = useState(false);
  const [completo, setCompleto] = useState(false);
  const timer = useRef(null);

  useCursorLimpio();
  useEffect(() => () => clearTimeout(timer.current), []);
  useCierreTP(completo, onCompletar, 1500);

  const coinciden = (arr) => {
    const esperado = RONDAS[ronda].esperado;
    return esperado.length === arr.length && esperado.every((k) => arr.includes(k));
  };

  const aprobar = () => {
    audio.notificacion();
    setError(null);
    setExito(true);
    setSeleccion(null);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setExito(false);
      if (ronda + 1 >= RONDAS.length) {
        setCompleto(true);
      } else {
        setRonda((r) => r + 1);
        setAristas([]);
      }
    }, 1000);
  };

  const elegir = (id) => {
    if (exito) return;
    if (seleccion === null) {
      setSeleccion(id);
      return;
    }
    if (seleccion === id) {
      setSeleccion(null);
      return;
    }
    const k = clave(seleccion, id);
    audio.clicRJ45();
    const nuevas = aristas.includes(k) ? aristas.filter((x) => x !== k) : [...aristas, k];
    setAristas(nuevas);
    setSeleccion(null);
    // Al completar la topología exacta, la ronda avanza sin necesidad de pulsar nada.
    if (coinciden(nuevas)) aprobar();
  };

  const verificar = () => {
    if (exito) return;
    if (!coinciden(aristas)) {
      audio.alerta();
      setError(`Todavía no es ${RONDAS[ronda].nombre}. Revisá las conexiones y volvé a intentar.`);
      return;
    }
    aprobar();
  };

  return (
    <div className="relative h-full w-full">
      <Canvas shadows dpr={[1, 1.75]} camera={{ position: [0, 2.0, 4.9], fov: 46, near: 0.1, far: 40 }} gl={{ antialias: true }}>
        <Escena3 ronda={ronda} aristas={aristas} seleccion={seleccion} onElegir={elegir} onVerificar={verificar} exito={exito} />
      </Canvas>
      <Hud3 ronda={ronda} aristas={aristas} error={error} exito={exito} />
    </div>
  );
}
