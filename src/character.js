// Clean 2.5D Illustrated Vector Character Rigs (HTML5 Canvas 2D / SVG Path2D)
// Smooth Bezier anatomy, soft gradient shading, articulated IK arms & sculpted hands — zero 3D primitives.

import { clamp, lerp, hexToRgba, solveTwoBoneIK, drawRoundedRect } from './math.js';
import { drawAnatomicalBrain } from './brain.js';

// Side-profile facial silhouette (facing RIGHT, local origin at center of cranium (0,0), head radius ~88)
const PROFILE_HEAD_SVG =
  'M -52 -78 C -12 -96 42 -88 68 -56 C 80 -40 82 -22 79 -8 ' +
  'C 78 -1 91 14 95 24 C 97 30 91 35 83 36 ' +
  'C 85 43 87 48 83 53 C 80 56 76 56 79 61 ' +
  'C 82 65 78 72 72 74 C 74 84 71 96 58 102 ' +
  'C 40 109 16 102 -2 94 C -8 106 -9 114 -9 120 ' +
  'Q -34 126 -58 118 C -57 104 -60 92 -70 80 ' +
  'C -92 44 -94 -22 -52 -78 Z';

const PROFILE_JAW_SHADOW_SVG =
  'M -2 94 C 16 102 38 107 52 103 C 28 114 4 116 -10 126 C -10 112 -6 102 -2 94 Z';

const PROFILE_HAIR_BACK_SVG =
  'M -56 -78 C -98 -56 -108 12 -82 66 C -72 84 -58 90 -52 84 ' +
  'C -70 46 -74 -18 -38 -66 Z';

const PROFILE_HAIR_CROWN_SVG =
  'M -64 -70 C -34 -108 38 -106 76 -64 C 84 -54 84 -40 76 -36 ' +
  'C 56 -48 34 -46 14 -30 C -4 -16 -16 6 -24 28 ' +
  'C -30 10 -44 4 -54 14 C -62 24 -56 44 -44 54 ' +
  'C -68 58 -88 32 -92 -4 C -95 -34 -84 -56 -64 -70 Z';

let charPaths = null;
function getCharPaths() {
  if (charPaths) return charPaths;
  charPaths = {
    profileHead: new Path2D(PROFILE_HEAD_SVG),
    jawShadow: new Path2D(PROFILE_JAW_SHADOW_SVG),
    hairBack: new Path2D(PROFILE_HAIR_BACK_SVG),
    hairCrown: new Path2D(PROFILE_HAIR_CROWN_SVG),
  };
  return charPaths;
}

/**
 * Draw 2.5D Side-Profile Researcher seated at desk (facing right).
 * Supports live IK writing hand, typing hands, 256-sensor EEG cap, and translucent skull X-ray brain cutaway.
 * Returns key world anchors { eye, brain, hand, brainstem } for nerve impulse overlays.
 */
export function drawResearcherSide(ctx, opts = {}) {
  const {
    x = 250, // hip/torso anchor X
    y = 1220, // desk-seat torso base Y
    scale = 1,
    time = 0,
    mode = 'write', // 'write' | 'type' | 'tablet'
    handTargetX = 520,
    handTargetY = 1225,
    headTilt = 0.14, // radians (positive = looking slightly down toward notebook/screen)
    xrayAlpha = 0, // 0..1 translucent skull + anatomical brain
    brainOpts = {},
    eegCap = false,
    sweaterColor = '#23293a',
    sweaterDark = '#141824',
    rimLightAlpha = 0.75,
  } = opts;

  const paths = getCharPaths();
  const breath = Math.sin(time * 2.1) * 3 * scale;

  // Anatomical pivots in world space
  const torsoTopX = x + 12 * scale;
  const torsoTopY = y - 245 * scale + breath;
  const headX = torsoTopX + 26 * scale;
  const headY = torsoTopY - 122 * scale;
  const shoulderX = torsoTopX - 6 * scale;
  const shoulderY = torsoTopY + 34 * scale;

  ctx.save();

  // 0. Wooden Ergonomic Chair Backrest behind researcher
  ctx.save();
  ctx.translate(x - 86 * scale, y - 165 * scale);
  ctx.scale(scale, scale);
  const chairGrad = ctx.createLinearGradient(-30, -140, 30, 180);
  chairGrad.addColorStop(0, '#4a2a1c');
  chairGrad.addColorStop(1, '#23120b');
  ctx.fillStyle = chairGrad;
  ctx.beginPath();
  ctx.moveTo(-18, -135);
  ctx.bezierCurveTo(6, -135, 14, -40, 22, 165);
  ctx.lineTo(-4, 165);
  ctx.bezierCurveTo(-14, -30, -24, -110, -34, -130);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(246, 196, 83, 0.16)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // 1. Far Arm (resting lightly on desk edge / notebook margin for depth parallax)
  const farShoulderX = shoulderX + 28 * scale;
  const farShoulderY = shoulderY - 6 * scale;
  const farHandX = handTargetX - (mode === 'type' ? 24 : 58) * scale;
  const farHandY = handTargetY - (mode === 'type' ? 14 : 6) * scale;
  drawArticulatedArm(ctx, {
    shoulderX: farShoulderX,
    shoulderY: farShoulderY,
    targetX: farHandX,
    targetY: farHandY,
    scale,
    upperLen: 156 * scale,
    foreLen: 152 * scale,
    sleeveTop: '#161a26',
    sleeveBot: '#0f121b',
    skinCol: '#c48c6e',
    mode: mode === 'type' ? 'typeFar' : 'rest',
    time,
    rimAlpha: 0.15,
  });

  // 2. Sculpted Flowing Ponytail (behind head & neck, sways gently)
  if (!eegCap) {
    ctx.save();
    ctx.translate(headX, headY);
    ctx.rotate(headTilt * 0.55);
    ctx.scale(scale, scale);
    const sway = Math.sin(time * 1.7) * 5;

    // Brass hair tie
    ctx.fillStyle = '#d8a243';
    drawRoundedRect(ctx, -104, -32, 16, 26, 6);
    ctx.fill();

    // Sculpted S-curve ponytail with warm gradient
    const ponyGrad = ctx.createLinearGradient(-150, -35, -95, 130);
    ponyGrad.addColorStop(0, '#2b1d19');
    ponyGrad.addColorStop(0.6, '#1a110f');
    ponyGrad.addColorStop(1, '#120c0a');
    ctx.fillStyle = ponyGrad;
    ctx.beginPath();
    ctx.moveTo(-98, -28);
    ctx.bezierCurveTo(-152, -36, -176, 26 + sway, -154, 88 + sway);
    ctx.bezierCurveTo(-142, 120 + sway, -118, 138 + sway, -104, 142 + sway);
    ctx.bezierCurveTo(-116, 112 + sway, -116, 76 + sway, -102, 42);
    ctx.bezierCurveTo(-90, 12, -86, -8, -96, -16);
    ctx.closePath();
    ctx.fill();

    // Fine hair strand highlights
    ctx.strokeStyle = 'rgba(246, 196, 83, 0.22)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-104, -22);
    ctx.bezierCurveTo(-144, -20, -156, 36 + sway, -134, 98 + sway);
    ctx.stroke();
    ctx.restore();
  }

  // 3. Torso (Dark Ribbed Knit Sweater with warm desk-lamp rim highlight)
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const bOff = breath / scale;

  const torsoGrad = ctx.createLinearGradient(-65, -250 + bOff, 75, 10);
  torsoGrad.addColorStop(0, sweaterColor);
  torsoGrad.addColorStop(0.7, sweaterDark);
  torsoGrad.addColorStop(1, '#0d1018');

  ctx.fillStyle = torsoGrad;
  ctx.beginPath();
  ctx.moveTo(-58, 25);
  ctx.bezierCurveTo(-68, -85, -62, -195 + bOff, -24, -246 + bOff);
  ctx.bezierCurveTo(2, -258 + bOff, 34, -254 + bOff, 52, -234 + bOff);
  ctx.bezierCurveTo(78, -184 + bOff, 82, -88, 66, 25);
  ctx.closePath();
  ctx.fill();

  // Subtle knit sweater rib lines
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
  ctx.lineWidth = 2;
  for (let rx = -48; rx <= 68; rx += 16) {
    ctx.beginPath();
    ctx.moveTo(rx, -255 + bOff);
    ctx.bezierCurveTo(rx + 8, -140, rx + 6, -50, rx - 2, 25);
    ctx.stroke();
  }
  // Warm amber lamp rim light on front chest/collar edge
  if (rimLightAlpha > 0.02) {
    ctx.strokeStyle = hexToRgba('#f6c453', 0.42 * rimLightAlpha);
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(46, -238 + bOff);
    ctx.bezierCurveTo(78, -184 + bOff, 82, -88, 66, 25);
    ctx.stroke();
  }
  ctx.restore();

  // Ribbed turtleneck/crew collar
  ctx.fillStyle = '#2d354a';
  ctx.beginPath();
  ctx.moveTo(-18, -246 + bOff);
  ctx.quadraticCurveTo(18, -236 + bOff, 48, -238 + bOff);
  ctx.lineTo(42, -256 + bOff);
  ctx.quadraticCurveTo(14, -254 + bOff, -12, -260 + bOff);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 4. Head, Face Profile, Hair / EEG Cap, and Optional X-Ray Brain Cutaway
  ctx.save();
  ctx.translate(headX, headY);
  ctx.rotate(headTilt);
  ctx.scale(scale, scale);

  // Back hair layer
  if (!eegCap && xrayAlpha < 0.85) {
    ctx.save();
    ctx.globalAlpha = 1 - xrayAlpha * 0.85;
    ctx.fillStyle = '#1b1210';
    ctx.fill(paths.hairBack);
    ctx.restore();
  }

  // Skin profile base with warm subsurface gradient
  const skinGrad = ctx.createLinearGradient(-45, -70, 95, 95);
  skinGrad.addColorStop(0, '#f0c1a0');
  skinGrad.addColorStop(0.55, '#e2a884');
  skinGrad.addColorStop(1, '#c58867');
  ctx.save();
  ctx.globalAlpha = lerp(1, 0.34, xrayAlpha);
  ctx.fillStyle = skinGrad;
  ctx.fill(paths.profileHead);

  // Soft cast shadow under jawline onto neck
  ctx.fillStyle = 'rgba(112, 62, 44, 0.36)';
  ctx.fill(paths.jawShadow);

  // Warm lamp rim light down forehead, nose bridge, and chin
  if (rimLightAlpha > 0.05) {
    ctx.save();
    ctx.clip(paths.profileHead);
    ctx.strokeStyle = hexToRgba('#ffe39e', 0.55 * rimLightAlpha);
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(64, -62);
    ctx.bezierCurveTo(82, -38, 80, -10, 95, 24);
    ctx.lineTo(74, 96);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // Expressive Eye, Lash, and Brow (remains subtly visible even in X-ray for clear optic anchor)
  const blinkCycle = time % 4.3;
  const blink = blinkCycle > 4.12 ? Math.sin(((blinkCycle - 4.12) / 0.18) * Math.PI) : 0;
  ctx.save();
  ctx.globalAlpha = lerp(1, 0.65, xrayAlpha);
  const eyeX = 58;
  const eyeY = 2;

  if (blink < 0.75) {
    // Sclera almond
    ctx.fillStyle = '#fff9f2';
    ctx.beginPath();
    ctx.moveTo(eyeX - 11, eyeY + 1);
    ctx.quadraticCurveTo(eyeX + 1, eyeY - 8 * (1 - blink), eyeX + 10, eyeY + 1);
    ctx.quadraticCurveTo(eyeX + 1, eyeY + 7 * (1 - blink), eyeX - 11, eyeY + 1);
    ctx.fill();

    // Iris + pupil + catchlight
    ctx.fillStyle = '#5c3824';
    ctx.beginPath();
    ctx.ellipse(eyeX + 3, eyeY + 1, 4.5, 5.5 * (1 - blink * 0.7), 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#180f0c';
    ctx.beginPath();
    ctx.ellipse(eyeX + 4, eyeY + 1, 2.3, 3.0 * (1 - blink * 0.7), 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(eyeX + 5.2, eyeY - 1.5, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crisp upper lash curve
  ctx.strokeStyle = '#211411';
  ctx.lineWidth = 2.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(eyeX - 13, eyeY + 1);
  ctx.quadraticCurveTo(eyeX, eyeY - 8 * (1 - blink), eyeX + 11, eyeY + 1);
  ctx.stroke();

  // Expressive sculpted eyebrow
  const browLift = mode === 'write' || mode === 'tablet' ? -2.5 : 0.5;
  ctx.strokeStyle = '#261815';
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.moveTo(eyeX - 15, eyeY - 13 + browLift);
  ctx.quadraticCurveTo(eyeX + 1, eyeY - 20 + browLift, eyeX + 13, eyeY - 13 + browLift);
  ctx.stroke();

  // Subtle lip line & warm cheek blush
  ctx.strokeStyle = 'rgba(138, 72, 58, 0.75)';
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(68, 56);
  ctx.quadraticCurveTo(76, 57, 82, 54);
  ctx.stroke();

  // Sculpted Ear (when not covered by EEG cap or full X-ray)
  if (!eegCap && xrayAlpha < 0.7) {
    ctx.save();
    ctx.globalAlpha = 1 - xrayAlpha;
    ctx.fillStyle = '#dfa37f';
    ctx.beginPath();
    ctx.ellipse(-26, 22, 12, 20, -0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(130, 72, 50, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-26, 22, 8, -1.1, 1.4);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // Hair Crown OR 256-Sensor High-Density EEG Cap
  if (eegCap) {
    draw256SensorEEGCap(ctx, time, xrayAlpha);
  } else if (xrayAlpha < 0.92) {
    ctx.save();
    ctx.globalAlpha = 1 - xrayAlpha * 0.9;
    const hairGrad = ctx.createLinearGradient(-70, -100, 75, 45);
    hairGrad.addColorStop(0, '#36241f');
    hairGrad.addColorStop(0.5, '#211613');
    hairGrad.addColorStop(1, '#140d0b');
    ctx.fillStyle = hairGrad;
    ctx.fill(paths.hairCrown);

    // Warm lamp sheen across hair crown
    ctx.strokeStyle = hexToRgba('#f6c453', 0.3 * rimLightAlpha);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-36, -86);
    ctx.quadraticCurveTo(18, -94, 62, -62);
    ctx.stroke();
    ctx.restore();
  }

  // X-Ray Translucent Skull Contour & Nested High-Detail Anatomical Brain
  if (xrayAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = clamp(xrayAlpha, 0, 1);

    // Outer X-ray glow border around profile head
    ctx.strokeStyle = 'rgba(246, 214, 152, 0.6)';
    ctx.lineWidth = 2.6;
    ctx.stroke(paths.profileHead);

    drawAnatomicalBrain(ctx, {
      x: -10,
      y: -18,
      scale: 0.43,
      facing: 1,
      time,
      showSkull: true,
      skullOpacity: 0.75,
      labelTiltCancel: headTilt,
      ...brainOpts,
    });
    ctx.restore();
  }

  ctx.restore(); // end head transform

  // 5. Near Articulated Arm + Sculpted Writing or Typing Hand
  const wristInfo = drawArticulatedArm(ctx, {
    shoulderX,
    shoulderY,
    targetX: handTargetX,
    targetY: handTargetY,
    scale,
    upperLen: 162 * scale,
    foreLen: 158 * scale,
    sleeveTop: sweaterColor,
    sleeveBot: sweaterDark,
    skinCol: '#e5ac88',
    mode,
    time,
    rimAlpha: rimLightAlpha,
  });

  ctx.restore();

  // Compute exact world coordinates of eye & brain centers for nerve impulse animations
  const cosH = Math.cos(headTilt);
  const sinH = Math.sin(headTilt);
  const toWorldHead = (lx, ly) => ({
    x: headX + (lx * cosH - ly * sinH) * scale,
    y: headY + (lx * sinH + ly * cosH) * scale,
  });

  return {
    eye: toWorldHead(62, 2),
    brainCenter: toWorldHead(-10, -24),
    occipital: toWorldHead(-68, -28),
    sensorimotor: toWorldHead(-8, -58),
    brainstem: toWorldHead(-28, 46),
    shoulder: { x: shoulderX, y: shoulderY },
    elbow: { x: wristInfo.elbowX, y: wristInfo.elbowY },
    wrist: { x: wristInfo.wristX, y: wristInfo.wristY },
    handTip: { x: handTargetX, y: handTargetY },
  };
}

/**
 * Draw 2-bone IK articulated sweater sleeve + forearm + sculpted vector hand (holding pen or tapping keys).
 */
function drawArticulatedArm(ctx, opts) {
  const {
    shoulderX,
    shoulderY,
    targetX,
    targetY,
    scale = 1,
    upperLen,
    foreLen,
    sleeveTop,
    sleeveBot,
    skinCol,
    mode,
    time = 0,
    rimAlpha = 0.5,
  } = opts;

  // Offset wrist back from exact pen nib / fingertip so hand & pen span naturally to (targetX, targetY)
  const handSpanX = (mode === 'write' || mode === 'tablet' ? 66 : 48) * scale;
  const handSpanY = (mode === 'write' || mode === 'tablet' ? 16 : 12) * scale;
  const desiredWristX = targetX - handSpanX;
  const desiredWristY = targetY - handSpanY;

  // Flip=false puts elbow downward/backward naturally for a seated desk posture facing right
  const ik = solveTwoBoneIK(shoulderX, shoulderY, desiredWristX, desiredWristY, upperLen, foreLen, false);

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Soft drop shadow beneath entire bent arm (single unified round-join path = zero elbow seam!)
  ctx.save();
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.24)';
  ctx.lineWidth = 38 * scale;
  ctx.beginPath();
  ctx.moveTo(shoulderX, shoulderY + 8 * scale);
  ctx.lineTo(ik.elbowX, ik.elbowY + 8 * scale);
  ctx.lineTo(ik.wristX, ik.wristY + 6 * scale);
  ctx.stroke();
  ctx.restore();

  // Unified Continuous 2.5D Sweater Sleeve (base shadow layer + lit top volume + warm rim)
  ctx.save();
  ctx.strokeStyle = sleeveBot;
  ctx.lineWidth = 42 * scale;
  ctx.beginPath();
  ctx.moveTo(shoulderX, shoulderY);
  ctx.lineTo(ik.elbowX, ik.elbowY);
  ctx.lineTo(ik.wristX, ik.wristY);
  ctx.stroke();

  const armGrad = ctx.createLinearGradient(shoulderX, shoulderY - 24 * scale, ik.wristX, ik.wristY + 20 * scale);
  armGrad.addColorStop(0, sleeveTop);
  armGrad.addColorStop(1, sleeveBot);
  ctx.strokeStyle = armGrad;
  ctx.lineWidth = 36 * scale;
  ctx.beginPath();
  ctx.moveTo(shoulderX + 1 * scale, shoulderY - 2 * scale);
  ctx.lineTo(ik.elbowX + 1 * scale, ik.elbowY - 2 * scale);
  ctx.lineTo(ik.wristX, ik.wristY - 1.5 * scale);
  ctx.stroke();

  if (rimAlpha > 0.05) {
    ctx.strokeStyle = hexToRgba('#f6c453', 0.34 * rimAlpha);
    ctx.lineWidth = 2.6 * scale;
    ctx.beginPath();
    ctx.moveTo(shoulderX + 12 * scale, shoulderY - 14 * scale);
    ctx.lineTo(ik.elbowX + 10 * scale, ik.elbowY - 13 * scale);
    ctx.lineTo(ik.wristX + 4 * scale, ik.wristY - 12 * scale);
    ctx.stroke();
  }
  ctx.restore();

  // Ribbed Sweater Cuff at Wrist
  ctx.save();
  ctx.translate(ik.wristX, ik.wristY);
  ctx.rotate(ik.foreAngle);
  ctx.fillStyle = '#323b52';
  drawRoundedRect(ctx, -10 * scale, -15 * scale, 16 * scale, 30 * scale, 5 * scale);
  ctx.fill();
  ctx.restore();

  // Sculpted Hand & Pen / Typing Fingers
  if (mode === 'write' || mode === 'tablet') {
    drawWritingHandAndPen(ctx, ik.wristX, ik.wristY, targetX, targetY, scale, skinCol, mode === 'tablet');
  } else if (mode === 'type' || mode === 'typeFar') {
    drawTypingHand(ctx, ik.wristX, ik.wristY, targetX, targetY, scale, skinCol, time, mode === 'typeFar');
  } else {
    // Relaxed hand resting on notebook edge
    ctx.save();
    ctx.translate(ik.wristX, ik.wristY);
    ctx.fillStyle = skinCol;
    ctx.beginPath();
    ctx.moveTo(4 * scale, -9 * scale);
    ctx.bezierCurveTo(26 * scale, -12 * scale, 48 * scale, -4 * scale, 56 * scale, 6 * scale);
    ctx.bezierCurveTo(46 * scale, 13 * scale, 20 * scale, 11 * scale, 4 * scale, 9 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
  return ik;
}

function drawTaperedLimb(ctx, x1, y1, x2, y2, r1, r2, colTop, colBot, rimAlpha) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const nx = -Math.sin(angle);
  const ny = Math.cos(angle);

  const grad = ctx.createLinearGradient(x1 + nx * r1, y1 + ny * r1, x1 - nx * r1, y1 - ny * r1);
  grad.addColorStop(0, colTop);
  grad.addColorStop(1, colBot);

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(x1 + nx * r1, y1 + ny * r1);
  ctx.lineTo(x2 + nx * r2, y2 + ny * r2);
  ctx.arc(x2, y2, r2, angle + Math.PI / 2, angle - Math.PI / 2, true);
  ctx.lineTo(x1 - nx * r1, y1 - ny * r1);
  ctx.arc(x1, y1, r1, angle - Math.PI / 2, angle + Math.PI / 2, true);
  ctx.closePath();
  ctx.fill();

  if (rimAlpha > 0.05) {
    ctx.strokeStyle = hexToRgba('#f6c453', 0.35 * rimAlpha);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x1 - nx * r1, y1 - ny * r1);
    ctx.lineTo(x2 - nx * r2, y2 - ny * r2);
    ctx.stroke();
  }
}

/**
 * Sculpted 2.5D hand gripping an editorial fountain/gel pen (or digital stylus) whose nib lands EXACTLY on (nibX, nibY).
 */
function drawWritingHandAndPen(ctx, wristX, wristY, nibX, nibY, scale, skinCol, isStylus = false) {
  ctx.save();

  // Pen barrel vector angled naturally at ~-52 deg from paper up through thumb-index web
  const penAngle = -0.96; // up-left from nib
  const penLen = 112 * scale;
  const penTailX = nibX - Math.cos(penAngle) * penLen; // wait: cos(-0.96)>0, we want tail up-left from nib!
  // Let's explicitly angle pen from nib (bottom-right) up-left toward index knuckle:
  const tailX = nibX - 58 * scale;
  const tailY = nibY - 92 * scale;

  // Curled pinky/ring fingers resting on paper for support (back plane)
  ctx.fillStyle = '#c58969';
  ctx.beginPath();
  ctx.moveTo(wristX + 18 * scale, wristY + 8 * scale);
  ctx.quadraticCurveTo(nibX - 16 * scale, nibY + 6 * scale, nibX - 24 * scale, nibY - 4 * scale);
  ctx.quadraticCurveTo(nibX - 36 * scale, nibY + 6 * scale, wristX + 10 * scale, wristY + 12 * scale);
  ctx.closePath();
  ctx.fill();

  // Pen / Stylus Body (rich crimson-lacquer & brushed gold fountain pen so it pops against dark wall!)
  ctx.save();
  ctx.strokeStyle = isStylus ? '#e2e8f0' : '#9b3426';
  ctx.lineWidth = 9.2 * scale;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(nibX - 11 * scale, nibY - 17 * scale);
  ctx.lineTo(tailX, tailY);
  ctx.stroke();

  // Warm gold specular stripe along pen barrel
  ctx.strokeStyle = isStylus ? '#93c5fd' : 'rgba(246, 196, 83, 0.65)';
  ctx.lineWidth = 2.2 * scale;
  ctx.beginPath();
  ctx.moveTo(nibX - 14 * scale, nibY - 22 * scale);
  ctx.lineTo(tailX + 2 * scale, tailY - 1 * scale);
  ctx.stroke();

  // Brass cap finial + grip band & tapered gold nib touching (nibX, nibY)
  ctx.strokeStyle = isStylus ? '#38bdf8' : '#f0c05a';
  ctx.lineWidth = 9.4 * scale;
  ctx.beginPath();
  ctx.moveTo(nibX - 11 * scale, nibY - 17 * scale);
  ctx.lineTo(nibX - 17 * scale, nibY - 26 * scale);
  ctx.moveTo(tailX + 5 * scale, tailY + 7 * scale);
  ctx.lineTo(tailX, tailY);
  ctx.stroke();

  ctx.fillStyle = isStylus ? '#f8fafc' : '#f6c453';
  ctx.beginPath();
  ctx.moveTo(nibX, nibY);
  ctx.lineTo(nibX - 14 * scale, nibY - 15 * scale);
  ctx.lineTo(nibX - 7 * scale, nibY - 20 * scale);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Dorsal Hand + Index Finger + Thumb Pinching Pen Barrel
  ctx.fillStyle = skinCol;
  ctx.beginPath();
  ctx.moveTo(wristX + 4 * scale, wristY - 9 * scale);
  // Top of hand arching up to index knuckle
  ctx.bezierCurveTo(
    wristX + 24 * scale,
    wristY - 22 * scale,
    nibX - 36 * scale,
    nibY - 42 * scale,
    nibX - 24 * scale,
    nibY - 36 * scale
  );
  // Index finger extending down onto pen grip
  ctx.bezierCurveTo(
    nibX - 14 * scale,
    nibY - 30 * scale,
    nibX - 8 * scale,
    nibY - 20 * scale,
    nibX - 13 * scale,
    nibY - 15 * scale
  );
  // Index pad curving back to thumb pinch
  ctx.bezierCurveTo(
    nibX - 20 * scale,
    nibY - 14 * scale,
    nibX - 24 * scale,
    nibY - 22 * scale,
    nibX - 30 * scale,
    nibY - 24 * scale
  );
  // Thumb wrapping underneath pen grip back to palm base
  ctx.bezierCurveTo(
    nibX - 14 * scale,
    nibY - 12 * scale,
    nibX - 16 * scale,
    nibY - 4 * scale,
    nibX - 28 * scale,
    nibY - 6 * scale
  );
  ctx.bezierCurveTo(
    wristX + 28 * scale,
    wristY + 10 * scale,
    wristX + 12 * scale,
    wristY + 11 * scale,
    wristX + 4 * scale,
    wristY + 9 * scale
  );
  ctx.closePath();
  ctx.fill();

  // Warm rim highlight on top of hand & index finger
  ctx.strokeStyle = 'rgba(255, 231, 178, 0.45)';
  ctx.lineWidth = 1.8 * scale;
  ctx.beginPath();
  ctx.moveTo(wristX + 6 * scale, wristY - 9 * scale);
  ctx.bezierCurveTo(
    wristX + 24 * scale,
    wristY - 21 * scale,
    nibX - 34 * scale,
    nibY - 40 * scale,
    nibX - 13 * scale,
    nibY - 17 * scale
  );
  ctx.stroke();

  ctx.restore();
}

/**
 * Sculpted 2.5D typing hand with individual articulated fingers tapping downward in rhythm.
 */
function drawTypingHand(ctx, wristX, wristY, keyX, keyY, scale, skinCol, time, isFar) {
  ctx.save();
  const tap1 = Math.max(0, Math.sin(time * (isFar ? 17 : 19) + (isFar ? 1.8 : 0))) * 7 * scale;
  const tap2 = Math.max(0, Math.sin(time * 22 + 2.4)) * 6 * scale;

  // Back finger
  ctx.fillStyle = '#bf8568';
  ctx.beginPath();
  ctx.moveTo(wristX + 24 * scale, wristY - 8 * scale);
  ctx.quadraticCurveTo(keyX - 6 * scale, wristY - 18 * scale, keyX + 6 * scale, keyY - 6 * scale + tap2);
  ctx.lineWidth = 8 * scale;
  ctx.strokeStyle = '#bf8568';
  ctx.lineCap = 'round';
  ctx.stroke();

  // Palm + Forefinger arched over keycap
  ctx.fillStyle = skinCol;
  ctx.beginPath();
  ctx.moveTo(wristX + 3 * scale, wristY - 8 * scale);
  ctx.quadraticCurveTo(wristX + 26 * scale, wristY - 18 * scale, wristX + 38 * scale, wristY - 10 * scale);
  ctx.quadraticCurveTo(keyX - 4 * scale, wristY - 12 * scale, keyX, keyY - 4 * scale + tap1);
  ctx.quadraticCurveTo(keyX - 8 * scale, keyY - 2 * scale + tap1, wristX + 32 * scale, wristY + 2 * scale);
  ctx.quadraticCurveTo(wristX + 16 * scale, wristY + 9 * scale, wristX + 3 * scale, wristY + 8 * scale);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Clinical 256-Sensor High-Density Geodesic EEG Cap (side view on researcher's head).
 */
function draw256SensorEEGCap(ctx, time, xrayAlpha = 0) {
  ctx.save();
  ctx.globalAlpha = 1 - xrayAlpha * 0.45;

  // Snug medical white/slate neoprene cap shell
  const capPath = new Path2D(
    'M -72 -62 C -42 -106 34 -104 74 -62 C 80 -54 80 -44 74 -40 ' +
    'C 42 -48 6 -34 -12 4 C -20 20 -18 46 -26 62 ' +
    'C -48 68 -74 56 -86 24 C -98 -8 -92 -42 -72 -62 Z'
  );
  const capGrad = ctx.createLinearGradient(-85, -95, 70, 55);
  capGrad.addColorStop(0, '#3a4559');
  capGrad.addColorStop(0.55, '#252d3d');
  capGrad.addColorStop(1, '#181e2a');
  ctx.fillStyle = capGrad;
  ctx.fill(capPath);
  ctx.strokeStyle = '#637696';
  ctx.lineWidth = 2;
  ctx.stroke(capPath);

  // Thin chin strap
  ctx.strokeStyle = 'rgba(130, 148, 176, 0.75)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-24, 58);
  ctx.quadraticCurveTo(18, 108, 46, 102);
  ctx.stroke();

  // Dense geodesic lattice of 256-array sensor pods clipped to cap
  ctx.save();
  ctx.clip(capPath);

  const sensorNodes = [];
  const rows = [
    { y: -84, xs: [-36, -16, 4, 24, 44] },
    { y: -68, xs: [-58, -40, -22, -4, 14, 32, 50, 66] },
    { y: -50, xs: [-74, -56, -38, -20, -2, 16, 34, 52] },
    { y: -32, xs: [-82, -64, -46, -28, -10, 8, 26] },
    { y: -14, xs: [-86, -68, -50, -32, -14] },
    { y: 6, xs: [-84, -66, -48, -30, -16] },
    { y: 26, xs: [-78, -60, -42, -26] },
    { y: 44, xs: [-66, -48, -32] },
  ];

  for (const r of rows) {
    for (const sx of r.xs) {
      sensorNodes.push({ x: sx, y: r.y + Math.sin(sx * 0.05) * 4 });
    }
  }

  // Geodesic elastic mesh lines between neighboring sensors
  ctx.strokeStyle = 'rgba(165, 186, 218, 0.28)';
  ctx.lineWidth = 1.1;
  for (let i = 0; i < sensorNodes.length; i++) {
    for (let j = i + 1; j < sensorNodes.length; j++) {
      const d = Math.hypot(sensorNodes[i].x - sensorNodes[j].x, sensorNodes[i].y - sensorNodes[j].y);
      if (d < 26) {
        ctx.beginPath();
        ctx.moveTo(sensorNodes[i].x, sensorNodes[i].y);
        ctx.lineTo(sensorNodes[j].x, sensorNodes[j].y);
        ctx.stroke();
      }
    }
  }

  // Individual micro-electrodes pulsing as brain regions fire
  for (let i = 0; i < sensorNodes.length; i++) {
    const n = sensorNodes[i];
    const active = 0.5 + 0.5 * Math.sin(time * 5.4 + n.x * 0.08 + n.y * 0.06);
    const isHot = active > 0.62;

    if (isHot) {
      ctx.fillStyle = hexToRgba('#f6c453', 0.45 * active);
      ctx.beginPath();
      ctx.arc(n.x, n.y, 6.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = isHot ? '#ffe596' : '#dce6f5';
    ctx.beginPath();
    ctx.arc(n.x, n.y, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#141923';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.restore();

  // Bundled multi-channel ribbon harness exiting back of cap
  const cableColors = ['#f6c453', '#52d1a2', '#70a5ff', '#e8836b', '#cbd5e1'];
  for (let c = 0; c < cableColors.length; c++) {
    ctx.strokeStyle = hexToRgba(cableColors[c], 0.72);
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-64, 48 + c * 3);
    ctx.bezierCurveTo(-115, 72 + c * 5, -140, 128 + c * 4, -175, 168 + c * 5);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * 3/4 Front-Facing Researcher at Desk (Beat 10A: Thinking & Condensing 3-Bullet Handwritten Summary).
 */
export function drawResearcherFront(ctx, opts = {}) {
  const {
    x = 540,
    y = 1320,
    scale = 1,
    time = 0,
    writeProgress = 0, // 0..1 moves pen across 3 bullet lines on desk note
    penTargetX = x - 35 * scale,
    penTargetY = y + 36 * scale,
  } = opts;

  const breath = Math.sin(time * 2.0) * 3 * scale;
  const tilt = Math.sin(time * 1.1) * 0.03 - 0.04;

  ctx.save();

  // Chair back behind shoulders
  ctx.fillStyle = '#2d1810';
  drawRoundedRect(ctx, x - 165 * scale, y - 270 * scale, 330 * scale, 270 * scale, 36 * scale);
  ctx.fill();
  ctx.strokeStyle = 'rgba(246, 196, 83, 0.16)';
  ctx.lineWidth = 2 * scale;
  ctx.stroke();

  // Ponytail peeking smoothly over her left shoulder (viewer's right)
  ctx.save();
  ctx.translate(x + 68 * scale, y - 340 * scale + breath);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#d6a347';
  ctx.beginPath();
  ctx.arc(4, 12, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d1311';
  ctx.beginPath();
  ctx.moveTo(6, 6);
  ctx.bezierCurveTo(56, 4, 82, 56, 62, 116);
  ctx.bezierCurveTo(48, 146, 26, 152, 18, 138);
  ctx.bezierCurveTo(30, 108, 28, 66, 4, 24);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Torso (Dark ribbed knit sweater)
  ctx.save();
  ctx.translate(x, y + breath);
  ctx.scale(scale, scale);
  const swGrad = ctx.createLinearGradient(0, -255, 0, 20);
  swGrad.addColorStop(0, '#272e42');
  swGrad.addColorStop(1, '#141824');
  ctx.fillStyle = swGrad;
  ctx.beginPath();
  ctx.moveTo(-148, 18);
  ctx.bezierCurveTo(-142, -135, -108, -225, -42, -242);
  ctx.lineTo(42, -242);
  ctx.bezierCurveTo(108, -225, 142, -135, 148, 18);
  ctx.closePath();
  ctx.fill();

  // Knit sweater collar & neck
  ctx.fillStyle = '#d89b79';
  drawRoundedRect(ctx, -24, -290, 48, 58, 18);
  ctx.fill();
  ctx.fillStyle = 'rgba(112, 58, 40, 0.34)';
  ctx.beginPath();
  ctx.ellipse(0, -258, 24, 14, 0, 0, Math.PI);
  ctx.fill();

  ctx.fillStyle = '#333d57';
  ctx.beginPath();
  ctx.moveTo(-46, -242);
  ctx.quadraticCurveTo(0, -220, 46, -242);
  ctx.lineTo(36, -256);
  ctx.quadraticCurveTo(0, -238, -36, -256);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Head (3/4 thoughtful editorial portrait)
  ctx.save();
  ctx.translate(x, y - 356 * scale + breath);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);

  // Back hair framing face
  ctx.fillStyle = '#1b1210';
  ctx.beginPath();
  ctx.ellipse(0, -6, 78, 88, 0, 0, Math.PI * 2);
  ctx.fill();

  // Ears
  ctx.fillStyle = '#da9d7a';
  ctx.beginPath();
  ctx.ellipse(-68, 10, 11, 18, -0.15, 0, Math.PI * 2);
  ctx.ellipse(68, 10, 11, 18, 0.15, 0, Math.PI * 2);
  ctx.fill();

  // Sculpted Face Contour (jawline + chin, NOT a circle!)
  const faceGrad = ctx.createLinearGradient(-55, -70, 55, 85);
  faceGrad.addColorStop(0, '#f3c5a5');
  faceGrad.addColorStop(0.6, '#e5ac88');
  faceGrad.addColorStop(1, '#cc8f6d');
  ctx.fillStyle = faceGrad;
  ctx.beginPath();
  ctx.moveTo(-64, -22);
  ctx.bezierCurveTo(-66, -72, -34, -86, 0, -86);
  ctx.bezierCurveTo(34, -86, 66, -72, 64, -22);
  ctx.bezierCurveTo(63, 24, 48, 62, 16, 80);
  ctx.quadraticCurveTo(0, 87, -16, 80);
  ctx.bezierCurveTo(-48, 62, -63, 24, -64, -22);
  ctx.closePath();
  ctx.fill();

  // Expressive Eyes (glancing slightly up while filtering ideas, then down while writing)
  const lookDown = clamp(writeProgress * 1.4, 0, 1);
  const pupilDX = lerp(-2.5, -1.0, lookDown);
  const pupilDY = lerp(-2.5, 3.2, lookDown);

  for (const dir of [-1, 1]) {
    const ex = dir * 26;
    const ey = 0;
    ctx.fillStyle = '#fff9f2';
    ctx.beginPath();
    ctx.moveTo(ex - 13, ey);
    ctx.quadraticCurveTo(ex, ey - 8, ex + 13, ey);
    ctx.quadraticCurveTo(ex, ey + 7, ex - 13, ey);
    ctx.fill();

    ctx.fillStyle = '#593622';
    ctx.beginPath();
    ctx.arc(ex + pupilDX, ey + pupilDY, 5.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#170e0b';
    ctx.beginPath();
    ctx.arc(ex + pupilDX, ey + pupilDY, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex + pupilDX + 1.8, ey + pupilDY - 1.8, 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Eyelash arch
    ctx.strokeStyle = '#201310';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ex - 14, ey);
    ctx.quadraticCurveTo(ex, ey - 8.5, ex + 14, ey);
    ctx.stroke();

    // Thoughtful asymmetric brows
    const browOffset = dir === -1 ? -2.5 : -0.5;
    ctx.strokeStyle = '#261714';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(ex - 14, ey - 15 + browOffset);
    ctx.quadraticCurveTo(ex, ey - 21 + browOffset, ex + 14, ey - 14);
    ctx.stroke();
  }

  // Delicate nose bridge & gentle focused smile
  ctx.strokeStyle = 'rgba(155, 88, 64, 0.65)';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-2, -2);
  ctx.lineTo(-5, 22);
  ctx.quadraticCurveTo(-1, 26, 5, 23);
  ctx.stroke();

  ctx.strokeStyle = '#9c5244';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-13, 46);
  ctx.quadraticCurveTo(0, 52, 15, 45);
  ctx.stroke();

  // Front Swept Hair Fringe
  const fringeGrad = ctx.createLinearGradient(-70, -92, 65, -10);
  fringeGrad.addColorStop(0, '#382520');
  fringeGrad.addColorStop(1, '#1a110f');
  ctx.fillStyle = fringeGrad;
  ctx.beginPath();
  ctx.moveTo(-66, -12);
  ctx.bezierCurveTo(-72, -66, -34, -96, 12, -92);
  ctx.bezierCurveTo(54, -88, 74, -56, 66, -10);
  ctx.bezierCurveTo(56, -34, 34, -46, 4, -52);
  ctx.bezierCurveTo(-22, -40, -48, -32, -66, -12);
  ctx.closePath();
  ctx.fill();

  ctx.restore(); // end head

  // Viewer-Right Arm (Character's Left Arm): Resting comfortably on mahogany desk edge!
  drawArticulatedArm(ctx, {
    shoulderX: x + 88 * scale,
    shoulderY: y - 192 * scale + breath,
    targetX: x + 135 * scale,
    targetY: y - 14 * scale,
    scale: scale * 0.88,
    upperLen: 128 * scale,
    foreLen: 126 * scale,
    sleeveTop: '#23293a',
    sleeveBot: '#131722',
    skinCol: '#e4aa87',
    mode: 'rest',
    time,
    rimAlpha: 0.35,
  });

  // Viewer-Left Arm (Character's Right Writing Arm): Physically writing the 3-bullet summary card!
  drawArticulatedArm(ctx, {
    shoulderX: x - 88 * scale,
    shoulderY: y - 192 * scale + breath,
    targetX: penTargetX,
    targetY: penTargetY,
    scale: scale * 0.9,
    upperLen: 145 * scale,
    foreLen: 145 * scale,
    sleeveTop: '#2b3348',
    sleeveBot: '#151a26',
    skinCol: '#eab28f',
    mode: 'write',
    time,
    rimAlpha: 0.75,
  });

  ctx.restore();
}

/**
 * Compact 2.5D Illustrated Kid or Adult Seated at Split-Screen Desk (Beats 8 & 9).
 * `age`: 'kid' | 'adult', `activity`: 'write' | 'type'
 */
export function drawSplitSubjectAtDesk(ctx, opts = {}) {
  const {
    cx = 270,
    deskY = 1280,
    scale = 1,
    age = 'kid',
    activity = 'write',
    time = 0,
    accentGold = activity === 'write',
  } = opts;

  const isKid = age === 'kid';
  const s = scale * (isKid ? 0.86 : 1.0);
  const torsoBaseY = deskY + 8 * scale;
  const breath = Math.sin(time * 2.4 + (accentGold ? 0 : 1.5)) * 2.5 * s;

  const shirtLight = accentGold
    ? isKid ? '#c97b36' : '#2d5c46'
    : isKid ? '#3a465e' : '#333b4d';
  const shirtDark = accentGold
    ? isKid ? '#7d4619' : '#183628'
    : isKid ? '#222938' : '#1d222e';
  const hairCol = isKid
    ? accentGold ? '#3b241a' : '#231c1a'
    : accentGold ? '#291b17' : '#3a2d27';

  ctx.save();

  // Torso
  ctx.save();
  ctx.translate(cx, torsoBaseY + breath);
  ctx.scale(s, s);

  const tGrad = ctx.createLinearGradient(0, -195, 0, 10);
  tGrad.addColorStop(0, shirtLight);
  tGrad.addColorStop(1, shirtDark);
  ctx.fillStyle = tGrad;
  ctx.beginPath();
  ctx.moveTo(-112, 10);
  ctx.bezierCurveTo(-108, -100, -80, -172, -32, -186);
  ctx.lineTo(32, -186);
  ctx.bezierCurveTo(80, -172, 108, -100, 112, 10);
  ctx.closePath();
  ctx.fill();

  // Neck
  ctx.fillStyle = '#dfa380';
  drawRoundedRect(ctx, -18, -222, 36, 44, 12);
  ctx.fill();

  // Head (sculpted jawline)
  const headY = isKid ? -274 : -282;
  const headW = isKid ? 56 : 52;
  const headH = isKid ? 62 : 66;

  // Back Hair
  ctx.fillStyle = hairCol;
  ctx.beginPath();
  ctx.ellipse(0, headY - 6, headW + 10, headH + 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Face
  ctx.fillStyle = '#eec0a0';
  ctx.beginPath();
  ctx.moveTo(-headW, headY - 12);
  ctx.bezierCurveTo(-headW, headY - headH, headW, headY - headH, headW, headY - 12);
  ctx.bezierCurveTo(headW - 2, headY + 26, 26, headY + headH - 6, 0, headY + headH);
  ctx.bezierCurveTo(-26, headY + headH - 6, -headW + 2, headY + 26, -headW, headY - 12);
  ctx.closePath();
  ctx.fill();

  // Eyes looking down toward desk work
  for (const dir of [-1, 1]) {
    const ex = dir * 20;
    const ey = headY + 4;
    ctx.fillStyle = '#231612';
    ctx.beginPath();
    ctx.arc(ex, ey + 2, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex + 1.4, ey + 0.6, 1.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = hairCol;
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ex - 10, ey - 10);
    ctx.quadraticCurveTo(ex, ey - 14, ex + 10, ey - 10);
    ctx.stroke();
  }

  // Gentle expression
  ctx.strokeStyle = '#9c5545';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  if (accentGold) {
    ctx.moveTo(-10, headY + 34);
    ctx.quadraticCurveTo(0, headY + 40, 11, headY + 33);
  } else {
    ctx.moveTo(-9, headY + 36);
    ctx.lineTo(9, headY + 36);
  }
  ctx.stroke();

  // Front Hair Style + Side Waves / Parting + Crew Collar
  ctx.fillStyle = hairCol;
  ctx.beginPath();
  ctx.moveTo(-headW - 6, headY - 4);
  ctx.bezierCurveTo(-headW - 10, headY - headH - 18, headW + 10, headY - headH - 18, headW + 6, headY - 4);
  if (accentGold) {
    // Swept side-part fringe + cute side curls/ponytail tuft
    ctx.bezierCurveTo(32, headY - 30, -6, headY - 22, -headW - 6, headY - 4);
  } else {
    // Modern textured center/side fringe
    ctx.bezierCurveTo(22, headY - 36, -22, headY - 36, -headW - 6, headY - 4);
  }
  ctx.closePath();
  ctx.fill();

  if (accentGold) {
    // Cute side ponytail puff on writer character
    ctx.fillStyle = '#f6c453';
    ctx.beginPath();
    ctx.arc(headW + 6, headY - 12, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = hairCol;
    ctx.beginPath();
    ctx.moveTo(headW + 10, headY - 14);
    ctx.bezierCurveTo(headW + 36, headY - 18, headW + 40, headY + 24, headW + 18, headY + 38);
    ctx.bezierCurveTo(headW + 12, headY + 18, headW + 8, headY, headW + 10, headY - 14);
    ctx.closePath();
    ctx.fill();
  }

  // Crew neck collar trim
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-26, -184);
  ctx.quadraticCurveTo(0, -170, 26, -184);
  ctx.stroke();

  ctx.restore(); // end torso/head local

  // Desk Surface Strip in front of subject
  const deskW = 430 * scale;
  const deskGrad = ctx.createLinearGradient(cx - deskW / 2, deskY, cx - deskW / 2, deskY + 64 * scale);
  deskGrad.addColorStop(0, '#4b2a1c');
  deskGrad.addColorStop(1, '#26140d');
  ctx.fillStyle = deskGrad;
  drawRoundedRect(ctx, cx - deskW / 2, deskY, deskW, 56 * scale, 12 * scale);
  ctx.fill();
  ctx.strokeStyle = accentGold ? 'rgba(246, 196, 83, 0.45)' : 'rgba(148, 163, 184, 0.22)';
  ctx.lineWidth = 2 * scale;
  ctx.stroke();

  // Activity Prop + Articulated Hands on Desk
  if (activity === 'write') {
    // Left supporting forearm resting lightly on right side of workbook
    ctx.save();
    ctx.strokeStyle = shirtDark;
    ctx.lineWidth = 28 * s;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + 84 * s, torsoBaseY - 135 * s + breath);
    ctx.lineTo(cx + 112 * s, deskY - 18 * scale);
    ctx.lineTo(cx + 72 * scale, deskY - 2 * scale);
    ctx.stroke();
    ctx.fillStyle = '#eab28f';
    ctx.beginPath();
    ctx.ellipse(cx + 64 * scale, deskY - 2 * scale, 16 * scale, 10 * scale, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Tilted cream workbook/pad on desk
    const padW = 186 * scale;
    const padH = 36 * scale;
    ctx.fillStyle = '#f8eed9';
    drawRoundedRect(ctx, cx - padW / 2, deskY - 13 * scale, padW, padH, 7 * scale);
    ctx.fill();
    ctx.strokeStyle = '#d4b483';
    ctx.lineWidth = 1.5 * scale;
    ctx.stroke();

    // Live writing pen travel
    const strokeX = cx - 34 * scale + ((time * 32) % 72) * scale;
    const strokeY = deskY + 2 * scale + Math.sin(time * 14) * 2.5 * scale;

    // Glowing written ink line
    ctx.strokeStyle = '#d98a1e';
    ctx.lineWidth = 2.8 * scale;
    ctx.beginPath();
    ctx.moveTo(cx - 46 * scale, deskY + 3 * scale);
    ctx.lineTo(strokeX, strokeY);
    ctx.stroke();

    // Natural compact writing arm tucked comfortably toward desk
    drawArticulatedArm(ctx, {
      shoulderX: cx - 76 * s,
      shoulderY: torsoBaseY - 135 * s + breath,
      targetX: strokeX,
      targetY: strokeY,
      scale: s * 0.78,
      upperLen: 98 * s,
      foreLen: 98 * s,
      sleeveTop: shirtLight,
      sleeveBot: shirtDark,
      skinCol: '#eab28f',
      mode: 'write',
      time,
      rimAlpha: 0.65,
    });
  } else {
    // Symmetrical typing arms reaching down to laptop keyboard before drawing laptop lid!
    ctx.save();
    ctx.strokeStyle = shirtDark;
    ctx.lineWidth = 28 * s;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + dir * 82 * s, torsoBaseY - 135 * s + breath);
      ctx.lineTo(cx + dir * 114 * s, deskY - 22 * scale);
      ctx.lineTo(cx + dir * 56 * scale, deskY - 4 * scale);
      ctx.stroke();
    }
    ctx.restore();

    // Sleek compact laptop on desk (back lid facing viewer)
    const lapW = 178 * scale;
    const lapH = 106 * scale;
    const lapGrad = ctx.createLinearGradient(cx, deskY - lapH, cx, deskY + 8 * scale);
    lapGrad.addColorStop(0, '#475569');
    lapGrad.addColorStop(1, '#1e293b');
    ctx.fillStyle = lapGrad;
    drawRoundedRect(ctx, cx - lapW / 2, deskY - lapH + 10 * scale, lapW, lapH, 10 * scale);
    ctx.fill();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = 2 * scale;
    ctx.stroke();

    // Subtle cool blue screen glow spilling upward onto face (subtle soft radial gradient, no hard ellipse!)
    const screenGlow = ctx.createRadialGradient(cx, deskY - lapH, 8 * scale, cx, deskY - lapH - 30 * scale, 115 * scale);
    screenGlow.addColorStop(0, 'rgba(125, 211, 252, 0.22)');
    screenGlow.addColorStop(1, 'rgba(125, 211, 252, 0)');
    ctx.fillStyle = screenGlow;
    ctx.beginPath();
    ctx.arc(cx, deskY - lapH - 20 * scale, 115 * scale, 0, Math.PI * 2);
    ctx.fill();

    // Minimal logo dot on laptop lid
    ctx.fillStyle = 'rgba(226, 232, 240, 0.45)';
    ctx.beginPath();
    ctx.arc(cx, deskY - lapH / 2 + 10 * scale, 7 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
