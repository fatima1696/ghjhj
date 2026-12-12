// 10-Beat Granular Motion Graphics Timeline (1080x1920, 30fps, After Effects 2.5D Editorial Style)
// Exact timestamp synchronization with audio/voiceover.mp3 (74.2095s)

import {
  clamp,
  lerp,
  invLerp,
  smoothstep,
  smootherstep,
  easeOutCubic,
  easeInOutCubic,
  easeOutBack,
  cubicPoint,
  drawRoundedRect,
  hexToRgba,
} from './math.js';
import { drawAnatomicalBrain } from './brain.js';
import {
  drawResearcherSide,
  drawResearcherFront,
  drawSplitSubjectAtDesk,
} from './character.js';
import {
  drawStudioBackdrop,
  drawMahoganyDesk,
  drawBankersLamp,
  drawDustMotes,
  drawDeskNotebook,
  drawSideLaptop,
  drawTopDownKeyboardPanel,
  drawTopDownLetterTracingPanel,
  drawEEGMonitor,
  drawMacroMechanicalSwitch,
  drawPanelTag,
} from './props.js';

// Exact 10-beat boundaries aligned to faster-whisper word timestamps
export const BEATS = [
  { id: 1, start: 0.0, end: 5.6 },
  { id: 2, start: 5.6, end: 12.7 },
  { id: 3, start: 12.7, end: 17.05 },
  { id: 4, start: 17.05, end: 23.6 },
  { id: 5, start: 23.6, end: 29.4 },
  { id: 6, start: 29.4, end: 34.35 },
  { id: 7, start: 34.35, end: 44.3 },
  { id: 8, start: 44.3, end: 48.05 },
  { id: 9, start: 48.05, end: 50.8 },
  { id: 10, start: 50.8, end: 75.0 },
];

export function renderTimelineScene(ctx, t) {
  ctx.save();

  // Dispatch active beat + smooth whip-pan / cross-zoom transition at beat boundaries
  if (t < 5.6) {
    renderBeat1(ctx, t);
  } else if (t < 12.7) {
    renderWhipTransition(ctx, t, 5.6, (c) => renderBeat1(c, 5.58), (c) => renderBeat2(c, t), 'vertical');
  } else if (t < 17.05) {
    renderWhipTransition(ctx, t, 12.7, (c) => renderBeat2(c, 12.68), (c) => renderBeat3(c, t), 'horizontal');
  } else if (t < 23.6) {
    renderWhipTransition(ctx, t, 17.05, (c) => renderBeat3(c, 17.03), (c) => renderBeat4(c, t), 'horizontal');
  } else if (t < 29.4) {
    renderWhipTransition(ctx, t, 23.6, (c) => renderBeat4(c, 23.58), (c) => renderBeat5(c, t), 'zoom');
  } else if (t < 34.35) {
    renderWhipTransition(ctx, t, 29.4, (c) => renderBeat5(c, 29.38), (c) => renderBeat6(c, t), 'vertical');
  } else if (t < 44.3) {
    renderWhipTransition(ctx, t, 34.35, (c) => renderBeat6(c, 34.33), (c) => renderBeat7(c, t), 'horizontal');
  } else if (t < 48.05) {
    renderWhipTransition(ctx, t, 44.3, (c) => renderBeat7(c, 44.28), (c) => renderBeat8(c, t), 'horizontal');
  } else if (t < 50.8) {
    renderWhipTransition(ctx, t, 48.05, (c) => renderBeat8(c, 48.03), (c) => renderBeat9(c, t), 'horizontal');
  } else {
    renderWhipTransition(ctx, t, 50.8, (c) => renderBeat9(c, 50.78), (c) => renderBeat10(c, t), 'zoom');
  }

  // Subtle cinematic warm vignette framing the 1080x1920 vertical composition
  drawEditorialVignette(ctx);

  ctx.restore();
}

/**
 * Smooth 0.24s After-Effects Whip-Pan / Zoom-Blur transition between beats.
 */
function renderWhipTransition(ctx, t, cutTime, drawPrev, drawNext, dir = 'horizontal') {
  const dur = 0.24;
  const elapsed = t - cutTime;
  if (elapsed >= dur) {
    drawNext(ctx);
    return;
  }
  const p = easeInOutCubic(clamp(elapsed / dur, 0, 1));

  if (dir === 'zoom') {
    if (p < 0.5) {
      ctx.save();
      const s = lerp(1, 1.18, p * 2);
      ctx.translate(540, 960);
      ctx.scale(s, s);
      ctx.translate(-540, -960);
      drawPrev(ctx);
      ctx.restore();
    } else {
      ctx.save();
      const s = lerp(0.88, 1.0, (p - 0.5) * 2);
      ctx.translate(540, 960);
      ctx.scale(s, s);
      ctx.translate(-540, -960);
      drawNext(ctx);
      ctx.restore();
    }
    // Golden depth-of-field radial flash veil at midpoint
    const veil = Math.sin(p * Math.PI) * 0.32;
    ctx.fillStyle = `rgba(21, 17, 14, ${veil})`;
    ctx.fillRect(0, 0, 1080, 1920);
    return;
  }

  const dx = dir === 'horizontal' ? -1080 * p : 0;
  const dy = dir === 'vertical' ? -1920 * p : 0;

  ctx.save();
  ctx.translate(dx, dy);
  drawPrev(ctx);
  ctx.restore();

  ctx.save();
  ctx.translate(dir === 'horizontal' ? dx + 1080 : 0, dir === 'vertical' ? dy + 1920 : 0);
  drawNext(ctx);
  ctx.restore();

  // Motion-streak accent lines at peak whip velocity
  const streakAlpha = Math.sin(p * Math.PI) * 0.35;
  if (streakAlpha > 0.03) {
    ctx.save();
    ctx.strokeStyle = hexToRgba('#f6c453', streakAlpha);
    ctx.lineWidth = 4;
    for (let i = 0; i < 6; i++) {
      if (dir === 'horizontal') {
        const sy = 520 + i * 210;
        ctx.beginPath();
        ctx.moveTo(140, sy);
        ctx.lineTo(940, sy);
        ctx.stroke();
      } else {
        const sx = 180 + i * 145;
        ctx.beginPath();
        ctx.moveTo(sx, 480);
        ctx.lineTo(sx, 1620);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
}

function drawEditorialVignette(ctx) {
  const vig = ctx.createRadialGradient(540, 960, 460, 540, 960, 1180);
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(0.75, 'rgba(10, 7, 5, 0.22)');
  vig.addColorStop(1, 'rgba(8, 6, 4, 0.62)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, 1080, 1920);
}

// ============================================================================
// BEAT 1 (0.00s - 5.60s): Side desk writing -> Zoom into skull X-ray lighting
// MOVEMENT, TOUCH, SIGHT -> Cut to laptop typing (brain dims).
// Note: t = 4.0s is Preview Frame 1!
// ============================================================================
function renderBeat1(ctx, t) {
  const isTypingCut = t >= 4.35;

  // Smooth zoom curve: 0..1.65s wide desk (1.03x), 1.65..2.75s zooms smoothly into skull X-ray (1.88x)
  // holds richly across 2.75..4.34s (capturing t=4.0s cleanly!), then snaps to 1.18x desk typing at 4.35s!
  const zoomT = smootherstep(1.55, 2.75, t);
  const camScale = isTypingCut ? 1.16 : lerp(1.04, 1.72, zoomT);

  // World focal point moves from desk center (540, 1050) toward researcher's X-ray cranium & upper desk (325, 875)
  const focusX = isTypingCut ? 495 : lerp(530, 325, zoomT);
  const focusY = isTypingCut ? 1020 : lerp(1045, 875, zoomT);

  drawStudioBackdrop(ctx, {
    time: t,
    camX: (focusX - 540) * 0.6,
    camY: (focusY - 960) * 0.6,
    dim: isTypingCut ? 0.75 : 0,
  });

  ctx.save();
  ctx.translate(540, 980);
  ctx.scale(camScale, camScale);
  ctx.translate(-focusX, -focusY);

  const deskY = 1230;
  drawMahoganyDesk(ctx, deskY, 760, 560, isTypingCut ? 0.25 : 0.92);

  if (!isTypingCut) {
    // Live lined notebook with glowing cursive ink stroke
    const writeP = clamp((t * 0.42) % 1, 0.08, 0.98);
    const nb = drawDeskNotebook(ctx, {
      x: 455,
      y: deskY - 22,
      scale: 1.05,
      writeProgress: writeP,
      glowInk: true,
    });

    const xrayAlpha = smootherstep(1.65, 2.45, t);
    const movGlow = smootherstep(2.05, 2.55, t);
    const tchGlow = smootherstep(2.35, 2.85, t);
    const sgtGlow = smootherstep(2.65, 3.15, t);

    drawResearcherSide(ctx, {
      x: 248,
      y: deskY - 5,
      scale: 1.02,
      time: t,
      mode: 'write',
      handTargetX: nb.nibX,
      handTargetY: nb.nibY,
      headTilt: lerp(0.16, 0.06, zoomT),
      xrayAlpha,
      rimLightAlpha: 0.9,
      brainOpts: {
        dim: 0,
        overallGlow: 0.85,
        movementGlow: movGlow,
        touchGlow: tchGlow,
        sightGlow: sgtGlow,
        networkAlpha: smootherstep(2.8, 3.5, t) * 0.7,
        showLabels: xrayAlpha > 0.45,
        labelScale: 1.08,
      },
    });

    // Emerald Banker's Lamp + Amber Cone + Dust Motes
    drawBankersLamp(ctx, {
      baseX: 870,
      baseY: deskY - 22,
      scale: 0.98,
      coneAlpha: lerp(0.92, 0.65, zoomT),
      targetSpotX: 525,
      time: t,
    });
    drawDustMotes(ctx, t, 34, { x: 240, y: 720, w: 640, h: 480 }, 0.85);
  } else {
    // Cut at 4.35s ("quiet when you type"): Laptop typing with dimmed X-ray brain!
    const lap = drawSideLaptop(ctx, {
      x: 470,
      y: deskY - 20,
      scale: 1.05,
      time: t,
    });

    drawResearcherSide(ctx, {
      x: 248,
      y: deskY - 5,
      scale: 1.02,
      time: t,
      mode: 'type',
      handTargetX: lap.keyTargetX,
      handTargetY: lap.keyTargetY,
      headTilt: 0.08,
      xrayAlpha: 0.95,
      rimLightAlpha: 0.2,
      brainOpts: {
        dim: 0.92,
        overallGlow: 0.06,
        movementGlow: 0.05,
        touchGlow: 0,
        sightGlow: 0.05,
        showLabels: false,
      },
    });

    // Dimmed banker's lamp on far right
    drawBankersLamp(ctx, {
      baseX: 895,
      baseY: deskY - 22,
      scale: 0.95,
      coneAlpha: 0.16,
      targetSpotX: 560,
      time: t,
    });

    // Editorial status tag above dimmed brain
    drawPanelTag(ctx, 185, 650, 'TYPING · MOSTLY SILENT', '#94a3b8', 'rgba(15, 23, 42, 0.9)');
  }

  ctx.restore();
}

// ============================================================================
// BEAT 2 (5.60s - 12.70s): Top-down split screen (finger pressing QWERTY keys
// vs. hand-held pen tracing glowing "a" with directional arrows).
// ============================================================================
function renderBeat2(ctx, t) {
  const localT = Math.max(0, t - 5.6);
  drawStudioBackdrop(ctx, { time: t, dim: 0.25 });

  // Top panel: QWERTY Uniform Tap (y = 435..1025)
  drawTopDownKeyboardPanel(ctx, 56, 435, 968, 575, t);

  // Center VS Divider Pill
  // Bottom panel: Hand-held fountain pen tracing glowing 'a' (y = 1055..1735)
  const traceProgress = clamp((localT - 0.35) / 5.6, 0.05, 1.0);
  drawTopDownLetterTracingPanel(ctx, 56, 1055, 968, 675, traceProgress, t);

  // Center comparison badge overlapping divider
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 18;
  ctx.fillStyle = '#15110e';
  drawRoundedRect(ctx, 430, 1012, 220, 56, 28);
  ctx.fill();
  ctx.strokeStyle = '#f6c453';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#f6c453';
  ctx.font = `900 22px 'Inter', sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('VS. PROCESS', 540, 1040);
  ctx.restore();
}

// ============================================================================
// BEAT 3 (12.70s - 17.05s): Return to desk X-ray showing golden nerve impulses
// traveling from hand & eyes into brain. (t = 15.0s is Preview Frame 2!)
// ============================================================================
function renderBeat3(ctx, t) {
  const localT = Math.max(0, t - 12.7);
  const zoom = lerp(1.18, 1.28, smoothstep(0, 4.3, localT));

  drawStudioBackdrop(ctx, { time: t, camX: -50, camY: -10 });

  ctx.save();
  ctx.translate(540, 995);
  ctx.scale(zoom, zoom);
  ctx.translate(-475, -990);

  const deskY = 1235;
  drawMahoganyDesk(ctx, deskY, 760, 560, 0.9);

  // Live writing notebook
  const writeP = clamp(0.18 + ((localT * 0.28) % 0.78), 0.1, 0.96);
  const nb = drawDeskNotebook(ctx, {
    x: 470,
    y: deskY - 22,
    scale: 1.08,
    writeProgress: writeP,
    glowInk: true,
  });

  // Researcher with full skull X-ray & glowing brain regions
  const sightOn = smoothstep(0.2, 0.9, localT);
  const touchOn = smoothstep(0.7, 1.4, localT);
  const moveOn = smoothstep(1.2, 1.9, localT);

  const anchors = drawResearcherSide(ctx, {
    x: 245,
    y: deskY - 5,
    scale: 1.05,
    time: t,
    mode: 'write',
    handTargetX: nb.nibX,
    handTargetY: nb.nibY,
    headTilt: 0.11,
    xrayAlpha: 0.96,
    rimLightAlpha: 0.85,
    brainOpts: {
      dim: 0,
      overallGlow: 0.92,
      sightGlow: sightOn,
      touchGlow: touchOn,
      movementGlow: moveOn,
      networkAlpha: smoothstep(1.0, 2.0, localT) * 0.9,
      showLabels: true,
      labelScale: 1.0,
    },
  });

  // 1. Visual Pathway: Sight ray from glowing ink -> Eye -> Optic Nerve -> Occipital Cortex!
  drawImpulseStream(
    ctx,
    [nb.nibX, nb.nibY],
    [nb.nibX - 65, nb.nibY - 120],
    [anchors.eye.x + 48, anchors.eye.y + 42],
    [anchors.eye.x, anchors.eye.y],
    t,
    '#ffe066',
    sightOn,
    4,
    true
  );
  drawImpulseStream(
    ctx,
    [anchors.eye.x, anchors.eye.y],
    [anchors.eye.x - 28, anchors.eye.y - 4],
    [anchors.occipital.x + 35, anchors.occipital.y + 12],
    [anchors.occipital.x, anchors.occipital.y],
    t + 0.25,
    '#ffe066',
    sightOn,
    4,
    false
  );

  // 2. Sensorimotor Pathway: Hand/Nib -> Wrist -> Elbow -> Shoulder -> Brainstem -> Touch/Movement Cortex!
  drawImpulseStream(
    ctx,
    [nb.nibX - 16, nb.nibY - 12],
    [anchors.wrist.x + 15, anchors.wrist.y],
    [anchors.elbow.x + 18, anchors.elbow.y - 10],
    [anchors.shoulder.x + 8, anchors.shoulder.y],
    t,
    '#f6c453',
    touchOn,
    5,
    false
  );
  drawImpulseStream(
    ctx,
    [anchors.shoulder.x + 8, anchors.shoulder.y],
    [anchors.brainstem.x - 6, anchors.brainstem.y + 45],
    [anchors.brainstem.x, anchors.brainstem.y],
    [anchors.sensorimotor.x, anchors.sensorimotor.y],
    t + 0.35,
    '#ffae38',
    Math.max(touchOn, moveOn),
    5,
    false
  );

  // Banker's lamp + drifting golden dust motes
  drawBankersLamp(ctx, {
    baseX: 875,
    baseY: deskY - 22,
    scale: 0.96,
    coneAlpha: 0.85,
    targetSpotX: 540,
    time: t,
  });
  drawDustMotes(ctx, t, 28, { x: 220, y: 700, w: 650, h: 480 }, 0.75);

  ctx.restore();
}

/**
 * Glowing golden neural fiber curve with traveling action-potential impulse orbs!
 */
function drawImpulseStream(ctx, p0, p1, p2, p3, time, color, alpha, packetCount = 4, dashed = false) {
  if (alpha <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);

  // Outer glow nerve tract
  ctx.shadowColor = color;
  ctx.shadowBlur = 14;
  ctx.strokeStyle = hexToRgba(color, dashed ? 0.45 : 0.72);
  ctx.lineWidth = dashed ? 2.4 : 3.6;
  if (dashed) ctx.setLineDash([7, 7]);
  ctx.beginPath();
  ctx.moveTo(p0[0], p0[1]);
  ctx.bezierCurveTo(p1[0], p1[1], p2[0], p2[1], p3[0], p3[1]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.shadowBlur = 0;

  // Traveling glowing golden impulse packets
  for (let i = 0; i < packetCount; i++) {
    const u = (time * 0.95 + i / packetCount) % 1;
    const pt = cubicPoint(p0, p1, p2, p3, u);

    const g = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, 15);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.38, color);
    g.addColorStop(1, 'rgba(246, 196, 83, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 15, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

// ============================================================================
// BEAT 4 (17.05s - 23.60s): Side profile of 256-sensor EEG-cap subject writing
// on tablet beside live scrolling wave monitor.
// ============================================================================
function renderBeat4(ctx, t) {
  const localT = Math.max(0, t - 17.05);
  drawStudioBackdrop(ctx, { time: t, dim: 0.3 });

  const deskY = 1380;
  drawMahoganyDesk(ctx, deskY, 560, 440, 0.55);

  // Live Multi-Channel EEG Monitor mounted on right (x = 490..1030, y = 475..1045)
  drawEEGMonitor(ctx, {
    x: 486,
    y: 475,
    w: 546,
    h: 555,
    time: t,
    title: '256-SENSOR HD-EEG · RECORDING',
    active: true,
  });

  // Ribbon cable bundle sweeping from behind subject's EEG cap into EEG monitor amplifier port
  ctx.save();
  const wireCols = ['#f6c453', '#52d1a2', '#70a5ff', '#e8836b'];
  for (let i = 0; i < wireCols.length; i++) {
    ctx.strokeStyle = hexToRgba(wireCols[i], 0.58);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(135, 1115 + i * 6);
    ctx.bezierCurveTo(60, 1180 + i * 10, 390, 1160 + i * 8, 515, 1030);
    ctx.stroke();
  }
  ctx.restore();

  // Angled Digital Drawing Tablet on desk with live glowing stylus trace
  const tabX = 435;
  const tabY = deskY - 24;
  ctx.save();
  ctx.translate(tabX, tabY);
  // Tablet stand + glass screen
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.moveTo(-15, 12);
  ctx.lineTo(245, 12);
  ctx.lineTo(220, -44);
  ctx.lineTo(15, -44);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Illuminated tablet canvas
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.lineTo(232, 6);
  ctx.lineTo(212, -38);
  ctx.lineTo(22, -38);
  ctx.closePath();
  ctx.fill();

  // Live written golden trace on tablet
  const strokeLen = 35 + ((localT * 45) % 145);
  ctx.strokeStyle = '#f6c453';
  ctx.lineWidth = 3.2;
  ctx.shadowColor = '#f6c453';
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.moveTo(35, -15);
  for (let sx = 0; sx <= strokeLen; sx += 6) {
    ctx.lineTo(35 + sx, -15 + Math.sin(sx * 0.16) * 7);
  }
  ctx.stroke();
  ctx.restore();

  const stylusNibX = tabX + 35 + strokeLen;
  const stylusNibY = tabY - 15 + Math.sin(strokeLen * 0.16) * 7;

  // 256-Sensor High-Density EEG-Cap Subject writing on tablet
  drawResearcherSide(ctx, {
    x: 215,
    y: deskY - 6,
    scale: 1.08,
    time: t,
    mode: 'tablet',
    handTargetX: stylusNibX,
    handTargetY: stylusNibY,
    headTilt: 0.15,
    eegCap: true,
    xrayAlpha: smoothstep(2.4, 3.6, localT) * 0.55,
    rimLightAlpha: 0.6,
    brainOpts: {
      movementGlow: 0.95,
      touchGlow: 0.95,
      sightGlow: 0.95,
      networkAlpha: 0.95,
      overallGlow: 0.85,
    },
  });

  drawPanelTag(ctx, 64, 475, '256-CHANNEL EEG LAB STUDY', '#f6c453', 'rgba(21, 17, 14, 0.92)');
}

// ============================================================================
// BEAT 5 (23.60s - 29.40s): Full-frame anatomical brain pulsing with connected
// golden nodes, theta (C3/Cz/C4) & alpha (P3/Pz/O1) wave graphs, and handwritten
// note card. (t = 28.0s is Preview Frame 3!)
// ============================================================================
function renderBeat5(ctx, t) {
  const localT = Math.max(0, t - 23.6);
  drawStudioBackdrop(ctx, { time: t, dim: 0.15 });

  // Hero Full-Frame Multi-Layer Anatomical Brain (centered at x=540, y=735, scale=2.05)
  const brainScale = lerp(1.92, 2.08, smoothstep(0, 5.5, localT));
  drawAnatomicalBrain(ctx, {
    x: 545,
    y: 735,
    scale: brainScale,
    facing: 1,
    time: t,
    dim: 0,
    overallGlow: 1.0,
    showSkull: true,
    skullOpacity: 0.48,
    movementGlow: 0.95,
    touchGlow: 0.95,
    sightGlow: 0.95,
    frontalGlow: 0.55,
    networkAlpha: 1.0,
    showNodeNames: true,
    showLabels: false,
  });

  // Side-by-side Theta & Alpha Wave Rhythm Cards (y = 1135..1455)
  drawRhythmWaveCard(ctx, {
    x: 52,
    y: 1135,
    w: 472,
    h: 310,
    time: t,
    band: 'THETA RHYTHM (4–8 Hz)',
    electrodes: ['C3', 'Cz', 'C4'],
    subtitle: 'Sensorimotor Memory Encoding',
    freq: 4.5,
    color: '#f6c453',
  });

  drawRhythmWaveCard(ctx, {
    x: 556,
    y: 1135,
    w: 472,
    h: 310,
    time: t,
    band: 'ALPHA RHYTHM (8–12 Hz)',
    electrodes: ['P3', 'Pz', 'O1'],
    subtitle: 'Parietal-Visual Integration',
    freq: 8.6,
    color: '#6ee7b7',
  });

  // Pinned Cream Handwritten Note Card at bottom (y = 1485..1765)
  const cardSlide = easeOutCubic(clamp((localT - 0.3) / 0.7, 0, 1));
  ctx.save();
  ctx.translate(540, lerp(1720, 1625, cardSlide));
  ctx.rotate(-0.018);

  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = '#fbf2df';
  drawRoundedRect(ctx, -460, -125, 920, 245, 20);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  ctx.strokeStyle = '#e5c17b';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Ruled lines + red margin
  ctx.strokeStyle = 'rgba(130, 152, 180, 0.35)';
  ctx.lineWidth = 1.5;
  for (let ly = -50; ly <= 78; ly += 42) {
    ctx.beginPath();
    ctx.moveTo(-425, ly);
    ctx.lineTo(425, ly);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(210, 95, 95, 0.4)';
  ctx.beginPath();
  ctx.moveTo(-345, -105);
  ctx.lineTo(-345, 105);
  ctx.stroke();

  // Brass paperclip at top-left
  ctx.strokeStyle = '#d49e39';
  ctx.lineWidth = 5;
  drawRoundedRect(ctx, -405, -140, 28, 66, 12);
  ctx.stroke();

  // Handwritten note text + glowing gold underline (strictly fitted inside note card margins!)
  ctx.fillStyle = '#2a1b12';
  ctx.font = `700 48px 'Caveat', cursive, sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Theta + Alpha rhythms = absorb new info', -315, -26, 720);
  ctx.fillText('& build lasting long-term memories', -315, 34, 720);

  const ulWidth = clamp((localT - 1.2) / 2.6, 0, 1) * 580;
  if (ulWidth > 4) {
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-315, 62);
    ctx.lineTo(-315 + ulWidth, 62);
    ctx.stroke();
  }

  ctx.restore();
}

function drawRhythmWaveCard(ctx, opts) {
  const { x, y, w, h, time, band, electrodes, subtitle, freq, color } = opts;
  ctx.save();
  ctx.fillStyle = 'rgba(19, 23, 31, 0.94)';
  drawRoundedRect(ctx, x, y, w, h, 22);
  ctx.fill();
  ctx.strokeStyle = hexToRgba(color, 0.5);
  ctx.lineWidth = 2.2;
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.font = `800 21px 'Inter', sans-serif`;
  ctx.textAlign = 'left';
  ctx.fillText(band, x + 24, y + 38);

  ctx.fillStyle = 'rgba(203, 213, 225, 0.72)';
  ctx.font = `500 16px 'Inter', sans-serif`;
  ctx.fillText(subtitle, x + 24, y + 64);

  for (let i = 0; i < electrodes.length; i++) {
    const cy = y + 118 + i * 68;
    ctx.fillStyle = color;
    ctx.font = `700 18px 'JetBrains Mono', monospace`;
    ctx.fillText(electrodes[i], x + 24, cy + 5);

    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = 8;
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    const plotX = x + 78;
    const plotW = w - 102;
    for (let s = 0; s <= 75; s++) {
      const u = s / 75;
      const px = plotX + u * plotW;
      const py =
        cy +
        Math.sin(u * freq * Math.PI - time * 5.6 + i * 0.45) *
          (18 * (0.75 + 0.25 * Math.sin(u * 4 - time * 2)));
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

// ============================================================================
// BEAT 6 (29.40s - 34.35s): Macro zoom on single mechanical key switch depressing
// -> laptop screen rapid typing.
// ============================================================================
function renderBeat6(ctx, t) {
  const localT = Math.max(0, t - 29.4);
  drawStudioBackdrop(ctx, { time: t, dim: 0.75 });

  if (t < 32.35) {
    // 6A: Macro Mechanical Key Switch cutaway depressing repeatedly
    drawPanelTag(ctx, 68, 455, 'KEYBOARD MECHANICS · IDENTICAL MOTION', '#93c5fd', 'rgba(15, 23, 42, 0.92)');

    const pressWave = 0.5 - 0.5 * Math.cos(localT * Math.PI * 2.2);
    drawMacroMechanicalSwitch(ctx, 540, 1140, 1.52, pressWave, t);

    // Sub-caption metric card below switch
    ctx.save();
    ctx.fillStyle = 'rgba(20, 26, 36, 0.92)';
    drawRoundedRect(ctx, 180, 1545, 720, 120, 22);
    ctx.fill();
    ctx.strokeStyle = 'rgba(147, 197, 253, 0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#e2e8f0';
    ctx.font = `700 28px 'Inter', sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('Every letter A–Z = Same 4mm Vertical Tap', 540, 1595);
    ctx.fillStyle = '#94a3b8';
    ctx.font = `500 21px 'Inter', sans-serif`;
    ctx.fillText('Zero letter-shape feedback to motor or touch cortex', 540, 1634);
    ctx.restore();
  } else {
    // 6B (32.35s - 34.35s): Laptop screen rapid typing
    const subT = t - 32.35;
    const zoom = lerp(1.12, 1.0, easeOutCubic(clamp(subT / 0.45, 0, 1)));

    ctx.save();
    ctx.translate(540, 1080);
    ctx.scale(zoom, zoom);
    ctx.translate(-540, -1080);

    // Sleek Front-Facing Open Laptop Display + Rapid Streaming Text
    ctx.fillStyle = '#334155';
    drawRoundedRect(ctx, 90, 510, 900, 620, 28);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    drawRoundedRect(ctx, 116, 536, 848, 568, 16);
    ctx.fill();

    // Window header + Speed badge
    ctx.fillStyle = '#1e293b';
    drawRoundedRect(ctx, 116, 536, 848, 54, 14);
    ctx.fill();
    for (let d = 0; d < 3; d++) {
      ctx.fillStyle = ['#ef4444', '#f59e0b', '#22c55e'][d];
      ctx.beginPath();
      ctx.arc(152 + d * 24, 563, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#60a5fa';
    ctx.font = `800 20px 'JetBrains Mono', monospace`;
    ctx.textAlign = 'right';
    ctx.fillText('114 WPM · RAPID TYPING', 936, 570);

    // Rapid streaming typed lines + blinking caret
    const lines = [
      'Lecture Notes — Cognitive Neuroscience 101',
      'Typing captures fast verbatim text streams at high speed...',
      'Uniform key taps require minimal visuomotor guidance...',
      'Sensory-motor network remains quiet during rapid input...',
      'Fast output, shallow sensorimotor encoding trace.',
    ];
    const totalChars = Math.floor(subT * 145) + 45;
    let remaining = totalChars;

    ctx.textAlign = 'left';
    for (let l = 0; l < lines.length; l++) {
      if (remaining <= 0) break;
      const slice = lines[l].slice(0, remaining);
      remaining -= slice.length;
      const ly = 650 + l * 78;
      ctx.fillStyle = l === 0 ? '#93c5fd' : '#e2e8f0';
      ctx.font = l === 0 ? `800 28px 'Inter', sans-serif` : `500 25px 'JetBrains Mono', monospace`;
      ctx.fillText(slice, 156, ly);

      if (remaining <= 0) {
        const cw = ctx.measureText(slice).width;
        ctx.fillStyle = '#60a5fa';
        ctx.fillRect(160 + cw, ly - 24, 12, 30);
      }
    }

    // Angled Laptop Keyboard Base below screen with fast flashing keys!
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.moveTo(90, 1132);
    ctx.lineTo(990, 1132);
    ctx.lineTo(1045, 1480);
    ctx.lineTo(35, 1480);
    ctx.closePath();
    ctx.fill();

    const hotKey = Math.floor(t * 22) % 24;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 8; c++) {
        const idx = r * 8 + c;
        const isHit = idx === hotKey || idx === (hotKey + 7) % 24;
        const kx = 128 + c * 104 - r * 8;
        const ky = 1168 + r * 72 + (isHit ? 4 : 0);
        ctx.fillStyle = isHit ? '#60a5fa' : '#1e293b';
        drawRoundedRect(ctx, kx, ky, 90, 54, 10);
        ctx.fill();
      }
    }

    ctx.restore();
  }
}

// ============================================================================
// BEAT 7 (34.35s - 44.30s): Side-by-side brain comparison (dim TYPING brain +
// flat waves vs. glowing golden HANDWRITING brain + active waves).
// ============================================================================
function renderBeat7(ctx, t) {
  drawStudioBackdrop(ctx, { time: t, dim: 0.35 });

  // LEFT CARD: TYPING (Dim Brain + Flat Waves)
  ctx.save();
  ctx.fillStyle = 'rgba(20, 24, 33, 0.92)';
  drawRoundedRect(ctx, 42, 465, 478, 1245, 28);
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = '#94a3b8';
  ctx.font = `900 34px 'Inter', sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('TYPING', 281, 535);
  ctx.fillStyle = 'rgba(148, 163, 184, 0.75)';
  ctx.font = `600 20px 'Inter', sans-serif`;
  ctx.fillText('QUIET NETWORK', 281, 572);

  drawAnatomicalBrain(ctx, {
    x: 281,
    y: 830,
    scale: 1.05,
    facing: 1,
    time: t,
    dim: 0.94,
    overallGlow: 0.04,
    showSkull: true,
    skullOpacity: 0.35,
    movementGlow: 0.05,
    touchGlow: 0.0,
    sightGlow: 0.05,
    networkAlpha: 0.08,
  });

  // Flat muted EEG wave traces
  const waveNames = ['Motor (C3)', 'Touch (P3)', 'Sight (O1)'];
  for (let i = 0; i < 3; i++) {
    const wy = 1180 + i * 135;
    ctx.fillStyle = '#64748b';
    ctx.font = `700 18px 'JetBrains Mono', monospace`;
    ctx.textAlign = 'left';
    ctx.fillText(waveNames[i], 76, wy - 24);

    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let s = 0; s <= 60; s++) {
      const u = s / 60;
      const px = 76 + u * 408;
      const py = wy + Math.sin(u * 14 - t * 3 + i) * 2.5;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
  drawRoundedRect(ctx, 86, 1580, 390, 74, 16);
  ctx.fill();
  ctx.fillStyle = '#94a3b8';
  ctx.font = `700 21px 'Inter', sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('WEAKER MEMORY TRACE', 281, 1624);
  ctx.restore();

  // RIGHT CARD: HANDWRITING (Glowing Golden Brain + Active Waves)
  ctx.save();
  const rightGrad = ctx.createLinearGradient(560, 465, 560, 1710);
  rightGrad.addColorStop(0, 'rgba(38, 28, 19, 0.95)');
  rightGrad.addColorStop(1, 'rgba(22, 16, 12, 0.95)');
  ctx.fillStyle = rightGrad;
  drawRoundedRect(ctx, 560, 465, 478, 1245, 28);
  ctx.fill();
  ctx.strokeStyle = '#f6c453';
  ctx.lineWidth = 3.2;
  ctx.stroke();

  ctx.fillStyle = '#f6c453';
  ctx.font = `900 34px 'Inter', sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('HANDWRITING', 799, 535);
  ctx.fillStyle = '#fde68a';
  ctx.font = `700 20px 'Inter', sans-serif`;
  ctx.fillText('FULL SENSORIMOTOR SYNC', 799, 572);

  drawAnatomicalBrain(ctx, {
    x: 799,
    y: 830,
    scale: 1.05,
    facing: -1, // Mirrored cleanly inward for symmetric editorial comparison!
    time: t,
    dim: 0,
    overallGlow: 0.95,
    showSkull: true,
    skullOpacity: 0.45,
    movementGlow: 1.0,
    touchGlow: 1.0,
    sightGlow: 1.0,
    frontalGlow: 0.6,
    networkAlpha: 1.0,
  });

  // High-amplitude glowing golden Theta/Alpha wave traces
  const activeCols = ['#f6c453', '#ffba49', '#6ee7b7'];
  for (let i = 0; i < 3; i++) {
    const wy = 1180 + i * 135;
    ctx.fillStyle = activeCols[i];
    ctx.font = `700 18px 'JetBrains Mono', monospace`;
    ctx.textAlign = 'left';
    ctx.fillText(waveNames[i], 594, wy - 24);

    ctx.save();
    ctx.shadowColor = activeCols[i];
    ctx.shadowBlur = 10;
    ctx.strokeStyle = activeCols[i];
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    for (let s = 0; s <= 65; s++) {
      const u = s / 65;
      const px = 594 + u * 408;
      const py =
        wy +
        Math.sin(u * (5.5 + i * 1.5) * Math.PI - t * 6.0 + i) *
          (24 * (0.72 + 0.28 * Math.sin(u * 5 - t * 2)));
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
  }

  ctx.fillStyle = 'rgba(246, 196, 83, 0.18)';
  drawRoundedRect(ctx, 604, 1580, 390, 74, 16);
  ctx.fill();
  ctx.strokeStyle = '#f6c453';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#f6c453';
  ctx.font = `800 21px 'Inter', sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('STRONGER MEMORY TRACE', 799, 1624);
  ctx.restore();
}

// ============================================================================
// BEAT 8 (44.30s - 48.05s): Split desk of two kids (handwriting vs. typing)
// -> d/b/p flashcards with gold checkmark on handwriting.
// Note: t = 45.0s is Preview Frame 4!
// ============================================================================
function renderBeat8(ctx, t) {
  const localT = Math.max(0, t - 44.3);
  drawStudioBackdrop(ctx, { time: t, dim: 0.2 });

  // Vertical Split Divider Cards
  drawSplitBackdropColumns(ctx, 'KIDS · HANDWRITING', 'KIDS · TYPING');

  // Flashcards pop in quickly (0.15s..0.55s) so at t = 45.0s (localT = 0.70s) they are 100% crisp!
  const cardPop = easeOutBack(clamp((localT - 0.12) / 0.42, 0, 1), 1.3);

  // LEFT: Handwriting d / b / p Flashcards + Gleaming Gold Checkmark!
  drawLetterFlashcardsGroup(ctx, 280, 765, cardPop, true, t);

  // RIGHT: Typing d / b / p Flashcards (mirror-letter confusion / muted)
  drawLetterFlashcardsGroup(ctx, 800, 765, cardPop, false, t);

  // Seated Illustrated Kids at Split Desks (y = 1480)
  drawSplitSubjectAtDesk(ctx, {
    cx: 280,
    deskY: 1490,
    scale: 0.98,
    age: 'kid',
    activity: 'write',
    time: t,
    accentGold: true,
  });

  drawSplitSubjectAtDesk(ctx, {
    cx: 800,
    deskY: 1490,
    scale: 0.98,
    age: 'kid',
    activity: 'type',
    time: t,
    accentGold: false,
  });
}

function drawSplitBackdropColumns(ctx, leftLabel, rightLabel) {
  // Left warm column (Handwriting)
  ctx.save();
  const lg = ctx.createLinearGradient(42, 460, 42, 1740);
  lg.addColorStop(0, 'rgba(42, 30, 20, 0.92)');
  lg.addColorStop(1, 'rgba(22, 16, 12, 0.94)');
  ctx.fillStyle = lg;
  drawRoundedRect(ctx, 42, 460, 476, 1270, 28);
  ctx.fill();
  ctx.strokeStyle = '#f6c453';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#f6c453';
  ctx.font = `900 25px 'Inter', sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(leftLabel, 280, 518);

  // Right cool slate column (Typing)
  ctx.fillStyle = 'rgba(20, 25, 35, 0.92)';
  drawRoundedRect(ctx, 562, 460, 476, 1270, 28);
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = '#94a3b8';
  ctx.font = `900 25px 'Inter', sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(rightLabel, 800, 518);
  ctx.restore();
}

function drawLetterFlashcardsGroup(ctx, cx, cy, popScale, isWinner, time) {
  if (popScale <= 0.01) return;
  const letters = ['d', 'b', 'p'];
  const offsets = [
    { dx: -126, dy: 14, rot: -0.1 },
    { dx: 0, dy: -12, rot: 0 },
    { dx: 126, dy: 14, rot: 0.1 },
  ];

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(popScale, popScale);

  for (let i = 0; i < 3; i++) {
    const o = offsets[i];
    ctx.save();
    ctx.translate(o.dx, o.dy);
    ctx.rotate(o.rot);

    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = isWinner ? '#fcf4e3' : '#263042';
    drawRoundedRect(ctx, -64, -92, 128, 184, 18);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.shadowColor = 'transparent';

    ctx.strokeStyle = isWinner ? '#f6c453' : '#475569';
    ctx.lineWidth = isWinner ? 3 : 2;
    ctx.stroke();

    // Baseline guide on flashcard
    ctx.strokeStyle = isWinner ? 'rgba(180, 130, 65, 0.35)' : 'rgba(148, 163, 184, 0.2)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-44, 42);
    ctx.lineTo(44, 42);
    ctx.stroke();

    // Bold letterform
    ctx.fillStyle = isWinner ? '#291910' : '#94a3b8';
    ctx.font = `800 96px 'Inter', sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(letters[i], 0, 2);

    ctx.restore();
  }

  if (isWinner) {
    // Gleaming Gold Checkmark Seal Badge!
    const pulse = 1 + 0.04 * Math.sin(time * 5);
    ctx.save();
    ctx.translate(0, 152);
    ctx.scale(pulse, pulse);

    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 56);
    g.addColorStop(0, '#fff3b0');
    g.addColorStop(0.55, '#f6c453');
    g.addColorStop(1, '#d97706');
    ctx.shadowColor = 'rgba(246, 196, 83, 0.6)';
    ctx.shadowBlur = 22;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Crisp vector checkmark
    ctx.strokeStyle = '#1c1209';
    ctx.lineWidth = 8.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-18, 2);
    ctx.lineTo(-4, 16);
    ctx.lineTo(20, -14);
    ctx.stroke();

    ctx.fillStyle = '#fde68a';
    ctx.font = `800 20px 'Inter', sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('BETTER RECOGNITION', 0, 74);
    ctx.restore();
  } else {
    // Subtle mirror-confusion badge under typing kids' cards
    ctx.save();
    ctx.translate(0, 152);
    ctx.fillStyle = 'rgba(30, 41, 59, 0.95)';
    drawRoundedRect(ctx, -90, -28, 180, 56, 28);
    ctx.fill();
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#94a3b8';
    ctx.font = `700 22px 'Inter', sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('d ↔ b ?', 0, 0);
    ctx.restore();
  }

  ctx.restore();
}

// ============================================================================
// BEAT 9 (48.05s - 50.80s): Split desk of two adults (handwriting vs. typing)
// -> side-by-side recalled word lists showing longer highlight for handwriting.
// ============================================================================
function renderBeat9(ctx, t) {
  const localT = Math.max(0, t - 48.05);
  drawStudioBackdrop(ctx, { time: t, dim: 0.2 });

  drawSplitBackdropColumns(ctx, 'ADULTS · HANDWRITING', 'ADULTS · TYPING');

  const reveal = easeOutCubic(clamp(localT / 1.15, 0.25, 1));

  // Side-by-side Recalled Word Lists (y = 560..1130)
  drawRecalledWordListCard(ctx, 74, 560, 412, 560, true, reveal);
  drawRecalledWordListCard(ctx, 594, 560, 412, 560, false, reveal);

  // Seated Illustrated Adults at Split Desks (y = 1520)
  drawSplitSubjectAtDesk(ctx, {
    cx: 280,
    deskY: 1535,
    scale: 0.98,
    age: 'adult',
    activity: 'write',
    time: t,
    accentGold: true,
  });

  drawSplitSubjectAtDesk(ctx, {
    cx: 800,
    deskY: 1535,
    scale: 0.98,
    age: 'adult',
    activity: 'type',
    time: t,
    accentGold: false,
  });
}

function drawRecalledWordListCard(ctx, x, y, w, h, isHandwriting, reveal) {
  const words = [
    '1. Synaptic Plasticity',
    '2. Motor Cortex Trace',
    '3. Theta Oscillation',
    '4. Tactile Feedback',
    '5. Visual Contours',
    '6. Spatial Anchors',
    '7. Deep Paraphrase',
    '8. Contextual Recall',
  ];
  const litCount = isHandwriting ? 8 : 3;

  ctx.save();
  ctx.fillStyle = isHandwriting ? 'rgba(28, 22, 16, 0.95)' : 'rgba(15, 20, 28, 0.95)';
  drawRoundedRect(ctx, x, y, w, h, 20);
  ctx.fill();
  ctx.strokeStyle = isHandwriting ? 'rgba(246, 196, 83, 0.55)' : 'rgba(148, 163, 184, 0.25)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = isHandwriting ? '#fde68a' : '#94a3b8';
  ctx.font = `800 19px 'JetBrains Mono', monospace`;
  ctx.textAlign = 'left';
  ctx.fillText('RECALLED WORD LIST', x + 22, y + 38);

  // Vertical Highlight Meter Bar on Left Edge showing dramatically longer highlight for handwriting!
  const maxBarH = (litCount / words.length) * (h - 94) * reveal;
  ctx.fillStyle = isHandwriting ? '#f6c453' : '#64748b';
  if (isHandwriting) {
    ctx.shadowColor = '#f6c453';
    ctx.shadowBlur = 14;
  }
  drawRoundedRect(ctx, x + 18, y + 66, 12, Math.max(12, maxBarH), 6);
  ctx.fill();
  ctx.shadowBlur = 0;

  for (let i = 0; i < words.length; i++) {
    const ry = y + 66 + i * 58;
    const isRecalled = i < Math.ceil(litCount * reveal);

    if (isRecalled) {
      ctx.fillStyle = isHandwriting ? 'rgba(246, 196, 83, 0.22)' : 'rgba(100, 116, 139, 0.22)';
      drawRoundedRect(ctx, x + 42, ry, w - 62, 46, 10);
      ctx.fill();

      ctx.fillStyle = isHandwriting ? '#fff7db' : '#cbd5e1';
      ctx.font = `700 20px 'Inter', sans-serif`;
      ctx.textAlign = 'left';
      ctx.fillText(words[i], x + 58, ry + 29);

      ctx.fillStyle = isHandwriting ? '#f6c453' : '#94a3b8';
      ctx.textAlign = 'right';
      ctx.fillText('✓', x + w - 34, ry + 29);
    } else {
      ctx.fillStyle = 'rgba(51, 65, 85, 0.22)';
      drawRoundedRect(ctx, x + 42, ry, w - 62, 46, 10);
      ctx.fill();
      ctx.fillStyle = 'rgba(100, 116, 139, 0.35)';
      ctx.font = `500 20px 'Inter', sans-serif`;
      ctx.textAlign = 'left';
      ctx.fillText('— forgotten —', x + 58, ry + 29);
    }
  }

  ctx.restore();
}

// ============================================================================
// BEAT 10 (50.80s - 74.21s):
// 10A (50.80 - 60.00s): Zoom-in on researcher thinking at desk (ticking clock)
//     as floating text condenses into 3-bullet handwritten note.
// 10B (60.00 - 64.60s): Quick laptop speed-typing checklist.
// 10C (64.60 - 68.95s): Final glowing brain radiating golden lines (t=65.0s = Preview 5!).
// 10D (68.95 - 74.21s): "Follow" phone-card outro.
// ============================================================================
function renderBeat10(ctx, t) {
  if (t < 60.0) {
    renderBeat10A_ThinkingDesk(ctx, t);
  } else if (t < 64.6) {
    renderWhipTransition(
      ctx,
      t,
      60.0,
      (c) => renderBeat10A_ThinkingDesk(c, 59.98),
      (c) => renderBeat10B_SpeedChecklist(c, t),
      'horizontal'
    );
  } else if (t < 68.95) {
    renderWhipTransition(
      ctx,
      t,
      64.6,
      (c) => renderBeat10B_SpeedChecklist(c, 64.58),
      (c) => renderBeat10C_RadiatingBrain(c, t),
      'zoom'
    );
  } else {
    renderWhipTransition(
      ctx,
      t,
      68.95,
      (c) => renderBeat10C_RadiatingBrain(c, 68.93),
      (c) => renderBeat10D_FollowOutro(c, t),
      'vertical'
    );
  }
}

function renderBeat10A_ThinkingDesk(ctx, t) {
  const localT = Math.max(0, t - 50.8);
  const zoom = lerp(1.0, 1.12, smoothstep(0, 9.0, localT));

  // Studio backdrop WITH prominent ticking brass wall clock!
  drawStudioBackdrop(ctx, {
    time: t,
    camX: 0,
    camY: -20,
    showClock: true,
    clockX: 855,
    clockY: 575,
    clockScale: 1.15,
  });

  ctx.save();
  ctx.translate(540, 1080);
  ctx.scale(zoom, zoom);
  ctx.translate(-540, -1080);

  // Floating Raw Text Chips swirling downward & condensing into her summary!
  const rawChips = [
    { text: 'verbatim lecture stream...', sx: 165, sy: 515 },
    { text: '140 words per minute...', sx: 460, sy: 475 },
    { text: 'extra filler details...', sx: 225, sy: 635 },
    { text: 'complex terminology...', sx: 615, sy: 590 },
    { text: 'unfiltered clauses...', sx: 170, sy: 760 },
  ];
  const condenseP = smoothstep(1.2, 6.2, localT);

  for (let i = 0; i < rawChips.length; i++) {
    const ch = rawChips[i];
    const itemP = clamp(condenseP * 1.3 - i * 0.12, 0, 1);
    const cx = lerp(ch.sx + Math.sin(t * 1.8 + i) * 14, 490, easeInOutCubic(itemP));
    const cy = lerp(ch.sy + Math.cos(t * 1.5 + i) * 10, 1380, easeInOutCubic(itemP));
    const alpha = (1 - smoothstep(0.68, 0.98, itemP)) * 0.88;

    if (alpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(cx, cy);
      const s = lerp(1, 0.45, itemP);
      ctx.scale(s, s);
      ctx.fillStyle = 'rgba(34, 28, 24, 0.88)';
      drawRoundedRect(ctx, -145, -24, 290, 48, 24);
      ctx.fill();
      ctx.strokeStyle = 'rgba(246, 196, 83, 0.45)';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.fillStyle = '#fde68a';
      ctx.font = `600 19px 'Inter', sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ch.text, 0, 0);
      ctx.restore();
    }
  }

  const deskY = 1320;
  drawMahoganyDesk(ctx, deskY, 680, 500, 0.9);

  // Compute live pen target moving across the 3 condensed bullets on her desk note card
  const writeP = clamp((localT - 2.0) / 5.8, 0, 1);
  const bulletIdx = Math.min(2, Math.floor(writeP * 3));
  const bulletFrac = (writeP * 3) - bulletIdx;
  const penX = lerp(310, 650, clamp(bulletFrac, 0, 1));
  const penY = 1435 + bulletIdx * 66;

  // Front-facing 2.5D Researcher thinking & writing
  drawResearcherFront(ctx, {
    x: 540,
    y: deskY - 8,
    scale: 1.05,
    time: t,
    writeProgress: writeP,
    penTargetX: penX,
    penTargetY: 1322,
  });

  // Prominent Foreground 3-Bullet Handwritten Summary Card on Desk!
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.58)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = '#fcf3e1';
  drawRoundedRect(ctx, 150, 1365, 780, 295, 22);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#f6c453';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#8c581a';
  ctx.font = `800 18px 'Inter', sans-serif`;
  ctx.textAlign = 'left';
  ctx.fillText('DISTILLED IN YOUR OWN WORDS:', 195, 1408);

  const bullets = [
    '• Slow down & filter what matters',
    '• Connect core ideas actively',
    '• Rewrite in your own words',
  ];

  for (let b = 0; b < 3; b++) {
    const by = 1468 + b * 64;
    const bProg = clamp(writeP * 3 - b, 0, 1);

    ctx.strokeStyle = 'rgba(140, 158, 180, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(195, by + 16);
    ctx.lineTo(885, by + 16);
    ctx.stroke();

    if (bProg > 0.02) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(185, by - 36, 705 * bProg, 58);
      ctx.clip();

      ctx.fillStyle = '#291910';
      ctx.font = `700 42px 'Caveat', 'Inter', cursive`;
      ctx.fillText(bullets[b], 198, by);
      ctx.restore();
    }
  }
  ctx.restore();

  // Emerald Banker's Lamp on Left Edge casting warm cone
  drawBankersLamp(ctx, {
    baseX: 965,
    baseY: deskY - 18,
    scale: 0.88,
    coneAlpha: 0.72,
    targetSpotX: 540,
    time: t,
  });

  ctx.restore();
}

function renderBeat10B_SpeedChecklist(ctx, t) {
  const localT = Math.max(0, t - 60.0);
  drawStudioBackdrop(ctx, { time: t, dim: 0.55 });

  ctx.save();
  // Clean Modern Laptop Speed-Typing Checklist Card
  ctx.fillStyle = 'rgba(18, 24, 36, 0.96)';
  drawRoundedRect(ctx, 84, 520, 912, 1060, 32);
  ctx.fill();
  ctx.strokeStyle = '#60a5fa';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Header Badge
  ctx.fillStyle = 'rgba(37, 99, 235, 0.22)';
  drawRoundedRect(ctx, 134, 576, 812, 92, 20);
  ctx.fill();
  ctx.fillStyle = '#93c5fd';
  ctx.font = `900 34px 'Inter', sans-serif`;
  ctx.textAlign = 'left';
  ctx.fillText('TYPING · BUILT FOR SPEED', 168, 634);

  ctx.fillStyle = '#38bdf8';
  ctx.font = `800 26px 'JetBrains Mono', monospace`;
  ctx.textAlign = 'right';
  ctx.fillText('115 WPM ⚡', 912, 633);

  const items = [
    { title: 'High-Speed Capture', sub: 'Record fast meetings & dense raw volume' },
    { title: 'Bulk Drafting & Editing', sub: 'Rearrange paragraphs & search instantly' },
    { title: 'Frictionless Throughput', sub: 'Unbeatable when speed is priority #1' },
  ];

  for (let i = 0; i < items.length; i++) {
    const iy = 735 + i * 240;
    const appear = easeOutBack(clamp((localT - i * 0.55) / 0.48, 0, 1), 1.25);
    if (appear <= 0.01) continue;

    ctx.save();
    ctx.translate(540, iy + 85);
    ctx.scale(appear, appear);
    ctx.translate(-540, -(iy + 85));

    ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
    drawRoundedRect(ctx, 134, iy, 812, 185, 22);
    ctx.fill();
    ctx.strokeStyle = 'rgba(96, 165, 250, 0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Checkmark circle
    ctx.fillStyle = '#2563eb';
    ctx.beginPath();
    ctx.arc(208, iy + 92, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(191, iy + 92);
    ctx.lineTo(203, iy + 105);
    ctx.lineTo(226, iy + 78);
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = `800 32px 'Inter', sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText(items[i].title, 276, iy + 78);

    ctx.fillStyle = '#94a3b8';
    ctx.font = `500 23px 'Inter', sans-serif`;
    ctx.fillText(items[i].sub, 276, iy + 122);

    ctx.restore();
  }

  ctx.restore();
}

function renderBeat10C_RadiatingBrain(ctx, t) {
  // Note: t = 65.0s is Preview Frame 5!
  const localT = Math.max(0, t - 64.6);
  drawStudioBackdrop(ctx, { time: t, dim: 0.05 });

  // Ensure by t = 65.0s (localT = 0.40s) the radiating golden rays & brain glow are already in full glory!
  const rayStrength = clamp(0.75 + localT * 0.35, 0.75, 1.0);
  const scale = lerp(1.96, 2.16, smoothstep(0, 4.2, localT));

  drawAnatomicalBrain(ctx, {
    x: 540,
    y: 865,
    scale,
    facing: 1,
    time: t,
    dim: 0,
    overallGlow: 1.0,
    showSkull: true,
    skullOpacity: 0.52,
    movementGlow: 1.0,
    touchGlow: 1.0,
    sightGlow: 1.0,
    frontalGlow: 0.85,
    networkAlpha: 1.0,
    showLabels: true,
    labelScale: 1.05,
    radiateLines: rayStrength,
  });

  drawDustMotes(ctx, t, 40, { x: 80, y: 460, w: 920, h: 1180 }, 0.9);

  // Golden Editorial Takeaway Card below radiating brain
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 28;
  ctx.fillStyle = 'rgba(24, 18, 13, 0.94)';
  drawRoundedRect(ctx, 110, 1415, 860, 235, 28);
  ctx.fill();
  ctx.strokeStyle = '#f6c453';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.fillStyle = '#fde68a';
  ctx.font = `800 24px 'Inter', sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('WHEN YOU WANT IT TO STICK', 540, 1478);

  ctx.fillStyle = '#ffffff';
  ctx.font = `700 64px 'Caveat', 'Inter', cursive`;
  ctx.fillText('Write it by hand.', 540, 1554);

  const lineW = clamp(0.45 + localT * 0.55, 0.45, 1) * 420;
  ctx.strokeStyle = '#f6c453';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(540 - lineW / 2, 1592);
  ctx.lineTo(540 + lineW / 2, 1592);
  ctx.stroke();

  ctx.restore();
}

function renderBeat10D_FollowOutro(ctx, t) {
  const localT = Math.max(0, t - 68.95);
  drawStudioBackdrop(ctx, { time: t, dim: 0.1 });
  drawDustMotes(ctx, t, 36, { x: 80, y: 420, w: 920, h: 1300 }, 0.85);

  const cardPop = easeOutBack(clamp(localT / 0.55, 0, 1), 1.15);
  const clicked = t >= 71.55; // Exact word "follow" in voiceover is at 71.56s!
  const clickWave = clicked ? clamp((t - 71.55) / 0.35, 0, 1) : 0;

  ctx.save();
  ctx.translate(540, 1085);
  ctx.scale(cardPop, cardPop);

  // Sleek 2.5D Smartphone Frame
  ctx.shadowColor = 'rgba(0, 0, 0, 0.68)';
  ctx.shadowBlur = 42;
  ctx.shadowOffsetY = 20;
  ctx.fillStyle = '#261e19';
  drawRoundedRect(ctx, -310, -560, 620, 1120, 64);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.shadowColor = 'transparent';

  ctx.strokeStyle = '#f6c453';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Inner OLED Screen
  ctx.fillStyle = '#14100d';
  drawRoundedRect(ctx, -286, -536, 572, 1072, 48);
  ctx.fill();

  // Dynamic Island speaker pill
  ctx.fillStyle = '#070504';
  drawRoundedRect(ctx, -78, -508, 156, 32, 16);
  ctx.fill();

  // Glowing Mini Brain Avatar Circle
  ctx.fillStyle = 'rgba(246, 196, 83, 0.15)';
  ctx.beginPath();
  ctx.arc(0, -310, 96, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f6c453';
  ctx.lineWidth = 3;
  ctx.stroke();

  drawAnatomicalBrain(ctx, {
    x: 4,
    y: -306,
    scale: 0.42,
    facing: 1,
    time: t,
    overallGlow: 0.9,
    movementGlow: 1,
    touchGlow: 1,
    sightGlow: 1,
    networkAlpha: 0.9,
  });

  // Channel Title & Bio
  ctx.fillStyle = '#fdf8ef';
  ctx.font = `900 34px 'Inter', sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('Brain & Learning Lab', 0, -162);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = `500 22px 'Inter', sans-serif`;
  ctx.fillText('Visual Neuroscience · Memory · Focus', 0, -120);

  // Prominent Follow CTA Button (clicks right on "follow me" at t = 71.56s!)
  const btnScale = clicked ? lerp(0.92, 1.04, easeOutBack(clickWave, 2.0)) : 1.0;
  ctx.save();
  ctx.translate(0, -18);
  ctx.scale(btnScale, btnScale);

  ctx.shadowColor = 'rgba(246, 196, 83, 0.55)';
  ctx.shadowBlur = clicked ? 30 : 18;
  ctx.fillStyle = clicked ? '#15803d' : '#f6c453';
  drawRoundedRect(ctx, -210, -44, 420, 88, 44);
  ctx.fill();
  ctx.shadowBlur = 0;

  if (clicked) {
    ctx.strokeStyle = '#86efac';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  ctx.fillStyle = clicked ? '#ffffff' : '#18120d';
  ctx.font = `900 32px 'Inter', sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(clicked ? 'Following ✓' : '+ Follow', 0, 2);
  ctx.restore();

  // Golden Burst Ring on Follow Click
  if (clicked && clickWave < 0.98) {
    ctx.save();
    ctx.strokeStyle = hexToRgba('#f6c453', 1 - clickWave);
    ctx.lineWidth = 4;
    drawRoundedRect(
      ctx,
      -210 - clickWave * 45,
      -62 - clickWave * 28,
      420 + clickWave * 90,
      88 + clickWave * 56,
      54
    );
    ctx.stroke();
    ctx.restore();
  }

  // 3 Mini Vertical Video Thumbnail Cards inside Phone Grid
  for (let c = 0; c < 3; c++) {
    const gx = -234 + c * 162;
    const gy = 90;
    ctx.fillStyle = '#211a15';
    drawRoundedRect(ctx, gx, gy, 144, 240, 16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(246, 196, 83, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = 'rgba(246, 196, 83, 0.28)';
    ctx.beginPath();
    ctx.arc(gx + 72, gy + 95, 32, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    drawRoundedRect(ctx, gx + 20, gy + 165, 104, 12, 6);
    ctx.fill();
    drawRoundedRect(ctx, gx + 34, gy + 188, 76, 10, 5);
    ctx.fill();
  }

  ctx.fillStyle = '#fde68a';
  ctx.font = `700 23px 'Inter', sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('Don’t miss the next neuroscience breakdown', 0, 415);

  ctx.restore();
}
