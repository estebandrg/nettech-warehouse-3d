/** Warehouse shell: floor, walls, roof beams, hanging lamps and global lighting. */
import { useEffect, useMemo } from 'react';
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
    const r = crearRugosidadPiso(rnd);
    r.wrapS = r.wrapT = RepeatWrapping;
    r.repeat.set(ANCHO / 8, FONDO / 8);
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
        <meshStandardMaterial map={color} roughnessMap={rugosidad} roughness={0.82} metalness={0.12} envMapIntensity={0.55} />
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

  const MaterialPared = () => <meshStandardMaterial map={tex} roughness={0.92} metalness={0.04} envMapIntensity={0.25} />;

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
      <color attach="background" args={['#070c16']} />
      <fog attach="fog" args={['#070c16', 30, 82]} />
      <ambientLight intensity={0.32} color="#c7d2fe" />
      <hemisphereLight args={['#bae6fd', '#111827', 0.5]} />
      <directionalLight
        position={[9, 15, 7]}
        intensity={1.55}
        color="#e0f2fe"
        castShadow={sombra}
        shadow-mapSize={[preset.mapaSombra, preset.mapaSombra]}
        shadow-camera-left={-24}
        shadow-camera-right={24}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
        shadow-camera-near={1}
        shadow-camera-far={44}
        shadow-bias={-0.00035}
        shadow-normalBias={0.02}
      />
      <directionalLight position={[-10, 8, -9]} intensity={0.5} color="#93c5fd" />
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
      <Lamparas />
    </group>
  );
}
