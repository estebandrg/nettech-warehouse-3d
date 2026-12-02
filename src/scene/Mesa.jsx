/** Work table: tools from useJuego.herramientas, upgrades from useJuego.mesa, reputation plate. */
import { useEffect, useMemo } from 'react';
import { RoundedBox } from '@react-three/drei';
import { CATALOGO } from '../data/catalogo.js';
import { placaPorReputacion } from '../data/progresion.js';
import { useJuego } from '../state/useJuego.js';
import { MESA } from './layout.js';
import { ModeloHerramienta, ModeloMesa } from './modelos.jsx';
import { crearTexturaMadera, crearTexturaPlaca } from './texturas.js';
import { semilla } from '../utils/mate.js';
import { RepeatWrapping } from 'three';

const TOPE = MESA.h;

// Tools along the front half of the table, upgrades at the back / sides.
const POS_MEJORA = {
  monitor: [-1.4, -0.4],
  'segundo-monitor': [-0.55, -0.4],
  lampara: [-2.2, -0.35],
  organizador: [0.35, -0.4],
  bobinas: [1.0, -0.4],
  'router-mesa': [1.7, -0.4],
  'teclado-led': [-0.95, -0.02],
  trofeo: [2.2, -0.35],
};

function Placa() {
  const reputacion = useJuego((s) => s.reputacion);
  const placa = placaPorReputacion(reputacion);
  const tex = useMemo(() => crearTexturaPlaca(placa), [placa]);
  useEffect(() => () => tex.dispose(), [tex]);
  return (
    <group position={[0, 0.55, MESA.d / 2 + 0.02]}>
      <RoundedBox args={[1.32, 0.44, 0.035]} radius={0.015} smoothness={3}>
        <meshStandardMaterial color={placa.color} metalness={0.85} roughness={0.28} envMapIntensity={1} />
      </RoundedBox>
      <mesh position={[0, 0, 0.019]}>
        <planeGeometry args={[1.2, 0.34]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </group>
  );
}

export default function Mesa({ sombras }) {
  const herramientas = useJuego((s) => s.herramientas);
  const mejoras = useJuego((s) => s.mesa);
  const madera = useMemo(() => {
    const t = crearTexturaMadera(semilla(91));
    t.wrapS = t.wrapT = RepeatWrapping;
    t.repeat.set(2.2, 1);
    t.anisotropy = 8;
    return t;
  }, []);
  useEffect(() => () => madera.dispose(), [madera]);
  return (
    <group position={[MESA.x, 0, MESA.z]}>
      {/* top */}
      <RoundedBox args={[MESA.w, 0.09, MESA.d]} radius={0.02} smoothness={4} position={[0, TOPE - 0.045, 0]} castShadow={sombras} receiveShadow>
        <meshPhysicalMaterial
          map={madera}
          bumpMap={madera}
          bumpScale={0.006}
          roughness={0.38}
          metalness={0.06}
          clearcoat={0.45}
          clearcoatRoughness={0.38}
          envMapIntensity={0.7}
        />
      </RoundedBox>
      {/* edge band */}
      <mesh position={[0, TOPE - 0.08, MESA.d / 2 - 0.01]}>
        <boxGeometry args={[MESA.w, 0.05, 0.02]} />
        <meshStandardMaterial color="#3f2a10" roughness={0.6} />
      </mesh>

      {/* legs */}
      {[-1, 1].flatMap((a) =>
        [-1, 1].map((b) => (
          <mesh key={`${a}${b}`} position={[a * (MESA.w / 2 - 0.12), (TOPE - 0.08) / 2, b * (MESA.d / 2 - 0.12)]} castShadow={sombras}>
            <boxGeometry args={[0.09, TOPE - 0.08, 0.09]} />
            <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.4} envMapIntensity={0.6} />
          </mesh>
        )),
      )}

      {/* back modesty panel */}
      <mesh position={[0, 0.5, -MESA.d / 2 + 0.12]} castShadow={sombras}>
        <boxGeometry args={[MESA.w - 0.2, 0.7, 0.04]} />
        <meshStandardMaterial color="#1e293b" roughness={0.62} metalness={0.2} />
      </mesh>

      {/* drawer unit */}
      <RoundedBox args={[1.05, 0.62, MESA.d - 0.18]} radius={0.02} smoothness={3} position={[-1.7, 0.31, 0]} castShadow={sombras}>
        <meshStandardMaterial color="#334155" roughness={0.5} metalness={0.42} />
      </RoundedBox>
      {[0.18, 0.4].map((y) => (
        <group key={y} position={[-1.7, y, (MESA.d - 0.18) / 2 + 0.01]}>
          <mesh>
            <boxGeometry args={[0.9, 0.17, 0.02]} />
            <meshStandardMaterial color="#3f4d61" roughness={0.45} metalness={0.45} />
          </mesh>
          <mesh position={[0, 0, 0.018]}>
            <boxGeometry args={[0.24, 0.025, 0.02]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.25} />
          </mesh>
        </group>
      ))}

      {/* under-desk PC */}
      <group position={[1.8, 0.18, -0.3]}>
        <RoundedBox args={[0.26, 0.36, 0.5]} radius={0.02} smoothness={3} castShadow={sombras}>
          <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.5} />
        </RoundedBox>
        <mesh position={[0.135, 0.05, 0]}>
          <planeGeometry args={[0.2, 0.2]} />
          <meshStandardMaterial color="#0b1220" emissive="#22d3ee" emissiveIntensity={0.35} />
        </mesh>
        <mesh position={[0, 0, 0.26]}>
          <boxGeometry args={[0.2, 0.02, 0.02]} />
          <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={1.2} toneMapped={false} />
        </mesh>
      </group>

      {/* tool-slot markers (visible always, so the player sees what is still missing) */}
      {CATALOGO.map((c, i) => {
        const x = -2.1 + i * 0.6;
        const tiene = herramientas.includes(c.herramienta);
        return (
          <group key={c.herramienta} position={[x, TOPE, 0.38]}>
            <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.5, 0.42]} />
              <meshStandardMaterial color={tiene ? '#3a4a60' : '#1e293b'} roughness={0.82} />
            </mesh>
            {tiene && <ModeloHerramienta id={c.herramienta} />}
          </group>
        );
      })}
      {CATALOGO.map((c) => {
        if (!mejoras.includes(c.mesa)) return null;
        const p = POS_MEJORA[c.mesa];
        return (
          <group key={c.mesa} position={[p[0], TOPE, p[1]]}>
            <ModeloMesa id={c.mesa} />
          </group>
        );
      })}
      <Placa />
    </group>
  );
}
