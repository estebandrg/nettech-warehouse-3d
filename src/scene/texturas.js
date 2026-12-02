/** Procedural canvas textures (concrete, signs, screens, plates). No external assets. */
import { CanvasTexture, SRGBColorSpace } from 'three';

function lienzo(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return { c, ctx: c.getContext('2d') };
}

function finalizar(c, { srgb = true, aniso = 8 } = {}) {
  const t = new CanvasTexture(c);
  if (srgb) t.colorSpace = SRGBColorSpace;
  t.anisotropy = aniso;
  return t;
}

function partirLineas(ctx, texto, anchoMax) {
  const palabras = texto.split(' ');
  const lineas = [];
  let actual = '';
  for (const p of palabras) {
    const prueba = actual ? `${actual} ${p}` : p;
    if (ctx.measureText(prueba).width > anchoMax && actual) {
      lineas.push(actual);
      actual = p;
    } else actual = prueba;
  }
  if (actual) lineas.push(actual);
  return lineas;
}

function rejilla(ctx, w, h, paso) {
  ctx.save();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.05)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= w; x += paso) {
    ctx.beginPath();
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, h);
    ctx.stroke();
  }
  for (let y = 0; y <= h; y += paso) {
    ctx.beginPath();
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(w, y + 0.5);
    ctx.stroke();
  }
  ctx.restore();
}

/** Station sign: level number + name. Locked signs are dimmed and show "BLOQUEADA". */
export function crearTexturaCartel({ texto, color, nivel, bloqueada, completada }) {
  const { c, ctx } = lienzo(1024, 256);
  const grad = ctx.createLinearGradient(0, 0, 1024, 256);
  grad.addColorStop(0, '#0a1322');
  grad.addColorStop(0.55, '#0d1728');
  grad.addColorStop(1, '#060b14');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 256);

  ctx.strokeStyle = bloqueada ? '#334155' : color;
  ctx.lineWidth = 8;
  ctx.strokeRect(7, 7, 1010, 242);

  const acento = bloqueada ? '#1e293b' : color;
  const acentoGrad = ctx.createLinearGradient(24, 24, 174, 232);
  acentoGrad.addColorStop(0, acento);
  acentoGrad.addColorStop(1, bloqueada ? '#0f172a' : `${acento}99`);
  ctx.fillStyle = acentoGrad;
  ctx.fillRect(24, 24, 150, 208);

  ctx.fillStyle = '#05080f';
  ctx.font = 'bold 120px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(nivel), 99, 132);

  ctx.fillStyle = bloqueada ? '#64748b' : '#f8fafc';
  ctx.font = 'bold 58px monospace';
  ctx.textAlign = 'left';
  const lineas = partirLineas(ctx, texto, 780);
  const y0 = 128 - (lineas.length - 1) * 34 - (bloqueada || completada ? 14 : 0);
  lineas.slice(0, 3).forEach((l, i) => ctx.fillText(l, 205, y0 + i * 66));

  if (bloqueada || completada) {
    ctx.font = 'bold 32px monospace';
    ctx.fillStyle = bloqueada ? '#f87171' : '#34d399';
    ctx.fillText(bloqueada ? 'BLOQUEADA' : 'COMPLETADA', 205, 218);
  }

  // subtle sheen diagonals
  ctx.globalAlpha = 0.08;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  for (let i = -256; i < 1024; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 256);
    ctx.lineTo(i + 256, 0);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  return finalizar(c);
}

/** Reputation plate shown on the work table. */
export function crearTexturaPlaca({ nombre, color }) {
  const { c, ctx } = lienzo(512, 160);
  const grad = ctx.createLinearGradient(0, 0, 512, 160);
  grad.addColorStop(0, '#111827');
  grad.addColorStop(0.5, '#1c2538');
  grad.addColorStop(1, '#0b1220');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = color;
  ctx.lineWidth = 8;
  ctx.strokeRect(6, 6, 500, 148);
  ctx.fillStyle = color;
  ctx.font = 'bold 50px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(nombre, 256, 80, 470);
  ctx.globalAlpha = 0.35;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1;
  ctx.strokeRect(16, 16, 480, 128);
  ctx.globalAlpha = 1;
  return finalizar(c);
}

/** Polished concrete floor: stains, scuffs, expansion joints. */
export function crearTexturaPiso(rnd) {
  const { c, ctx } = lienzo(1024, 1024);
  const base = ctx.createLinearGradient(0, 0, 1024, 1024);
  base.addColorStop(0, '#5b6573');
  base.addColorStop(0.45, '#525c69');
  base.addColorStop(1, '#474f5c');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 1024, 1024);

  // large soft patches
  for (let i = 0; i < 26; i++) {
    const x = rnd() * 1024;
    const y = rnd() * 1024;
    const r = 60 + rnd() * 220;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const dark = rnd() > 0.45;
    g.addColorStop(0, dark ? 'rgba(30,41,59,0.14)' : 'rgba(203,213,225,0.10)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // fine aggregate speckle
  for (let i = 0; i < 5200; i++) {
    const v = 44 + Math.floor(rnd() * 70);
    ctx.fillStyle = `rgba(${v},${v + 4},${v + 12},${0.16 + rnd() * 0.3})`;
    const s = 1 + rnd() * 3;
    ctx.fillRect(rnd() * 1024, rnd() * 1024, s, s);
  }

  // oil / water stains
  for (let i = 0; i < 8; i++) {
    const x = rnd() * 1024;
    const y = rnd() * 1024;
    const r = 18 + rnd() * 55;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(15,23,42,0.24)');
    g.addColorStop(0.7, 'rgba(15,23,42,0.08)');
    g.addColorStop(1, 'rgba(15,23,42,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 1.4, r, rnd() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  // expansion joints
  ctx.strokeStyle = 'rgba(15,23,42,0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(512, 0);
  ctx.lineTo(512, 1024);
  ctx.moveTo(0, 512);
  ctx.lineTo(1024, 512);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(203,213,225,0.10)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(514, 0);
  ctx.lineTo(514, 1024);
  ctx.moveTo(0, 514);
  ctx.lineTo(1024, 514);
  ctx.stroke();

  // scuffs
  ctx.strokeStyle = 'rgba(15,23,42,0.20)';
  for (let i = 0; i < 22; i++) {
    const x = rnd() * 1024;
    const y = rnd() * 1024;
    ctx.lineWidth = 1 + rnd() * 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 20 + rnd() * 60, y + rnd() * 20, x + 40 + rnd() * 90, y + (rnd() - 0.5) * 30);
    ctx.stroke();
  }
  return finalizar(c);
}

/** Grayscale roughness map paired with the floor. Brighter = rougher. */
export function crearRugosidadPiso(rnd) {
  const { c, ctx } = lienzo(512, 512);
  ctx.fillStyle = '#c8c8c8';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 12; i++) {
    const x = rnd() * 512;
    const y = rnd() * 512;
    const r = 30 + rnd() * 120;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(90,90,90,0.5)');
    g.addColorStop(1, 'rgba(200,200,200,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  for (let i = 0; i < 2400; i++) {
    const v = 140 + Math.floor(rnd() * 90);
    ctx.fillStyle = `rgba(${v},${v},${v},0.5)`;
    ctx.fillRect(rnd() * 512, rnd() * 512, 2, 2);
  }
  return finalizar(c, { srgb: false, aniso: 4 });
}

/** Varnished workshop wood: warm grain for the work table top. */
export function crearTexturaMadera(rnd) {
  const { c, ctx } = lienzo(1024, 256);
  const base = ctx.createLinearGradient(0, 0, 1024, 256);
  base.addColorStop(0, '#8a5a18');
  base.addColorStop(0.5, '#9c6820');
  base.addColorStop(1, '#7c4f14');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 1024, 256);

  // long grain bands
  for (let i = 0; i < 260; i++) {
    const y = rnd() * 256;
    const alpha = 0.04 + rnd() * 0.12;
    ctx.strokeStyle = rnd() > 0.5 ? `rgba(63,42,16,${alpha})` : `rgba(214,166,88,${alpha * 0.7})`;
    ctx.lineWidth = 0.5 + rnd() * 2.4;
    ctx.beginPath();
    ctx.moveTo(-20, y);
    for (let x = -20; x <= 1044; x += 32) {
      ctx.lineTo(x, y + Math.sin(x * 0.012 + i * 0.7) * (1.2 + rnd() * 2.2));
    }
    ctx.stroke();
  }

  // knots
  for (let i = 0; i < 5; i++) {
    const x = rnd() * 1024;
    const y = rnd() * 256;
    const g = ctx.createRadialGradient(x, y, 2, x, y, 16 + rnd() * 14);
    g.addColorStop(0, 'rgba(48,31,12,0.55)');
    g.addColorStop(0.6, 'rgba(90,58,22,0.28)');
    g.addColorStop(1, 'rgba(150,102,40,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y, 26, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // satin sheen
  const sheen = ctx.createLinearGradient(0, 0, 0, 256);
  sheen.addColorStop(0, 'rgba(255,255,255,0.07)');
  sheen.addColorStop(0.45, 'rgba(255,255,255,0.0)');
  sheen.addColorStop(1, 'rgba(0,0,0,0.10)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, 1024, 256);
  return finalizar(c);
}

/** Painted industrial wall panels. */export function crearTexturaPared(rnd) {
  const { c, ctx } = lienzo(512, 512);
  ctx.fillStyle = '#6b7685';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    const v = 80 + Math.floor(rnd() * 60);
    ctx.fillStyle = `rgba(${v},${v + 5},${v + 12},0.06)`;
    ctx.fillRect(rnd() * 512, rnd() * 512, 3, 3);
  }
  // panel seams
  ctx.strokeStyle = 'rgba(15,23,42,0.38)';
  ctx.lineWidth = 3;
  for (let x = 128; x < 512; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(226,232,240,0.10)';
  ctx.lineWidth = 1;
  for (let x = 130; x < 512; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  // painted edge band
  ctx.fillStyle = 'rgba(30,41,59,0.28)';
  ctx.fillRect(0, 0, 512, 26);
  return finalizar(c);
}

/** Terminal/monitor screen: dark glass with colored telemetry. */
export function crearTexturaPantalla(color = '#22d3ee', variante = 0) {
  const { c, ctx } = lienzo(512, 320);
  const grad = ctx.createLinearGradient(0, 0, 512, 320);
  grad.addColorStop(0, '#031018');
  grad.addColorStop(1, '#02060b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 320);
  rejilla(ctx, 512, 320, 32);

  ctx.fillStyle = color;
  ctx.font = 'bold 26px monospace';
  ctx.textBaseline = 'top';
  ctx.fillText(variante % 2 === 0 ? 'NETTECH // NODO' : 'NETTECH // MONITOR', 26, 22);

  ctx.globalAlpha = 0.55;
  ctx.font = '18px monospace';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText(variante % 2 === 0 ? 'estado: enlazado' : 'trafico: estable', 26, 62);

  // waveform
  ctx.globalAlpha = 1;
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i <= 60; i++) {
    const x = 22 + (i / 60) * 468;
    const y = 210 + Math.sin(i * 0.55 + variante) * 36 * Math.sin(i * 0.12 + variante * 0.7);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // bars
  ctx.globalAlpha = 0.8;
  for (let i = 0; i < 8; i++) {
    const h = 10 + ((i * 37 + variante * 23) % 34);
    ctx.fillStyle = i % 3 === 0 ? '#34d399' : color;
    ctx.fillRect(26 + i * 58, 292 - h, 34, h);
  }
  ctx.globalAlpha = 1;

  // scanlines
  ctx.fillStyle = 'rgba(0,0,0,0.10)';
  for (let y = 0; y < 320; y += 3) ctx.fillRect(0, y, 512, 1);
  ctx.strokeStyle = 'rgba(226,232,240,0.18)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 508, 316);
  return finalizar(c, { aniso: 4 });
}

/** Label tape for crates and shelves. */
export function crearTexturaEtiqueta(texto, color = '#fbbf24') {
  const { c, ctx } = lienzo(256, 96);
  ctx.fillStyle = '#111827';
  ctx.fillRect(0, 0, 256, 96);
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 248, 88);
  ctx.fillStyle = color;
  ctx.font = 'bold 34px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(texto, 128, 50, 232);
  return finalizar(c, { aniso: 4 });
}
