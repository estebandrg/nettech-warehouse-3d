/**
 * Procedural models for the CATALOGO tools (IDS_HERRAMIENTA) and work-table upgrades (IDS_MESA).
 * Every model sits on y = 0 (table top) and fits roughly in 0.45 m. Front faces +z.
 */

const M = ({ c, e, ei = 1, m = 0.2, r = 0.6 }) => (
  <meshStandardMaterial color={c} emissive={e ?? '#000000'} emissiveIntensity={e ? ei : 0} metalness={m} roughness={r} />
);
const Caja = ({ p, s, ...mat }) => (
  <mesh position={p} castShadow>
    <boxGeometry args={s} />
    <M {...mat} />
  </mesh>
);

/* ------------------------------------------------------------------ tools */

const HERRAMIENTAS = {
  multimetro: () => (
    <group>
      <Caja p={[0, 0.04, 0]} s={[0.22, 0.08, 0.38]} c="#facc15" />
      <Caja p={[0, 0.085, -0.1]} s={[0.15, 0.01, 0.1]} c="#052e16" e="#4ade80" ei={0.8} />
      <mesh position={[0, 0.095, 0.07]} rotation={[0, 0, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.02, 24]} />
        <M c="#111827" />
      </mesh>
      <mesh position={[0.2, 0.01, 0.1]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.008, 0.008, 0.3, 12]} />
        <M c="#ef4444" />
      </mesh>
    </group>
  ),
  'probador-lan': () => (
    <group>
      <Caja p={[-0.12, 0.03, 0]} s={[0.16, 0.06, 0.3]} c="#0ea5e9" />
      <Caja p={[0.12, 0.03, 0]} s={[0.12, 0.05, 0.2]} c="#0369a1" />
      {[0, 1, 2, 3].map((i) => (
        <Caja key={i} p={[-0.15 + i * 0.03, 0.065, -0.1]} s={[0.018, 0.012, 0.018]} c="#111" e={i % 2 ? '#4ade80' : '#ef4444'} ei={2} />
      ))}
      <Caja p={[-0.12, 0.03, 0.16]} s={[0.1, 0.04, 0.03]} c="#0f172a" />
      <Caja p={[0.12, 0.03, 0.11]} s={[0.08, 0.035, 0.03]} c="#0f172a" />
    </group>
  ),
  crimpadora: () => (
    <group rotation={[0, 0.5, 0]}>
      <Caja p={[0, 0.05, 0.05]} s={[0.08, 0.1, 0.12]} c="#475569" m={0.8} />
      <Caja p={[-0.04, 0.03, 0.2]} s={[0.04, 0.035, 0.2]} c="#dc2626" />
      <Caja p={[0.04, 0.05, 0.2]} s={[0.04, 0.035, 0.2]} c="#dc2626" />
      <Caja p={[0, 0.05, -0.07]} s={[0.1, 0.06, 0.08]} c="#94a3b8" m={0.9} />
    </group>
  ),
  'certificador-fibra': () => (
    <group>
      <Caja p={[0, 0.06, 0]} s={[0.3, 0.12, 0.2]} c="#334155" />
      <Caja p={[0, 0.125, -0.02]} s={[0.2, 0.01, 0.1]} c="#111" e="#fb923c" ei={0.9} />
      <mesh position={[0, 0.07, 0.11]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.07, 0.01, 12, 32]} />
        <M c="#fb923c" />
      </mesh>
    </group>
  ),
  'analizador-osi': () => (
    <group rotation={[0, -0.3, 0]}>
      <Caja p={[0, 0.03, 0]} s={[0.22, 0.06, 0.34]} c="#1e293b" />
      {[0, 1, 2, 3, 4, 5, 12].map((i) => (
        <Caja key={i} p={[0, 0.065, -0.13 + i * 0.04]} s={[0.17, 0.01, 0.028]} c="#0f172a" e={`hsl(${i * 45},90%,55%)`} ei={1.2} />
      ))}
    </group>
  ),
  'monitor-tcpip': () => (
    <group>
      <Caja p={[0, 0.02, 0]} s={[0.3, 0.04, 0.22]} c="#1e293b" />
      {[0, 1, 2, 3].map((i) => (
        <Caja key={i} p={[0, 0.045, -0.075 + i * 0.05]} s={[0.26 - i * 0.03, 0.008, 0.03]} c="#020617" e="#60a5fa" ei={1} />
      ))}
    </group>
  ),
  'consola-terminal': () => (
    <group>
      <Caja p={[0, 0.015, 0.05]} s={[0.34, 0.03, 0.22]} c="#1f2937" />
      <group position={[0, 0.03, -0.06]} rotation={[-0.35, 0, 0]}>
        <Caja p={[0, 0.1, 0]} s={[0.34, 0.2, 0.02]} c="#111827" />
        <Caja p={[0, 0.1, 0.012]} s={[0.3, 0.17, 0.004]} c="#001a00" e="#fb923c" ei={0.8} />
      </group>
    </group>
  ),
  'maletin-senior': () => (
    <group>
      <Caja p={[0, 0.09, 0]} s={[0.44, 0.18, 0.3]} c="#7c2d12" r={0.5} />
      <Caja p={[0, 0.205, 0]} s={[0.14, 0.04, 0.02]} c="#a8a29e" m={0.8} />
      <Caja p={[-0.12, 0.1, 0.152]} s={[0.05, 0.04, 0.01]} c="#fbbf24" m={0.9} />
      <Caja p={[0.12, 0.1, 0.152]} s={[0.05, 0.04, 0.01]} c="#fbbf24" m={0.9} />
      <Caja p={[0, 0.17, 0.152]} s={[0.1, 0.03, 0.01]} c="#f87171" e="#f87171" ei={0.6} />
    </group>
  ),
};

/* ---------------------------------------------------------------- upgrades */

const Monitor = ({ ei = 0.9, color = '#38bdf8' }) => (
  <group>
    <Caja p={[0, 0.015, 0]} s={[0.22, 0.03, 0.16]} c="#1e293b" />
    <Caja p={[0, 0.12, 0]} s={[0.04, 0.2, 0.03]} c="#1e293b" />
    <Caja p={[0, 0.3, 0]} s={[0.52, 0.3, 0.03]} c="#0f172a" />
    <Caja p={[0, 0.3, 0.018]} s={[0.48, 0.26, 0.004]} c="#020617" e={color} ei={ei} />
  </group>
);

const MEJORAS = {
  monitor: () => <Monitor />,
  'segundo-monitor': () => <Monitor color="#a78bfa" />,
  lampara: () => (
    <group>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.1, 0.12, 0.04, 24]} />
        <M c="#1e293b" />
      </mesh>
      <Caja p={[0, 0.2, 0]} s={[0.025, 0.4, 0.025]} c="#94a3b8" m={0.8} />
      <group position={[0, 0.4, 0]} rotation={[0, 0, -0.9]}>
        <Caja p={[0.15, 0, 0]} s={[0.3, 0.025, 0.025]} c="#94a3b8" m={0.8} />
        <mesh position={[0.3, -0.04, 0]}>
          <coneGeometry args={[0.07, 0.1, 24, 1, true]} />
          <M c="#fbbf24" e="#fde68a" ei={1.5} />
        </mesh>
      </group>
    </group>
  ),
  organizador: () => (
    <group>
      <Caja p={[0, 0.06, 0]} s={[0.4, 0.12, 0.2]} c="#0f766e" />
      {[-0.13, 0, 0.13].map((x, i) => (
        <Caja key={i} p={[x, 0.125, 0.0]} s={[0.1, 0.012, 0.16]} c="#020617" />
      ))}
      {[-0.13, 0, 0.13].map((x, i) => (
        <mesh key={i} position={[x, 0.17, 0]} rotation={[0, 0, 0.1 * (i - 1)]}>
          <cylinderGeometry args={[0.012, 0.012, 0.12, 12]} />
          <M c={['#ef4444', '#3b82f6', '#facc15'][i]} />
        </mesh>
      ))}
    </group>
  ),
  bobinas: () => (
    <group>
      {[[-0.1, '#f97316'], [0.12, '#22d3ee']].map(([x, c]) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.07, 0]}>
            <cylinderGeometry args={[0.1, 0.1, 0.14, 24]} />
            <M c={c} />
          </mesh>
          <mesh position={[0, 0.07, 0]}>
            <cylinderGeometry args={[0.115, 0.115, 0.02, 24]} />
            <M c="#78350f" />
          </mesh>
        </group>
      ))}
    </group>
  ),
  'router-mesa': () => (
    <group>
      <Caja p={[0, 0.025, 0]} s={[0.36, 0.05, 0.22]} c="#0f172a" />
      {[-0.1, 0, 0.1].map((x) => (
        <mesh key={x} position={[x, 0.17, -0.08]}>
          <cylinderGeometry args={[0.008, 0.008, 0.25, 12]} />
          <M c="#111827" />
        </mesh>
      ))}
      {[0, 1, 2, 3].map((i) => (
        <Caja key={i} p={[-0.1 + i * 0.07, 0.03, 0.112]} s={[0.02, 0.012, 0.004]} c="#111" e={i === 3 ? '#fbbf24' : '#4ade80'} ei={2} />
      ))}
    </group>
  ),
  'teclado-led': () => (
    <group>
      <Caja p={[0, 0.012, 0]} s={[0.46, 0.024, 0.15]} c="#0f172a" />
      <Caja p={[0, 0.027, 0]} s={[0.42, 0.006, 0.11]} c="#020617" e="#a78bfa" ei={1.6} />
    </group>
  ),
  trofeo: () => (
    <group>
      <Caja p={[0, 0.03, 0]} s={[0.16, 0.06, 0.16]} c="#1c1917" />
      <mesh position={[0, 0.14, 0]}>
        <cylinderGeometry args={[0.012, 0.03, 0.14, 16]} />
        <M c="#facc15" m={0.9} r={0.25} />
      </mesh>
      <mesh position={[0, 0.27, 0]}>
        <cylinderGeometry args={[0.08, 0.035, 0.12, 24, 1, true]} />
        <M c="#facc15" m={0.9} r={0.25} e="#a16207" ei={0.4} />
      </mesh>
    </group>
  ),
};

export const ModeloHerramienta = ({ id }) => {
  const F = HERRAMIENTAS[id];
  return F ? <F /> : null;
};
export const ModeloMesa = ({ id }) => {
  const F = MEJORAS[id];
  return F ? <F /> : null;
};
