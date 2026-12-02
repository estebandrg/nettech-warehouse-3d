/**
 * NIVEL 7 — Trabajo Práctico en 3D: sistemas de numeración.
 * Consola con un banco de 8 interruptores de bits y dos pantallas. El jugador
 * representa en binario el decimal objetivo y confirma con un pulsador 3D.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { ContactShadows, RoundedBox } from '@react-three/drei';
import { audio } from '../audio/AudioEngine.js';
import { Chip } from '../ui/comunes.jsx';
import { Entorno3D, Etiqueta3D, PantallaTexto, Piso3D, useCierreTP, useCursorLimpio, ZonaClic } from './tres.jsx';

const PESOS = [128, 64, 32, 16, 8, 4, 2, 1];
const RONDAS = [
  { objetivo: 192, pista: '192 = 128 + 64. Encendé esos dos bits.' },
  { objetivo: 27, pista: '27 = 16 + 8 + 2 + 1.' },
  { objetivo: 15, pista: '15 son los cuatro bits menos significativos.' },
  { objetivo: 240, pista: '240 son los cuatro bits más significativos.' },
];

function Interruptor({ indice, peso, on, onCambiar }) {
  const gl = useThree((s) => s.gl);
  const x = -1.05 + indice * 0.3;
  return (
    <group position={[x, 0.3, 0.1]}>
      <group
        onClick={(e) => {
          e.stopPropagation();
          onCambiar(indice);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          gl.domElement.style.cursor = 'pointer';
        }}
        onPointerOut={() => { gl.domElement.style.cursor = 'default'; }}
      >
        <ZonaClic args={[0.24, 0.36, 0.44]} position={[0, 0.05, 0]} />
        <RoundedBox args={[0.22, 0.1, 0.3]} radius={0.02} smoothness={3} castShadow receiveShadow>
          <meshStandardMaterial color={on ? '#0f766e' : '#1e293b'} emissive={on ? '#14b8a6' : '#000000'} emissiveIntensity={on ? 0.9 : 0} metalness={0.6} roughness={0.35} />
        </RoundedBox>
        <mesh position={[0, 0.16, 0]} rotation={[on ? -0.5 : 0.5, 0, 0]} castShadow>
          <boxGeometry args={[0.05, 0.3, 0.05]} />
          <meshStandardMaterial color={on ? '#34d399' : '#94a3b8'} metalness={0.8} roughness={0.3} emissive={on ? '#059669' : '#000000'} emissiveIntensity={on ? 0.8 : 0} />
        </mesh>
        <Etiqueta3D texto={String(peso)} color={on ? '#34d399' : '#64748b'} ancho={0.24} alto={0.09} position={[0, -0.11, 0.36]} />
      </group>
    </group>
  );
}

function BotonConfirmar({ onConfirmar, activo }) {
  const gl = useThree((s) => s.gl);
  return (
    <group
      position={[0, 0.32, 0.92]}
      onClick={(e) => {
        e.stopPropagation();
        onConfirmar();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        gl.domElement.style.cursor = 'pointer';
      }}
      onPointerOut={() => { gl.domElement.style.cursor = 'default'; }}
    >
      <ZonaClic args={[0.66, 0.5, 0.66]} position={[0, 0.05, 0]} />
      <mesh position={[0, 0.02, 0]} castShadow>
        <cylinderGeometry args={[0.17, 0.2, 0.12, 24]} />
        <meshStandardMaterial color={activo ? '#b91c1c' : '#7f1d1d'} emissive={activo ? '#ef4444' : '#000000'} emissiveIntensity={activo ? 0.6 : 0} metalness={0.6} roughness={0.35} />
      </mesh>
      <Etiqueta3D texto="CONFIRMAR" color="#fca5a5" ancho={0.7} alto={0.13} position={[0, 0.0, 0.21]} />
    </group>
  );
}

function Escena7({ bits, onCambiar, onConfirmar, binario, valor, exito, objetivo }) {
  return (
    <>
      <Entorno3D acento="#34d399" />
      <Piso3D />
      <Enfoque />

      {/* consola */}
      <RoundedBox args={[3.4, 0.18, 1.5]} radius={0.03} smoothness={4} position={[0, 0.1, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#16233a" metalness={0.55} roughness={0.4} />
      </RoundedBox>
      {/* respaldo con pantallas */}
      <RoundedBox args={[3.2, 1.3, 0.12]} radius={0.03} smoothness={4} position={[0, 0.78, -1.0]} castShadow receiveShadow>
        <meshStandardMaterial color="#0b1424" metalness={0.5} roughness={0.5} />
      </RoundedBox>
      <PantallaTexto texto={`OBJETIVO ${objetivo}`} color="#fbbf24" ancho={1.4} alto={0.32} position={[0, 1.18, -0.93]} />
      <PantallaTexto texto={binario} color="#34d399" ancho={2.2} alto={0.42} position={[0, 0.8, -0.93]} fuente={92} />

      {/* etiqueta de valor decimal */}
      <Etiqueta3D texto={`= ${valor} (decimal)`} color={exito ? '#34d399' : '#94a3b8'} ancho={1.4} alto={0.18} position={[0, 0.5, -0.93]} />

      {/* banco de interruptores */}
      <RoundedBox args={[2.9, 0.12, 0.62]} radius={0.02} smoothness={3} position={[0, 0.2, 0.1]} castShadow receiveShadow>
        <meshStandardMaterial color="#0b1424" metalness={0.5} roughness={0.45} />
      </RoundedBox>
      {PESOS.map((peso, i) => (
        <Interruptor key={peso} indice={i} peso={peso} on={bits[i]} onCambiar={onCambiar} />
      ))}

      <BotonConfirmar onConfirmar={onConfirmar} activo={valor > 0} />
      <ContactShadows position={[0, 0.001, 0]} scale={9} resolution={1024} blur={2.6} far={3.2} opacity={0.5} color="#020617" />
    </>
  );
}

function Enfoque() {
  const { camera } = useThree();
  useEffect(() => {
    camera.lookAt(0, 0.6, -0.2);
    camera.updateProjectionMatrix();
  }, [camera]);
  return null;
}

function Hud7({ ronda, error, exito, objetivo, valor }) {
  return (
    <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex flex-col gap-2 sm:inset-x-5 sm:top-5">
      <div className="ui-glass max-w-xl rounded-xl border border-white/10 px-3 py-2.5">
        <div className="mb-1 flex items-center gap-2 text-[9px] uppercase tracking-[0.18em] text-slate-500">
          <span>Valor {Math.min(ronda + 1, RONDAS.length)}/{RONDAS.length}</span>
          <span className="h-1 w-1 rounded-full bg-slate-600" />
          <span className="text-neon-green">NUMERACIÓN 3D</span>
        </div>
        <p className="text-xs leading-snug text-slate-200">Representá en binario el decimal <span className="font-bold text-neon-amber">{objetivo}</span>. Actual: <span className="font-mono text-neon-cyan">{valor}</span></p>
        <p className="mt-1 text-[11px] leading-snug text-amber-200/90"><span className="font-bold">Pista: </span>{RONDAS[Math.min(ronda, RONDAS.length - 1)].pista}</p>
        {error && <p className="mt-1 text-[11px] font-semibold text-neon-red">{error}</p>}
        {exito && <p className="mt-1 text-[11px] font-semibold text-neon-green">¡Conversión correcta!</p>}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {RONDAS.map((r, i) => (
          <Chip key={i} color={i < ronda ? '#34d399' : i === ronda ? '#fbbf24' : '#475569'}>{i < ronda ? '✓' : r.objetivo}</Chip>
        ))}
      </div>
    </div>
  );
}

export default function Nivel7Numeracion({ onCompletar }) {
  const [ronda, setRonda] = useState(0);
  const [bits, setBits] = useState(() => Array(8).fill(false));
  const [error, setError] = useState(null);
  const [exito, setExito] = useState(false);
  const [completo, setCompleto] = useState(false);
  const timer = useRef(null);

  useCursorLimpio();
  useEffect(() => () => clearTimeout(timer.current), []);
  useCierreTP(completo, onCompletar, 1500);

  const binario = bits.map((b) => (b ? '1' : '0')).join('');
  const valor = useMemo(() => bits.reduce((acc, b, i) => acc + (b ? PESOS[i] : 0), 0), [bits]);
  const objetivo = RONDAS[ronda]?.objetivo ?? RONDAS[RONDAS.length - 1].objetivo;

  const cambiar = (i) => {
    if (exito || completo) return;
    audio.clicRJ45();
    setBits((prev) => prev.map((b, idx) => (idx === i ? !b : b)));
    setError(null);
  };

  const confirmar = () => {
    if (exito || completo) return;
    if (valor !== objetivo) {
      audio.alerta();
      setError(`Todavía no: ${valor} no es ${objetivo}. Ajustá los bits.`);
      return;
    }
    audio.notificacion();
    setError(null);
    setExito(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setExito(false);
      if (ronda + 1 >= RONDAS.length) setCompleto(true);
      else {
        setRonda((r) => r + 1);
        setBits(Array(8).fill(false));
      }
    }, 1000);
  };

  return (
    <div className="relative h-full w-full">
      <Canvas shadows dpr={[1, 1.75]} camera={{ position: [0, 2.1, 4.6], fov: 46, near: 0.1, far: 40 }} gl={{ antialias: true }}>
        <Escena7 bits={bits} onCambiar={cambiar} onConfirmar={confirmar} binario={binario} valor={valor} exito={exito} objetivo={objetivo} />
      </Canvas>
      <Hud7 ronda={ronda} error={error} exito={exito} objetivo={objetivo} valor={valor} />
    </div>
  );
}
