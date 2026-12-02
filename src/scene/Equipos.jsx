/** Network equipment: racks/switches with blinking LEDs, cable coils and the oscilloscope. */
import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { BufferAttribute, BufferGeometry, Color, Line, LineBasicMaterial, Object3D } from 'three';
import { RACKS, BOBINAS, OSCILOSCOPIO, UNIDADES_RACK, generarLeds } from './layout.js';
import { semilla } from '../utils/mate.js';

/* ------------------------------------------------------------------- racks */

function Rack({ r, sombras }) {
  const unidades = [];
  for (let u = 0; u < UNIDADES_RACK; u++) unidades.push(u);
  return (
    <group position={[r.x, 0, r.z]} rotation={[0, r.rotY, 0]}>
      {/* cabinet body */}
      <RoundedBox args={[r.w, r.h, r.d]} radius={0.035} smoothness={4} position={[0, r.h / 2, 0]} castShadow={sombras} receiveShadow>
        <meshPhysicalMaterial color="#101827" roughness={0.36} metalness={0.72} clearcoat={0.45} clearcoatRoughness={0.3} envMapIntensity={0.85} />
      </RoundedBox>

      {/* feet */}
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => (
        <mesh key={`${a}${b}`} position={[a * (r.w / 2 - 0.08), 0.02, b * (r.d / 2 - 0.08)]}>
          <cylinderGeometry args={[0.04, 0.05, 0.04, 14]} />
          <meshStandardMaterial color="#0b1220" metalness={0.6} roughness={0.4} />
        </mesh>
      ))}

      {/* front rails */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (r.w / 2 - 0.05), r.h / 2, r.d / 2 + 0.02]}>
          <boxGeometry args={[0.05, r.h - 0.2, 0.05]} />
          <meshStandardMaterial color="#475569" metalness={0.85} roughness={0.3} />
        </mesh>
      ))}

      {/* rack units */}
      {unidades.map((u) => {
        const y = 0.3 + u * 0.26;
        const tipo = u % 4;
        return (
          <group key={u} position={[0, y, r.d / 2 + 0.025]}>
            <RoundedBox args={[0.92, 0.215, 0.06]} radius={0.012} smoothness={3}>
              <meshPhysicalMaterial color={tipo === 0 ? '#1b2638' : tipo === 1 ? '#202f45' : '#172033'} roughness={0.3} metalness={0.62} clearcoat={0.35} clearcoatRoughness={0.25} envMapIntensity={0.9} />
            </RoundedBox>
            {/* vent slots */}
            {Array.from({ length: 6 }, (_, i) => (
              <mesh key={i} position={[-0.22 + i * 0.075, 0.02, 0.034]}>
                <boxGeometry args={[0.05, 0.035, 0.004]} />
                <meshStandardMaterial color="#050a12" roughness={0.9} />
              </mesh>
            ))}
            {/* drive bays / ports */}
            {[-0.36, -0.26].map((x) => (
              <mesh key={x} position={[x, -0.03, 0.034]}>
                <boxGeometry args={[0.07, 0.09, 0.008]} />
                <meshStandardMaterial color="#0b1220" metalness={0.7} roughness={0.35} />
              </mesh>
            ))}
            {/* status strip */}
            <mesh position={[0.28, -0.05, 0.036]}>
              <boxGeometry args={[0.26, 0.012, 0.004]} />
              <meshStandardMaterial color={tipo === 2 ? '#22d3ee' : '#22c55e'} emissive={tipo === 2 ? '#22d3ee' : '#22c55e'} emissiveIntensity={1.6} toneMapped={false} />
            </mesh>
          </group>
        );
      })}

      {/* top patch panel */}
      <group position={[0, r.h - 0.12, r.d / 2 + 0.025]}>
        <RoundedBox args={[0.92, 0.12, 0.07]} radius={0.01} smoothness={3}>
          <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.5} />
        </RoundedBox>
        {Array.from({ length: 12 }, (_, i) => (
          <mesh key={i} position={[-0.36 + i * 0.065, 0, 0.04]}>
            <boxGeometry args={[0.035, 0.035, 0.012]} />
            <meshStandardMaterial color="#020617" />
          </mesh>
        ))}
      </group>

      {/* vertical cable management */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * (r.w / 2 + 0.04), r.h / 2, r.d / 2 - 0.02]}>
          <mesh>
            <boxGeometry args={[0.07, r.h - 0.4, 0.09]} />
            <meshStandardMaterial color="#263244" roughness={0.6} metalness={0.4} />
          </mesh>
          {[0.4, 0.9, 1.4].map((y, i) => (
            <mesh key={i} position={[0, y - r.h / 2 + 1.1, 0.04]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.022, 0.022, 0.55, 12]} />
              <meshStandardMaterial color={i % 2 ? '#facc15' : '#38bdf8'} roughness={0.7} />
            </mesh>
          ))}
        </group>
      ))}

      {/* top cable tray */}
      <mesh position={[0, r.h + 0.06, 0]}>
        <boxGeometry args={[r.w + 0.1, 0.04, r.d + 0.1]} />
        <meshStandardMaterial color="#475569" metalness={0.75} roughness={0.4} />
      </mesh>
    </group>
  );
}

const _o = new Object3D();
const VERDE = new Color('#22ff88');
const AMBAR = new Color('#ffb020');
const AZUL = new Color('#38bdf8');
const APAGADO = new Color('#0b1a14');

/** All rack LEDs in a single InstancedMesh; colors are refreshed ~8 times per second. */
function Leds({ porUnidad }) {
  const ref = useRef(null);
  const datos = useMemo(() => {
    const leds = generarLeds(porUnidad);
    const rnd = semilla(42);
    const fase = new Float32Array(leds.length);
    const vel = new Float32Array(leds.length);
    const tipo = new Uint8Array(leds.length);
    for (let i = 0; i < leds.length; i++) {
      fase[i] = rnd() * 6.283;
      vel[i] = 1.5 + rnd() * 6;
      const q = rnd();
      tipo[i] = q < 0.7 ? 0 : q < 0.9 ? 1 : 2;
    }
    return { leds, fase, vel, tipo, ultimo: -1 };
  }, [porUnidad]);

  useLayoutEffect(() => {
    const m = ref.current;
    datos.leds.forEach((l, i) => {
      _o.position.set(l.x, l.y, l.z);
      _o.updateMatrix();
      m.setMatrixAt(i, _o.matrix);
      m.setColorAt(i, APAGADO);
    });
    m.instanceMatrix.needsUpdate = true;
    m.instanceColor.needsUpdate = true;
  }, [datos]);

  useFrame((state) => {
    const paso = Math.floor(state.clock.elapsedTime * 8);
    if (paso === datos.ultimo || !ref.current) return;
    datos.ultimo = paso;
    const t = paso / 8;
    const m = ref.current;
    for (let i = 0; i < datos.leds.length; i++) {
      const encendido = Math.sin(t * datos.vel[i] + datos.fase[i]) > -0.35;
      const c = !encendido ? APAGADO : datos.tipo[i] === 0 ? VERDE : datos.tipo[i] === 1 ? AMBAR : AZUL;
      m.setColorAt(i, c);
    }
    m.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, datos.leds.length]} frustumCulled={false}>
      <sphereGeometry args={[0.024, 8, 6]} />
      <meshBasicMaterial toneMapped={false} />
    </instancedMesh>
  );
}

/* ------------------------------------------------------------------- coils */

function Bobina({ b, sombras }) {
  const vueltas = [0.16, 0.29, 0.42, 0.55, 0.68, 0.81];
  return (
    <group position={[b.x, 0, b.z]}>
      {/* pallet base */}
      <mesh position={[0, 0.03, 0]} castShadow={sombras} receiveShadow>
        <cylinderGeometry args={[b.r + 0.12, b.r + 0.12, 0.06, 40]} />
        <meshStandardMaterial color="#6b4a2b" roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.5, 0]} castShadow={sombras}>
        <cylinderGeometry args={[b.r * 0.8, b.r * 0.8, 0.86, 40]} />
        <meshStandardMaterial color={b.color} roughness={0.48} metalness={0.05} envMapIntensity={0.5} />
      </mesh>
      {/* cable wraps */}
      {vueltas.map((y, i) => (
        <mesh key={i} position={[0, y + 0.05, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow={sombras}>
          <torusGeometry args={[b.r * 0.82, 0.032, 10, 40]} />
          <meshStandardMaterial color={i % 2 ? b.color : '#0f172a'} roughness={0.55} metalness={0.15} />
        </mesh>
      ))}
      <mesh position={[0, 0.96, 0]} castShadow={sombras}>
        <cylinderGeometry args={[b.r, b.r, 0.06, 40]} />
        <meshStandardMaterial color="#7c4a2a" roughness={0.9} />
      </mesh>
      {/* loose cable end */}
      <mesh position={[b.r * 0.85, 0.18, 0.25]} rotation={[0.4, 0.3, Math.PI / 2]}>
        <cylinderGeometry args={[0.018, 0.018, 0.62, 12]} />
        <meshStandardMaterial color={b.color} roughness={0.6} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------- oscilloscope */

const PUNTOS = 96;

function Osciloscopio({ sombras }) {
  const trazas = useMemo(() => {
    const crear = (color, grosor) => {
      const g = new BufferGeometry();
      g.setAttribute('position', new BufferAttribute(new Float32Array(PUNTOS * 3), 3));
      const l = new Line(g, new LineBasicMaterial({ color, toneMapped: false, transparent: true, opacity: grosor }));
      l.frustumCulled = false;
      return l;
    };
    return [crear('#4ade80', 1), crear('#22d3ee', 0.55)];
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    trazas.forEach((traza, canal) => {
      const pos = traza.geometry.attributes.position;
      for (let i = 0; i < PUNTOS; i++) {
        const x = (i / (PUNTOS - 1) - 0.5) * 0.36;
        const y =
          Math.sin(i * 0.24 + t * (4 + canal * 1.6)) * 0.06 * (0.6 + 0.4 * Math.sin(t * 0.8)) +
          (canal ? Math.sin(i * 0.5 + t * 7) * 0.018 : 0);
        pos.setXYZ(i, x, y, 0);
      }
      pos.needsUpdate = true;
    });
  });

  const s = OSCILOSCOPIO;
  return (
    <group position={[s.x, 0, s.z]}>
      {/* cart */}
      <RoundedBox args={[s.w, 0.06, s.d]} radius={0.02} smoothness={3} position={[0, 0.85, 0]} castShadow={sombras} receiveShadow>
        <meshStandardMaterial color="#536174" metalness={0.55} roughness={0.42} envMapIntensity={0.6} />
      </RoundedBox>
      <RoundedBox args={[s.w - 0.12, 0.05, s.d - 0.12]} radius={0.015} smoothness={3} position={[0, 0.4, 0]} castShadow={sombras}>
        <meshStandardMaterial color="#334155" metalness={0.55} roughness={0.45} />
      </RoundedBox>
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => (
        <group key={`${a}${b}`} position={[a * (s.w / 2 - 0.06), 0.42, b * (s.d / 2 - 0.06)]}>
          <mesh>
            <cylinderGeometry args={[0.028, 0.028, 0.74, 12]} />
            <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.35} />
          </mesh>
          <mesh position={[0, -0.37, 0]}>
            <sphereGeometry args={[0.04, 12, 8]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
        </group>
      ))}

      {/* scope body */}
      <group position={[0, 1.12, 0]} rotation={[0, 0.25, 0]}>
        <RoundedBox args={[0.72, 0.46, 0.52]} radius={0.03} smoothness={4} castShadow={sombras}>
          <meshStandardMaterial color="#cbd5e1" roughness={0.42} metalness={0.35} envMapIntensity={0.7} />
        </RoundedBox>
        <mesh position={[-0.1, 0.02, 0.266]}>
          <planeGeometry args={[0.46, 0.34]} />
          <meshStandardMaterial color="#021208" emissive="#052e16" emissiveIntensity={1.2} />
        </mesh>
        <group position={[-0.1, 0.02, 0.275]}>
          {trazas.map((t, i) => (
            <primitive key={i} object={t} />
          ))}
        </group>
        {/* screen frame */}
        <mesh position={[-0.1, 0.02, 0.268]}>
          <boxGeometry args={[0.5, 0.38, 0.012]} />
          <meshStandardMaterial color="#0f172a" roughness={0.6} metalness={0.3} />
        </mesh>
        {/* knobs */}
        {[0, 1, 2].map((i) => (
          <group key={i} position={[0.25, 0.14 - i * 0.15, 0.272]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.055, 0.055, 0.05, 24]} />
              <meshStandardMaterial color="#0f172a" roughness={0.5} metalness={0.4} />
            </mesh>
            <mesh position={[0, 0, 0.028]}>
              <boxGeometry args={[0.008, 0.045, 0.008]} />
              <meshStandardMaterial color="#e2e8f0" />
            </mesh>
          </group>
        ))}
        {/* probes */}
        {[-0.18, -0.06].map((x, i) => (
          <mesh key={i} position={[x, -0.19, 0.28]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 0.1, 10]} />
            <meshStandardMaterial color={i ? '#22d3ee' : '#facc15'} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export default function Equipos({ sombras, ledsPorUnidad }) {
  return (
    <group>
      {RACKS.map((r, i) => (
        <Rack key={i} r={r} sombras={sombras} />
      ))}
      <Leds porUnidad={ledsPorUnidad} />
      {BOBINAS.map((b, i) => (
        <Bobina key={i} b={b} sombras={sombras} />
      ))}
      <Osciloscopio sombras={sombras} />
    </group>
  );
}
