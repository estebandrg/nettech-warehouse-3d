/** The 8 level stations (one per CATALOGO entry): counter, sign, colored pad, lock state. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { CATALOGO } from '../data/catalogo.js';
import { ESTACIONES } from './layout.js';
import { useJuego } from '../state/useJuego.js';
import { nivelDesbloqueado } from '../data/progresion.js';
import { obtenerNivel } from '../data/niveles/index.js';
import { crearTexturaCartel, crearTexturaPantalla } from './texturas.js';

function Estacion({ entrada, sombras }) {
  const e = ESTACIONES[entrada.indice];
  const nivel = obtenerNivel(entrada.nivel);
  const color = nivel.estacion.color;
  const nombre = nivel.estacion.nombre;
  const abierta = useJuego((s) => nivelDesbloqueado(entrada.nivel, s.completados));
  const completada = useJuego((s) => s.completados.includes(entrada.nivel));
  const bloqueada = !abierta;
  const holo = useRef(null);
  const pad = useRef(null);

  const tex = useMemo(
    () => crearTexturaCartel({ texto: nombre, color, nivel: entrada.nivel, bloqueada, completada }),
    [nombre, color, entrada.nivel, bloqueada, completada],
  );
  const texPantalla = useMemo(() => crearTexturaPantalla(color, entrada.indice), [color, entrada.indice]);

  useEffect(() => () => {
    tex.dispose();
    texPantalla.dispose();
  }, [tex, texPantalla]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const h = holo.current;
    if (h) {
      h.rotation.y = t * 1.2 + entrada.indice;
      h.position.y = 1.9 + Math.sin(t * 2 + entrada.indice) * 0.08;
    }
    if (pad.current) {
      pad.current.emissiveIntensity = (bloqueada ? 0.06 : 0.5) + Math.sin(t * 2.2 + entrada.indice) * 0.12;
    }
  });

  const apagado = bloqueada ? '#334155' : color;
  return (
    // Local space is "north wall" style (negative z); south stations are the same group rotated 180°.
    <group position={[e.x, 0, 0]} rotation={[0, e.rotY, 0]}>
      {/* counter */}
      <RoundedBox args={[e.anchoMostrador, 1, 0.9]} radius={0.04} smoothness={4} position={[0, 0.5, -12.3]} castShadow={sombras} receiveShadow>
        <meshStandardMaterial color="#243246" roughness={0.48} metalness={0.45} envMapIntensity={0.6} />
      </RoundedBox>
      <RoundedBox args={[e.anchoMostrador + 0.12, 0.07, 1.02]} radius={0.025} smoothness={4} position={[0, 1.035, -12.3]} receiveShadow>
        <meshPhysicalMaterial color="#5b6b80" roughness={0.26} metalness={0.6} clearcoat={0.6} clearcoatRoughness={0.18} envMapIntensity={1} />
      </RoundedBox>
      <mesh position={[0, 0.5, -11.84]}>
        <boxGeometry args={[e.anchoMostrador - 0.2, 0.07, 0.025]} />
        <meshStandardMaterial color={apagado} emissive={apagado} emissiveIntensity={bloqueada ? 0.2 : 1.3} toneMapped={false} />
      </mesh>

      {/* terminal screen on the counter */}
      <group position={[-0.92, 1.07, -12.4]}>
        <RoundedBox args={[0.86, 0.54, 0.07]} radius={0.02} smoothness={3} position={[0, 0.3, 0]} castShadow={sombras}>
          <meshStandardMaterial color="#0b1220" roughness={0.4} metalness={0.5} />
        </RoundedBox>
        <mesh position={[0, 0.3, 0.04]}>
          <planeGeometry args={[0.74, 0.42]} />
          <meshBasicMaterial map={texPantalla} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0.03, 0]}>
          <boxGeometry args={[0.16, 0.07, 0.16]} />
          <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.4} />
        </mesh>
      </group>

      {/* keyboard + mouse */}
      <RoundedBox args={[0.7, 0.035, 0.23]} radius={0.012} smoothness={3} position={[0.45, 1.085, -12.08]}>
        <meshStandardMaterial color="#0f172a" roughness={0.5} metalness={0.4} />
      </RoundedBox>
      <mesh position={[0.95, 1.08, -12.1]}>
        <sphereGeometry args={[0.06, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#111827" roughness={0.45} metalness={0.3} />
      </mesh>

      {/* sign */}
      <RoundedBox args={[3.7, 1.04, 0.14]} radius={0.03} smoothness={4} position={[0, 3.4, -13.78]} castShadow={sombras}>
        <meshStandardMaterial color="#0f172a" metalness={0.55} roughness={0.42} envMapIntensity={0.7} />
      </RoundedBox>
      <mesh position={[0, 3.4, -13.7]}>
        <planeGeometry args={[3.42, 0.86]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      {/* sign downlight */}
      <mesh position={[0, 3.95, -13.5]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.6, 0.06]} />
        <meshStandardMaterial color="#e0f2fe" emissive={color} emissiveIntensity={1.2} toneMapped={false} />
      </mesh>

      {/* pad */}
      <mesh position={[0, 0.014, -9.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[e.anchoPad, e.anchoPad]} />
        <meshStandardMaterial
          ref={pad}
          color={apagado}
          emissive={apagado}
          emissiveIntensity={bloqueada ? 0.06 : 0.5}
          roughness={0.55}
          metalness={0.1}
          transparent
          opacity={bloqueada ? 0.5 : 0.82}
        />
      </mesh>
      {[
        [0, -9.5 - e.anchoPad / 2, e.anchoPad + 0.12, 0.12],
        [0, -9.5 + e.anchoPad / 2, e.anchoPad + 0.12, 0.12],
        [-e.anchoPad / 2, -9.5, 0.12, e.anchoPad],
        [e.anchoPad / 2, -9.5, 0.12, e.anchoPad],
      ].map(([x, z, w, d], i) => (
        <mesh key={i} position={[x, 0.022, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[w, d]} />
          <meshStandardMaterial color={apagado} emissive={apagado} emissiveIntensity={bloqueada ? 0.1 : 1.6} toneMapped={false} />
        </mesh>
      ))}

      {/* state marker: padlock when locked, spinning crystal when open, green ring when done */}
      {bloqueada ? (
        <group position={[0, 0.0, -9.5]}>
          <mesh position={[0, 0.45, 0]}>
            <boxGeometry args={[0.6, 0.45, 0.25]} />
            <meshStandardMaterial color="#ef4444" emissive="#7f1d1d" emissiveIntensity={0.8} />
          </mesh>
          <mesh position={[0, 0.8, 0]}>
            <torusGeometry args={[0.18, 0.045, 16, 24, Math.PI]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.25} />
          </mesh>
        </group>
      ) : (
        <mesh ref={holo} position={[0, 1.9, -9.5]}>
          <octahedronGeometry args={[0.3, 1]} />
          <meshStandardMaterial
            color={completada ? '#4ade80' : color}
            emissive={completada ? '#4ade80' : color}
            emissiveIntensity={1.5}
            roughness={0.2}
            metalness={0.6}
          />
        </mesh>
      )}
      {completada && (
        <mesh position={[0, 0.03, -9.5]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.1, 1.26, 64]} />
          <meshBasicMaterial color="#4ade80" toneMapped={false} />
        </mesh>
      )}

      {/* conduit to the floor */}
      <mesh position={[-e.anchoMostrador / 2 + 0.3, 0.45, -12.7]}>
        <cylinderGeometry args={[0.05, 0.05, 0.9, 12]} />
        <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.45} />
      </mesh>
    </group>
  );
}

export default function Estaciones({ sombras }) {
  return (
    <group>
      {CATALOGO.map((c, i) => (
        <Estacion key={c.estacion} entrada={{ ...c, indice: i }} sombras={sombras} />
      ))}
    </group>
  );
}
