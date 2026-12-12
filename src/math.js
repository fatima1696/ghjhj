// Deterministic math, easing, color, and Bezier path sampling utilities

export const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const invLerp = (a, b, v) => (a === b ? 0 : clamp((v - a) / (b - a), 0, 1));
export const remap = (inMin, inMax, outMin, outMax, v) =>
  lerp(outMin, outMax, invLerp(inMin, inMax, v));

export const smoothstep = (e0, e1, x) => {
  const t = invLerp(e0, e1, x);
  return t * t * (3 - 2 * t);
};

export const smootherstep = (e0, e1, x) => {
  const t = invLerp(e0, e1, x);
  return t * t * t * (t * (t * 6 - 15) + 10);
};

export const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);
export const easeInCubic = (t) => Math.pow(clamp(t), 3);
export const easeInOutCubic = (t) => {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const easeOutBack = (t, s = 1.45) => {
  const x = clamp(t) - 1;
  return 1 + (s + 1) * x * x * x + s * x * x;
};
export const easeOutQuart = (t) => 1 - Math.pow(1 - clamp(t), 4);
export const easeInOutQuart = (t) => {
  const x = clamp(t);
  return x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;
};

// Deterministic pseudo-random generator
export function hash11(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

// Evaluate cubic Bezier at t in [0, 1]
export function cubicPoint(p0, p1, p2, p3, t) {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;
  return {
    x: uuu * p0[0] + 3 * uu * t * p1[0] + 3 * u * tt * p2[0] + ttt * p3[0],
    y: uuu * p0[1] + 3 * uu * t * p1[1] + 3 * u * tt * p2[1] + ttt * p3[1],
  };
}

// Sample a multi-segment cubic curve [{p0,p1,p2,p3}, ...] up to normalized progress [0..1]
// and return { points, tip, tangent } so a pen nib can track the exact live stroke tip!
export function sampleSplineStroke(segments, progress, stepsPerSeg = 28) {
  const p = clamp(progress, 0, 1);
  if (segments.length === 0 || p <= 0) {
    const start = segments[0]?.p0 || [0, 0];
    return {
      points: [{ x: start[0], y: start[1] }],
      tip: { x: start[0], y: start[1] },
      angle: 0,
    };
  }
  const totalSegs = segments.length;
  const scaled = p * totalSegs;
  const fullSegs = Math.min(totalSegs, Math.floor(scaled));
  const partialT = scaled - fullSegs;

  const points = [];
  for (let s = 0; s < fullSegs; s++) {
    const seg = segments[s];
    for (let i = 0; i <= stepsPerSeg; i++) {
      if (s > 0 && i === 0) continue;
      points.push(cubicPoint(seg.p0, seg.p1, seg.p2, seg.p3, i / stepsPerSeg));
    }
  }
  if (fullSegs < totalSegs && partialT > 0.0001) {
    const seg = segments[fullSegs];
    const subSteps = Math.max(2, Math.ceil(stepsPerSeg * partialT));
    for (let i = 0; i <= subSteps; i++) {
      if (fullSegs > 0 && i === 0) continue;
      const t = (i / subSteps) * partialT;
      points.push(cubicPoint(seg.p0, seg.p1, seg.p2, seg.p3, t));
    }
  }
  if (points.length === 0) {
    const start = segments[0].p0;
    points.push({ x: start[0], y: start[1] });
  }
  const tip = points[points.length - 1];
  const prev = points[Math.max(0, points.length - 2)];
  const angle = Math.atan2(tip.y - prev.y, tip.x - prev.x);
  return { points, tip, angle };
}

export function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
}

export function hexToRgba(hex, alpha = 1) {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${clamp(alpha, 0, 1)})`;
}

// 2-bone analytic inverse kinematics so articulated upperArm + forearm reach exact pen/key targets
export function solveTwoBoneIK(shoulderX, shoulderY, targetX, targetY, len1, len2, flip = false) {
  let dx = targetX - shoulderX;
  let dy = targetY - shoulderY;
  let dist = Math.hypot(dx, dy);
  const maxReach = Math.max(0.001, len1 + len2 - 0.5);
  const minReach = Math.abs(len1 - len2) + 0.5;
  if (dist > maxReach) {
    dx = (dx / dist) * maxReach;
    dy = (dy / dist) * maxReach;
    dist = maxReach;
  } else if (dist < minReach) {
    dx = (dx / (dist || 1)) * minReach;
    dy = (dy / (dist || 1)) * minReach;
    dist = minReach;
  }

  const baseAngle = Math.atan2(dy, dx);
  const cosAngle1 = clamp((len1 * len1 + dist * dist - len2 * len2) / (2 * len1 * dist), -1, 1);
  const angleOffset = Math.acos(cosAngle1) * (flip ? -1 : 1);
  const elbowAngle = baseAngle + angleOffset;

  const elbowX = shoulderX + Math.cos(elbowAngle) * len1;
  const elbowY = shoulderY + Math.sin(elbowAngle) * len1;

  return {
    elbowX,
    elbowY,
    wristX: shoulderX + dx,
    wristY: shoulderY + dy,
    upperAngle: elbowAngle,
    foreAngle: Math.atan2(shoulderY + dy - elbowY, shoulderX + dx - elbowX),
  };
}
