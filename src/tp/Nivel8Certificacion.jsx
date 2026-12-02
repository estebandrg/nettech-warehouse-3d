/**
 * NIVEL 8 — Trabajo Práctico en 3D: certificación final.
 * Panel con tres estaciones independientes: elegir el primer equipo a revisar,
 * fijar la longitud máxima del segmento UTP y convertir 192 a binario con un
 * banco de interruptores. Al completar las tres se certifica el nivel.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { ContactShadows, RoundedBox } from '@react-three/drei';
import { audio } from '../audio/AudioEngine.js';
import { Chip } from '../ui/comunes.jsx';
import { Entorno3D, Etiqueta3D, Piso3D, useCierreTP, useCursorLimpio, ZonaClic } from './tres.jsx';

const EQUIPOS = [
  { id: 'switch', nombre: 'SWITCH PRINCIPAL', correcto: true, x: -2.7 },
  { id: 'dns', nombre: 'SERVIDOR DNS', correcto: false, x: -2.05 },
  { id: 'router', nombre: 'ROUTER', correcto: false, x: -1.4 },
];
const LONGITUDES = [50, 100, 150];
const PESOS = [128, 64, 32, 16, 8, 4, 2, 1];
const OBJETIVO_OCTETO = 192;

function EquipoCert({ equipo, resuelto, fallo, onElegir }) {
  const gl = useThree((s) => s.gl);
  const color = resuelto ? '#34d399' : fallo ? '#f87171' : '#22d3ee';
  return (
    <group position={[equipo.x, 0.34, 0.15]}>
      <group
        onClick={(e) => {
          e.stopPropagation();
          if (!resuelto) onElegir(equipo);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          if (!resuelto) gl.domElement.style.cursor = 'pointer';
        }}
        onPointerOut={() => { gl.domElement.style.cursor = 'default'; }}
      >
        <ZonaClic args={[0.6, 0.44, 0.5]} position={[0, 0.05, 0]} />
        <RoundedBox args={[0.5, 0.3, 0.34]} radius={0.03} smoothness={3} castShadow receiveShadow>
          <meshStandardMaterial color={resuelto ? '#0f3424' : '#16233a'} emissive={color} emissiveIntensity={resuelto ? 0.7 : 0.25} metalness={0.6} roughness={0.35} />
        </RoundedBox>
        <mesh position={[0, 0.05, 0.171]}>
          <sphereGeometry args={[0.03, 12, 12]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2.4} />
        </mesh>
        <Etiqueta3D texto={equipo.nombre} color={color} ancho={0.6} alto={0.12} position={[0, 0.29, 0]} />
      </group>
    </group>
  );
}

function Dial({ indice, resuelto, onGirar }) {
  const gl = useThree((s) => s.gl);
  const valor = LONGITUDES[indice];
  const angulo = (indice - 1) * 1.05;
  return (
    <group position={[0, 0.34, 0.2]}>
      <group
        onClick={(e) => {
          e.stopPropagation();
          if (!resuelto) onGirar();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          if (!resuelto) gl.domElement.style.cursor = 'pointer';
        }}
        onPointerOut={() => { gl.domElement.style.cursor = 'default'; }}
      >
        <ZonaClic args={[0.82, 0.58, 0.54]} position={[0, 0, 0.06]} />
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.34, 0.34, 0.12, 32]} />
          <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.35} />
        </mesh>
        <group position={[0, 0, 0.09]} rotation={[0, 0, angulo]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.24, 0.24, 0.14, 28]} />
            <meshStandardMaterial color={resuelto ? '#0f766e' : '#334155'} emissive={resuelto ? '#14b8a6' : '#000000'} emissiveIntensity={resuelto ? 0.8 : 0} metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.14, 0.06]} castShadow>
            <boxGeometry args={[0.045, 0.16, 0.04]} />
            <meshStandardMaterial color={resuelto ? '#34d399' : '#22d3ee'} emissive={resuelto ? '#34d399' : '#22d3ee'} emissiveIntensity={1.4} />
          </mesh>
        </group>
        <Etiqueta3D texto={`${valor} m`} color={resuelto ? '#34d399' : '#fbbf24'} ancho={0.6} alto={0.16} position={[0, -0.44, 0.02]} />
      </group>
    </group>
  );
}

function BitSwitch({ indice, on, deshabilitado, onCambiar }) {
  const gl = useThree((s) => s.gl);
  return (
    <group position={[1.05 + indice * 0.18, 0.36, 0.15]}>
      <group
        onClick={(e) => {
          e.stopPropagation();
          if (!deshabilitado) onCambiar(indice);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          if (!deshabilitado) gl.domElement.style.cursor = 'pointer';
        }}
        onPointerOut={() => { gl.domElement.style.cursor = 'default'; }}
      >
        <ZonaClic args={[0.16, 0.34, 0.3]} position={[0, 0.05, 0]} />
        <RoundedBox args={[0.12, 0.08, 0.16]} radius={0.02} smoothness={3} castShadow receiveShadow>
          <meshStandardMaterial color={on ? '#0f766e' : '#1e293b'} emissive={on ? '#14b8a6' : '#000000'} emissiveIntensity={on ? 0.9 : 0} metalness={0.6} roughness={0.35} />
        </RoundedBox>
        <mesh position={[0, 0.1, 0]} rotation={[on ? -0.5 : 0.5, 0, 0]} castShadow>
          <boxGeometry args={[0.035, 0.2, 0.035]} />
          <meshStandardMaterial color={on ? '#34d399' : '#94a3b8'} emissive={on ? '#059669' : '#000000'} emissiveIntensity={on ? 0.8 : 0} metalness={0.8} roughness={0.3} />
        </mesh>
      </group>
    </group>
  );
}

function Escena8({ equipoOk, longitud, longitudOk, bits, octetoOk, valor, fallo, onEquipo, onGirar, onBit }) {
  return (
    <>
      <Entorno3D acento="#fbbf24" />
      <Piso3D />
      <Enfoque />

      <RoundedBox args={[6.4, 0.18, 1.7]} radius={0.03} smoothness={4} position={[0, 0.1, -0.1]} castShadow receiveShadow>
        <meshStandardMaterial color="#16233a" metalness={0.55} roughness={0.4} />
      </RoundedBox>

      {/* rótulos de estación */}
      <Etiqueta3D texto="1 · PRIMER CHEQUEO" color={equipoOk ? '#34d399' : '#22d3ee'} ancho={1.5} alto={0.2} position={[-2.05, 1.0, -0.1]} />
      <Etiqueta3D texto="2 · TRAMO UTP" color={longitudOk ? '#34d399' : '#fbbf24'} ancho={1.4} alto={0.2} position={[0, 1.0, -0.1]} />
      <Etiqueta3D texto="3 · OCTETO 192" color={octetoOk ? '#34d399' : '#22d3ee'} ancho={1.5} alto={0.2} position={[1.6, 1.0, -0.1]} />

      {EQUIPOS.map((e) => (
        <EquipoCert key={e.id} equipo={e} resuelto={equipoOk} fallo={fallo === e.id} onElegir={onEquipo} />
      ))}

      <Dial indice={longitud} resuelto={longitudOk} onGirar={onGirar} />

      <Etiqueta3D texto={bits.map((b) => (b ? '1' : '0')).join('')} color={octetoOk ? '#34d399' : '#22d3ee'} ancho={1.3} alto={0.18} position={[1.6, 0.72, -0.12]} />
      {PESOS.map((peso, i) => (
        <BitSwitch key={peso} indice={i} on={bits[i]} deshabilitado={octetoOk} onCambiar={onBit} />
      ))}

      <ContactShadows position={[0, 0.001, 0]} scale={10} resolution={1024} blur={2.6} far={3.2} opacity={0.5} color="#020617" />
    </>
  );
}

function Enfoque() {
  const { camera } = useThree();
  useEffect(() => {
    camera.lookAt(0, 0.5, -0.1);
    camera.updateProjectionMatrix();
  }, [camera]);
  return null;
}

function Hud8({ equipoOk, longitudOk, octetoOk, valor, error }) {
  const completo = equipoOk && longitudOk && octetoOk;
  return (
    <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex flex-col gap-2 sm:inset-x-5 sm:top-5">
      <div className="ui-glass max-w-xl rounded-xl border border-white/10 px-3 py-2.5">
        <div className="mb-1 flex items-center gap-2 text-[9px] uppercase tracking-[0.18em] text-slate-500">
          <span>Certificación</span>
          <span className="h-1 w-1 rounded-full bg-slate-600" />
          <span className="text-neon-amber">PANEL FINAL 3D</span>
        </div>
        <p className="text-xs leading-snug text-slate-200">Completá las tres estaciones del panel:</p>
        <ul className="mt-1 space-y-0.5 text-[11px] leading-snug text-slate-300">
          <li className={equipoOk ? 'text-neon-green' : ''}>{equipoOk ? '✓' : '•'} Caída total: revisá primero el equipo de capa física.</li>
          <li className={longitudOk ? 'text-neon-green' : ''}>{longitudOk ? '✓' : '•'} Segmento UTP máximo: 100 m.</li>
          <li className={octetoOk ? 'text-neon-green' : ''}>{octetoOk ? '✓' : '•'} Octeto 192 en binario (valor actual {valor}).</li>
        </ul>
        {error && <p className="mt-1 text-[11px] font-semibold text-neon-red">{error}</p>}
        {completo && <p className="mt-1 text-[11px] font-semibold text-neon-green">¡Certificación completa!</p>}
      </div>
      <div className="flex flex-wrap gap-1.5">
        <Chip color={equipoOk ? '#34d399' : '#475569'}>{equipoOk ? '✓' : '1'} Equipo</Chip>
        <Chip color={longitudOk ? '#34d399' : '#475569'}>{longitudOk ? '✓' : '2'} UTP</Chip>
        <Chip color={octetoOk ? '#34d399' : '#475569'}>{octetoOk ? '✓' : '3'} Octeto</Chip>
      </div>
    </div>
  );
}

export default function Nivel8Certificacion({ onCompletar }) {
  const [equipoOk, setEquipoOk] = useState(false);
  const [longitudIdx, setLongitudIdx] = useState(0);
  const [longitudOk, setLongitudOk] = useState(false);
  const [bits, setBits] = useState(() => Array(8).fill(false));
  const [octetoOk, setOctetoOk] = useState(false);
  const [fallo, setFallo] = useState(null);
  const [error, setError] = useState(null);
  const timer = useRef(null);

  useCursorLimpio();
  useEffect(() => () => clearTimeout(timer.current), []);

  const valor = useMemo(() => bits.reduce((acc, b, i) => acc + (b ? PESOS[i] : 0), 0), [bits]);
  const completo = equipoOk && longitudOk && octetoOk;
  useCierreTP(completo, onCompletar, 1600);

  // El éxito del octeto se deriva del valor actual, no de un cálculo dentro
  // del handler: así no se pierde si se tocan dos bits muy rápido.
  useEffect(() => {
    if (octetoOk || valor !== OBJETIVO_OCTETO) return;
    audio.notificacion();
    setError(null);
    setOctetoOk(true);
  }, [valor, octetoOk]);

  const elegirEquipo = (equipo) => {
    if (equipoOk) return;
    if (!equipo.correcto) {
      audio.alerta();
      setError('En una caída total se empieza por la capa física: energía, cables y LEDs.');
      setFallo(equipo.id);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setFallo(null), 1000);
      return;
    }
    audio.notificacion();
    clearTimeout(timer.current);
    setFallo(null);
    setError(null);
    setEquipoOk(true);
  };

  const girar = () => {
    if (longitudOk) return;
    const siguiente = (longitudIdx + 1) % LONGITUDES.length;
    audio.clicRJ45();
    setError(null);
    setLongitudIdx(siguiente);
    if (LONGITUDES[siguiente] === 100) {
      audio.notificacion();
      setLongitudOk(true);
    }
  };

  const cambiarBit = (i) => {
    if (octetoOk) return;
    audio.clicRJ45();
    setError(null);
    setBits((prev) => prev.map((b, idx) => (idx === i ? !b : b)));
  };

  return (
    <div className="relative h-full w-full">
      <Canvas shadows dpr={[1, 1.75]} camera={{ position: [0, 2.2, 5.9], fov: 46, near: 0.1, far: 40 }} gl={{ antialias: true }}>
        <Escena8
          equipoOk={equipoOk}
          longitud={longitudIdx}
          longitudOk={longitudOk}
          bits={bits}
          octetoOk={octetoOk}
          valor={valor}
          fallo={fallo}
          onEquipo={elegirEquipo}
          onGirar={girar}
          onBit={cambiarBit}
        />
      </Canvas>
      <Hud8 equipoOk={equipoOk} longitudOk={longitudOk} octetoOk={octetoOk} valor={valor} error={error} />
    </div>
  );
}
