// 2.5D Editorial Props, Parallax Environment, Banker's Lamp, Live Writing & Mechanical Key Widgets

import {
  clamp,
  lerp,
  smoothstep,
  easeOutBack,
  easeInOutCubic,
  sampleSplineStroke,
  drawRoundedRect,
  hexToRgba,
  hash11,
} from './math.js';

/**
 * Multi-plane warm charcoal study backdrop with bookshelves, wainscoting, and optional ticking brass clock.
 */
export function drawStudioBackdrop(ctx, opts = {}) {
  const {
    time = 0,
    camX = 0,
    camY = 0,
    showClock = false,
    clockX = 835,
    clockY = 670,
    clockScale = 1,
    dim = 0,
  } = opts;

  ctx.save();

  // Base deep warm charcoal gradient (#15110e)
  const bg = ctx.createRadialGradient(540 - camX * 0.15, 780 - camY * 0.15, 100, 540, 960, 1250);
  bg.addColorStop(0, dim > 0.5 ? '#1c1d22' : '#241c17');
  bg.addColorStop(0.55, dim > 0.5 ? '#141519' : '#181310');
  bg.addColorStop(1, '#0e0b09');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1920);

  // Far Parallax Plane (0.22x): Subtle architectural wall molding & warm blurred library shelves
  ctx.save();
  ctx.translate(-camX * 0.22, -camY * 0.22);

  // Wall frame panels
  ctx.strokeStyle = 'rgba(255, 224, 178, 0.04)';
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, 70, 380, 410, 680, 14);
  ctx.stroke();
  drawRoundedRect(ctx, 540, 380, 470, 680, 14);
  ctx.stroke();

  // Soft out-of-focus bookshelf silhouette on left background
  ctx.fillStyle = 'rgba(14, 10, 8, 0.52)';
  drawRoundedRect(ctx, 55, 520, 340, 16, 4);
  ctx.fill();
  drawRoundedRect(ctx, 55, 730, 340, 16, 4);
  ctx.fill();

  const books = [
    { x: 80, y: 520, w: 28, h: 112, c: '#36231b', tilt: 0 },
    { x: 112, y: 520, w: 22, h: 124, c: '#1f3b30', tilt: 0 },
    { x: 138, y: 520, w: 32, h: 106, c: '#472c1e', tilt: 0 },
    { x: 182, y: 520, w: 24, h: 118, c: '#2b2f3d', tilt: 0.14 },
    { x: 92, y: 730, w: 34, h: 122, c: '#3d251b', tilt: 0 },
    { x: 130, y: 730, w: 24, h: 110, c: '#233d32', tilt: 0 },
    { x: 158, y: 730, w: 30, h: 128, c: '#4f3522', tilt: 0 },
  ];
  for (const b of books) {
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.tilt);
    ctx.fillStyle = b.c;
    ctx.globalAlpha = 0.45;
    drawRoundedRect(ctx, 0, -b.h, b.w, b.h, 3);
    ctx.fill();
    ctx.restore();
  }

  // Optional Brass Study Wall Clock (ticking second hand!)
  if (showClock) {
    drawWallClock(ctx, clockX, clockY, clockScale, time);
  }

  ctx.restore();
  ctx.restore();
}

export function drawWallClock(ctx, x, y, scale = 1, time = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Soft wall shadow
  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;

  // Antique brass bezel
  const bezel = ctx.createLinearGradient(-85, -85, 85, 85);
  bezel.addColorStop(0, '#e0b054');
  bezel.addColorStop(0.5, '#9d6f25');
  bezel.addColorStop(1, '#593c10');
  ctx.fillStyle = bezel;
  ctx.beginPath();
  ctx.arc(0, 0, 86, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  // Warm parchment dial
  const dial = ctx.createRadialGradient(-12, -14, 8, 0, 0, 74);
  dial.addColorStop(0, '#f7ebd2');
  dial.addColorStop(1, '#d5be96');
  ctx.fillStyle = dial;
  ctx.beginPath();
  ctx.arc(0, 0, 73, 0, Math.PI * 2);
  ctx.fill();

  // Hour tick marks
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r1 = i % 3 === 0 ? 55 : 61;
    const r2 = 67;
    ctx.strokeStyle = '#36261a';
    ctx.lineWidth = i % 3 === 0 ? 3.5 : 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
    ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
    ctx.stroke();
  }

  // Hour & Minute hands
  const minAngle = -Math.PI / 3 + time * 0.02;
  const hrAngle = -Math.PI * 0.78 + time * 0.003;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#251911';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(hrAngle) * 36, Math.sin(hrAngle) * 36);
  ctx.stroke();

  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(minAngle) * 52, Math.sin(minAngle) * 52);
  ctx.stroke();

  // Stepped ticking second hand (ticks cleanly once per second with subtle overshoot)
  const wholeSec = Math.floor(time);
  const frac = time - wholeSec;
  const tickProgress = clamp(frac * 6.5, 0, 1);
  const steppedSec = wholeSec + easeOutBack(tickProgress, 2.1);
  const secAngle = (steppedSec / 60) * Math.PI * 2 - Math.PI / 2;

  ctx.strokeStyle = '#c8432b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-Math.cos(secAngle) * 12, -Math.sin(secAngle) * 12);
  ctx.lineTo(Math.cos(secAngle) * 58, Math.sin(secAngle) * 58);
  ctx.stroke();

  ctx.fillStyle = '#c8432b';
  ctx.beginPath();
  ctx.arc(0, 0, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Rich Mahogany / Walnut Desk Surface across midground.
 */
export function drawMahoganyDesk(ctx, deskY = 1235, height = 700, warmSpotX = 610, spotAlpha = 0.85) {
  ctx.save();

  // Top beveled desktop plane (perspective trapezoid/slab)
  const topH = 54;
  const topGrad = ctx.createLinearGradient(0, deskY - topH, 0, deskY + 12);
  topGrad.addColorStop(0, '#542f1f');
  topGrad.addColorStop(0.65, '#3d2015');
  topGrad.addColorStop(1, '#2a150d');
  ctx.fillStyle = topGrad;
  ctx.fillRect(-120, deskY - topH, 1320, topH);

  // Warm amber pool of light reflected on polished walnut surface
  if (spotAlpha > 0.02) {
    const pool = ctx.createRadialGradient(warmSpotX, deskY - 22, 20, warmSpotX, deskY - 22, 360);
    pool.addColorStop(0, hexToRgba('#f6c453', 0.36 * spotAlpha));
    pool.addColorStop(0.55, hexToRgba('#d68227', 0.14 * spotAlpha));
    pool.addColorStop(1, 'rgba(246, 196, 83, 0)');
    ctx.fillStyle = pool;
    ctx.fillRect(-120, deskY - topH, 1320, topH);
  }

  // Crisp specular front lip of desk
  ctx.fillStyle = '#73422b';
  ctx.fillRect(-120, deskY - 5, 1320, 5);

  // Front mahogany apron & deep shadow under desk
  const frontGrad = ctx.createLinearGradient(0, deskY, 0, deskY + height);
  frontGrad.addColorStop(0, '#2a150d');
  frontGrad.addColorStop(0.18, '#1d0f0a');
  frontGrad.addColorStop(1, '#0e0806');
  ctx.fillStyle = frontGrad;
  ctx.fillRect(-120, deskY, 1320, height);

  // Subtle woodgrain lines on top surface
  ctx.strokeStyle = 'rgba(255, 204, 148, 0.06)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 6; i++) {
    const gy = deskY - topH + 8 + i * 7.5;
    ctx.beginPath();
    ctx.moveTo(-60, gy);
    ctx.bezierCurveTo(320, gy + (i % 2 ? 2 : -2), 760, gy - 2, 1140, gy + 1);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Iconic Emerald-Green Banker's Lamp with Brass Neck + Volumetric Warm Amber Light Cone.
 */
export function drawBankersLamp(ctx, opts = {}) {
  const {
    baseX = 885,
    baseY = 1205, // sits on desktop
    scale = 1,
    coneAlpha = 0.85,
    targetSpotX = 560,
    time = 0,
  } = opts;

  const flicker = 0.97 + 0.03 * Math.sin(time * 7.3);
  const shadeX = baseX - 108 * scale;
  const shadeY = baseY - 315 * scale;

  ctx.save();

  // 1. Volumetric Warm Amber Spotlight Cone (rendered behind shade rim, over desk)
  if (coneAlpha > 0.01) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const coneGrad = ctx.createLinearGradient(shadeX, shadeY + 15 * scale, targetSpotX, baseY + 30 * scale);
    coneGrad.addColorStop(0, hexToRgba('#ffe699', 0.44 * coneAlpha * flicker));
    coneGrad.addColorStop(0.45, hexToRgba('#f6b945', 0.22 * coneAlpha * flicker));
    coneGrad.addColorStop(1, 'rgba(246, 185, 69, 0)');

    ctx.fillStyle = coneGrad;
    ctx.beginPath();
    ctx.moveTo(shadeX - 54 * scale, shadeY + 18 * scale);
    ctx.lineTo(shadeX + 48 * scale, shadeY + 26 * scale);
    ctx.lineTo(baseX + 35 * scale, baseY + 24 * scale);
    ctx.lineTo(targetSpotX - 275 * scale, baseY + 24 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // 2. Curved Antique Brass Stem & Stepped Weighted Base
  ctx.save();
  ctx.translate(baseX, baseY);
  ctx.scale(scale, scale);

  // Brass stem curving up and left toward shade
  const brassStroke = ctx.createLinearGradient(-110, -320, 20, 0);
  brassStroke.addColorStop(0, '#f0c466');
  brassStroke.addColorStop(0.5, '#b8862d');
  brassStroke.addColorStop(1, '#755116');

  ctx.strokeStyle = brassStroke;
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(0, -185);
  ctx.bezierCurveTo(0, -285, -42, -334, -102, -324);
  ctx.stroke();

  // Pull-chain hanging delicately under emerald shade with brass acorn tip
  const swing = Math.sin(time * 1.9) * 2.5;
  ctx.strokeStyle = '#d9a84a';
  ctx.lineWidth = 2.2;
  ctx.setLineDash([3, 3]);
  ctx.beginPath();
  ctx.moveTo(-88, -296);
  ctx.lineTo(-88 + swing, -238);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#f2c668';
  ctx.beginPath();
  ctx.ellipse(-88 + swing, -234, 4.5, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Weighted Stepped Brass Pedestal Base
  const baseGrad = ctx.createLinearGradient(-56, 0, 56, 0);
  baseGrad.addColorStop(0, '#785316');
  baseGrad.addColorStop(0.35, '#f2c76b');
  baseGrad.addColorStop(0.7, '#b5832b');
  baseGrad.addColorStop(1, '#5c3e0e');

  ctx.fillStyle = baseGrad;
  drawRoundedRect(ctx, -54, -12, 108, 16, 5);
  ctx.fill();
  drawRoundedRect(ctx, -36, -24, 72, 14, 4);
  ctx.fill();

  // 3. Glowing Warm Bulb Under-Rim + Cased Emerald-Green Glass Shade
  ctx.save();
  ctx.translate(-108, -315);
  ctx.rotate(-0.14);

  // Warm glowing white-gold inner glass reflection
  if (coneAlpha > 0.05) {
    const bulbGlow = ctx.createRadialGradient(-4, 18, 2, -4, 18, 62);
    bulbGlow.addColorStop(0, hexToRgba('#fffbe3', 0.95 * coneAlpha));
    bulbGlow.addColorStop(0.5, hexToRgba('#f6c453', 0.55 * coneAlpha));
    bulbGlow.addColorStop(1, 'rgba(246, 196, 83, 0)');
    ctx.fillStyle = bulbGlow;
    ctx.beginPath();
    ctx.ellipse(-4, 18, 62, 20, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Iconic curved emerald banker's shade
  const emeraldGrad = ctx.createLinearGradient(-10, -34, 8, 24);
  emeraldGrad.addColorStop(0, '#22a371');
  emeraldGrad.addColorStop(0.48, '#0f6e49');
  emeraldGrad.addColorStop(1, '#063b26');

  ctx.fillStyle = emeraldGrad;
  ctx.beginPath();
  ctx.moveTo(-66, 18);
  ctx.bezierCurveTo(-64, -22, -26, -36, 6, -34);
  ctx.bezierCurveTo(42, -32, 62, -10, 66, 20);
  ctx.closePath();
  ctx.fill();

  // Translucent emerald rim glow & glossy glass highlight stripe
  ctx.strokeStyle = '#65e0ab';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-66, 18);
  ctx.lineTo(66, 20);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(205, 255, 232, 0.36)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-42, -8);
  ctx.quadraticCurveTo(-8, -24, 34, -12);
  ctx.stroke();

  // Brass side bracket cap on shade
  ctx.fillStyle = '#dda948';
  ctx.beginPath();
  ctx.arc(4, -6, 8.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  ctx.restore();
  ctx.restore();
}

/**
 * Drifting Warm Golden Dust Motes floating through the banker's lamp cone (Foreground Parallax).
 */
export function drawDustMotes(ctx, time, count = 34, bounds = { x: 240, y: 740, w: 680, h: 480 }, alpha = 0.75) {
  if (alpha <= 0.01) return;
  ctx.save();
  for (let i = 0; i < count; i++) {
    const seedX = hash11(i * 3.17);
    const seedY = hash11(i * 7.91);
    const speed = 0.4 + hash11(i * 11.3) * 0.7;
    const radius = 1.6 + hash11(i * 5.4) * 3.2;

    const px =
      bounds.x +
      ((seedX * bounds.w + Math.sin(time * speed + i) * 28 + time * 11 * speed) % bounds.w);
    const py =
      bounds.y +
      ((seedY * bounds.h - time * 14 * speed + bounds.h * 10) % bounds.h);

    const twinkle = 0.4 + 0.6 * Math.sin(time * (1.8 + speed) + i * 2.3);
    ctx.fillStyle = hexToRgba('#ffe69e', alpha * 0.55 * twinkle);
    ctx.beginPath();
    ctx.arc(px, py, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// Cursive handwriting spline segments in local notebook page space (0..180 x, -12..10 y)
const NOTEBOOK_SCRIPT_SEGMENTS = [
  { p0: [0, 2], p1: [10, -14], p2: [18, -14], p3: [22, 2] },
  { p0: [22, 2], p1: [26, -11], p2: [36, -11], p3: [40, 2] },
  { p0: [40, 2], p1: [46, 6], p2: [54, -15], p3: [60, -2] },
  { p0: [60, -2], p1: [65, 7], p2: [75, -12], p3: [82, 1] },
  { p0: [82, 1], p1: [90, 5], p2: [98, -18], p3: [104, 2] },
  { p0: [104, 2], p1: [112, 6], p2: [122, -10], p3: [130, 1] },
  { p0: [130, 1], p1: [138, 6], p2: [148, -13], p3: [158, 0] },
];

/**
 * Angled 2.5D Open Lined Notebook on Desk with LIVE Glowing Cursive Ink Curve.
 * Returns exact world { nibX, nibY } for the articulated researcher's pen!
 */
export function drawDeskNotebook(ctx, opts = {}) {
  const {
    x = 460,
    y = 1200,
    scale = 1,
    writeProgress = 0.5, // 0..1 along live active line
    glowInk = true,
  } = opts;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Perspective open notebook cover & cream pages
  ctx.fillStyle = '#231915';
  ctx.beginPath();
  ctx.moveTo(-22, 10);
  ctx.lineTo(222, 10);
  ctx.lineTo(202, -26);
  ctx.lineTo(-4, -26);
  ctx.closePath();
  ctx.fill();

  const pageGrad = ctx.createLinearGradient(0, -28, 210, 8);
  pageGrad.addColorStop(0, '#fbf2df');
  pageGrad.addColorStop(0.5, '#f2e3c6');
  pageGrad.addColorStop(1, '#fdf5e6');
  ctx.fillStyle = pageGrad;
  ctx.beginPath();
  ctx.moveTo(-14, 6);
  ctx.lineTo(214, 6);
  ctx.lineTo(196, -25);
  ctx.lineTo(2, -25);
  ctx.closePath();
  ctx.fill();

  // Ruled paper lines
  ctx.strokeStyle = 'rgba(130, 150, 175, 0.45)';
  ctx.lineWidth = 1;
  for (let r = 0; r < 4; r++) {
    const ly = -20 + r * 6.5;
    ctx.beginPath();
    ctx.moveTo(4 - r * 3, ly);
    ctx.lineTo(194 + r * 3, ly);
    ctx.stroke();
  }

  // Already-written upper line
  ctx.strokeStyle = 'rgba(72, 46, 28, 0.58)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(14, -14);
  ctx.bezierCurveTo(36, -21, 52, -10, 74, -16);
  ctx.bezierCurveTo(96, -21, 118, -11, 146, -15);
  ctx.stroke();

  // Live progressively drawn glowing ink spline!
  const sampled = sampleSplineStroke(NOTEBOOK_SCRIPT_SEGMENTS, clamp(writeProgress, 0.02, 1), 22);
  const offsetX = 16;
  const offsetY = -3;

  if (sampled.points.length > 1) {
    if (glowInk) {
      ctx.save();
      ctx.shadowColor = '#f6c453';
      ctx.shadowBlur = 12;
      ctx.strokeStyle = '#f6c453';
      ctx.lineWidth = 3.6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(offsetX + sampled.points[0].x, offsetY + sampled.points[0].y);
      for (let i = 1; i < sampled.points.length; i++) {
        ctx.lineTo(offsetX + sampled.points[i].x, offsetY + sampled.points[i].y);
      }
      ctx.stroke();
      ctx.restore();
    }

    ctx.strokeStyle = glowInk ? '#fff3c4' : '#2c1e16';
    ctx.lineWidth = 2.0;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(offsetX + sampled.points[0].x, offsetY + sampled.points[0].y);
    for (let i = 1; i < sampled.points.length; i++) {
      ctx.lineTo(offsetX + sampled.points[i].x, offsetY + sampled.points[i].y);
    }
    ctx.stroke();
  }

  const tipLocalX = offsetX + sampled.tip.x;
  const tipLocalY = offsetY + sampled.tip.y;

  // Warm golden contact spark right under pen nib
  if (glowInk) {
    const nibGlow = ctx.createRadialGradient(tipLocalX, tipLocalY, 0, tipLocalX, tipLocalY, 14);
    nibGlow.addColorStop(0, 'rgba(255, 250, 215, 0.95)');
    nibGlow.addColorStop(0.5, 'rgba(246, 196, 83, 0.55)');
    nibGlow.addColorStop(1, 'rgba(246, 196, 83, 0)');
    ctx.fillStyle = nibGlow;
    ctx.beginPath();
    ctx.arc(tipLocalX, tipLocalY, 14, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  return {
    nibX: x + tipLocalX * scale,
    nibY: y + tipLocalY * scale,
  };
}

/**
 * Side-profile Laptop on Desk with physically depressing keycaps & cool screen glow.
 */
export function drawSideLaptop(ctx, opts = {}) {
  const { x = 490, y = 1200, scale = 1, time = 0 } = opts;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Cool blue-white screen light cone toward typist
  const glow = ctx.createLinearGradient(185, -95, -90, -140);
  glow.addColorStop(0, 'rgba(138, 196, 255, 0.26)');
  glow.addColorStop(1, 'rgba(138, 196, 255, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.moveTo(195, -8);
  ctx.lineTo(246, -165);
  ctx.lineTo(-90, -210);
  ctx.lineTo(-30, -8);
  ctx.closePath();
  ctx.fill();

  // Aluminum keyboard base deck
  ctx.fillStyle = '#64748b';
  drawRoundedRect(ctx, -10, -8, 212, 14, 5);
  ctx.fill();

  // 7 visible side-profile keycaps that depress & light up deterministically
  const activeKey = Math.floor(time * 9) % 7;
  for (let k = 0; k < 7; k++) {
    const kx = 14 + k * 23;
    const isPressed = k === activeKey || k === (activeKey + 3) % 7;
    const depress = isPressed ? 3.5 : 0;

    ctx.fillStyle = isPressed ? '#93c5fd' : '#1e293b';
    drawRoundedRect(ctx, kx, -14 + depress, 17, 6.5 - depress * 0.4, 2);
    ctx.fill();

    if (isPressed) {
      ctx.fillStyle = 'rgba(147, 197, 253, 0.45)';
      ctx.fillRect(kx - 2, -16 + depress, 21, 4);
    }
  }

  // Tilted laptop display lid
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(196, -4);
  ctx.lineTo(248, -166);
  ctx.stroke();

  // Inner glowing screen bezel strip
  ctx.strokeStyle = '#bae6fd';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(192, -8);
  ctx.lineTo(243, -163);
  ctx.stroke();

  ctx.restore();

  return {
    keyTargetX: x + (22 + (activeKey % 4) * 20) * scale,
    keyTargetY: y - 10 * scale,
  };
}

/**
 * Beat 2 Top Half: Top-Down 2.5D QWERTY Keyboard with physically depressing keycaps & tapping vector finger.
 */
export function drawTopDownKeyboardPanel(ctx, x, y, w, h, time) {
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, 28);
  ctx.fillStyle = '#181c24';
  ctx.fill();
  ctx.clip();

  // Cool studio gradient background
  const bg = ctx.createRadialGradient(x + w * 0.5, y + h * 0.5, 40, x + w * 0.5, y + h * 0.5, w * 0.7);
  bg.addColorStop(0, '#232a38');
  bg.addColorStop(1, '#12151d');
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);

  // Editorial label pill
  drawPanelTag(ctx, x + 32, y + 26, 'TYPING · UNIFORM 1-AXIS TAP', '#93c5fd', 'rgba(30, 41, 59, 0.9)');

  // Keyboard chassis
  const kbX = x + 58;
  const kbY = y + 108;
  const kbW = w - 116;
  const kbH = 345;
  ctx.fillStyle = '#0d1017';
  drawRoundedRect(ctx, kbX, kbY, kbW, kbH, 22);
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.lineWidth = 2;
  ctx.stroke();

  const rows = [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K'],
    ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
  ];

  // Cycle tapping across 'A', 'S', 'E', 'T', 'D'
  const tapSequence = [
    { r: 1, c: 0 }, // A
    { r: 0, c: 2 }, // E
    { r: 1, c: 2 }, // D
    { r: 0, c: 4 }, // T
    { r: 1, c: 3 }, // F
  ];
  const cyclePos = time * 2.6;
  const seqIdx = Math.floor(cyclePos) % tapSequence.length;
  const nextIdx = (seqIdx + 1) % tapSequence.length;
  const phase = cyclePos - Math.floor(cyclePos);
  const pressAmt = Math.sin(clamp(phase * 1.6, 0, 1) * Math.PI); // 0 -> 1 -> 0 press!

  const activeTarget = tapSequence[seqIdx];
  const nextTarget = tapSequence[nextIdx];

  let activeKeyCenter = { x: x + w / 2, y: kbY + 160 };
  let nextKeyCenter = { x: x + w / 2, y: kbY + 160 };

  const keySize = 82;
  const gap = 10;

  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    const rowWidth = row.length * keySize + (row.length - 1) * gap;
    const startX = kbX + (kbW - rowWidth) / 2;
    const kyBase = kbY + 28 + r * (keySize + 14);

    for (let c = 0; c < row.length; c++) {
      const kx = startX + c * (keySize + gap);
      const isCurrent = r === activeTarget.r && c === activeTarget.c;
      const isNext = r === nextTarget.r && c === nextTarget.c;
      const dep = isCurrent ? pressAmt * 7 : 0;

      if (isCurrent) activeKeyCenter = { x: kx + keySize / 2, y: kyBase + keySize / 2 + dep };
      if (isNext) nextKeyCenter = { x: kx + keySize / 2, y: kyBase + keySize / 2 };

      // 2.5D Keycap Bottom Bevel / Side Wall (compresses when depressed!)
      ctx.fillStyle = isCurrent && pressAmt > 0.25 ? '#2563eb' : '#1e2636';
      drawRoundedRect(ctx, kx, kyBase + 8, keySize, keySize, 14);
      ctx.fill();

      // Keycap Top Surface
      const topGrad = ctx.createLinearGradient(kx, kyBase + dep, kx, kyBase + keySize + dep);
      if (isCurrent && pressAmt > 0.2) {
        topGrad.addColorStop(0, '#60a5fa');
        topGrad.addColorStop(1, '#2563eb');
      } else {
        topGrad.addColorStop(0, '#333e54');
        topGrad.addColorStop(1, '#242c3d');
      }
      ctx.fillStyle = topGrad;
      drawRoundedRect(ctx, kx, kyBase + dep, keySize, keySize - 4, 13);
      ctx.fill();

      ctx.strokeStyle = isCurrent && pressAmt > 0.2 ? '#bfdbfe' : 'rgba(255,255,255,0.1)';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Key legend
      ctx.fillStyle = isCurrent && pressAmt > 0.2 ? '#ffffff' : '#cbd5e1';
      ctx.font = `700 28px 'Inter', sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(row[c], kx + keySize / 2, kyBase + keySize / 2 - 2 + dep);

      // Ripple ring on tap peak
      if (isCurrent && pressAmt > 0.35) {
        ctx.strokeStyle = hexToRgba('#93c5fd', (1 - phase) * 0.75);
        ctx.lineWidth = 3;
        drawRoundedRect(ctx, kx - 6, kyBase - 4 + dep, keySize + 12, keySize + 8, 18);
        ctx.stroke();
      }
    }
  }

  // Top-Down Articulated Vector Hand & Index Finger moving smoothly from key to key
  const moveT = smoothstep(0.62, 1.0, phase);
  const fingerX = lerp(activeKeyCenter.x, nextKeyCenter.x, moveT);
  const fingerY = lerp(activeKeyCenter.y, nextKeyCenter.y, moveT) + (1 - pressAmt) * -6;

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.48)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 10;

  // Forefinger + hand entering from bottom of keyboard panel
  const skinGrad = ctx.createLinearGradient(fingerX - 30, fingerY, fingerX + 40, y + h + 40);
  skinGrad.addColorStop(0, '#f0c09f');
  skinGrad.addColorStop(1, '#c98c6b');
  ctx.fillStyle = skinGrad;
  ctx.beginPath();
  ctx.moveTo(fingerX - 18, fingerY + 12);
  ctx.quadraticCurveTo(fingerX - 18, fingerY - 14, fingerX, fingerY - 14);
  ctx.quadraticCurveTo(fingerX + 18, fingerY - 14, fingerX + 18, fingerY + 12);
  ctx.lineTo(fingerX + 24, fingerY + 95);
  ctx.quadraticCurveTo(fingerX + 82, fingerY + 110, fingerX + 86, y + h + 40);
  ctx.lineTo(fingerX - 52, y + h + 40);
  ctx.quadraticCurveTo(fingerX - 44, fingerY + 120, fingerX - 18, fingerY + 95);
  ctx.closePath();
  ctx.fill();

  // Fingernail detail
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#fbe3d2';
  drawRoundedRect(ctx, fingerX - 10, fingerY - 10, 20, 15, 7);
  ctx.fill();
  ctx.restore();

  // Border frame
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, x, y, w, h, 28);
  ctx.stroke();

  ctx.restore();
}

// Multi-segment Bezier path for tracing a large lowercase 'a' (bowl counter-clockwise + vertical stem + exit flick)
const LETTER_A_SEGMENTS = [
  // Top-right of bowl curving over top to left
  { p0: [58, -36], p1: [34, -84], p2: [-56, -80], p3: [-68, -12] },
  // Left belly curving down to bottom baseline and up to stem junction
  { p0: [-68, -12], p1: [-78, 56], p2: [-14, 84], p3: [48, 36] },
  // Up to top of vertical stem
  { p0: [48, 36], p1: [56, 4], p2: [60, -42], p3: [60, -68] },
  // Downward stem stroke with warm exit hook
  { p0: [60, -68], p1: [58, -14], p2: [56, 44], p3: [66, 66] },
  { p0: [66, 66], p1: [74, 80], p2: [96, 76], p3: [108, 58] },
];

/**
 * Beat 2 Bottom Half: Top-Down Hand-Held Pen Physically Tracing Glowing 'a' with Directional Arrows!
 */
export function drawTopDownLetterTracingPanel(ctx, x, y, w, h, progress, time) {
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, 28);
  ctx.fillStyle = '#f6ebd6';
  ctx.fill();
  ctx.clip();

  // Warm cream paper texture gradient + amber lamp vignette
  const paper = ctx.createRadialGradient(x + w * 0.48, y + h * 0.52, 30, x + w * 0.5, y + h * 0.5, w * 0.72);
  paper.addColorStop(0, '#fdf6e7');
  paper.addColorStop(0.7, '#eedcb9');
  paper.addColorStop(1, '#d6bc92');
  ctx.fillStyle = paper;
  ctx.fillRect(x, y, w, h);

  // Handwriting practice ruled baselines (top line, dashed midline, baseline)
  const cx = x + w * 0.48;
  const cy = y + h * 0.56;

  ctx.strokeStyle = 'rgba(130, 102, 70, 0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 48, cy - 115);
  ctx.lineTo(x + w - 48, cy - 115);
  ctx.moveTo(x + 48, cy + 115);
  ctx.lineTo(x + w - 48, cy + 115);
  ctx.stroke();

  ctx.setLineDash([10, 10]);
  ctx.strokeStyle = 'rgba(180, 130, 65, 0.42)';
  ctx.beginPath();
  ctx.moveTo(x + 48, cy);
  ctx.lineTo(x + w - 48, cy);
  ctx.stroke();
  ctx.setLineDash([]);

  drawPanelTag(ctx, x + 32, y + 26, 'HANDWRITING · UNIQUE MOTOR PATH', '#f6c453', 'rgba(28, 21, 16, 0.92)');

  const letterScale = 1.48;

  // Ghost dotted guide track of letter 'a'
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(letterScale, letterScale);
  const fullGuide = sampleSplineStroke(LETTER_A_SEGMENTS, 1, 24);
  ctx.strokeStyle = 'rgba(120, 88, 48, 0.24)';
  ctx.lineWidth = 18;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(fullGuide.points[0].x, fullGuide.points[0].y);
  for (let i = 1; i < fullGuide.points.length; i++) {
    ctx.lineTo(fullGuide.points[i].x, fullGuide.points[i].y);
  }
  ctx.stroke();

  // Animated Directional Arrows around the 'a' stroke!
  drawCurvedDirectionArrow(ctx, 22, -96, -82, -46, -55, -104, '1', progress > 0.05);
  drawCurvedDirectionArrow(ctx, -96, 18, -14, 96, -86, 86, '2', progress > 0.35);
  drawStraightDirectionArrow(ctx, 92, -62, 92, 54, '3', progress > 0.62);

  // Live Glowing Drawn Gold/Espresso Ink Curve
  const traceP = clamp(progress, 0.03, 1);
  const activeStroke = sampleSplineStroke(LETTER_A_SEGMENTS, traceP, 30);

  // Outer golden neural glow along ink
  ctx.save();
  ctx.shadowColor = '#f59e0b';
  ctx.shadowBlur = 22;
  ctx.strokeStyle = '#f6c453';
  ctx.lineWidth = 20;
  ctx.beginPath();
  ctx.moveTo(activeStroke.points[0].x, activeStroke.points[0].y);
  for (let i = 1; i < activeStroke.points.length; i++) {
    ctx.lineTo(activeStroke.points[i].x, activeStroke.points[i].y);
  }
  ctx.stroke();
  ctx.restore();

  // Crisp rich ink core
  ctx.strokeStyle = '#3b2110';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(activeStroke.points[0].x, activeStroke.points[0].y);
  for (let i = 1; i < activeStroke.points.length; i++) {
    ctx.lineTo(activeStroke.points[i].x, activeStroke.points[i].y);
  }
  ctx.stroke();

  // Golden center filament
  ctx.strokeStyle = '#ffe58f';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.restore(); // end letter local space

  // World position of live nib tip
  const nibX = cx + activeStroke.tip.x * letterScale;
  const nibY = cy + activeStroke.tip.y * letterScale;

  // Contact glow spark at pen nib
  const spark = ctx.createRadialGradient(nibX, nibY, 0, nibX, nibY, 28);
  spark.addColorStop(0, 'rgba(255, 252, 220, 0.98)');
  spark.addColorStop(0.45, 'rgba(246, 196, 83, 0.72)');
  spark.addColorStop(1, 'rgba(246, 196, 83, 0)');
  ctx.fillStyle = spark;
  ctx.beginPath();
  ctx.arc(nibX, nibY, 28, 0, Math.PI * 2);
  ctx.fill();

  // Top-Down Hand-Held Fountain Pen tracking (nibX, nibY) smoothly!
  drawTopDownPenAndHand(ctx, nibX, nibY);

  // Golden border frame
  ctx.strokeStyle = '#f6c453';
  ctx.lineWidth = 3.5;
  drawRoundedRect(ctx, x, y, w, h, 28);
  ctx.stroke();

  ctx.restore();
}

function drawCurvedDirectionArrow(ctx, x0, y0, x2, y2, cx, cy, stepNum, lit) {
  ctx.save();
  const col = lit ? '#d97706' : 'rgba(120, 88, 48, 0.45)';
  ctx.strokeStyle = col;
  ctx.lineWidth = 3.2;
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(cx, cy, x2, y2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Arrowhead at (x2, y2)
  const ang = Math.atan2(y2 - cy, x2 - cx);
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - Math.cos(ang - 0.5) * 13, y2 - Math.sin(ang - 0.5) * 13);
  ctx.lineTo(x2 - Math.cos(ang + 0.5) * 13, y2 - Math.sin(ang + 0.5) * 13);
  ctx.closePath();
  ctx.fill();

  // Numbered micro badge
  ctx.fillStyle = lit ? '#1c1510' : 'rgba(120, 88, 48, 0.3)';
  ctx.beginPath();
  ctx.arc(x0, y0, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = lit ? '#f6c453' : '#fdf6e7';
  ctx.font = `800 13px 'Inter', sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(stepNum, x0, y0 + 0.5);
  ctx.restore();
}

function drawStraightDirectionArrow(ctx, x0, y0, x1, y1, stepNum, lit) {
  drawCurvedDirectionArrow(ctx, x0, y0, x1, y1, (x0 + x1) / 2, (y0 + y1) / 2, stepNum, lit);
}

function drawTopDownPenAndHand(ctx, nibX, nibY) {
  ctx.save();
  ctx.translate(nibX, nibY);

  // Soft cast shadow on paper
  ctx.fillStyle = 'rgba(62, 38, 18, 0.22)';
  ctx.beginPath();
  ctx.ellipse(95, 92, 125, 42, 0.62, 0, Math.PI * 2);
  ctx.fill();

  // Gold fountain nib
  ctx.fillStyle = '#f6c453';
  ctx.strokeStyle = '#78470e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(26, 12);
  ctx.lineTo(14, 26);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Pen grip + mahogany/ebony barrel extending to bottom-right
  ctx.strokeStyle = '#1b1614';
  ctx.lineWidth = 22;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(22, 20);
  ctx.lineTo(195, 178);
  ctx.stroke();

  // Brass collar ring
  ctx.strokeStyle = '#e5b24c';
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.moveTo(22, 20);
  ctx.lineTo(34, 31);
  ctx.stroke();

  // Sculpted right hand pinching the pen from bottom-right
  const skin = ctx.createLinearGradient(35, 25, 220, 210);
  skin.addColorStop(0, '#f2c4a4');
  skin.addColorStop(1, '#c98c6b');
  ctx.fillStyle = skin;

  // Thumb + index pinch + dorsal hand contour
  ctx.beginPath();
  ctx.moveTo(38, 54);
  ctx.bezierCurveTo(22, 44, 28, 22, 52, 28);
  ctx.bezierCurveTo(96, 32, 165, 58, 245, 138);
  ctx.lineTo(205, 248);
  ctx.bezierCurveTo(118, 192, 66, 124, 38, 54);
  ctx.closePath();
  ctx.fill();

  // Thumb crease & fingernail highlight
  ctx.strokeStyle = 'rgba(130, 72, 48, 0.45)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(52, 50);
  ctx.quadraticCurveTo(96, 78, 134, 124);
  ctx.stroke();

  ctx.restore();
}

export function drawPanelTag(ctx, x, y, text, textCol, bgCol) {
  ctx.save();
  ctx.font = `800 21px 'Inter', sans-serif`;
  const padX = 18;
  const tw = ctx.measureText(text).width;
  ctx.fillStyle = bgCol;
  drawRoundedRect(ctx, x, y, tw + padX * 2, 42, 12);
  ctx.fill();
  ctx.strokeStyle = hexToRgba(textCol, 0.55);
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.fillStyle = textCol;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + padX, y + 21);
  ctx.restore();
}

/**
 * Beat 4 & 5: Live Scrolling Multi-Channel EEG Monitor / Rhythm Graph Card.
 */
export function drawEEGMonitor(ctx, opts = {}) {
  const {
    x = 520,
    y = 610,
    w = 495,
    h = 470,
    time = 0,
    title = '256-CH HIGH-DENSITY EEG · LIVE',
    active = true,
    channels = [
      { name: 'C3', sub: 'Motor · Theta', freq: 5.5, amp: 18, color: '#f6c453' },
      { name: 'Cz', sub: 'Central · Theta', freq: 6.0, amp: 17, color: '#f6c453' },
      { name: 'P3', sub: 'Touch · Alpha', freq: 9.2, amp: 15, color: '#ffba49' },
      { name: 'Pz', sub: 'Parietal · Alpha', freq: 9.8, amp: 15, color: '#ffba49' },
      { name: 'O1', sub: 'Sight · Alpha', freq: 10.4, amp: 16, color: '#6ee7b7' },
    ],
  } = opts;

  ctx.save();

  // Monitor outer bezel + stand shadow
  ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 14;
  ctx.fillStyle = '#141820';
  drawRoundedRect(ctx, x, y, w, h, 24);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  ctx.strokeStyle = active ? 'rgba(246, 196, 83, 0.45)' : 'rgba(148, 163, 184, 0.25)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Screen glass area
  const sx = x + 18;
  const sy = y + 18;
  const sw = w - 36;
  const sh = h - 36;
  ctx.fillStyle = '#0b0e13';
  drawRoundedRect(ctx, sx, sy, sw, sh, 16);
  ctx.fill();

  ctx.save();
  ctx.clip();

  // Subtle oscilloscope grid
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
  ctx.lineWidth = 1;
  for (let gx = sx; gx <= sx + sw; gx += 36) {
    ctx.beginPath();
    ctx.moveTo(gx, sy + 48);
    ctx.lineTo(gx, sy + sh);
    ctx.stroke();
  }
  for (let gy = sy + 52; gy <= sy + sh; gy += 36) {
    ctx.beginPath();
    ctx.moveTo(sx, gy);
    ctx.lineTo(sx + sw, gy);
    ctx.stroke();
  }

  // Header bar
  ctx.fillStyle = 'rgba(24, 30, 42, 0.95)';
  ctx.fillRect(sx, sy, sw, 46);
  ctx.fillStyle = active ? '#f6c453' : '#94a3b8';
  ctx.beginPath();
  ctx.arc(sx + 22, sy + 23, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.font = `800 17px 'JetBrains Mono', monospace`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, sx + 38, sy + 23);

  // Channel Waveforms
  const plotX = sx + 86;
  const plotW = sw - 102;
  const rowH = (sh - 58) / channels.length;

  for (let i = 0; i < channels.length; i++) {
    const ch = channels[i];
    const cy = sy + 56 + rowH * (i + 0.5);

    // Channel label badge
    ctx.fillStyle = ch.color;
    ctx.font = `800 18px 'JetBrains Mono', monospace`;
    ctx.textAlign = 'left';
    ctx.fillText(ch.name, sx + 14, cy - 6);

    ctx.fillStyle = 'rgba(203, 213, 225, 0.6)';
    ctx.font = `600 11px 'Inter', sans-serif`;
    ctx.fillText(ch.sub.split('·')[0].trim(), sx + 14, cy + 12);

    // Live scrolling synchronized rhythm wave
    ctx.save();
    if (active) {
      ctx.shadowColor = ch.color;
      ctx.shadowBlur = 10;
    }
    ctx.strokeStyle = ch.color;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    const steps = 95;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const px = plotX + u * plotW;
      const phase = u * ch.freq * Math.PI * 1.15 - time * 6.2 + i * 0.55;
      const envelope = 0.72 + 0.28 * Math.sin(u * 6 - time * 2.4 + i);
      const micro = Math.sin(phase * 2.7 + i) * 0.22;
      const amp = active ? ch.amp : 2.2;
      const py = cy + (Math.sin(phase) * envelope + micro) * amp;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
  }

  // Glowing live sweep scanbar
  const scanX = plotX + (((time * 0.42) % 1) * plotW);
  const scanGrad = ctx.createLinearGradient(scanX - 32, 0, scanX + 4, 0);
  scanGrad.addColorStop(0, 'rgba(246, 196, 83, 0)');
  scanGrad.addColorStop(1, 'rgba(246, 196, 83, 0.24)');
  ctx.fillStyle = scanGrad;
  ctx.fillRect(scanX - 32, sy + 46, 36, sh - 46);

  ctx.restore();
  ctx.restore();
}

/**
 * Beat 6A: Macro Cutaway 2.5D Mechanical Key Switch Depressing Smoothly.
 */
export function drawMacroMechanicalSwitch(ctx, cx, cy, scale, pressProgress, time) {
  const dep = clamp(pressProgress, 0, 1) * 38; // 0..38px smooth travel

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // PCB Circuit Board Base
  const pcbGrad = ctx.createLinearGradient(-280, 150, 280, 210);
  pcbGrad.addColorStop(0, '#0f382a');
  pcbGrad.addColorStop(0.5, '#144d39');
  pcbGrad.addColorStop(1, '#0b291e');
  ctx.fillStyle = pcbGrad;
  drawRoundedRect(ctx, -290, 150, 580, 52, 12);
  ctx.fill();
  ctx.strokeStyle = '#34d399';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Golden PCB traces
  ctx.strokeStyle = hexToRgba('#f6c453', 0.45 + pressProgress * 0.5);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-260, 176);
  ctx.lineTo(-45, 176);
  ctx.moveTo(45, 176);
  ctx.lineTo(260, 176);
  ctx.stroke();

  // Switch Lower Polycarbonate Housing
  ctx.fillStyle = 'rgba(30, 41, 59, 0.92)';
  ctx.beginPath();
  ctx.moveTo(-140, 20);
  ctx.lineTo(140, 20);
  ctx.lineTo(112, 150);
  ctx.lineTo(-112, 150);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Translucent Upper Housing Dome
  ctx.fillStyle = 'rgba(51, 65, 85, 0.55)';
  ctx.beginPath();
  ctx.moveTo(-148, 20);
  ctx.lineTo(-105, -56);
  ctx.lineTo(105, -56);
  ctx.lineTo(148, 20);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.45)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Helical Metal Coil Spring inside center well (physically compresses with `dep`!)
  const springTop = -20 + dep;
  const springBot = 136;
  const coils = 7;
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  for (let c = 0; c <= coils; c++) {
    const sy = lerp(springTop, springBot, c / coils);
    const sx = c % 2 === 0 ? -24 : 24;
    if (c === 0) ctx.moveTo(0, sy);
    else ctx.lineTo(sx, sy);
  }
  ctx.lineTo(0, springBot);
  ctx.stroke();

  // Gold-plated Copper Contact Leaf on Left (closes circuit when dep > 24!)
  const closed = pressProgress > 0.62;
  ctx.strokeStyle = closed ? '#ffe066' : '#d97706';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-64, 150);
  ctx.lineTo(-64, 48);
  ctx.quadraticCurveTo(-56, 72, closed ? -48 : -40, 92);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-48, 150);
  ctx.lineTo(-48, 76);
  ctx.stroke();

  // Actuation Spark when switch bottoms out
  if (closed) {
    const sp = ctx.createRadialGradient(-48, 90, 0, -48, 90, 28);
    sp.addColorStop(0, '#ffffff');
    sp.addColorStop(0.45, '#60a5fa');
    sp.addColorStop(1, 'rgba(96, 165, 250, 0)');
    ctx.fillStyle = sp;
    ctx.beginPath();
    ctx.arc(-48, 90, 28, 0, Math.PI * 2);
    ctx.fill();
  }

  // POM Cross-Stem sliding smoothly inside housing
  ctx.fillStyle = '#38bdf8';
  drawRoundedRect(ctx, -34, -102 + dep, 68, 86, 6);
  ctx.fill();
  drawRoundedRect(ctx, -14, -116 + dep, 28, 134, 5);
  ctx.fill();

  // Sculpted PBT Keycap riding on top of stem!
  ctx.save();
  ctx.translate(0, -162 + dep);
  const capGrad = ctx.createLinearGradient(0, -46, 0, 56);
  capGrad.addColorStop(0, closed ? '#3b82f6' : '#334155');
  capGrad.addColorStop(1, closed ? '#1d4ed8' : '#1e293b');
  ctx.fillStyle = capGrad;
  ctx.beginPath();
  ctx.moveTo(-116, -42);
  ctx.lineTo(116, -42);
  ctx.lineTo(146, 54);
  ctx.lineTo(-146, 54);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = closed ? '#93c5fd' : '#64748b';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Dish concave top rim
  ctx.fillStyle = closed ? '#60a5fa' : '#475569';
  drawRoundedRect(ctx, -110, -48, 220, 16, 8);
  ctx.fill();

  // Keycap Legend
  ctx.fillStyle = '#f8fafc';
  ctx.font = `800 42px 'Inter', sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('A', 0, 6);

  // Sculpted Vector Fingertip pressing keycap from above!
  const fingerLift = (1 - clamp(pressProgress * 1.25, 0, 1)) * -34;
  ctx.translate(0, -52 + fingerLift);
  const fGrad = ctx.createLinearGradient(-45, -180, 45, 0);
  fGrad.addColorStop(0, '#c88a68');
  fGrad.addColorStop(1, '#f0c1a0');
  ctx.fillStyle = fGrad;
  ctx.beginPath();
  ctx.moveTo(-48, -220);
  ctx.lineTo(-42, -26);
  ctx.quadraticCurveTo(-40, 6, 0, 6);
  ctx.quadraticCurveTo(40, 6, 42, -26);
  ctx.lineTo(48, -220);
  ctx.closePath();
  ctx.fill();

  // Downward force vector arrows on sides
  ctx.strokeStyle = '#93c5fd';
  ctx.lineWidth = 3.5;
  for (const dir of [-1, 1]) {
    const ax = dir * 185;
    ctx.beginPath();
    ctx.moveTo(ax, 10);
    ctx.lineTo(ax, 85);
    ctx.lineTo(ax - 12, 71);
    ctx.moveTo(ax, 85);
    ctx.lineTo(ax + 12, 71);
    ctx.stroke();
  }

  ctx.restore();
  ctx.restore();
}
