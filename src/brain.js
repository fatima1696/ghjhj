// Multi-layer Bezier Anatomical Brain Illustration (HTML5 Canvas 2D + SVG Path2D)
// Lateral view facing RIGHT (+x = Frontal/Anterior, -x = Occipital/Posterior, -y = Superior, +y = Inferior)

import { clamp, lerp, hexToRgba, cubicPoint, drawRoundedRect } from './math.js';

// Cranium / translucent skull X-ray paths
const SKULL_OUTER_SVG =
  'M -196 -18 C -208 -86 -166 -162 -76 -182 C 16 -202 126 -178 176 -112 ' +
  'C 198 -82 204 -48 198 -22 C 196 -12 212 8 216 24 C 218 34 204 42 196 44 ' +
  'C 198 58 196 74 188 86 C 184 104 176 126 154 138 C 128 150 92 146 68 130 ' +
  'C 46 116 26 98 4 98 C -18 98 -28 128 -30 168 L -84 168 ' +
  'C -86 134 -102 118 -134 106 C -174 90 -190 42 -196 -18 Z';

const SKULL_VAULT_INNER_SVG =
  'M -184 -18 C -194 -80 -154 -148 -72 -166 C 14 -184 116 -162 162 -102 ' +
  'C 182 -76 186 -42 178 -12 C 170 18 142 42 104 46 C 68 50 42 74 -12 82 ' +
  'C -68 90 -138 96 -168 56 C -180 38 -182 8 -184 -18 Z';

// Brainstem (Pons + Medulla + Upper Spinal Cord)
const BRAINSTEM_SVG =
  'M -56 36 C -32 34 -12 46 -10 66 C -8 84 -20 98 -26 114 ' +
  'C -32 130 -34 150 -34 168 L -68 168 C -68 146 -66 124 -68 104 ' +
  'C -70 84 -74 58 -56 36 Z';

// Cerebellum (tucked beneath Occipital & Temporal lobes)
const CEREBELLUM_SVG =
  'M -166 26 C -140 16 -96 18 -66 34 C -48 44 -48 68 -58 84 ' +
  'C -70 102 -104 108 -134 98 C -164 88 -182 64 -176 42 C -174 34 -170 28 -166 26 Z';

// Cerebellar horizontal folia striations
const CEREBELLUM_FOLIA_SVGS = [
  'M -172 38 C -142 28 -98 30 -56 46',
  'M -176 48 C -144 38 -96 40 -53 56',
  'M -175 58 C -142 49 -96 51 -54 66',
  'M -171 68 C -138 60 -96 62 -58 76',
  'M -164 78 C -134 71 -98 73 -65 85',
  'M -152 88 C -126 83 -100 84 -75 93',
  // Subtle arbor vitae inner branches
  'M -126 58 C -106 54 -84 56 -66 62',
];

// Four Cerebral Lobes (distinct editorial vector paths sharing crisp anatomical borders)
// 1. Occipital Lobe (Posterior visual pole, left side)
const OCCIPITAL_LOBE_SVG =
  'M -126 -104 C -160 -78 -184 -36 -180 6 C -177 28 -160 40 -134 38 ' +
  'C -112 36 -96 26 -90 10 C -96 -22 -108 -64 -126 -104 Z';

// 2. Parietal Lobe (Superior-posterior, between Central Sulcus and Parieto-Occipital Sulcus)
const PARIETAL_LOBE_SVG =
  'M -10 -150 C -58 -154 -98 -136 -126 -104 C -108 -64 -96 -22 -90 10 ' +
  'C -62 -4 -30 -10 12 -6 C 8 -54 -2 -104 -10 -150 Z';

// 3. Frontal Lobe (Large anterior lobe, right side)
const FRONTAL_LOBE_SVG =
  'M -10 -150 C 46 -152 108 -134 148 -94 C 176 -66 184 -26 172 8 ' +
  'C 162 34 134 44 102 40 C 76 37 56 24 38 10 C 28 2 20 -4 12 -6 ' +
  'C 8 -54 -2 -104 -10 -150 Z';

// 4. Temporal Lobe (Inferior-lateral lobe below Sylvian Fissure)
const TEMPORAL_LOBE_SVG =
  'M 38 10 C 58 18 72 34 66 52 C 60 68 36 74 8 72 ' +
  'C -30 70 -72 60 -106 42 C -118 36 -120 20 -90 10 ' +
  'C -60 -4 -26 -10 12 -6 C 22 -4 30 3 38 10 Z';

// Combined Cerebrum outline for unified outer rim & clip masks
const CEREBRUM_UNIFIED_SVG =
  'M -10 -150 C 46 -152 108 -134 148 -94 C 176 -66 184 -26 172 8 ' +
  'C 162 34 134 44 102 40 C 76 37 64 28 52 22 C 64 32 68 44 64 55 ' +
  'C 58 69 34 74 8 72 C -32 70 -76 58 -110 40 C -122 39 -128 39 -134 38 ' +
  'C -160 40 -177 28 -180 6 C -184 -36 -160 -78 -126 -104 ' +
  'C -98 -136 -58 -154 -10 -150 Z';

// Major Anatomical Fissures (Central Sulcus, Sylvian Fissure, Parieto-Occipital)
const MAJOR_FISSURES_SVGS = [
  // Central Sulcus (Rolandic) - separates Frontal (Movement) & Parietal (Touch)
  'M -10 -150 C -6 -116 4 -86 2 -54 C 0 -30 10 -16 12 -6',
  // Lateral Sulcus (Sylvian Fissure) - separates Temporal from Frontal/Parietal
  'M 52 22 C 32 6 8 -8 -24 -6 C -54 -4 -78 4 -98 14',
  // Parieto-Occipital Sulcus
  'M -126 -104 C -114 -74 -104 -46 -96 -14',
];

// Detailed Cortical Sulci & Gyri Fold Lines (grouped by lobe for authentic neurology illustration)
const FRONTAL_SULCI_SVGS = [
  // Precentral sulcus (defines Motor Cortex strip)
  'M 22 -145 C 24 -112 34 -80 32 -48 C 31 -26 36 -12 38 4',
  // Superior frontal sulcus + branching gyri folds
  'M 42 -132 C 68 -124 98 -108 122 -86',
  'M 78 -116 C 72 -98 80 -84 94 -76',
  // Middle frontal sulcus
  'M 46 -92 C 78 -86 112 -70 144 -44',
  'M 106 -74 C 102 -56 114 -44 130 -36',
  // Inferior frontal sulcus (Broca's region folds)
  'M 46 -46 C 76 -44 108 -32 138 -12',
  'M 74 -42 C 68 -22 76 -6 90 8',
  'M 114 -26 C 110 -8 118 12 134 22',
  'M 148 -68 C 158 -48 162 -24 152 -2',
  'M 58 -114 C 52 -98 58 -80 68 -70',
];

const PARIETAL_SULCI_SVGS = [
  // Postcentral sulcus (defines Somatosensory Cortex strip)
  'M -42 -146 C -38 -112 -28 -80 -30 -46 C -31 -26 -24 -14 -22 -4',
  // Intraparietal sulcus
  'M -38 -96 C -66 -92 -92 -78 -110 -56',
  'M -72 -134 C -68 -112 -78 -94 -94 -84',
  'M -56 -60 C -76 -54 -94 -38 -100 -18',
  'M -98 -112 C -94 -92 -104 -74 -116 -62',
  'M -48 -32 C -64 -26 -76 -16 -82 -4',
];

const OCCIPITAL_SULCI_SVGS = [
  // Calcarine & lateral occipital sulci
  'M -120 -78 C -142 -68 -158 -48 -164 -24',
  'M -108 -44 C -132 -38 -152 -22 -166 -2',
  'M -102 -12 C -126 -8 -148 4 -162 18',
  'M -144 -58 C -138 -38 -144 -18 -154 2',
  'M -128 18 C -142 24 -156 24 -168 14',
];

const TEMPORAL_SULCI_SVGS = [
  // Superior & Inferior Temporal Sulci
  'M 46 32 C 18 22 -22 14 -68 20 C -86 22 -98 28 -108 34',
  'M 38 52 C 10 44 -28 38 -72 42',
  'M -12 16 C -16 30 -8 44 2 54',
  'M -52 18 C -56 32 -48 46 -38 56',
  'M 22 24 C 18 38 24 50 34 60',
];

// Pre-compile Path2D singletons lazily inside browser context
let cachedPaths = null;
function getPaths() {
  if (cachedPaths) return cachedPaths;
  cachedPaths = {
    skullOuter: new Path2D(SKULL_OUTER_SVG),
    skullInner: new Path2D(SKULL_VAULT_INNER_SVG),
    brainstem: new Path2D(BRAINSTEM_SVG),
    cerebellum: new Path2D(CEREBELLUM_SVG),
    cerebellumFolia: CEREBELLUM_FOLIA_SVGS.map((s) => new Path2D(s)),
    occipital: new Path2D(OCCIPITAL_LOBE_SVG),
    parietal: new Path2D(PARIETAL_LOBE_SVG),
    frontal: new Path2D(FRONTAL_LOBE_SVG),
    temporal: new Path2D(TEMPORAL_LOBE_SVG),
    cerebrumUnified: new Path2D(CEREBRUM_UNIFIED_SVG),
    majorFissures: MAJOR_FISSURES_SVGS.map((s) => new Path2D(s)),
    frontalSulci: FRONTAL_SULCI_SVGS.map((s) => new Path2D(s)),
    parietalSulci: PARIETAL_SULCI_SVGS.map((s) => new Path2D(s)),
    occipitalSulci: OCCIPITAL_SULCI_SVGS.map((s) => new Path2D(s)),
    temporalSulci: TEMPORAL_SULCI_SVGS.map((s) => new Path2D(s)),
    // Specific functional region highlight paths (clipped to cerebrumUnified)
    movementRegion: new Path2D(
      'M -12 -152 C 8 -153 28 -149 44 -142 C 46 -98 52 -46 44 10 ' +
      'C 30 6 18 0 8 -6 C 4 -54 -6 -104 -12 -152 Z'
    ),
    touchRegion: new Path2D(
      'M -12 -152 C -34 -152 -54 -146 -72 -136 C -64 -92 -56 -44 -52 4 ' +
      'C -32 -2 -10 -4 8 -6 C 4 -54 -6 -104 -12 -152 Z'
    ),
    sightRegion: new Path2D(OCCIPITAL_LOBE_SVG),
  };
  return cachedPaths;
}

// Anatomical EEG 10-20 node locations in local brain coordinates
export const BRAIN_NODES = {
  Cz: { x: 4, y: -136, label: 'Cz', group: 'theta' },
  C3: { x: 18, y: -88, label: 'C3', group: 'theta' },
  C4: { x: 24, y: -38, label: 'C4', group: 'theta' },
  F3: { x: 96, y: -86, label: 'F3', group: 'frontal' },
  Fz: { x: 136, y: -32, label: 'Fz', group: 'frontal' },
  Pz: { x: -46, y: -118, label: 'Pz', group: 'alpha' },
  P3: { x: -64, y: -64, label: 'P3', group: 'alpha' },
  O1: { x: -144, y: -32, label: 'O1', group: 'alpha' },
  O2: { x: -142, y: 10, label: 'O2', group: 'alpha' },
  T3: { x: -24, y: 34, label: 'T3', group: 'temporal' },
};

export const BRAIN_CONNECTIONS = [
  ['O1', 'P3'],
  ['O1', 'Pz'],
  ['P3', 'C3'],
  ['Pz', 'Cz'],
  ['C3', 'C4'],
  ['Cz', 'C3'],
  ['C3', 'F3'],
  ['C4', 'Fz'],
  ['P3', 'T3'],
  ['T3', 'C4'],
  ['O2', 'T3'],
  ['F3', 'Fz'],
];

/**
 * Draw the complete Multi-Layer 2.5D Anatomical Brain.
 */
export function drawAnatomicalBrain(ctx, opts = {}) {
  const {
    x = 540,
    y = 900,
    scale = 1,
    facing = 1, // 1 = facing right, -1 = facing left
    time = 0,
    dim = 0, // 0 = rich lively colors, 1 = muted silent grey-slate (for typing)
    overallGlow = 0.5,
    showSkull = false,
    skullOpacity = 0.65,
    movementGlow = 0, // 0..1
    touchGlow = 0, // 0..1
    sightGlow = 0, // 0..1
    frontalGlow = 0, // 0..1
    showLabels = false,
    labelScale = 1,
    labelTiltCancel = 0,
    networkAlpha = 0, // 0..1 connected golden nodes & pulses
    showNodeNames = false,
    radiateLines = 0, // 0..1 final beat golden radiating aura rays
  } = opts;

  const paths = getPaths();
  const pulse = 0.5 + 0.5 * Math.sin(time * 4.2);

  ctx.save();
  ctx.translate(x, y);

  // Optional radiating golden burst behind brain (Beat 10 climax)
  if (radiateLines > 0.01) {
    ctx.save();
    const rayCount = 24;
    for (let i = 0; i < rayCount; i++) {
      const a = (i / rayCount) * Math.PI * 2 + time * 0.12;
      const innerR = 175 * scale;
      const outerR = (240 + 65 * Math.sin(time * 3 + i * 1.7)) * scale * (0.6 + 0.5 * radiateLines);
      const grad = ctx.createLinearGradient(
        Math.cos(a) * innerR,
        Math.sin(a) * innerR,
        Math.cos(a) * outerR,
        Math.sin(a) * outerR
      );
      grad.addColorStop(0, hexToRgba('#f6c453', 0.55 * radiateLines));
      grad.addColorStop(1, 'rgba(246, 196, 83, 0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = (i % 2 === 0 ? 4 : 2.2) * scale;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * innerR, Math.sin(a) * innerR);
      ctx.lineTo(Math.cos(a) * outerR, Math.sin(a) * outerR);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Ambient warm neural halo behind brain
  if (overallGlow > 0.02) {
    const haloR = 250 * scale;
    const halo = ctx.createRadialGradient(0, -15 * scale, 20 * scale, 0, -15 * scale, haloR);
    halo.addColorStop(0, hexToRgba('#f6c453', 0.36 * overallGlow * (0.88 + 0.12 * pulse)));
    halo.addColorStop(0.55, hexToRgba('#e2872b', 0.14 * overallGlow));
    halo.addColorStop(1, 'rgba(246, 196, 83, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, -15 * scale, haloR, 0, Math.PI * 2);
    ctx.fill();
  }

  // Apply directional facing + scale for anatomical geometry
  ctx.save();
  ctx.scale(facing * scale, scale);

  // 1. Translucent Skull X-Ray Silhouette (background fill + inner diploe contour)
  if (showSkull && skullOpacity > 0.01) {
    ctx.save();
    const skullGrad = ctx.createRadialGradient(10, -30, 30, 0, -10, 225);
    skullGrad.addColorStop(0, `rgba(28, 23, 21, ${0.82 * skullOpacity})`);
    skullGrad.addColorStop(0.75, `rgba(20, 17, 16, ${0.9 * skullOpacity})`);
    skullGrad.addColorStop(1, `rgba(255, 234, 190, ${0.14 * skullOpacity})`);
    ctx.fillStyle = skullGrad;
    ctx.fill(paths.skullOuter);

    ctx.strokeStyle = `rgba(248, 226, 184, ${0.42 * skullOpacity})`;
    ctx.lineWidth = 2.8;
    ctx.stroke(paths.skullOuter);

    ctx.strokeStyle = `rgba(246, 196, 83, ${0.22 * skullOpacity})`;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([7, 5]);
    ctx.stroke(paths.skullInner);
    ctx.setLineDash([]);
    ctx.restore();
  }

  // Drop shadow under whole brain
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = 'rgba(18, 13, 11, 0.75)';
  ctx.fill(paths.brainstem);
  ctx.fill(paths.cerebellum);
  ctx.fill(paths.cerebrumUnified);
  ctx.restore();

  // Palette interpolation between active editorial rose-gold-amber vs dimmed slate-taupe
  const cStemTop = dim > 0.5 ? '#4c494e' : '#9c6e61';
  const cStemBot = dim > 0.5 ? '#2d2b30' : '#583932';

  // 2. Brainstem
  const stemGrad = ctx.createLinearGradient(-40, 35, -50, 168);
  stemGrad.addColorStop(0, lerpColor('#9e7062', '#4c4950', dim));
  stemGrad.addColorStop(1, lerpColor('#4d312a', '#262429', dim));
  ctx.fillStyle = stemGrad;
  ctx.fill(paths.brainstem);
  ctx.strokeStyle = lerpColor('#2d1915', '#1b1a1e', dim);
  ctx.lineWidth = 2.2;
  ctx.stroke(paths.brainstem);

  // Subtle longitudinal nerve fiber lines on brainstem
  ctx.save();
  ctx.clip(paths.brainstem);
  ctx.strokeStyle = hexToRgba('#ffdca0', lerp(0.22, 0.05, dim));
  ctx.lineWidth = 1.3;
  for (const offset of [-56, -47, -38]) {
    ctx.beginPath();
    ctx.moveTo(offset, 42);
    ctx.bezierCurveTo(offset + 6, 82, offset - 3, 122, offset - 2, 168);
    ctx.stroke();
  }
  ctx.restore();

  // 3. Striated Cerebellum
  const cereGrad = ctx.createRadialGradient(-115, 48, 10, -118, 60, 75);
  cereGrad.addColorStop(0, lerpColor('#b97768', '#56525a', dim));
  cereGrad.addColorStop(0.65, lerpColor('#8c5146', '#3c3940', dim));
  cereGrad.addColorStop(1, lerpColor('#593029', '#27252b', dim));
  ctx.fillStyle = cereGrad;
  ctx.fill(paths.cerebellum);

  ctx.save();
  ctx.clip(paths.cerebellum);
  ctx.strokeStyle = lerpColor('#46221d', '#222026', dim);
  ctx.lineWidth = 2.0;
  ctx.lineCap = 'round';
  for (const folia of paths.cerebellumFolia) {
    ctx.stroke(folia);
  }
  // Soft highlight ridge above each folia
  ctx.translate(0, -1.3);
  ctx.strokeStyle = hexToRgba('#ffcfb5', lerp(0.26, 0.06, dim));
  ctx.lineWidth = 1.0;
  for (const folia of paths.cerebellumFolia) {
    ctx.stroke(folia);
  }
  ctx.restore();

  ctx.strokeStyle = lerpColor('#351a16', '#1c1a20', dim);
  ctx.lineWidth = 2.4;
  ctx.stroke(paths.cerebellum);

  // 4. Four Distinct Cerebral Lobes
  const drawLobe = (path, sulciList, baseLight, baseMid, baseDark, localGlow) => {
    const gBoost = clamp(localGlow, 0, 1);
    const lightCol = lerpColor(
      lerpColor(baseLight, '#6a656e', dim),
      '#ffe28a',
      gBoost * 0.65
    );
    const midCol = lerpColor(
      lerpColor(baseMid, '#4b474f', dim),
      '#f6b942',
      gBoost * 0.58
    );
    const darkCol = lerpColor(
      lerpColor(baseDark, '#302d34', dim),
      '#9e5b19',
      gBoost * 0.45
    );

    const grad = ctx.createRadialGradient(20, -85, 18, 0, -30, 210);
    grad.addColorStop(0, lightCol);
    grad.addColorStop(0.58, midCol);
    grad.addColorStop(1, darkCol);

    ctx.fillStyle = grad;
    ctx.fill(path);

    // Clip sulci & inner rim lighting cleanly inside this lobe
    ctx.save();
    ctx.clip(path);

    // Warm cortical gyri specular rim on upper curvature
    ctx.strokeStyle = hexToRgba('#fff0cc', lerp(0.28, 0.07, dim) + gBoost * 0.35);
    ctx.lineWidth = 5;
    ctx.stroke(path);

    // Deep sulci shadow crease
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = lerpColor(
      lerpColor('#4f2622', '#252329', dim),
      '#6b3808',
      gBoost * 0.6
    );
    ctx.lineWidth = 3.0;
    for (const s of sulciList) {
      ctx.stroke(s);
    }

    // Crisp gyri crown highlight right beside each sulcus
    ctx.save();
    ctx.translate(0, -1.6);
    ctx.strokeStyle = hexToRgba(
      gBoost > 0.25 ? '#fff3b8' : '#ffd9c4',
      lerp(0.26, 0.06, dim) + gBoost * 0.42
    );
    ctx.lineWidth = 1.3;
    for (const s of sulciList) {
      ctx.stroke(s);
    }
    ctx.restore();

    ctx.restore();
  };

  // Occipital Lobe (rich warm plum-rose base, glows bright gold for SIGHT)
  drawLobe(
    paths.occipital,
    paths.occipitalSulci,
    '#d99382',
    '#ae6658',
    '#6e3a31',
    sightGlow
  );

  // Parietal Lobe (warm coral-terracotta base, glows gold for TOUCH)
  drawLobe(
    paths.parietal,
    paths.parietalSulci,
    '#e49f8b',
    '#b86f5e',
    '#753f34',
    touchGlow * 0.75
  );

  // Frontal Lobe (warm editorial salmon-amber base, glows gold for MOVEMENT / executive filter)
  drawLobe(
    paths.frontal,
    paths.frontalSulci,
    '#eba993',
    '#c17662',
    '#7c4336',
    Math.max(movementGlow * 0.65, frontalGlow)
  );

  // Temporal Lobe (warm golden-amber integration when network is active)
  drawLobe(
    paths.temporal,
    paths.temporalSulci,
    '#e39d8b',
    '#b56c5c',
    '#703b31',
    Math.max(movementGlow, sightGlow, touchGlow) * 0.85
  );

  // 5. Glowing Functional Region Masks (MOVEMENT, TOUCH, SIGHT) clipped to Cerebrum
  ctx.save();
  ctx.clip(paths.cerebrumUnified);

  const drawRegionSpotlight = (cx, cy, rx, intensity, tintHex = '#f6c453') => {
    if (intensity <= 0.01) return;
    const r = rx * (0.94 + 0.08 * pulse);
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
    g.addColorStop(0, hexToRgba('#fff6cc', 0.88 * intensity));
    g.addColorStop(0.35, hexToRgba(tintHex, 0.72 * intensity));
    g.addColorStop(0.72, hexToRgba('#e8841e', 0.32 * intensity));
    g.addColorStop(1, 'rgba(246, 196, 83, 0)');
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  // Motor Cortex (MOVEMENT) - Precentral gyrus strip
  drawRegionSpotlight(18, -82, 74, movementGlow, '#f6c453');
  // Somatosensory Cortex (TOUCH) - Postcentral gyrus strip
  drawRegionSpotlight(-36, -86, 72, touchGlow, '#ffb340');
  // Visual Cortex (SIGHT) - Occipital pole
  drawRegionSpotlight(-142, -26, 76, sightGlow, '#ffe066');
  // Temporal Association Glow
  drawRegionSpotlight(-14, 34, 68, Math.max(movementGlow, touchGlow, sightGlow) * 0.65, '#f6c453');
  // Prefrontal Cortex (THINKING / FILTERING)
  drawRegionSpotlight(116, -42, 86, frontalGlow, '#f6c453');

  // Energized golden sulci traces when regions light up
  const activeMax = Math.max(movementGlow, touchGlow, sightGlow, frontalGlow);
  if (activeMax > 0.05) {
    ctx.lineCap = 'round';
    if (movementGlow > 0.05) {
      ctx.strokeStyle = hexToRgba('#fff3b0', 0.75 * movementGlow);
      ctx.lineWidth = 2.4;
      ctx.stroke(paths.frontalSulci[0]);
    }
    if (touchGlow > 0.05) {
      ctx.strokeStyle = hexToRgba('#ffe89e', 0.75 * touchGlow);
      ctx.lineWidth = 2.4;
      ctx.stroke(paths.parietalSulci[0]);
    }
    if (sightGlow > 0.05) {
      ctx.strokeStyle = hexToRgba('#fff5ba', 0.75 * sightGlow);
      ctx.lineWidth = 2.2;
      for (const s of paths.occipitalSulci.slice(0, 3)) ctx.stroke(s);
    }
  }

  ctx.restore(); // end cerebrum clip

  // 6. Crisp Major Anatomical Fissures & Outer Contour
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = lerpColor('#3b1a16', '#1e1c22', dim);
  ctx.lineWidth = 3.6;
  for (const f of paths.majorFissures) {
    ctx.stroke(f);
  }
  ctx.strokeStyle = lerpColor('#2d1310', '#18161c', dim);
  ctx.lineWidth = 3.2;
  ctx.stroke(paths.cerebrumUnified);

  // Golden outer neural rim highlight when active
  const rimEnergy = clamp(Math.max(overallGlow, movementGlow, touchGlow, sightGlow) * (1 - dim * 0.8));
  if (rimEnergy > 0.05) {
    ctx.save();
    ctx.strokeStyle = hexToRgba('#ffd978', 0.55 * rimEnergy);
    ctx.lineWidth = 2.0;
    ctx.stroke(paths.cerebrumUnified);
    ctx.restore();
  }

  // 7. Connected Neural Network Nodes & Synaptic Pulses (Beats 3, 5, 7, 10)
  if (networkAlpha > 0.01) {
    ctx.save();
    // Curved axonal tracts
    for (let i = 0; i < BRAIN_CONNECTIONS.length; i++) {
      const [aKey, bKey] = BRAIN_CONNECTIONS[i];
      const a = BRAIN_NODES[aKey];
      const b = BRAIN_NODES[bKey];
      const midX = (a.x + b.x) / 2;
      const midY = (a.y + b.y) / 2 - 16;

      ctx.strokeStyle = hexToRgba('#ffe083', 0.48 * networkAlpha);
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo(midX, midY, b.x, b.y);
      ctx.stroke();

      // Traveling synaptic pulse packet along tract
      const travel = (time * (0.75 + (i % 3) * 0.22) + i * 0.19) % 1;
      const p0 = [a.x, a.y];
      const p1 = [midX, midY];
      const p2 = [b.x, b.y];
      const u = 1 - travel;
      const px = u * u * p0[0] + 2 * u * travel * p1[0] + travel * travel * p2[0];
      const py = u * u * p0[1] + 2 * u * travel * p1[1] + travel * travel * p2[1];

      const pkt = ctx.createRadialGradient(px, py, 0, px, py, 10);
      pkt.addColorStop(0, hexToRgba('#ffffff', 0.95 * networkAlpha));
      pkt.addColorStop(0.45, hexToRgba('#f6c453', 0.8 * networkAlpha));
      pkt.addColorStop(1, 'rgba(246, 196, 83, 0)');
      ctx.fillStyle = pkt;
      ctx.beginPath();
      ctx.arc(px, py, 10, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cortical Nodes
    const entries = Object.values(BRAIN_NODES);
    for (let i = 0; i < entries.length; i++) {
      const n = entries[i];
      const nodePulse = 0.5 + 0.5 * Math.sin(time * 5.2 + i * 0.9);
      const rHalo = 13 + 5 * nodePulse;
      const g = ctx.createRadialGradient(n.x, n.y, 1, n.x, n.y, rHalo);
      g.addColorStop(0, hexToRgba('#fffbe0', 0.95 * networkAlpha));
      g.addColorStop(0.45, hexToRgba('#f6c453', 0.75 * networkAlpha));
      g.addColorStop(1, 'rgba(246, 196, 83, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(n.x, n.y, rHalo, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = hexToRgba('#fff9db', networkAlpha);
      ctx.beginPath();
      ctx.arc(n.x, n.y, 4.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore(); // restore directional scale before drawing text badges so text is NEVER mirrored!

  // Optional 10-20 electrode node labels (C3, Cz, P3, O1...) rendered upright
  if (showNodeNames && networkAlpha > 0.1) {
    ctx.save();
    ctx.font = `700 ${Math.round(16 * scale)}px 'JetBrains Mono', monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    for (const key of ['Cz', 'C3', 'C4', 'Pz', 'P3', 'O1', 'F3']) {
      const n = BRAIN_NODES[key];
      const sx = n.x * facing * scale;
      const sy = n.y * scale - 10 * scale;
      ctx.fillStyle = hexToRgba('#15110e', 0.78 * networkAlpha);
      drawRoundedRect(ctx, sx - 20 * scale, sy - 20 * scale, 40 * scale, 22 * scale, 6 * scale);
      ctx.fill();
      ctx.fillStyle = hexToRgba('#ffe494', networkAlpha);
      ctx.fillText(n.label, sx, sy - 2 * scale);
    }
    ctx.restore();
  }

  // 8. Upright Editorial Callout Pills for MOVEMENT, TOUCH, SIGHT (zero-overlap & level!)
  if (showLabels) {
    ctx.save();
    if (labelTiltCancel) ctx.rotate(-labelTiltCancel);

    const spreadX = Math.max(106 * labelScale, 128 * scale);
    const topLift = Math.max(120 * labelScale, 206 * scale);
    const sightSpreadX = Math.min(350, Math.max(118 * labelScale, 195 * scale));
    const sightY = scale > 1.2 ? 175 * scale : -16 * scale - 18 * labelScale;

    const badges = [
      {
        text: 'MOVEMENT',
        anchorX: 24 * facing * scale,
        anchorY: -108 * scale,
        boxX: spreadX * facing,
        boxY: -topLift + 6 * labelScale,
        alpha: movementGlow,
        color: '#f6c453',
      },
      {
        text: 'TOUCH',
        anchorX: -40 * facing * scale,
        anchorY: -106 * scale,
        boxX: -spreadX * 0.92 * facing,
        boxY: -topLift - 26 * labelScale,
        alpha: touchGlow,
        color: '#ffba49',
      },
      {
        text: 'SIGHT',
        anchorX: -146 * facing * scale,
        anchorY: -18 * scale,
        boxX: -sightSpreadX * facing,
        boxY: sightY,
        alpha: sightGlow,
        color: '#ffe066',
      },
    ];

    for (const b of badges) {
      if (b.alpha <= 0.04) continue;
      ctx.save();
      ctx.globalAlpha = clamp(b.alpha, 0, 1);

      const pw = 156 * labelScale;
      const ph = 42 * labelScale;

      // Leader line + dot
      ctx.strokeStyle = b.color;
      ctx.lineWidth = 2.4 * labelScale;
      ctx.beginPath();
      ctx.moveTo(b.anchorX, b.anchorY);
      ctx.lineTo(b.boxX, b.boxY);
      ctx.stroke();

      ctx.fillStyle = '#fff9d6';
      ctx.beginPath();
      ctx.arc(b.anchorX, b.anchorY, 5 * labelScale, 0, Math.PI * 2);
      ctx.fill();

      // Pill badge
      const px = b.boxX - pw / 2;
      const py = b.boxY - ph / 2;

      ctx.shadowColor = 'rgba(0,0,0,0.55)';
      ctx.shadowBlur = 14;
      ctx.fillStyle = 'rgba(21, 17, 14, 0.94)';
      drawRoundedRect(ctx, px, py, pw, ph, 11 * labelScale);
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.strokeStyle = b.color;
      ctx.lineWidth = 2 * labelScale;
      ctx.stroke();

      ctx.fillStyle = b.color;
      ctx.font = `800 ${Math.round(19.5 * labelScale)}px 'Inter', sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(b.text, b.boxX, b.boxY + 1);

      ctx.restore();
    }
    ctx.restore();
  }

  ctx.restore();
}

// Helper: linear interpolate two 6-digit hex colors (returns #rrggbb so nested lerpColor calls work!)
function lerpColor(hexA, hexB, t) {
  const amt = clamp(t, 0, 1);
  const a = parseInt(hexA.replace('#', ''), 16);
  const b = parseInt(hexB.replace('#', ''), 16);
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  const rr = Math.round(ar + (br - ar) * amt).toString(16).padStart(2, '0');
  const rg = Math.round(ag + (bg - ag) * amt).toString(16).padStart(2, '0');
  const rb = Math.round(ab + (bb - ab) * amt).toString(16).padStart(2, '0');
  return `#${rr}${rg}${rb}`;
}
