/**
 * NIVEL 2 — Trabajo Práctico en 3D: montaje de equipos en rack de 19".
 * Escena propia con react-three-fiber: un gabinete con tres bahías vacías y una
 * bandeja con cinco equipos. Cada caso pide un dispositivo; al elegir el correcto
 * se desliza hasta la bahía, se atornilla y enciende sus LEDs verdes.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, RoundedBox } from '@react-three/drei';
import { Vector3 } from 'three';
import { audio } from '../audio/AudioEngine.js';
import { crearTexturaEtiqueta } from '../scene/texturas.js';
import { Chip } from '../ui/comunes.jsx';
import { Etiqueta3D, ZonaClic } from './tres.jsx';

const DISPOSITIVOS = [
  { id: 'repetidor', nombre: 'Repetidor', capa: 'Capa 1 · Física', color: '#22d3ee' },
  { id: 'hub', nombre: 'Hub', capa: 'Capa 1 · Física', color: '#38bdf8' },
  { id: 'switch', nombre: 'Switch', capa: 'Capa 2 · Enlace', color: '#fbbf24' },
  { id: 'router', nombre: 'Router', capa: 'Capa 3 · Red', color: '#f472b6' },
  { id: 'gateway', nombre: 'Gateway', capa: 'Superiores', color: '#a78bfa' },
];

const CASOS = [
  { necesita: 'repetidor', titulo: 'Caso 1 · Señal débil a 100 m', texto: 'La señal del cable se debilita a los 100 metros; hay que regenerarla en Capa 1.', pista: 'Trabaja en la capa física y regenera la señal.' },
  { necesita: 'switch', titulo: 'Caso 2 · LAN sin colisiones', texto: 'Conectar 15 PCs de una oficina (LAN) evitando colisiones de tráfico.', pista: 'Conmuta las tramas por dirección MAC en Capa 2.' },
  { necesita: 'router', titulo: 'Caso 3 · Unir dos sucursales', texto: 'Conectar nuestra red local con otra sucursal usando direcciones IP.', pista: 'Trabaja en Capa 3 y decide rutas por IP.' },
];

const RACK = { y: 0.55, z: -1.0 };
const SLOT_LOCAL_Y = [0.42, 0.05, -0.32];
const BAHIAS = SLOT_LOCAL_Y.map((y) => [0, RACK.y + y, RACK.z + 0.25]);
const BANDEJA = DISPOSITIVOS.map((_, i) => [-1.0 + i * 0.5, -0.34, 0.92]);
const TMP = new Vector3();

const porId = (id) => DISPOSITIVOS.find((d) => d.id === id);

/* ------------------------------------------------------------------ helpers */

function Enfoque({ objetivo = [0, 0.55, -0.3] }) {
  const { camera } = useThree();
  useEffect(() => {
    camera.lookAt(objetivo[0], objetivo[1], objetivo[2]);
    camera.updateProjectionMatrix();
  }, [camera, objetivo]);
  return null;
}

function Entorno() {
  return (
    <Environment resolution={128} frames={1}>
      <Lightformer form="rect" intensity={2.4} color="#dbeafe" position={[0, 5, 3]} scale={[7, 4, 1]} rotation={[Math.PI / 2, 0, 0]} />
      <Lightformer form="rect" intensity={1.6} color="#67e8f9" position={[-5, 2, 1]} scale={[3, 3, 1]} rotation={[0, Math.PI / 3, 0]} />
      <Lightformer form="rect" intensity={1.2} color="#fbbf24" position={[5, 2, 1]} scale={[3, 3, 1]} rotation={[0, -Math.PI / 3, 0]} />
    </Environment>
  );
}

function Led3D({ position, color = '#34d399', on = false }) {
  return (
    <mesh position={position}>
      <sphereGeometry args={[0.016, 12, 12]} />
      <meshStandardMaterial color={on ? color : '#1f2937'} emissive={on ? color : '#000000'} emissiveIntensity={on ? 2.8 : 0} metalness={0.2} roughness={0.4} />
    </mesh>
  );
}

/** Equipo físico: caja etiquetada que se desliza de la bandeja a la bahía. */
function Equipo({ datos, casa, destino, montado, sacudiendo, clickable, onElegir }) {
  const gl = useThree((s) => s.gl);
  const ref = useRef();
  const [hover, setHover] = useState(false);
  const etiqueta = useMemo(() => crearTexturaEtiqueta(datos.nombre.toUpperCase(), datos.color), [datos]);
  useEffect(() => () => etiqueta.dispose(), [etiqueta]);

  useFrame((state, dt) => {
    const g = ref.current;
    if (!g) return;
    const k = 1 - Math.exp(-7 * dt);
    g.position.lerp(TMP.set(destino[0], destino[1], destino[2]), k);
    g.rotation.z = (1 - k) * g.rotation.z;
    const escala = hover && clickable ? 1.08 : 1;
    g.scale.setScalar(g.scale.x + (escala - g.scale.x) * k);
    if (sacudiendo) {
      const t = state.clock.elapsedTime;
      g.position.x += Math.sin(t * 48) * 0.035;
    }
  });

  const colorCaja = montado ? '#123524' : datos.color;
  return (
    <group
      ref={ref}
      position={casa}
      onClick={(e) => {
        e.stopPropagation();
        if (clickable) onElegir(datos);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        if (!clickable) return;
        setHover(true);
        gl.domElement.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHover(false);
        gl.domElement.style.cursor = 'default';
      }}
    >
      <ZonaClic args={[0.46, 0.4, 0.45]} position={[0, 0.05, 0]} />
      <RoundedBox args={[0.36, 0.16, 0.28]} radius={0.02} smoothness={3} castShadow receiveShadow>
        <meshStandardMaterial
          color={colorCaja}
          emissive={montado ? '#059669' : hover ? datos.color : '#000000'}
          emissiveIntensity={montado ? 0.5 : hover ? 0.35 : 0}
          metalness={0.55}
          roughness={0.35}
        />
      </RoundedBox>
      {/* frente */}
      <mesh position={[0, 0, 0.141]}>
        <planeGeometry args={[0.32, 0.1]} />
        <meshBasicMaterial map={etiqueta} toneMapped={false} />
      </mesh>
      {/* LEDs frontales */}
      <Led3D position={[-0.13, -0.045, 0.142]} color="#34d399" on={montado} />
      <Led3D position={[-0.09, -0.045, 0.142]} color="#34d399" on={montado} />
    </group>
  );
}

/** Gabinete de 19" con tres bahías, rieles y tornillos. */
function Rack({ ocupadas, activo = 3 }) {
  const texto = useMemo(() => crearTexturaEtiqueta('RACK 19"', '#fbbf24'), []);
  useEffect(() => () => texto.dispose(), [texto]);
  return (
    <group position={[0, RACK.y, RACK.z]}>
      {/* rieles laterales */}
      {[-0.9, 0.9].map((x) => (
        <RoundedBox key={x} args={[0.1, 1.75, 0.5]} radius={0.02} smoothness={3} position={[x, 0, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.35} />
        </RoundedBox>
      ))}
      {/* tapa superior e inferior */}
      {[0.88, -0.88].map((y) => (
        <RoundedBox key={y} args={[1.9, 0.1, 0.52]} radius={0.02} smoothness={3} position={[0, y, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
        </RoundedBox>
      ))}
      {/* fondo */}
      <mesh position={[0, 0, -0.25]} receiveShadow>
        <planeGeometry args={[1.8, 1.76]} />
        <meshStandardMaterial color="#0b1220" metalness={0.3} roughness={0.8} />
      </mesh>
      {/* bahías */}
      {SLOT_LOCAL_Y.map((y, i) => (
        <group key={i} position={[0, y, 0.22]}>
          <mesh receiveShadow>
            <planeGeometry args={[1.68, 0.34]} />
            <meshStandardMaterial
              color={ocupadas[i] ? '#0f2a1e' : '#050b15'}
              emissive={!ocupadas[i] && i === activo ? '#fbbf24' : '#000000'}
              emissiveIntensity={!ocupadas[i] && i === activo ? 0.5 : 0}
              metalness={0.3}
              roughness={0.9}
            />
          </mesh>
          <Etiqueta3D texto={`U${i + 1}`} color={i === activo && !ocupadas[i] ? '#fbbf24' : '#64748b'} ancho={0.22} alto={0.12} position={[-0.76, 0, 0.02]} />
          {/* tornillos de montaje */}
          {[-0.8, 0.8].flatMap((x) => [0.13, -0.13].map((dy) => (
            <mesh key={`${x}-${dy}`} position={[x, dy, 0.01]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.018, 0.018, 0.02, 10]} />
              <meshStandardMaterial color={ocupadas[i] ? '#34d399' : '#64748b'} metalness={0.8} roughness={0.3} />
            </mesh>
          )))}
        </group>
      ))}
      {/* cartel */}
      <mesh position={[0, 0.95, 0.26]}>
        <planeGeometry args={[0.5, 0.13]} />
        <meshBasicMaterial map={texto} toneMapped={false} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------- escena */

function Escena2({ montados, onElegir, sacudiendo }) {
  const ocupadas = [0, 1, 2].map((i) => !!montados[i]);
  return (
    <>
      <color attach="background" args={['#060a13']} />
      <fog attach="fog" args={['#060a13', 8, 22]} />
      <Enfoque objetivo={[0, 0.5, -0.3]} />
      <Entorno />
      <ambientLight intensity={0.55} color="#c7d2fe" />
      <hemisphereLight args={['#bae6fd', '#0b1220', 0.5]} />
      <directionalLight position={[3, 6, 4]} intensity={2.1} color="#e8f4ff" castShadow shadow-mapSize={[1024, 1024]} shadow-camera-far={20} />
      <pointLight position={[0.4, 1.6, 1.4]} intensity={8} distance={6} color="#22d3ee" />

      {/* piso */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.95, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#0a1322" roughness={0.7} metalness={0.35} />
      </mesh>

      <Rack ocupadas={ocupadas} activo={montados.length} />

      {/* bandeja de equipos */}
      <RoundedBox args={[2.7, 0.06, 0.72]} radius={0.02} smoothness={3} position={[0, -0.42, 0.92]} castShadow receiveShadow>
        <meshStandardMaterial color="#1b2638" metalness={0.5} roughness={0.45} />
      </RoundedBox>

      {DISPOSITIVOS.map((d) => {
        const idx = montados.indexOf(d.id);
        const colocado = idx >= 0;
        return (
          <Equipo
            key={d.id}
            datos={d}
            casa={BANDEJA[DISPOSITIVOS.indexOf(d)]}
            destino={colocado ? BAHIAS[idx] : BANDEJA[DISPOSITIVOS.indexOf(d)]}
            montado={colocado}
            sacudiendo={sacudiendo === d.id}
            clickable={!colocado}
            onElegir={onElegir}
          />
        );
      })}

      <ContactShadows position={[0, -0.91, 0]} scale={9} resolution={1024} blur={2.6} far={3.2} opacity={0.55} color="#020617" />
    </>
  );
}

/* --------------------------------------------------------------------- HUD */

function Hud2({ caso, montados, completo, error }) {
  return (
    <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex flex-col gap-2 sm:inset-x-5 sm:top-5">
      <div className="ui-glass max-w-xl rounded-xl border border-white/10 px-3 py-2.5">
        <div className="mb-1 flex items-center gap-2 text-[9px] uppercase tracking-[0.18em] text-slate-500">
          <span>Bahías {montados}/3</span>
          <span className="h-1 w-1 rounded-full bg-slate-600" />
          <span className="text-neon-amber">MONTAJE 3D</span>
        </div>
        {completo ? (
          <p className="text-sm font-semibold text-neon-green">¡Rack completo! Repetidor, Switch y Router en línea.</p>
        ) : (
          <>
            <p className="text-xs font-bold text-slate-100">{caso.titulo}</p>
            <p className="mt-0.5 text-xs leading-snug text-slate-300">{caso.texto}</p>
            <p className="mt-1 text-[11px] leading-snug text-amber-200/90">
              <span className="font-bold">Pista: </span>{caso.pista}
            </p>
          </>
        )}
        {error && <p className="mt-1 text-[11px] font-semibold text-neon-red">{error}</p>}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {[0, 1, 2].map((i) => (
          <Chip key={i} color={i < montados ? '#34d399' : i === montados ? '#fbbf24' : '#475569'}>
            {i < montados ? '✓ Caso ' + (i + 1) : i === montados ? 'Caso ' + (i + 1) : 'Caso ' + (i + 1)}
          </Chip>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ export */

export default function Nivel2Rack({ onCompletar }) {
  const [montados, setMontados] = useState([]);
  const [error, setError] = useState(null);
  const [sacudiendo, setSacudiendo] = useState(null);
  const timer = useRef(null);

  const completo = montados.length === CASOS.length;
  const caso = CASOS[montados.length] ?? null;

  useEffect(() => () => {
    clearTimeout(timer.current);
    document.body.style.cursor = 'default';
  }, []);

  useEffect(() => {
    if (!completo) return undefined;
    const t = setTimeout(() => onCompletar(), 1500);
    return () => clearTimeout(t);
  }, [completo, onCompletar]);

  const elegir = (dispositivo) => {
    if (!caso || completo) return;
    if (dispositivo.id !== caso.necesita) {
      audio.alerta();
      setError(`No es ${dispositivo.nombre}: trabaja en ${caso.pista.toLowerCase()}`);
      setSacudiendo(dispositivo.id);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        setSacudiendo(null);
        setError(null);
      }, 1400);
      return;
    }
    audio.clicRJ45();
    setError(null);
    setMontados((prev) => (prev.includes(dispositivo.id) ? prev : [...prev, dispositivo.id]));
  };

  return (
    <div className="relative h-full w-full">
      <Canvas shadows dpr={[1, 1.75]} camera={{ position: [0, 1.2, 4.0], fov: 50, near: 0.1, far: 40 }} gl={{ antialias: true }}>
        <Escena2 montados={montados} onElegir={elegir} sacudiendo={sacudiendo} />
      </Canvas>
      <Hud2 caso={caso} montados={montados.length} completo={completo} error={error} />
    </div>
  );
}
