/** Warehouse shell: floor, walls, roof beams, hanging lamps and global lighting. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RepeatWrapping } from 'three';
import { LIMITES, ALTURA_PAREDES, ESTACIONES, MESA } from './layout.js';
import { crearRugosidadPiso, crearTexturaPared, crearTexturaPiso } from './texturas.js';
import { semilla } from '../utils/mate.js';
import { useJuego } from '../state/useJuego.js';
import { nivelDesbloqueado } from '../data/progresion.js';
import { obtenerNivel } from '../data/niveles/index.js';

const ANCHO = LIMITES.maxX - LIMITES.minX;
const FONDO = LIMITES.maxZ - LIMITES.minZ;
const H = ALTURA_PAREDES;
const LAMPARAS_X = [-15, -5, 5, 15];
const LAMPARAS_Z = [-8, 0, 8];

function Piso() {
  const { color, rugosidad } = useMemo(() => {
    const rnd = semilla(7);
    const c = crearTexturaPiso(rnd);
    c.wrapS = c.wrapT = RepeatWrapping;
    c.repeat.set(ANCHO / 8, FONDO / 8);
    c.anisotropy = 16;
    const r = crearRugosidadPiso(rnd);
    r.wrapS = r.wrapT = RepeatWrapping;
    r.repeat.set(ANCHO / 8, FONDO / 8);
    r.anisotropy = 16;
    return { color: c, rugosidad: r };
  }, []);
  useEffect(() => () => {
    color.dispose();
    rugosidad.dispose();
  }, [color, rugosidad]);

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[ANCHO, FONDO]} />
        <meshPhysicalMaterial
          map={color}
          roughnessMap={rugosidad}
          bumpMap={rugosidad}
          bumpScale={0.018}
          roughness={0.62}
          metalness={0.22}
          clearcoat={0.32}
          clearcoatRoughness={0.45}
          reflectivity={0.5}
          envMapIntensity={0.8}
        />
      </mesh>

      {/* yellow safety lanes */}
      {[-6.2, 6.2].map((z) => (
        <group key={z}>
          <mesh position={[0, 0.012, z]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[ANCHO - 6, 0.16]} />
            <meshStandardMaterial color="#eab308" roughness={0.65} metalness={0.05} />
          </mesh>
          <mesh position={[0, 0.014, z + 0.12]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[ANCHO - 6, 0.03]} />
            <meshStandardMaterial color="#0f172a" roughness={0.8} />
          </mesh>
        </group>
      ))}

      {/* direction chevrons */}
      {[-14, -7, 7, 14].map((x) => (
        <group key={x} position={[x, 0.014, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          {[0, 1].map((i) => (
            <mesh key={i} position={[0, i * 0.55, 0]} rotation={[0, 0, 0]}>
              <planeGeometry args={[0.9, 0.16]} />
              <meshStandardMaterial color="#facc15" roughness={0.7} emissive="#a16207" emissiveIntensity={0.15} />
            </mesh>
          ))}
        </group>
      ))}

      {/* drain covers */}
      {[[-10, 8], [11, -8]].map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, 0.012, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.7, 0.7]} />
          <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

function Paredes() {
  const cx = (LIMITES.minX + LIMITES.maxX) / 2;
  const cz = (LIMITES.minZ + LIMITES.maxZ) / 2;
  const tex = useMemo(() => {
    const t = crearTexturaPared(semilla(31));
    t.wrapS = t.wrapT = RepeatWrapping;
    t.repeat.set(ANCHO / 6, H / 3.5);
    return t;
  }, []);
  useEffect(() => () => tex.dispose(), [tex]);

  const MaterialPared = () => <meshStandardMaterial map={tex} bumpMap={tex} bumpScale={0.025} roughness={0.9} metalness={0.05} envMapIntensity={0.3} />;

  return (
    <group>
      {[LIMITES.minZ - 0.15, LIMITES.maxZ + 0.15].map((z) => (
        <mesh key={z} position={[cx, H / 2, z]} receiveShadow>
          <boxGeometry args={[ANCHO + 0.6, H, 0.3]} />
          <MaterialPared />
        </mesh>
      ))}
      {[LIMITES.minX - 0.15, LIMITES.maxX + 0.15].map((x) => (
        <mesh key={x} position={[x, H / 2, cz]} receiveShadow>
          <boxGeometry args={[0.3, H, FONDO]} />
          <MaterialPared />
        </mesh>
      ))}

      {/* dark baseboard strips */}
      {[LIMITES.minZ + 0.02, LIMITES.maxZ - 0.02].map((z) => (
        <mesh key={z} position={[cx, 0.4, z]}>
          <boxGeometry args={[ANCHO, 0.8, 0.04]} />
          <meshStandardMaterial color="#1e293b" roughness={0.7} metalness={0.3} />
        </mesh>
      ))}
      {[LIMITES.minX + 0.02, LIMITES.maxX - 0.02].map((x) => (
        <mesh key={x} position={[x, 0.4, cz]}>
          <boxGeometry args={[0.04, 0.8, FONDO]} />
          <meshStandardMaterial color="#1e293b" roughness={0.7} metalness={0.3} />
        </mesh>
      ))}

      {/* structural pilasters */}
      {[-16, -8, 0, 8, 16].map((x) =>
        [LIMITES.minZ + 0.22, LIMITES.maxZ - 0.22].map((z) => (
          <mesh key={`${x}_${z}`} position={[x, H / 2, z]} castShadow>
            <boxGeometry args={[0.5, H, 0.5]} />
            <meshStandardMaterial color="#3f4b5c" roughness={0.75} metalness={0.35} envMapIntensity={0.4} />
          </mesh>
        )),
      )}

      {/* LED wall strips */}
      {[LIMITES.minZ + 0.32, LIMITES.maxZ - 0.32].map((z) => (
        <mesh key={`strip-${z}`} position={[cx, 5.35, z]}>
          <boxGeometry args={[ANCHO - 2, 0.05, 0.05]} />
          <meshStandardMaterial color="#e0f2fe" emissive="#7dd3fc" emissiveIntensity={1.4} />
        </mesh>
      ))}

      {/* roller door on the south wall */}
      <group position={[0, 0, LIMITES.maxZ - 0.16]}>
        <mesh position={[0, 2.3, 0]}>
          <boxGeometry args={[7.2, 4.6, 0.18]} />
          <meshStandardMaterial color="#334155" roughness={0.55} metalness={0.55} />
        </mesh>
        {Array.from({ length: 12 }, (_, i) => (
          <mesh key={i} position={[0, 0.4 + i * 0.35, -0.1]}>
            <boxGeometry args={[6.9, 0.04, 0.04]} />
            <meshStandardMaterial color="#475569" roughness={0.45} metalness={0.7} />
          </mesh>
        ))}
        <mesh position={[0, 4.65, -0.1]}>
          <boxGeometry args={[3.4, 0.5, 0.06]} />
          <meshStandardMaterial color="#052e16" emissive="#34d399" emissiveIntensity={1.2} />
        </mesh>
        <mesh position={[0, 4.65, -0.06]}>
          <planeGeometry args={[3.2, 0.34]} />
          <meshBasicMaterial color="#022c22" toneMapped={false} />
        </mesh>
        {/* hazard frame */}
        {[-3.9, 3.9].map((x) => (
          <mesh key={x} position={[x, 2.3, -0.05]}>
            <boxGeometry args={[0.22, 4.7, 0.08]} />
            <meshStandardMaterial color="#facc15" roughness={0.6} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function Techo() {
  const vigas = [];
  for (let x = LIMITES.minX + 2.5; x < LIMITES.maxX; x += 5) vigas.push(x);
  return (
    <group position={[0, H, 0]}>
      <mesh position={[0, 0.35, 0]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[ANCHO + 0.6, FONDO + 0.6]} />
        <meshStandardMaterial color="#0b1424" roughness={0.95} metalness={0.1} />
      </mesh>
      {vigas.map((x) => (
        <mesh key={x} position={[x, 0, 0]} castShadow>
          <boxGeometry args={[0.35, 0.5, FONDO]} />
          <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.45} envMapIntensity={0.5} />
        </mesh>
      ))}
      {[-9, -3, 3, 9].map((z) => (
        <mesh key={z} position={[0, 0.2, z]}>
          <boxGeometry args={[ANCHO, 0.2, 0.2]} />
          <meshStandardMaterial color="#475569" metalness={0.55} roughness={0.55} />
        </mesh>
      ))}

      {/* cable trays */}
      {[-11.5, 11.5].map((z) => (
        <group key={`tray-${z}`} position={[0, 0.65, z]}>
          <mesh>
            <boxGeometry args={[ANCHO - 2, 0.06, 0.5]} />
            <meshStandardMaterial color="#64748b" metalness={0.8} roughness={0.35} />
          </mesh>
          {Array.from({ length: 8 }, (_, i) => (
            <mesh key={i} position={[-17 + i * 5, 0.08, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.035, 0.035, 0.44, 12]} />
              <meshStandardMaterial color={i % 2 ? '#0ea5e9' : '#94a3b8'} roughness={0.7} />
            </mesh>
          ))}
        </group>
      ))}

      {/* pipes */}
      {[
        { z: -6.5, y: 0.9, color: '#94a3b8', r: 0.09 },
        { z: 6.5, y: 0.85, color: '#b45309', r: 0.07 },
        { z: 0, y: 1.05, color: '#64748b', r: 0.11 },
      ].map((p) => (
        <mesh key={p.z} position={[0, p.y, p.z]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[p.r, p.r, ANCHO - 1, 20]} />
          <meshStandardMaterial color={p.color} metalness={0.75} roughness={0.4} envMapIntensity={0.6} />
        </mesh>
      ))}
    </group>
  );
}

function Lamparas() {
  return (
    <group>
      {LAMPARAS_X.flatMap((x) =>
        LAMPARAS_Z.map((z) => (
          <group key={`${x}_${z}`} position={[x, H - 0.95, z]}>
            {[-0.85, 0.85].map((dx) => (
              <mesh key={dx} position={[dx, 0.5, 0]}>
                <cylinderGeometry args={[0.018, 0.018, 1, 8]} />
                <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
              </mesh>
            ))}
            <mesh position={[0, 0.02, 0]} castShadow>
              <boxGeometry args={[2.6, 0.12, 0.55]} />
              <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.35} />
            </mesh>
            <mesh position={[0, -0.055, 0]}>
              <boxGeometry args={[2.42, 0.04, 0.42]} />
              <meshStandardMaterial color="#f8fafc" emissive="#e0f2fe" emissiveIntensity={2.2} toneMapped={false} />
            </mesh>
          </group>
        )),
      )}
    </group>
  );
}

/** Ceiling fans add motion and readable silhouette detail without new assets. */
function Ventilador({ position }) {
  const aspas = useRef(null);
  useFrame((_, dt) => {
    if (aspas.current) aspas.current.rotation.y += dt * 2.1;
  });
  return (
    <group position={position}>
      <mesh position={[0, 0.34, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.68, 12]} />
        <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.4} />
      </mesh>
      <mesh castShadow>
        <cylinderGeometry args={[0.5, 0.58, 0.16, 32]} />
        <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.35} envMapIntensity={0.7} />
      </mesh>
      <mesh position={[0, -0.09, 0]}>
        <torusGeometry args={[0.46, 0.028, 10, 36]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.25} />
      </mesh>
      <group ref={aspas} position={[0, -0.1, 0]}>
        {[0, 1, 2, 3].map((i) => {
          const a = (i * Math.PI) / 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.22, 0, Math.sin(a) * 0.22]} rotation={[0.18, -a, 0]}>
              <boxGeometry args={[0.5, 0.02, 0.17]} />
              <meshStandardMaterial color="#64748b" metalness={0.65} roughness={0.4} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

/** Overhead HVAC ducts with joint rings and vents. */
function Ductos() {
  const largo = ANCHO - 1.6;
  return (
    <group position={[0, H - 0.55, 0]}>
      {[-4.4, 4.4].map((z) => (
        <group key={z} position={[0, 0, z]}>
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.42, 0.42, largo, 24]} />
            <meshStandardMaterial color="#5b6b80" metalness={0.78} roughness={0.38} envMapIntensity={0.65} />
          </mesh>
          {Array.from({ length: 9 }, (_, i) => (
            <mesh key={i} position={[-largo / 2 + 0.8 + i * ((largo - 1.2) / 8), 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <torusGeometry args={[0.44, 0.035, 8, 24]} />
              <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.35} />
            </mesh>
          ))}
          {[-12, -4, 4, 12].map((x) => (
            <mesh key={x} position={[x, -0.46, 0]}>
              <boxGeometry args={[1.3, 0.06, 0.5]} />
              <meshStandardMaterial color="#0f172a" metalness={0.5} roughness={0.5} />
            </mesh>
          ))}
          {[-15, 0, 15].map((x) => (
            <mesh key={`s${x}`} position={[x, 0.5, 0]}>
              <cylinderGeometry args={[0.02, 0.02, 0.55, 8]} />
              <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

/** Wall-mounted fire extinguishers near the structural pilasters. */
function Extintores() {
  return (
    <group>
      {[-12, 0, 12].map((x) => (
        <group key={x} position={[x, 0.72, LIMITES.minZ + 0.36]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.1, 0.1, 0.46, 20]} />
            <meshStandardMaterial color="#b91c1c" roughness={0.42} metalness={0.25} />
          </mesh>
          <mesh position={[0, 0.27, 0]}>
            <cylinderGeometry args={[0.035, 0.045, 0.1, 12]} />
            <meshStandardMaterial color="#111827" metalness={0.6} roughness={0.4} />
          </mesh>
          <mesh position={[0.07, 0.2, 0]}>
            <boxGeometry args={[0.16, 0.025, 0.035]} />
            <meshStandardMaterial color="#0f172a" metalness={0.5} roughness={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Color point lights: the preset decides how many (most expensive part of the forward renderer). */
const ORDEN_LUCES = [0, 4, 2, 6, 1, 5, 3, 7];

function LuzEstacion({ indice }) {
  const e = ESTACIONES[indice];
  const nivel = obtenerNivel(e.nivel);
  const abierta = useJuego((s) => nivelDesbloqueado(e.nivel, s.completados));
  return (
    <pointLight
      position={[e.x, 3, e.zPad]}
      color={nivel.estacion.color}
      intensity={abierta ? 16 : 3}
      distance={11}
      decay={2}
    />
  );
}

export function Luces({ preset }) {
  const n = preset.luces;
  const indices = ORDEN_LUCES.slice(0, Math.min(n, 8));
  const sombra = preset.sombras;
  return (
    <>
      <color attach="background" args={['#060a13']} />
      <fog attach="fog" args={['#060a13', 26, 78]} />
      <ambientLight intensity={0.24} color="#c7d2fe" />
      <hemisphereLight args={['#bae6fd', '#0b1220', 0.42]} />
      <directionalLight
        position={[9, 15, 7]}
        intensity={2.15}
        color="#e8f4ff"
        castShadow={sombra}
        shadow-mapSize={[preset.mapaSombra, preset.mapaSombra]}
        shadow-camera-left={-24}
        shadow-camera-right={24}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
        shadow-camera-near={1}
        shadow-camera-far={44}
        shadow-bias={-0.0003}
        shadow-normalBias={0.018}
        shadow-radius={4}
      />
      <directionalLight position={[-10, 8, -9]} intensity={0.65} color="#93c5fd" />
      {indices.map((i) => (
        <LuzEstacion key={i} indice={i} />
      ))}
      {n > 8 && <pointLight position={[MESA.x, 2.6, MESA.z]} color="#fde68a" intensity={12} distance={9} decay={2} />}
    </>
  );
}

export default function Almacen() {
  return (
    <group>
      <Piso />
      <Paredes />
      <Techo />
      <Ductos />
      <Lamparas />
      <Ventilador position={[-10, H - 0.95, 0]} />
      <Ventilador position={[10, H - 0.95, 0]} />
      <Extintores />
    </group>
  );
}
