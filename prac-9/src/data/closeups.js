export const circle = { x: 500, radius: 390, titleHeight: 38, titleGap: 24 };

export const bodyShift = 420;

export const fixedViews = {
  front: { position: [0, 0.1, 3.4], target: [0, -0.1, 0], fov: 35 },
  stomach: { position: [0, 0.8, 2.8], target: [0, -1.7, -0.5], fov: 62 },
  large: { position: [0, 0.4, 1.9], target: [0, -0.6, -0.7], fov: 62 },
};

export const mouthCloseup = {
  eye: { open: [0, 0.516, -0.34], closed: [0, 0.53, -0.284], target: [0, 0.32, 0.045], fov: 90 },
  placement: { scale: 7, position: [0, 0.32, -0.2] },
  visibleParts: ["GumLower", "Throat", "Tongue", "Uvula", "Teeth"],
  clips: { jaw: "Jaw_Close", tongue: "Tongue_Idle" },
  jawBoneName: "Jaw_Lower_29",
  upperJawBoneName: "Jaw_Upper_44",
  biteClosure: 1,
  grindAngle: 0.08,
  tongueReach: 0.035,
  palate: {
    archHalf: [[0.06, 0.15], [0.165, 0.125], [0.23, 0.06], [0.258, -0.02], [0.275, -0.095], [0.288, -0.18], [0.3, -0.265], [0.31, -0.37]],
    height: { rim: 0.44, apex: 0.64, curve: 0.85 },
    apex: [0, 0, -0.3],
    gumDip: 0.016,
    ridges: { count: 7, depth: 0.006 },
    resolution: { along: 150, up: 32 },
  },
  bread: {
    spot: [0, 0.252, -0.15],
    toastSize: { width: 0.13, halfHeight: 0.014, halfDepth: 0.06 },
    area: { min: [-0.09, -0.18], max: [0.09, -0.12] },
    firstCrumbSize: 0.03,
    maxCrumbs: 24,
    crumbColors: [0xf0d29a, 0xc07a3a],
  },
  saliva: {
    region: { center: [0, 0.3, -0.22], halfSize: 0.15, resolution: 64, maxPolygons: 30000 },
    water: { color: 0xeaf8ff, emissive: 0x1d3a48, roughness: 0.02, transmission: 0.96, thickness: 0.06, ior: 1.33, envMapIntensity: 1.8 },
    stream: { balls: 26, radius: 0.006, speed: 0.55, bendHeight: 0.33 },
    pool: { balls: 10, radius: 0.01, height: 0.232, z: [-0.2, -0.12], halfWidth: 0.08 },
    sources: [[-0.1, 0.355, -0.3], [0, 0.362, -0.31], [0.1, 0.355, -0.3]],
  },
};

export const esophagusCloseup = {
  tube: { top: 1.7, bottom: -1.7, radius: 0.42, folds: 8, foldDepth: 0.06 },
  wave: { bulge: 0.3, bulgeWidth: 0.09, squeeze: 0.45, squeezeWidth: 0.05, squeezeOffset: 0.5 },
  skin: { color: 0xf07890, emissive: 0x5a1028, roughness: 0.25, envMapIntensity: 0.5, transparent: true, opacity: 0.42, depthWrite: false },
  muscle: { color: 0xc23a5c, roughness: 0.5, transparent: true, opacity: 0.85 },
  ringCount: 13,
  bolus: {
    region: { center: [0, 0, 0], halfSize: 0.7, resolution: 48, maxPolygons: 20000 },
    finish: { color: 0xd9801f, emissive: 0x3a1600, roughness: 0.08, envMapIntensity: 0.6 },
    blob: { count: 10, radius: 0.12, spread: [0.15, 0.27, 0.15], wobble: 0.08, speed: 8 },
  },
};

export const stomachCloseup = {
  basin: { radiusX: 1.7, radiusY: 0.75, centerY: -1.45, back: -1.5, front: 0.5, wall: 0.1, segments: 24 },
  rocking: { tilt: 0.2, sway: 0.08, ms: 800 },
  contractionPeriod: 1500,
  physicsStep: 1 / 60,
  sac: {
    radii: [3.4, 2.2, 3.2],
    rugae: { count: 12, depth: 0.05, wobble: 1.5 },
    ripple: { wobble: 0.05, frequency: 3, speed: 1.6, squeeze: 0.14 },
  },
  chyme: {
    particle: { count: 150, radius: 0.13, mass: 0.06, look: 0.2 },
    region: { center: [0, -1.4, -0.5], halfSize: 2.2, resolution: 64, maxPolygons: 100000 },
    finish: { color: 0xd98a30, emissive: 0x4a2400, roughness: 0.1, transparent: true, opacity: 0.45, depthWrite: false, envMapIntensity: 1 },
    surge: { side: [0.8, 2.2], up: [0.8, 2.2] },
    splash: { radius: 0.55, depth: 0.25, out: [0.5, 1.5], up: [1.5, 3] },
  },
  food: {
    pieces: { count: 22, size: [0.13, 0.2], mass: 0.1, lifetime: [3500, 5000], dropInterval: 90, entrySpeed: 0.3, smallest: 0.2 },
    start: { x: [-1.1, 1.1], y: [-1.2, -0.9], z: [-1.3, 0.3] },
    push: { x: [0.8, 2.2], y: [0.8, 2.2] },
    breadColor: 0xb8763a,
    chymeColor: 0xf0c27a,
  },
};

export const villiCloseup = {
  rows: [-0.6, -0.1, 0.4],
  villiPerRow: 16,
  villus: { length: 0.6, bones: 6, baseRadius: 0.055, tipRadius: 0.035, tipSize: 0.05 },
  sway: { bend: 4, twist: 1.5, speed: 1.9, twistSpeed: 0.2 },
  floorY: -0.95,
  nutrientCount: 40,
};

export const colonCloseup = {
  dryingTime: 6200,
  crawl: { wet: 1.1, dry: 0.3 },
  tunnel: {
    tube: { radius: 1.2, front: 3, back: -9, bend: 0.055 },
    haustra: { spacing: 0.8, depth: 0.2 },
    taeniae: { count: 3, depth: 0.09, turn: Math.PI / 2 },
    shade: { reach: 6.5, darkest: 0.1 },
    resolution: { around: 96, along: 360 },
  },
  content: {
    region: { center: [0, -0.6, -0.5], halfSize: 1.8, resolution: 60, maxPolygons: 60000 },
    lumps: [[0.05, -0.86, -1.75], [-0.1, -0.89, -0.65], [0.12, -0.89, 0.42]],
    lumpSize: [0.24, 0.1, 0.42],
    blobCount: 75,
    radius: { wet: 0.19, dry: 0.1 },
    flow: { height: 0.09, sway: 0.1, speed: 5 },
    wet: { color: 0xe39a35, emissive: 0x4a2400, roughness: 0.08, opacity: 0.6, clearcoat: 1, envMapIntensity: 1 },
    dry: { color: 0x5a3414, emissive: 0x120800, roughness: 0.95, opacity: 1, clearcoat: 0.01, envMapIntensity: 0.15 },
  },
  water: {
    drops: { count: 30, size: 0.06, duration: [0.9, 1.5], arc: 0.2, landing: 0.7, inward: 0.95 },
    angles: [-0.7, Math.PI + 0.7],
  },
};
