/**
 * Utilidades compartidas por las escenas 3D de los trabajos prácticos (TP).
 * Todo lo visual del minijuego es geometría real; el HTML queda solo para el HUD.
 */
import { useEffect, useMemo } from 'react';
import { Environment, Lightformer } from '@react-three/drei';
import { CanvasTexture, SRGBColorSpace } from 'three';
import { crearTexturaEtiqueta } from '../scene/texturas.js';

/** Piso oscuro reflectante común a todas las escenas. */
export function Piso3D({ y = -0.95, color = '#0a1322' }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]} receiveShadow>
      <planeGeometry args={[40, 40]} />
      <meshStandardMaterial color={color} roughness={0.7} metalness={0.35} />
    </mesh>
  );
}

/** Iluminación y entorno (sin red: Lightformers generados en memoria). */
export function Entorno3D({ acento = '#22d3ee', intensidad = 1 }) {
  const f = (n) => n * intensidad;
  return (
    <>
      <color attach="background" args={['#060a13']} />
      <fog attach="fog" args={['#060a13', 8, 24]} />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={f(2.3)} color="#dbeafe" position={[0, 5, 3]} scale={[7, 4, 1]} rotation={[Math.PI / 2, 0, 0]} />
        <Lightformer form="rect" intensity={f(1.4)} color={acento} position={[-5, 2, 1]} scale={[3, 3, 1]} rotation={[0, Math.PI / 3, 0]} />
        <Lightformer form="rect" intensity={f(1)} color="#fbbf24" position={[5, 2, 1]} scale={[3, 3, 1]} rotation={[0, -Math.PI / 3, 0]} />
      </Environment>
      <ambientLight intensity={f(0.55)} color="#c7d2fe" />
      <hemisphereLight args={['#bae6fd', '#0b1220', f(0.5)]} />
      <directionalLight position={[3, 6, 4]} intensity={f(2.1)} color="#e8f4ff" castShadow shadow-mapSize={[1024, 1024]} shadow-camera-far={22} />
      <pointLight position={[0.4, 1.6, 1.6]} intensity={f(7)} distance={7} color={acento} />
    </>
  );
}

/**
 * Caja invisible de interacción. Se coloca dentro de un grupo con handlers:
 * los eventos burbujean y amplían la zona clickeable sin tocar la geometría visible.
 */
export function ZonaClic({ args = [0.4, 0.4, 0.4], position = [0, 0, 0] }) {
  return (
    <mesh position={position}>
      <boxGeometry args={args} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
  );
}

/** Etiqueta plana con textura de canvas (sin descargar fuentes). */
export function Etiqueta3D({ texto, color = '#22d3ee', ancho = 0.6, alto = 0.18, ...props }) {
  const tex = useMemo(() => crearTexturaEtiqueta(texto, color), [texto, color]);
  useEffect(() => () => tex.dispose(), [tex]);
  return (
    <mesh {...props}>
      <planeGeometry args={[ancho, alto]} />
      <meshBasicMaterial map={tex} toneMapped={false} transparent />
    </mesh>
  );
}

/**
 * Pantalla con texto dinámico (dibujado en un canvas). Se actualiza cuando cambia `texto`.
 */
export function PantallaTexto({ texto, color = '#34d399', ancho = 1.2, alto = 0.6, fondo = '#02110d', fuente = 74, ...props }) {
  const { tex, ctx, canvas } = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 4;
    return { tex: t, ctx: c.getContext('2d'), canvas: c };
  }, []);

  useEffect(() => () => tex.dispose(), [tex]);

  useEffect(() => {
    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = fondo;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = color;
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, w - 12, h - 12);
    ctx.fillStyle = color;
    ctx.font = `bold ${fuente}px monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = color;
    ctx.shadowBlur = 16;
    ctx.fillText(String(texto), w / 2, h / 2, w - 40);
    ctx.shadowBlur = 0;
    tex.needsUpdate = true;
  }, [texto, color, fondo, fuente, ctx, canvas, tex]);

  return (
    <mesh {...props}>
      <planeGeometry args={[ancho, alto]} />
      <meshBasicMaterial map={tex} toneMapped={false} />
    </mesh>
  );
}

/** Cierra el TP cuando `completo` es verdadero, reutilizando la ruta de recompensa. */
export function useCierreTP(completo, onCompletar, ms = 1500) {
  useEffect(() => {
    if (!completo) return undefined;
    const t = setTimeout(() => onCompletar(), ms);
    return () => clearTimeout(t);
  }, [completo, onCompletar, ms]);
}

/** Restaura el cursor del canvas al desmontar la escena. */
export function useCursorLimpio() {
  useEffect(() => () => { document.body.style.cursor = 'default'; }, []);
}
