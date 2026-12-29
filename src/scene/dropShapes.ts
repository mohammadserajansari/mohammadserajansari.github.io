import { Euler, Vector3 } from 'three';

export const DROPS = 36;

export interface Shape {
  position: Vector3[];
  scale: Vector3[];
  /** Pairs of drops joined by a liquid neck. */
  bonds: [number, number][];
  /** Which drop carries the ember. */
  ember: number;
  tilt: Euler;
}

type Drop = { p: [number, number, number]; s: number | [number, number, number] };

function shape(drops: Drop[], tilt: [number, number, number], ember = 0, bonds: [number, number][] = []): Shape {
  const position: Vector3[] = [];
  const scale: Vector3[] = [];
  for (let i = 0; i < DROPS; i++) {
    // Unused drops wait, too small to see, inside one that is used.
    const drop = drops[i] ?? { p: drops[i % drops.length].p, s: 0.0001 };
    position.push(new Vector3(...drop.p));
    scale.push(typeof drop.s === 'number' ? new Vector3().setScalar(drop.s) : new Vector3(...drop.s));
  }
  return { position, scale, bonds, ember, tilt: new Euler(...tilt) };
}

function hero() {
  const drops: Drop[] = [
    { p: [0, 0, 0], s: 1.3 },
    { p: [1.5, 1.0, 0.3], s: 0.4 },
    { p: [-1.6, -0.98, 0.5], s: 0.56 },
    { p: [2.4, 0.15, -0.2], s: 0.2 },
    { p: [-2.45, -0.5, 0.2], s: 0.17 },
    { p: [1.15, -1.55, 0.6], s: 0.28 },
    { p: [-0.75, 1.72, 0.1], s: 0.22 },
    { p: [2.3, 1.5, 0.3], s: 0.1 },
    { p: [-3.1, -1.3, 0], s: 0.09 },
  ];
  return shape(drops, [0, 0, 0], 2, [[0, 1], [0, 2]]);
}

/** Twelve levels of two hemispheres: a brain cut into axial slices. */
function slices() {
  const drops: Drop[] = [];
  for (let level = 0; level < 12; level++) {
    const t = (level + 0.5) / 12;
    const y = (t - 0.5) * 3.7;
    const r = Math.sqrt(Math.max(0.05, 1 - ((t - 0.46) / 0.56) ** 2));
    for (const side of [-1, 1]) drops.push({ p: [side * 0.62 * r, y, 0], s: [0.6 * r, 0.085, 1.45 * r] });
  }
  return shape(drops, [0.42, 0, -0.08], 9);
}

/** Caffeine, from its published 3D structure (PubChem CID 2519). */
function molecule() {
  const heavy = [
    [0.47, 2.57, 0], [-3.13, -0.44, 0], [-0.97, -1.31, 0], [2.22, 0.14, 0], [-1.35, 1.08, 0],
    [1.41, -1.94, 0], [0.86, 0.26, 0], [0.39, -1.03, 0], [0.03, 1.42, 0], [-1.91, -0.25, 0],
    [2.5, -1.2, 0], [-1.43, -2.7, 0], [3.19, 1.21, 0], [-2.3, 2.19, 0],
  ];
  const hydrogen = [
    [3.52, -1.58, 0], [-1.05, -3.2, -0.89], [-2.52, -2.76, 0], [-1.04, -3.2, 0.9], [4.2, 0.78, 0],
    [3.05, 1.81, -0.9], [3.05, 1.81, 0.9], [-1.81, 3.17, 0], [-2.93, 2.1, 0.89], [-2.93, 2.1, -0.88],
  ];
  const k = 0.6;
  const drops = [...heavy, ...hydrogen].map(([x, y, z], i): Drop => ({
    p: [x * k, y * k, z * k],
    s: i < 2 ? 0.37 : i < heavy.length ? 0.33 : 0.18,
  }));
  return shape(drops, [-0.2, 0.3, 0.1], 0, [
    [0, 8], [1, 9], [2, 7], [2, 9], [2, 11], [3, 6], [3, 10], [3, 12], [4, 8], [4, 9], [4, 13], [5, 7], [5, 10],
    [6, 7], [6, 8], [10, 14], [11, 15], [11, 16], [11, 17], [12, 18], [12, 19], [12, 20], [13, 21], [13, 22], [13, 23],
  ]);
}

/** A crowd of equal drops, with a few matches stepping forward. */
function cohort() {
  const matched = new Set([8, 15, 22, 25]);
  const drops = Array.from({ length: DROPS }, (_, i): Drop => {
    const hit = matched.has(i);
    return {
      p: [((i % 6) - 2.5) * 0.76, (2.5 - Math.floor(i / 6)) * 0.76, hit ? 0.95 : 0],
      s: hit ? 0.42 : 0.2,
    };
  });
  return shape(drops, [-0.5, -0.45, 0.12], 15, [[15, 8], [15, 22], [15, 25]]);
}

/** One orchestrator, six agents, two tools each. */
function network() {
  const drops: Drop[] = [{ p: [0, 0, 0], s: 0.78 }];
  const bonds: [number, number][] = [];
  for (let a = 0; a < 6; a++) {
    const angle = (a / 6) * Math.PI * 2 + 0.3;
    drops.push({ p: [Math.cos(angle) * 1.55, Math.sin(angle) * 1.55, a % 2 ? 0.45 : -0.45], s: 0.36 });
    bonds.push([0, a + 1]);
  }
  for (let t = 0; t < 12; t++) {
    const agent = Math.floor(t / 2);
    const angle = (agent / 6) * Math.PI * 2 + 0.3 + (t % 2 ? 0.27 : -0.27);
    drops.push({ p: [Math.cos(angle) * 2.4, Math.sin(angle) * 2.4, agent % 2 ? 0.75 : -0.75], s: 0.16 });
    bonds.push([agent + 1, 7 + t]);
  }
  return shape(drops, [-0.35, 0.35, 0], 0, bonds);
}

export const shapes = [hero(), slices(), molecule(), cohort(), network()];
