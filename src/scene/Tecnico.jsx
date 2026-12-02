/** "Técnico Senior" NPC: smooth, detailed procedural figure with idle animation, near station 1. */
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { NPC, ESTACIONES } from './layout.js';

const Mat = ({ color, rough = 0.72, metal = 0.05 }) => <meshStandardMaterial color={color} roughness={rough} metalness={metal} envMapIntensity={0.55} />;

function Brazo({ lado, refBrazo }) {
  return (
    <group ref={refBrazo} position={[lado * 0.3, 0.2, 0]}>
      <mesh position={[0, -0.2, 0]} castShadow>
        <capsuleGeometry args={[0.065, 0.3, 6, 16]} />
        <Mat color="#2f4057" />
      </mesh>
      <mesh position={[0, -0.43, 0]} castShadow>
        <capsuleGeometry args={[0.055, 0.1, 6, 14]} />
        <Mat color="#c98f6b" rough={0.8} />
      </mesh>
      {/* glove */}
      <mesh position={[0, -0.51, 0.01]} castShadow>
        <sphereGeometry args={[0.062, 16, 12]} />
        <Mat color="#1f2937" rough={0.85} />
      </mesh>
    </group>
  );
}

export default function Tecnico({ sombras }) {
  const raiz = useRef(null);
  const torso = useRef(null);
  const cabeza = useRef(null);
  const brazoD = useRef(null);
  const brazoI = useRef(null);
  const yawBase = Math.atan2(ESTACIONES[0].x - NPC.x, ESTACIONES[0].zPad - NPC.z) + 0.6;

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const cam = state.camera.position;
    const dx = cam.x - NPC.x;
    const dz = cam.z - NPC.z;
    const cerca = dx * dx + dz * dz < 36;
    const objetivo = cerca ? Math.atan2(dx, dz) : yawBase;
    let d = objetivo - raiz.current.rotation.y;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    raiz.current.rotation.y += d * Math.min(1, dt * 3);
    torso.current.position.y = 1.05 + Math.sin(t * 1.8) * 0.012;
    torso.current.scale.y = 1 + Math.sin(t * 1.8) * 0.01;
    cabeza.current.rotation.y = Math.sin(t * 0.7) * 0.22;
    cabeza.current.rotation.x = Math.sin(t * 1.1) * 0.045;
    brazoD.current.rotation.x = -0.92 + Math.sin(t * 1.3) * 0.1; // holds the clipboard
    brazoI.current.rotation.x = Math.sin(t * 1.8 + 1) * 0.06;
    brazoI.current.rotation.z = 0.08 + Math.sin(t * 1.1) * 0.02;
  });

  return (
    <group ref={raiz} position={[NPC.x, 0, NPC.z]}>
      {/* legs + boots */}
      {[-0.11, 0.11].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.42, 0]} castShadow>
            <capsuleGeometry args={[0.075, 0.54, 6, 16]} />
            <Mat color="#1e3a5f" />
          </mesh>
          <RoundedBox args={[0.17, 0.12, 0.3]} radius={0.03} smoothness={3} position={[x, 0.06, 0.04]} castShadow={sombras}>
            <Mat color="#232323" rough={0.9} />
          </RoundedBox>
          {/* safety stripe on the boot */}
          <mesh position={[x, 0.1, 0.19]}>
            <boxGeometry args={[0.14, 0.02, 0.01]} />
            <meshStandardMaterial color="#e2e8f0" emissive="#e2e8f0" emissiveIntensity={0.35} />
          </mesh>
        </group>
      ))}

      {/* belt */}
      <mesh position={[0, 0.79, 0]}>
        <cylinderGeometry args={[0.22, 0.22, 0.07, 24]} />
        <Mat color="#1f2937" rough={0.7} metal={0.2} />
      </mesh>
      <mesh position={[0, 0.79, 0.21]}>
        <boxGeometry args={[0.08, 0.06, 0.02]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.25} />
      </mesh>

      {/* torso with hi-vis vest */}
      <group ref={torso} position={[0, 1.05, 0]}>
        <RoundedBox args={[0.46, 0.58, 0.28]} radius={0.08} smoothness={4} castShadow={sombras}>
          <Mat color="#334155" rough={0.68} />
        </RoundedBox>
        <RoundedBox args={[0.49, 0.5, 0.3]} radius={0.075} smoothness={4} position={[0, 0.01, 0.01]}>
          <Mat color="#f97316" rough={0.6} />
        </RoundedBox>
        {/* reflective bands */}
        {[0.0, 0.13].map((y) => (
          <mesh key={y} position={[0, y, 0.162]}>
            <boxGeometry args={[0.46, 0.045, 0.012]} />
            <meshStandardMaterial color="#e2e8f0" emissive="#e2e8f0" emissiveIntensity={0.45} roughness={0.3} />
          </mesh>
        ))}
        {/* shoulder clip + radio */}
        <mesh position={[0.17, 0.2, 0.1]}>
          <boxGeometry args={[0.05, 0.03, 0.02]} />
          <meshStandardMaterial color="#0f172a" metalness={0.6} />
        </mesh>
        <mesh position={[-0.24, 0.02, 0.08]}>
          <boxGeometry args={[0.06, 0.12, 0.04]} />
          <Mat color="#111827" rough={0.5} metal={0.4} />
        </mesh>

        <Brazo lado={-1} refBrazo={brazoD} />
        <Brazo lado={1} refBrazo={brazoI} />

        {/* clipboard in the right hand */}
        <group position={[-0.3, -0.34, 0.19]} rotation={[0.45, 0.1, 0]}>
          <RoundedBox args={[0.24, 0.3, 0.015]} radius={0.008} smoothness={2}>
            <Mat color="#0ea5e9" rough={0.5} />
          </RoundedBox>
          <mesh position={[0, 0, 0.01]}>
            <boxGeometry args={[0.18, 0.24, 0.004]} />
            <Mat color="#e0f2fe" rough={0.9} />
          </mesh>
        </group>

        {/* head + hard hat */}
        <group ref={cabeza} position={[0, 0.52, 0]}>
          <mesh castShadow={sombras}>
            <sphereGeometry args={[0.145, 28, 20]} />
            <Mat color="#d99a70" rough={0.78} />
          </mesh>
          {/* ears */}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.14, 0, 0]}>
              <sphereGeometry args={[0.035, 14, 10]} />
              <Mat color="#c98f6b" rough={0.82} />
            </mesh>
          ))}
          {/* beard */}
          <mesh position={[0, -0.08, 0.055]} scale={[1, 0.8, 0.6]}>
            <sphereGeometry args={[0.13, 20, 14, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.42]} />
            <Mat color="#3f3f46" rough={0.95} />
          </mesh>
          {/* eyes */}
          {[-0.055, 0.055].map((x) => (
            <mesh key={x} position={[x, 0.02, 0.13]}>
              <sphereGeometry args={[0.016, 10, 8]} />
              <Mat color="#0f172a" rough={0.35} />
            </mesh>
          ))}
          {/* safety goggles resting on the hat */}
          <mesh position={[0, 0.09, 0.115]}>
            <boxGeometry args={[0.25, 0.045, 0.04]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.55} roughness={0.25} transparent opacity={0.85} />
          </mesh>
          {/* hard hat */}
          <mesh position={[0, 0.08, 0]} castShadow={sombras}>
            <sphereGeometry args={[0.165, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <Mat color="#facc15" rough={0.38} metal={0.12} />
          </mesh>
          <mesh position={[0, 0.08, 0.13]}>
            <boxGeometry args={[0.3, 0.022, 0.13]} />
            <Mat color="#facc15" rough={0.38} />
          </mesh>
          <mesh position={[0, 0.085, 0]}>
            <boxGeometry args={[0.03, 0.17, 0.34]} />
            <Mat color="#eab308" rough={0.42} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
