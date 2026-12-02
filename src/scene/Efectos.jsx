/**
 * Lightweight post-processing chain: HDR bloom for emissive LEDs/screens plus SMAA.
 * Built on three's own examples so no extra dependency is required.
 * Tone mapping and color-space conversion happen in OutputPass, preserving ACES.
 */
import { useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Vector2 } from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { SMAAPass } from 'three/examples/jsm/postprocessing/SMAAPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

export default function Efectos({ intensidad = 0.42, radio = 0.55, umbral = 1 } = {}) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const dpr = useThree((s) => s.viewport.dpr);

  const composer = useMemo(() => {
    const c = new EffectComposer(gl);
    c.addPass(new RenderPass(scene, camera));
    c.addPass(new UnrealBloomPass(new Vector2(size.width / 2, size.height / 2), intensidad, radio, umbral));
    c.addPass(new OutputPass());
    c.addPass(new SMAAPass(size.width, size.height));
    return c;
  }, [gl, scene, camera, intensidad, radio, umbral]);

  useEffect(() => {
    composer.setPixelRatio(dpr || gl.getPixelRatio());
    composer.setSize(size.width, size.height);
  }, [composer, size.width, size.height, dpr, gl]);

  useEffect(() => () => composer.dispose(), [composer]);

  // Positive priority disables R3F's automatic render: the composer owns the frame.
  useFrame(() => composer.render(), 1);

  return null;
}
