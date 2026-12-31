// The biography, told by one set of atoms. They never leave the stage; they rebuild themselves:
//   0  molecules with their bonds: donepezil, and the pairs G-C and A-T        curiosity
//   1  a double helix, with the curves that describe it on the wall and floor     biology, mathematics
//   2  a neural network, in which every neuron is one former base pair             engineering
//   3  donepezil in the pocket of its protein, with its contacts                   drug discovery
import * as THREE from 'three';
import { beadGeometry, beadMaterial, lineMaterial } from './beads';
import { BONDS, ELEMENT, LIGAND } from './donepezil';
import { BASE, PER_PAIR, RISE, TWIST, helix } from './dna';

const PAIRS = 28;
const LAYERS = [5, 7, 8, 5, 3]; // 28 neurons, one for each pair
const COUNT = PAIRS * PER_PAIR;
const WALL = -24, FLOOR = -23;

type Atom = { at: THREE.Vector3; kind: number }; // 1 carbon, 2 nitrogen, 3 oxygen
type Molecule = { atoms: Atom[]; bonds: number[][]; bridges: number[][] };
/** What stands where behind the biography: molecule, x, y, depth, size, turn. The sharp ones frame the text; the ones behind it stay back. */
const CAST = [
  ['drug', 13, 34.5, 3, 2.45, -0.14], ['GC', 33, -49.5, 3, 1.35, -0.2], ['AT', -28, 39, -16, 1.5, 0.35],
  ['drug', -4, -8, -58, 3.1, -0.4], ['GC', 32, 8, -50, 2.4, 0.5], ['AT', -26, -56, -14, 1.5, -0.2],
] as const;

/** Donepezil, turned so that its long side lies along x and its rings face the reader. */
function drug(pocket: Int16Array): Molecule {
  const p = Array.from({ length: LIGAND }, (_, n) => new THREE.Vector3(pocket[n * 3], pocket[n * 3 + 1], pocket[n * 3 + 2]).divideScalar(100));
  const middle = p.reduce((s, q) => s.add(q), new THREE.Vector3()).divideScalar(LIGAND);
  p.forEach((q) => q.sub(middle));
  const end = p.reduce((a, q) => (q.length() > a.length() ? q : a)), other = p.reduce((a, q) => (q.distanceTo(end) > a.distanceTo(end) ? q : a));
  const x = other.clone().sub(end).normalize(), out = (q: THREE.Vector3) => q.clone().addScaledVector(x, -q.dot(x));
  const y = out(p.reduce((a, q) => (out(q).length() > out(a).length() ? q : a))).normalize(), z = x.clone().cross(y);
  return { atoms: p.map((q, n) => ({ at: new THREE.Vector3(q.dot(x), q.dot(y), q.dot(z)), kind: ELEMENT[n] + 1 })), bonds: BONDS, bridges: [] };
}

/** Two bases as they face each other in DNA. The elements follow the order of the atoms in BASE. */
function pair(a: 'G' | 'A', b: 'C' | 'T'): Molecule {
  const kinds = { G: '21211321221', A: '2121122121', C: '21321211', T: '213213111' };
  const atoms = [a, b].flatMap((base, side) => BASE[base].map(([x, y, z], n) => ({ at: new THREE.Vector3(side ? -z : z, y - 0.6, side ? -x : x), kind: +kinds[base][n] })));
  const bonds: number[][] = [], split = BASE[a].length;
  atoms.forEach((p, i) => atoms.forEach((q, j) => { if (j > i && (i < split) === (j < split) && p.at.distanceTo(q.at) < 1.75) bonds.push([i, j]); }));
  // The hydrogen bonds that hold a pair together: three between G and C, two between A and T.
  return { atoms, bonds, bridges: (a === 'G' ? [[5, 5], [6, 3], [8, 2]] : [[5, 5], [6, 3]]).map(([i, j]) => [i, split + j]) };
}

export class Journey {
  group = new THREE.Group();
  private uniforms = { uForm: { value: 0 }, uSpin: { value: 0 } };
  private materials: THREE.ShaderMaterial[] = [];

  constructor(pocket: Int16Array, private time: THREE.IUniform<number>) {
    const dna = helix(PAIRS);
    const f0 = new Float32Array(COUNT * 4), f1 = new Float32Array(COUNT * 4), f2 = new Float32Array(COUNT * 4), f3 = new Float32Array(COUNT * 4);
    const tone = new Float32Array(COUNT * 4), from = new Float32Array(COUNT * 4);

    // 0: every atom is a bead, every bond a row of small ones. They are dealt out from left to right, as in the helix they become.
    const cast = { drug: drug(pocket), GC: pair('G', 'C'), AT: pair('A', 'T') }, beads0: { place: THREE.Vector3; own: THREE.Vector3; size: number; kind: number }[] = [];
    for (const [name, x, y, z, scale, turn] of CAST) {
      const { atoms, bonds, bridges } = cast[name], place = new THREE.Vector3(x, y, z);
      const put = (at: THREE.Vector3, size: number, kind: number) => beads0.push({ place, own: at.clone().applyAxisAngle(new THREE.Vector3(0, 0, 1), turn).multiplyScalar(scale), size: size * scale, kind });
      atoms.forEach((a) => put(a.at, a.kind > 1 ? 0.44 : 0.38, a.kind));
      for (const [i, j] of bonds) for (let k = 1; k <= 7; k++) put(atoms[i].at.clone().lerp(atoms[j].at, k / 8), 0.18, 0);
      for (const [i, j] of bridges) for (const k of [0.4, 0.6]) put(atoms[i].at.clone().lerp(atoms[j].at, k), 0.13, 4);
    }
    beads0.sort((a, b) => a.place.x + a.own.x - b.place.x - b.own.x);
    for (let i = 0; i < COUNT; i++) {
      const { place, own, size, kind } = beads0[Math.min(i, beads0.length - 1)];
      from.set([own.x, own.y, own.z, kind + (dna.part[i] > 1 ? 8 : 0)], i * 4);
      f0.set([place.x + own.x, place.y + own.y, place.z + own.z, i < beads0.length ? size : 0], i * 4);
    }
    // 1: the helix.
    for (let i = 0; i < COUNT; i++) f1.set([dna.at[i * 3], dna.at[i * 3 + 1], dna.at[i * 3 + 2], dna.size[i]], i * 4);
    // 2: each pair packs into one neuron.
    const neurons = LAYERS.flatMap((size, l) => Array.from({ length: size }, (_, k) => ({
      l, at: new THREE.Vector3((l - 2) * 18, (k - (size - 1) / 2) * 7.6, Math.cos((l - 2) * 0.9 + k * 1.3) * 5),
    })));
    for (let i = 0; i < COUNT; i++) {
      const p = neurons[Math.floor(i / PER_PAIR)].at, k = i % PER_PAIR;
      const up = 1 - (2 * (k + 0.5)) / PER_PAIR, out = Math.sqrt(1 - up * up), a = k * 2.39996;
      f2.set([p.x + Math.cos(a) * out * 1.95, p.y + up * 1.95, p.z + Math.sin(a) * out * 1.95, 0.62], i * 4);
    }
    // 3: the medicine takes the atoms nearest the middle of the network; the protein takes the rest.
    const S = 2.25, order = Array.from({ length: COUNT }, (_, i) => i).sort((a, b) => Math.hypot(f2[a * 4], f2[a * 4 + 1]) - Math.hypot(f2[b * 4], f2[b * 4 + 1]));
    order.forEach((i, n) => {
      const [x, y, z] = [pocket[n * 3], pocket[n * 3 + 1], pocket[n * 3 + 2]].map((p) => (p / 100) * S);
      const drug = n < LIGAND;
      f3.set([x, y, z, drug ? 1.95 : z > 2 && Math.abs(x) < 24 && Math.abs(y) < 13 ? 0 : z > 4 ? 0.4 : 0.92], i * 4);
      tone[i * 4 + 3] = drug ? 1 + ELEMENT[n] : 0;
    });
    for (let i = 0; i < COUNT; i++) tone.set(dna.tone.subarray(i * 3, i * 3 + 3), i * 4);

    const beads = beadMaterial(/* glsl */ `
      float late = fract(sin(float(gl_InstanceID) * 12.9898) * 43758.5453) * 0.34;
      float f = clamp(uForm, 0.0, 3.0), s = floor(min(f, 2.999)), t = clamp((f - s) / 0.66 - late, 0.0, 1.0);
      t = t * t * (3.0 - 2.0 * t);
      float ca = cos(uSpin), sa = sin(uSpin);
      vec4 h = vec4(f1.x, f1.y * ca - f1.z * sa, f1.y * sa + f1.z * ca, f1.w);
      // A molecule floats, rocks and breathes as one piece, each at its own moment.
      vec3 place = f0.xyz - from.xyz, q = from.xyz;
      float base = step(7.5, from.w), kind = from.w - base * 8.0, own = floor(dot(place, vec3(0.5, 0.3, 0.2)) + 0.5);
      float ax = 0.42 * sin(uTime * 0.23 + own), ay = 0.38 * sin(uTime * 0.19 + own * 1.7);
      q *= 1.0 + 0.018 * sin(uTime * 1.3 + own + q.x * 0.35 + q.y * 0.2);
      q.yz = mat2(cos(ax), sin(ax), -sin(ax), cos(ax)) * q.yz;
      q.xz = mat2(cos(ay), sin(ay), -sin(ay), cos(ay)) * q.xz;
      vec4 loose = vec4(place + q + vec3(1.6 * sin(uTime * 0.17 + own), 1.1 * cos(uTime * 0.21 + own * 2.0), 3.0 * sin(uTime * 0.13 + own * 3.0)), f0.w);
      vec4 a = s < 0.5 ? loose : s < 1.5 ? h : f2, b = s < 0.5 ? h : s < 1.5 ? f2 : f3;
      vec4 at = mix(a, b, t);
      at.xyz *= 1.0 + 0.16 * sin(t * 3.14159); // they swing outwards on the way, instead of crossing in a straight line
      c = at.xyz; r = at.w;
      float net = s < 0.5 ? 0.0 : s < 1.5 ? t : 1.0 - t, bound = s > 1.5 ? t : 0.0, solo = s < 0.5 ? 1.0 - t : 0.0;
      tint = mix(tone.rgb, vec3(0.30, 0.66, 1.0), net);
      float drug = step(0.5, tone.a);
      vec3 chem = tone.a < 1.5 ? vec3(0.62, 0.90, 1.0) : tone.a < 2.5 ? vec3(0.35, 0.45, 1.0) : vec3(0.72, 0.62, 1.0);
      tint = mix(tint, drug > 0.5 ? chem : vec3(0.16, 0.34, 0.72), bound);
      float fire = pow(0.5 + 0.5 * sin(uTime * 1.5 - f2.x * 0.09 + f2.y * 0.35), 10.0);
      glow = net * fire * 0.55 + bound * drug * 0.34 + (1.0 - net - bound - solo) * base * 0.22;
      vec3 element = kind < 0.5 ? vec3(0.10, 0.34, 0.95) : kind < 1.5 ? vec3(0.16, 0.50, 1.0) : kind < 2.5 ? vec3(0.28, 0.90, 1.0) : kind < 3.5 ? vec3(0.78, 0.93, 1.0) : vec3(0.4, 0.95, 1.0);
      tint = mix(tint, element, solo);
      glow += solo * (kind < 0.5 ? 0.36 : 0.34) * (1.0 + 0.25 * sin(uTime * 0.7 + own + from.x * 0.12));
      out3 = mix(mix(vec3(0.0, h.y, h.z), normalize(vec3(0.3, 0.7, 0.65) + 0.5 * normalize(q + 1e-4)), solo), vec3(0.2, 0.7, 0.6), max(net, bound));`,
      'attribute vec4 f0, f1, f2, f3, tone; attribute vec4 from; uniform float uForm, uSpin, uTime;', { ...this.uniforms, uTime: time });
    const mesh = new THREE.Mesh(beadGeometry(COUNT, { f0: [f0, 4], f1: [f1, 4], f2: [f2, 4], f3: [f3, 4], tone: [tone, 4], from: [from, 4] }), beads);

    // Lines. what: 1 mathematics, 2 connections, 3 bonds and contacts.
    const at: number[] = [], along: number[] = [], what: number[] = [];
    const line = (a: number[], b: number[], form: number, seed: number, t0 = 0, t1 = 1) => { at.push(...a, ...b); along.push(t0, seed, t1, seed); what.push(form, form); };
    const half = ((PAIRS - 1) / 2) * RISE;
    for (const side of [0, 1]) for (let q = 0; q < 200; q++) {
      const at0 = -half + (q / 200) * half * 2, at1 = -half + ((q + 1) / 200) * half * 2;
      // The angle travels in y and z; the shader turns it into a cosine on the wall and a sine on the floor.
      const phase = side * 2.72 - 0.4;
      const angle = (x: number) => ((x + half) / RISE) * TWIST + phase;
      line([at0, angle(at0), 1], [at1, angle(at1), 1], 1.2, side, q / 200, (q + 1) / 200);
      line([at0, angle(at0), 2], [at1, angle(at1), 2], 1.2, side + 2, q / 200, (q + 1) / 200);
    }
    for (let k = -4; k <= 4; k++) {
      line([k * 12, FLOOR, WALL], [k * 12, 14, WALL], 1, -1); line([k * 12, FLOOR, WALL], [k * 12, FLOOR, 14], 1, -1);
    }
    for (let k = 0; k <= 3; k++) { line([-48, FLOOR + k * 12.3, WALL], [48, FLOOR + k * 12.3, WALL], 1, -1); line([-48, FLOOR, WALL + k * 12.6], [48, FLOOR, WALL + k * 12.6], 1, -1); }
    neurons.forEach((a, i) => neurons.forEach((b, j) => { if (b.l === a.l + 1) line(a.at.toArray(), b.at.toArray(), 2, i * 0.37 + j); }));
    const spot = (n: number) => [0, 1, 2].map((k) => (pocket[n * 3 + k] / 100) * S);
    BONDS.forEach(([a, b], n) => line(spot(a), spot(b), 3, n));
    for (let n = LIGAND, seed = 0; n < LIGAND + 260; n += 3) {
      const p = spot(n);
      let near = 0, best = 1e9;
      for (let k = 0; k < LIGAND; k++) { const d = Math.hypot(...spot(k).map((q, x) => q - p[x])); if (d < best) { best = d; near = k; } }
      line(p, spot(near), 3, seed++);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
    g.setAttribute('along', new THREE.Float32BufferAttribute(along, 2));
    g.setAttribute('what', new THREE.Float32BufferAttribute(what, 1));
    const lines = lineMaterial({ ...this.uniforms, uTime: time }, 'attribute float what; uniform float uForm, uSpin;', /* glsl */ `
      float kind = floor(what);
      show = 1.0 - smoothstep(0.10, 0.42, abs(uForm - kind));
      if (what > 1.1 && what < 1.5) {
        float a = position.y + uSpin; show *= position.z < 1.5 ? 1.7 : 0.6;
        c = position.z < 1.5 ? vec3(position.x, cos(a) * 9.3, ${WALL.toFixed(1)}) : vec3(position.x, ${FLOOR.toFixed(1)}, sin(a) * 9.3);
      } else if (kind == 1.0) show *= 0.3;
      else show *= kind == 2.0 ? 0.62 : 0.8;`);
    this.materials = [beads, lines];
    this.group.add(mesh, new THREE.LineSegments(g, lines));
    this.group.traverse((o) => { o.frustumCulled = false; });
  }

  set(form: number, light: number) {
    const t = this.time.value;
    this.uniforms.uForm.value = form;
    this.uniforms.uSpin.value = t * 0.32;
    this.materials.forEach((m) => { m.uniforms.uLight.value = light; });
    // Behind the biography, distance takes the light away.
    this.materials[0].uniforms.uNear.value = 15;
    this.materials[0].uniforms.uFar.value = form > 2.01 ? 1e4 : 24.5;
    this.materials[0].uniforms.uSoft.value = form > 2.01 ? 0 : 1;
    // The helix is seen at an angle, the network almost from the front.
    const flat = Math.min(1, Math.abs(form - 1));
    this.group.scale.multiplyScalar(0.84 + 0.16 * flat); // the helix is the longest form
    this.group.rotation.set(0.16 - flat * 0.06, -0.42 + flat * 0.2 + Math.sin(t * 0.13) * 0.16, 0);
  }
}
