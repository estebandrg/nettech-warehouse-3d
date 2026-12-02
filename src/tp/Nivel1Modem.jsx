/**
 * NIVEL 1 — Trabajo Práctico en 3D: instalación de módem y filtro.
 * Escena propia con react-three-fiber: roseta de pared, microfiltro, teléfono,
 * módem con LEDs y osciloscopio sobre un banco de trabajo. Los cables RJ-11 se
 * conectan haciendo clic sobre ellos en 3D y la banda vocal se ajusta con un
 * deslizador físico sobre el banco.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, RoundedBox } from '@react-three/drei';
import { CanvasTexture, CatmullRomCurve3, SRGBColorSpace, TubeGeometry, Vector3 } from 'three';
import { audio } from '../audio/AudioEngine.js';
import { crearTexturaEtiqueta } from '../scene/texturas.js';
import { Chip } from '../ui/comunes.jsx';

const BANDA_MIN = 300;
const BANDA_MAX = 3000;
const FREC_MAX = 4000;
const TRACK = 1.3; // longitud del deslizador en metros
const GRUPO_X = 0;

const CABLES = [
  {
    id: 'pared-filtro',
    nombre: 'Roseta → Microfiltro',
    a: [-1.96, 0.9, -1.36],
    b: [-1.15, 0.14, -0.42],
    sag: 0.45,
  },
  {
    id: 'filtro-telefono',
    nombre: 'Microfiltro → Teléfono',
    a: [-0.63, 0.11, -0.42],
    b: [0.2, 0.06, -0.2],
    sag: 0.16,
  },
  {
    id: 'filtro-modem',
    nombre: 'Microfiltro → Módem',
    a: [-0.63, 0.19, -0.58],
    b: [1.44, 0.11, -0.5],
    sag: 0.12,
  },
];

/* ------------------------------------------------------------------ helpers */

function Enfoque({ objetivo = [0, 0.5, -0.1] }) {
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
      <Lightformer form="rect" intensity={2.6} color="#dbeafe" position={[0, 4, 2]} scale={[6, 3, 1]} rotation={[Math.PI / 2, 0, 0]} />
      <Lightformer form="rect" intensity={1.4} color="#7dd3fc" position={[-4, 2, 1]} scale={[3, 2, 1]} rotation={[0, Math.PI / 3, 0]} />
      <Lightformer form="rect" intensity={1.1} color="#fbbf24" position={[4, 2, 1]} scale={[3, 2, 1]} rotation={[0, -Math.PI / 3, 0]} />
    </Environment>
  );
}

function Led3D({ position, color = '#34d399', on = false }) {
  return (
    <mesh position={position}>
      <sphereGeometry args={[0.017, 12, 12]} />
      <meshStandardMaterial color={on ? color : '#1f2937'} emissive={on ? color : '#000000'} emissiveIntensity={on ? 2.6 : 0} metalness={0.2} roughness={0.4} />
    </mesh>
  );
}

/** Cable físico entre dos puntos; opacidad y color cambian al conectarse. */
function Cable({ cable, conectado, onClick }) {
  const gl = useThree((s) => s.gl);
  const curva = useMemo(() => {
    const [ax, ay, az] = cable.a;
    const [bx, by, bz] = cable.b;
    const p0 = new Vector3(ax, ay, az);
    const p1 = new Vector3((ax + bx) / 2, Math.min(ay, by) - cable.sag, (az + bz) / 2);
    const p2 = new Vector3(bx, by, bz);
    return new CatmullRomCurve3([p0, p1, p2]);
  }, [cable]);
  const geo = useMemo(() => new TubeGeometry(curva, 28, 0.024, 8, false), [curva]);
  // Volumen de clic bastante más generoso que el cable visible: el cable real es
  // fino y a esta distancia cuesta acertarle con el puntero.
  const hitGeo = useMemo(() => new TubeGeometry(curva, 24, 0.14, 8, false), [curva]);
  useEffect(() => () => { geo.dispose(); hitGeo.dispose(); }, [geo, hitGeo]);
  return (
    <group
      onClick={(e) => {
        if (conectado) return;
        e.stopPropagation();
        onClick();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        if (!conectado) gl.domElement.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        gl.domElement.style.cursor = 'default';
      }}
    >
      <mesh geometry={geo} castShadow>
        <meshStandardMaterial
          color={conectado ? '#34d399' : '#64748b'}
          emissive={conectado ? '#059669' : '#000000'}
          emissiveIntensity={conectado ? 1.4 : 0}
          roughness={0.5}
          metalness={0.3}
          transparent
          opacity={conectado ? 1 : 0.55}
        />
      </mesh>
      {/* Volumen de clic a lo largo del cable. */}
      <mesh geometry={hitGeo}>
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      {/* Volumen extra en cada conector, donde el tubo queda abierto. */}
      {[cable.a, cable.b].map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.18, 12, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

/** Pantalla del osciloscopio: onda con ruido que se limpia dentro de la banda. */
function PantallaOnda({ enBanda, frecuencia }) {
  const datos = useRef({ enBanda, frecuencia });
  datos.current = { enBanda, frecuencia };
  const t = useRef(0);
  const { textura, ctx, canvas } = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const tex = new CanvasTexture(c);
    tex.colorSpace = SRGBColorSpace;
    tex.anisotropy = 4;
    return { textura: tex, ctx: c.getContext('2d'), canvas: c };
  }, []);
  useEffect(() => () => textura.dispose(), [textura]);

  useFrame((_, dt) => {
    const { enBanda: dentro, frecuencia: f } = datos.current;
    const w = canvas.width;
    const h = canvas.height;
    const alto = h / 2;
    ctx.fillStyle = '#02110d';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(34,211,238,0.16)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= w; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y <= h; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(148,163,184,0.22)';
    ctx.beginPath();
    ctx.moveTo(0, alto);
    ctx.lineTo(w, alto);
    ctx.stroke();

    const ciclos = 1.5 + (f / FREC_MAX) * 4;
    const ruido = dentro ? 0 : 8;
    t.current += dt * 4;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 2) {
      const fase = (x / w) * Math.PI * 2 * ciclos + t.current;
      const y = alto - Math.sin(fase) * alto * 0.62 + (Math.random() - 0.5) * ruido;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = dentro ? '#34d399' : '#22d3ee';
    ctx.lineWidth = 3;
    ctx.shadowColor = ctx.strokeStyle;
    ctx.shadowBlur = 12;
    ctx.stroke();
    ctx.shadowBlur = 0;
    textura.needsUpdate = true;
  });

  return (
    <mesh position={[0, 0, 0.161]}>
      <planeGeometry args={[0.62, 0.28]} />
      <meshBasicMaterial map={textura} toneMapped={false} />
    </mesh>
  );
}

/** Deslizador físico de frecuencia sobre el banco. */
function Deslizador({ frecuencia, setFrecuencia, activo, onInactivo }) {
  const gl = useThree((s) => s.gl);
  const arrastrando = useRef(false);
  const aplicar = (xMundo) => {
    if (!activo) return;
    const local = (xMundo - GRUPO_X + TRACK / 2) / TRACK;
    const f = Math.round(Math.min(1, Math.max(0, local)) * FREC_MAX / 10) * 10;
    setFrecuencia(f);
  };
  const xHandle = -TRACK / 2 + (frecuencia / FREC_MAX) * TRACK;
  const bandaIni = -TRACK / 2 + (BANDA_MIN / FREC_MAX) * TRACK;
  const bandaFin = -TRACK / 2 + (BANDA_MAX / FREC_MAX) * TRACK;
  return (
    <group position={[GRUPO_X, 0.02, 0.95]}>
      {/* base */}
      <RoundedBox args={[TRACK + 0.22, 0.05, 0.34]} radius={0.02} smoothness={3} position={[0, 0, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#0b1424" metalness={0.5} roughness={0.4} />
      </RoundedBox>
      {/* riel */}
      <mesh position={[0, 0.031, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[TRACK, 0.06]} />
        <meshStandardMaterial color="#1e293b" roughness={0.6} metalness={0.4} />
      </mesh>
      {/* banda vocal */}
      <mesh position={[(bandaIni + bandaFin) / 2, 0.033, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[bandaFin - bandaIni, 0.06]} />
        <meshStandardMaterial color="#34d399" emissive="#059669" emissiveIntensity={1.2} toneMapped={false} />
      </mesh>
      {/* perilla */}
      <mesh position={[xHandle, 0.06, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.05, 0.07, 20]} />
        <meshStandardMaterial color={activo ? '#22d3ee' : '#475569'} emissive={activo ? '#0891b2' : '#000000'} emissiveIntensity={activo ? 1.1 : 0} metalness={0.6} roughness={0.3} />
      </mesh>
      {/* superficie de interacción (invisible y amplia, cubre toda la base) */}
      <mesh
        position={[0, 0.16, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        onPointerDown={(e) => {
          e.stopPropagation();
          if (!activo) {
            onInactivo?.();
            return;
          }
          arrastrando.current = true;
          aplicar(e.point.x);
        }}
        onPointerMove={(e) => {
          if (!arrastrando.current) return;
          e.stopPropagation();
          aplicar(e.point.x);
        }}
        onPointerUp={(e) => {
          e.stopPropagation();
          arrastrando.current = false;
        }}
        onPointerOver={() => { gl.domElement.style.cursor = activo ? 'ew-resize' : 'pointer'; }}
        onPointerOut={() => {
          arrastrando.current = false;
          gl.domElement.style.cursor = 'default';
        }}
      >
        <planeGeometry args={[TRACK + 0.4, 0.85]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------- escena */

function Escena1({ conectados, onCable, frecuencia, setFrecuencia, todas, enBanda, modulado, onModem, onSlidingInactivo }) {
  const gl = useThree((s) => s.gl);
  const etiqueta = useMemo(() => crearTexturaEtiqueta('MICROFILTRO', '#22d3ee'), []);
  const etiquetaModem = useMemo(() => crearTexturaEtiqueta('MODEM ADSL', '#34d399'), []);
  useEffect(() => () => { etiqueta.dispose(); etiquetaModem.dispose(); }, [etiqueta, etiquetaModem]);

  return (
    <>
      <color attach="background" args={['#060a13']} />
      <fog attach="fog" args={['#060a13', 8, 22]} />
      <Enfoque objetivo={[0, 0.5, -0.1]} />
      <Entorno />
      <ambientLight intensity={0.5} color="#c7d2fe" />
      <hemisphereLight args={['#bae6fd', '#0b1220', 0.5]} />
      <directionalLight position={[3, 6, 4]} intensity={2.2} color="#e8f4ff" castShadow shadow-mapSize={[1024, 1024]} shadow-camera-far={20} />
      <pointLight position={[0.2, 1.4, 1.2]} intensity={8} distance={6} color="#22d3ee" />

      {/* piso y pared */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.9, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#0a1322" roughness={0.7} metalness={0.35} />
      </mesh>
      <mesh position={[0, 0.9, -1.55]} receiveShadow>
        <planeGeometry args={[14, 4.4]} />
        <meshStandardMaterial color="#111c30" roughness={0.9} metalness={0.1} />
      </mesh>

      {/* banco de trabajo */}
      <group>
        <RoundedBox args={[5.4, 0.1, 2.4]} radius={0.03} smoothness={4} position={[0, -0.05, 0]} castShadow receiveShadow>
          <meshPhysicalMaterial color="#5b3d18" roughness={0.42} metalness={0.08} clearcoat={0.4} clearcoatRoughness={0.4} />
        </RoundedBox>
        {[-2.4, 2.4].map((x) => (
          <mesh key={x} position={[x, -0.55, 0]} castShadow>
            <boxGeometry args={[0.16, 0.9, 1.9]} />
            <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
          </mesh>
        ))}
      </group>
      <ContactShadows position={[0, 0.001, 0]} scale={8} resolution={1024} blur={2.4} far={3} opacity={0.55} color="#020617" />

      {/* roseta de pared */}
      <group position={[-2.1, 0.95, -1.4]}>
        <RoundedBox args={[0.3, 0.42, 0.05]} radius={0.02} smoothness={3} castShadow>
          <meshStandardMaterial color="#e2e8f0" roughness={0.6} metalness={0.05} />
        </RoundedBox>
        <mesh position={[0.02, -0.03, 0.03]}>
          <boxGeometry args={[0.1, 0.12, 0.04]} />
          <meshStandardMaterial color="#0f172a" roughness={0.5} />
        </mesh>
        {[-0.11, 0.11].map((y) => (
          <mesh key={y} position={[0, y, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 0.02, 10]} />
            <meshStandardMaterial color="#64748b" metalness={0.8} roughness={0.3} />
          </mesh>
        ))}
      </group>

      {/* microfiltro */}
      <group position={[-0.9, 0.13, -0.5]}>
        <RoundedBox args={[0.5, 0.24, 0.36]} radius={0.02} smoothness={3} castShadow receiveShadow>
          <meshStandardMaterial color="#e2e8f0" roughness={0.55} metalness={0.08} />
        </RoundedBox>
        <mesh position={[0, 0.045, 0.181]}>
          <planeGeometry args={[0.34, 0.12]} />
          <meshBasicMaterial map={etiqueta} toneMapped={false} />
        </mesh>
        {[[-0.25, 0.11], [0.25, 0.13], [0.25, 0.11]].map((p, i) => (
          <mesh key={i} position={[p[0], 0, 0.1]}>
            <boxGeometry args={[0.05, 0.05, 0.05]} />
            <meshStandardMaterial color="#334155" roughness={0.5} />
          </mesh>
        ))}
      </group>

      {/* teléfono */}
      <group position={[0.45, 0.06, -0.25]}>
        <RoundedBox args={[0.5, 0.12, 0.34]} radius={0.03} smoothness={3} castShadow receiveShadow>
          <meshStandardMaterial color="#111c30" roughness={0.5} metalness={0.3} />
        </RoundedBox>
        <RoundedBox args={[0.44, 0.07, 0.1]} radius={0.035} smoothness={3} position={[0, 0.09, -0.05]} castShadow>
          <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.3} />
        </RoundedBox>
        {[0, 1, 2].map((r) => [0, 1, 2].map((c) => (
          <mesh key={`${r}-${c}`} position={[-0.1 + c * 0.1, 0.065, 0.06 + r * 0.035]}>
            <boxGeometry args={[0.05, 0.012, 0.022]} />
            <meshStandardMaterial color="#28374f" roughness={0.6} />
          </mesh>
        )))}
      </group>

      {/* módem */}
      <group
        position={[1.75, 0.11, -0.55]}
        onClick={(e) => {
          e.stopPropagation();
          // El padre decide y muestra un aviso si todavía falta un paso.
          onModem();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          if (!modulado) gl.domElement.style.cursor = 'pointer';
        }}
        onPointerOut={() => { gl.domElement.style.cursor = 'default'; }}
      >
        {/* Hitbox amplia: cubre el módem completo, incluso antenas y LEDs. */}
        <mesh position={[0, 0.06, 0]}>
          <boxGeometry args={[0.98, 0.72, 0.78]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
        <RoundedBox args={[0.62, 0.2, 0.4]} radius={0.03} smoothness={3} castShadow receiveShadow>
          <meshStandardMaterial color="#243352" roughness={0.4} metalness={0.55} />
        </RoundedBox>
        <mesh position={[0, 0.03, 0.201]}>
          <planeGeometry args={[0.4, 0.1]} />
          <meshBasicMaterial map={etiquetaModem} toneMapped={false} />
        </mesh>
        {[[-0.22, 0.22], [0.22, 0.22]].map((p, i) => (
          <mesh key={i} position={[p[0], 0.16, p[1] - 0.2]}>
            <cylinderGeometry args={[0.008, 0.008, 0.28, 8]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.3} />
          </mesh>
        ))}
        <Led3D position={[-0.2, 0.02, 0.202]} color="#34d399" on />
        <Led3D position={[0, 0.02, 0.202]} color="#34d399" on={modulado} />
        <Led3D position={[0.2, 0.02, 0.202]} color="#34d399" on={modulado} />
      </group>

      {/* osciloscopio */}
      <group position={[-0.1, 0.22, 0.35]} rotation={[-0.32, 0, 0]}>
        <RoundedBox args={[0.72, 0.36, 0.3]} radius={0.03} smoothness={3} castShadow receiveShadow>
          <meshStandardMaterial color="#1b2638" roughness={0.4} metalness={0.55} />
        </RoundedBox>
        <mesh position={[0, 0, 0.151]}>
          <planeGeometry args={[0.66, 0.3]} />
          <meshStandardMaterial color="#02110d" emissive="#04140f" emissiveIntensity={0.4} />
        </mesh>
        <PantallaOnda enBanda={enBanda} frecuencia={frecuencia} />
      </group>

      {/* deslizador */}
      <Deslizador frecuencia={frecuencia} setFrecuencia={setFrecuencia} activo={todas} onInactivo={onSlidingInactivo} />

      {/* cables */}
      {CABLES.map((c) => (
        <Cable key={c.id} cable={c} conectado={!!conectados[c.id]} onClick={() => onCable(c)} />
      ))}
    </>
  );
}

/* --------------------------------------------------------------------- HUD */

function Hud1({ conectados, todas, frecuencia, enBanda, modulado, aviso }) {
  const cables = CABLES.filter((c) => conectados[c.id]).length;
  const paso = modulado ? 2 : todas && enBanda ? 2 : todas ? 1 : 0;
  const instruccion = modulado
    ? '¡Módem modulando la señal! Nivel completado.'
    : !todas
      ? 'Hacé clic sobre los 3 cables RJ-11 del banco para conectarlos.'
      : !enBanda
        ? 'Arrastrá el deslizador del banco hasta la zona verde (300–3000 Hz).'
        : 'Hacé clic sobre el módem para modular la señal.';
  return (
    <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex flex-wrap items-start justify-between gap-2 sm:inset-x-5 sm:top-5">
      <div className="ui-glass max-w-md rounded-xl border border-white/10 px-3 py-2.5">
        <div className="mb-1 flex items-center gap-2 text-[9px] uppercase tracking-[0.18em] text-slate-500">
          <span>Paso {Math.min(paso + 1, 3)}/3</span>
          <span className="h-1 w-1 rounded-full bg-slate-600" />
          <span className="text-neon-cyan">INSTALACIÓN 3D</span>
        </div>
        <p className="text-xs leading-snug text-slate-200">{instruccion}</p>
        {aviso && <p className="mt-1 text-[11px] font-semibold text-neon-amber">{aviso}</p>}
        <div className="mt-1.5 flex flex-wrap items-center gap-2 font-mono text-[10px] text-slate-500">
          <span>Cables {cables}/3</span>
          <span className="h-1 w-1 rounded-full bg-slate-600" />
          <span className={enBanda ? 'text-neon-green' : 'text-neon-amber'}>{frecuencia} Hz</span>
          <Chip color={enBanda ? '#34d399' : '#fbbf24'}>{enBanda ? 'Banda vocal' : 'Fuera de banda'}</Chip>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ export */

export default function Nivel1Modem({ onCompletar }) {
  const [conectados, setConectados] = useState({});
  const [frecuencia, setFrecuencia] = useState(3850);
  const [modulado, setModulado] = useState(false);
  const [aviso, setAviso] = useState(null);

  const todas = CABLES.every((c) => conectados[c.id]);
  const enBanda = frecuencia >= BANDA_MIN && frecuencia <= BANDA_MAX;

  useEffect(() => () => { document.body.style.cursor = 'default'; }, []);

  useEffect(() => {
    if (!modulado) return undefined;
    const t = setTimeout(() => onCompletar(), 1600);
    return () => clearTimeout(t);
  }, [modulado, onCompletar]);

  // Cuando se cumplen las condiciones, el aviso deja de tener sentido.
  useEffect(() => {
    if (todas && enBanda) setAviso(null);
  }, [todas, enBanda]);

  const conectar = (c) => {
    audio.clicRJ45();
    setConectados((x) => ({ ...x, [c.id]: true }));
  };

  const intentarModem = () => {
    if (modulado) return;
    if (!todas) {
      audio.alerta();
      setAviso('Antes de modular, conectá los 3 cables RJ-11 del banco.');
      return;
    }
    if (!enBanda) {
      audio.alerta();
      setAviso('Ajustá el deslizador a la banda vocal (300–3000 Hz) antes de modular.');
      return;
    }
    audio.notificacion();
    setAviso(null);
    setModulado(true);
  };

  const intentarDeslizador = () => {
    if (todas) return;
    audio.alerta();
    setAviso('El deslizador se habilita cuando los 3 cables están conectados.');
  };

  return (
    <div className="relative h-full w-full">
      <Canvas shadows dpr={[1, 1.75]} camera={{ position: [0, 1.5, 3.7], fov: 48, near: 0.1, far: 40 }} gl={{ antialias: true }}>
        <Escena1
          conectados={conectados}
          onCable={conectar}
          frecuencia={frecuencia}
          setFrecuencia={setFrecuencia}
          todas={todas}
          enBanda={enBanda}
          modulado={modulado}
          onModem={intentarModem}
          onSlidingInactivo={intentarDeslizador}
        />
      </Canvas>
      <Hud1 conectados={conectados} todas={todas} frecuencia={frecuencia} enBanda={enBanda} modulado={modulado} aviso={aviso} />
    </div>
  );
}
