// One brain, as a volume of 2.3 million points. It was modelled for this site from formulas alone: no scan was used.
// The 3D view and the three flat views are all cut from it, so they always agree with each other.
import * as THREE from 'three';
import atlas from '@/assets/brain.webp';
import { LIGHT, lineMaterial } from './beads';
import type { Axis, BrainState } from './views';

const N = [121, 150, 129] as const, COLUMNS = 12; // x left to right, y back to front, z bottom to top; 1.25 mm apart
const HALF = new THREE.Vector3(...N).multiplyScalar(1.25 / 200); // 1 unit is 10 cm
export const AXIS: Record<Axis, 'x' | 'y' | 'z'> = { sagittal: 'x', coronal: 'y', axial: 'z' };
/** Slices outside these limits hold almost no brain. */
const LIMIT = { x: 0.86, y: 0.86, z: 0.82 };

async function loadVolume() {
  const image = new Image();
  image.src = atlas;
  await image.decode();
  const c = document.createElement('canvas');
  c.width = image.width; c.height = image.height;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(image, 0, 0);
  const from = ctx.getImageData(0, 0, c.width, c.height).data, [X, Y, Z] = N;
  const data = new Uint8Array(X * Y * Z);
  for (let z = 0, n = 0; z < Z; z++) for (let y = 0; y < Y; y++) {
    let i = ((Math.floor(z / COLUMNS) * Y + y) * c.width + (z % COLUMNS) * X) * 4;
    for (let x = 0; x < X; x++, i += 4) data[n++] = from[i];
  }
  const t = new THREE.Data3DTexture(data, X, Y, Z);
  t.format = THREE.RedFormat;
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.unpackAlignment = 1;
  t.needsUpdate = true;
  return t;
}

const SAMPLE = /* glsl */ `
  uniform highp sampler3D uVolume; uniform vec3 uHalf;
  float vol(vec3 p) { return texture(uVolume, p / uHalf * 0.5 + 0.5).r; }
  // MRI grey, with the site's own blue in the darker parts.
  vec3 scan(float v) { v = clamp((v - 0.26) / 0.72, 0.0, 1.0); v *= v * (1.6 - 0.6 * v); return mix(vec3(0.012, 0.03, 0.07), mix(vec3(0.16, 0.38, 0.62), vec3(0.88, 0.95, 1.0), v), smoothstep(0.0, 0.45, v)) * (0.3 + 0.62 * v); }
`;

export class Brain {
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(24, 1, 0.5, 20);
  private model = new THREE.Group();
  private volume = { value: null as THREE.Data3DTexture | null };
  private u = {
    uVolume: this.volume, uHalf: { value: HALF }, uEye: { value: new THREE.Vector3() }, uCut: { value: new THREE.Vector3() }, uOpen: { value: new THREE.Vector3() },
    uMark: { value: new THREE.Vector3() }, uCube: { value: new THREE.Vector3() }, uSteps: { value: 1 },
  };
  private frames: Record<Axis, THREE.LineSegments>;
  private cube: THREE.LineSegments;
  private quick = matchMedia('(pointer: coarse)').matches;

  constructor(private time: THREE.IUniform<number>) {
    const box = new THREE.Mesh(new THREE.BoxGeometry(HALF.x * 2, HALF.y * 2, HALF.z * 2), new THREE.ShaderMaterial({
      uniforms: this.u, side: THREE.BackSide,
      vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: /* glsl */ `
        uniform vec3 uEye, uCut, uOpen, uMark, uCube; uniform float uSteps; uniform mat4 modelViewMatrix, projectionMatrix;
        varying vec3 vP;
        ${SAMPLE} ${LIGHT}
        const float SKIN = 0.36, CUBE = 0.16;
        vec2 hit(vec3 o, vec3 i, vec3 lo, vec3 hi) { vec3 a = (lo - o) * i, b = (hi - o) * i, n = min(a, b), f = max(a, b);
          return vec2(max(max(n.x, n.y), n.z), min(min(f.x, f.y), f.z)); }
        vec3 slope(vec3 p) { const float e = 0.018; return vec3(vol(p + vec3(e,0,0)) - vol(p - vec3(e,0,0)), vol(p + vec3(0,e,0)) - vol(p - vec3(0,e,0)), vol(p + vec3(0,0,e)) - vol(p - vec3(0,0,e))); }
        void main() {
          vec3 d = normalize(vP - uEye), inv = 1.0 / d;
          vec2 all = hit(uEye, inv, -uHalf, uHalf), gap = hit(uEye, inv, uOpen, uHalf + 0.01);
          bool open = gap.y > max(gap.x, 0.0);
          float step0 = 0.0135 * uSteps, t = max(all.x, 0.0) + step0 * fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
          vec3 ghost = vec3(0.0), c = vec3(0.0); float found = 0.0, before = 0.0; vec3 p = uEye;
          bool passed = false;
          for (int i = 0; i < 230; i++) {
            if (t > all.y) break;
            p = uEye + d * t;
            if (open && !passed && t >= gap.x) {
              if (t < gap.y) {
                // The part that was lifted away stays visible as glass. Not on phones, whose longer steps would make it grainy.
                float v = vol(p);
                if (uSteps < 1.5 && ghost.b == 0.0 && v > SKIN && before <= SKIN) { vec3 n = normalize(mat3(modelViewMatrix) * -slope(p) + 1e-5); ghost += vec3(0.16, 0.50, 0.95) * pow(1.0 - abs(n.z), 2.4) * 0.6; }
                before = v; t += step0 * 1.6; continue;
              }
              passed = true; t = gap.y + 1e-4; p = uEye + d * t; before = 0.0;
              vec3 off = abs(p - uOpen);
              float v = vol(p);
              if (v > 0.05 && min(off.x, min(off.y, off.z)) < 0.004) {
                vec3 face = vec3(lessThan(off, min(off.yzx, off.zxy)));
                // Inside the cube the scan is shown as separate blocks, the way a 3D network takes it in.
                vec3 q = abs(p - uCube);
                bool in3 = max(q.x, max(q.y, q.z)) < CUBE;
                if (in3) { vec3 g = (p - uCube) / (CUBE / 3.0); v = vol(uCube + (floor(g) + 0.5) * (CUBE / 3.0) * (1.0 - face) + (p - uCube) * face); }
                c = scan(v);
                if (in3) c = c * vec3(0.62, 0.98, 1.1) + vec3(0.015, 0.07, 0.11);
                float chosen = dot(face, uMark);
                c = mix(c, c * vec3(0.90, 1.0, 1.04) + vec3(0.0, 0.015, 0.03), chosen);
                // A fine line where two planes meet.
                vec3 edge = 1.0 - smoothstep(0.001, 0.006, off);
                c += vec3(0.25, 0.75, 1.0) * dot(edge, 1.0 - face) * 0.55;
                found = 1.0; break;
              }
            }
            float v = vol(p);
            if (v > SKIN) {
              float lo = t - step0, hi = t;
              for (int k = 0; k < 4; k++) { float m = (lo + hi) * 0.5; if (vol(uEye + d * m) > SKIN) hi = m; else lo = m; }
              t = hi; p = uEye + d * t;
              vec3 n = normalize(mat3(modelViewMatrix) * -slope(p) + 1e-5);
              float folds = smoothstep(0.25, 0.62, vol(p - normalize(-slope(p) + 1e-5) * 0.05)); // darker inside the furrows
              c = lit(n, vec3(0.13, 0.36, 0.80), 0.18) * (0.35 + 0.75 * folds) + vec3(0.03, 0.09, 0.20) * max(n.z, 0.0) * folds;
              found = 1.0; break;
            }
            t += step0;
          }
          c += ghost;
          float a = max(found, clamp(max(ghost.b, ghost.g) * 1.1, 0.0, 1.0));
          if (a < 0.01) discard;
          vec4 q = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          gl_FragDepth = found > 0.5 ? q.z / q.w * 0.5 + 0.5 : 0.9999;
          gl_FragColor = vec4(c, a);
        }`,
      transparent: true, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    }));
    box.renderOrder = 1;
    this.model.add(box);

    // An outline for each plane, reaching past the brain, with a tick every centimetre.
    const outline = (axis: 'x' | 'y' | 'z') => {
      const [a, b] = (['x', 'y', 'z'] as const).filter((k) => k !== axis), A = HALF[a] * 1.12, B = HALF[b] * 1.12;
      const at: number[] = [], along: number[] = [];
      const put = (...points: [number, number][]) => points.forEach(([u, v]) => { const q = { x: 0, y: 0, z: 0 }; q[a] = u; q[b] = v; at.push(q.x, q.y, q.z); along.push(0, -1); });
      const corners: [number, number][] = [[-A, -B], [A, -B], [A, B], [-A, B]];
      corners.forEach((c, i) => put(c, corners[(i + 1) % 4]));
      for (let u = -A; u <= A; u += 0.1) put([u, -B], [u, -B + 0.03]);
      for (let v = -B; v <= B; v += 0.1) put([-A, v], [-A + 0.03, v]);
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
      g.setAttribute('along', new THREE.Float32BufferAttribute(along, 2));
      const m = new THREE.LineSegments(g, lineMaterial({ uTime: time }));
      m.renderOrder = 2;
      this.model.add(m);
      return m;
    };
    this.frames = { axial: outline('z'), coronal: outline('y'), sagittal: outline('x') };

    // The block of voxels a 3D network reads at one time: three by three by three.
    const s = 0.16, at: number[] = [], along: number[] = [];
    for (const u of [-1, -1 / 3, 1 / 3, 1]) for (const v of [-1, -1 / 3, 1 / 3, 1]) {
      if (Math.abs(u) < 1 && Math.abs(v) < 1) continue;
      for (const [a, b] of [[[-1, u, v], [1, u, v]], [[u, -1, v], [u, 1, v]], [[u, v, -1], [u, v, 1]]]) { at.push(...a.map((q) => q * s), ...b.map((q) => q * s)); along.push(0, -1, 1, -1); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
    g.setAttribute('along', new THREE.Float32BufferAttribute(along, 2));
    this.cube = new THREE.LineSegments(g, lineMaterial({ uTime: time, uLight: { value: 0.8 } }));
    this.cube.renderOrder = 3;
    this.model.add(this.cube);
    this.scene.add(this.model);

  }

  async load() { this.volume.value = await loadVolume(); }
  get ready() { return !!this.volume.value; }

  private look(w: number, h: number, width: number, height: number) {
    this.camera.aspect = w / h;
    const t = Math.tan((this.camera.fov / 2) * (Math.PI / 180));
    this.camera.position.set(0, 0, Math.max(height / 2 / t, width / 2 / t / this.camera.aspect));
    this.camera.updateProjectionMatrix();
    this.camera.updateMatrixWorld();
  }

  private spot = new THREE.Vector3();
  private cut: Partial<Record<Axis, number>> = {};

  /** The flat view of one plane, straight from the volume, in the same greys and blues as the 3D view. */
  private slice(axis: Axis, canvas: HTMLCanvasElement) {
    const k = AXIS[axis], n = { x: 0, y: 1, z: 2 }[k], [a, b] = [0, 1, 2].filter((q) => q !== n);
    const at = Math.round((this.spot[k] / HALF[k] * 0.5 + 0.5) * (N[n] - 1));
    if (this.cut[axis] === at && canvas.dataset.drawn === '') return;
    this.cut[axis] = at;
    canvas.width = N[a]; canvas.height = N[b];
    const c = canvas.getContext('2d')!, image = c.createImageData(N[a], N[b]), data = this.volume.value!.image.data as Uint8Array, step = [1, N[0], N[0] * N[1]];
    for (let v = 0, i = 0; v < N[b]; v++) for (let u = 0; u < N[a]; u++, i += 4) {
      const raw = data[at * step[n] + u * step[a] + (N[b] - 1 - v) * step[b]] / 255, q = Math.min(1, Math.max(0, (raw - 0.26) / 0.72)) ** 1.4;
      image.data[i] = 6 + 206 * q; image.data[i + 1] = 14 + 216 * q ** 0.85; image.data[i + 2] = 30 + 218 * q ** 0.7;
      image.data[i + 3] = Math.min(255, raw * 2600);
    }
    c.putImageData(image, 0, 0);
    canvas.dataset.drawn = '';
  }

  private opening?: THREE.Vector3;

  explore(state: BrainState, w: number, h: number, dt: number) {
    const t = this.time.value, { shown } = state;
    if (state.roam) state.at = { axial: 0.47 + 0.09 * Math.sin(t * 0.34), coronal: 0.46 + 0.09 * Math.sin(t * 0.27 + 1), sagittal: 0.55 + 0.012 * Math.sin(t * 0.22 + 2) }; // beside the gap between the two halves, not in it
    this.look(w, h, 2.24, 2.06);
    // The volume's z is up and its y is forward; the page's y is up.
    const sway = state.roam ? Math.sin(t * 0.21) * 0.16 : 0;
    const swing = dt ? 1 - Math.exp(-dt * 6) : 1;
    state.yaw += (state.toYaw - state.yaw) * swing;
    state.pitch += (state.toPitch - state.pitch) * swing;
    this.model.rotation.set(-Math.PI / 2 + state.pitch, 0, state.yaw + sway, 'XYZ');
    this.model.updateMatrixWorld();

    const ease = dt ? 1 - Math.exp(-dt * 5) : 1;
    for (const axis of ['axial', 'coronal', 'sagittal'] as Axis[]) {
      const k = AXIS[axis];
      this.spot[k] = (state.at[axis] * 2 - 1) * HALF[k] * LIMIT[k];
    }
    for (const axis of ['axial', 'coronal', 'sagittal'] as Axis[]) if (state.slices[axis]) this.slice(axis, state.slices[axis]!);
    const part = (k: 'x' | 'y' | 'z') => this.spot[k] / HALF[k] * 0.5 + 0.5;
    state.onMove?.({ sagittal: part('x'), coronal: part('y'), axial: part('z') });

    // All three: one corner is lifted out. One plane: everything on its near side is.
    const goal = new THREE.Vector3();
    for (const axis of ['axial', 'coronal', 'sagittal'] as Axis[]) { const k = AXIS[axis]; goal[k] = shown === 'all' || shown === axis ? this.spot[k] : -HALF[k] * 1.02; }
    if (this.opening) this.opening.lerp(goal, ease); else this.opening = goal;
    this.u.uOpen.value.copy(this.opening);
    this.u.uSteps.value = this.quick ? 1.7 : 1;
    this.u.uEye.value.copy(this.model.worldToLocal(this.camera.position.clone()));

    const chosen = state.hover ?? (shown === 'all' ? undefined : shown);
    for (const axis of ['axial', 'coronal', 'sagittal'] as Axis[]) {
      const k = AXIS[axis], f = this.frames[axis], u = (f.material as THREE.ShaderMaterial).uniforms.uLight;
      f.position.set(0, 0, 0)[k] = this.opening[k];
      const goalLight = chosen === axis ? 2.4 : shown === 'all' ? 0.8 : 0;
      u.value += (goalLight - u.value) * ease;
      this.u.uMark.value[k] += ((chosen === axis ? 1 : 0) - this.u.uMark.value[k]) * ease;
      const label = state.labels[axis];
      if (label) {
        // At the corner of the outline that lies furthest out on the open side.
        const c = new THREE.Vector3(HALF.x, HALF.y, HALF.z).multiplyScalar(1.12); c[k] = this.opening[k];
        if (axis === 'coronal') c.x *= 0.72; else if (axis === 'axial') c.y *= 0.4; else c.z *= 0.72;
        c.applyMatrix4(this.model.matrixWorld).project(this.camera);
        label.style.transform = `translate(${Math.min(w - 40, Math.max(40, ((c.x + 1) / 2) * w)).toFixed(1)}px, ${(((1 - c.y) / 2) * h).toFixed(1)}px) translate(-50%, -50%)`;
        label.style.opacity = shown === 'all' || shown === axis ? '1' : '0';
      }
    }

    // The cube moves over the open faces, row by row.
    const lane = Math.floor(t / 5), go = t / 5 - lane, order: Axis[] = shown === 'all' ? ['axial', 'coronal', 'sagittal'] : [shown as Axis];
    const on = AXIS[order[lane % order.length]], [a, b] = (['x', 'y', 'z'] as const).filter((k) => k !== on);
    const reach = (k: 'x' | 'y' | 'z', q: number) => { const lo = shown === 'all' ? this.spot[k] + 0.16 : -HALF[k] * 0.6; return lo + (HALF[k] * 0.72 - lo) * q; };
    const next = new THREE.Vector3(); next[on] = this.spot[on]; next[a] = reach(a, go); next[b] = reach(b, [0.18, 0.62, 0.4][lane % 3]);
    this.u.uCube.value.lerp(next, dt ? 1 - Math.exp(-dt * 7) : 1);
    this.cube.position.copy(this.u.uCube.value);

    if (state.onHover) {
      const over = state.pointer && shown === 'all' ? this.under(state.pointer) : undefined;
      if (over !== state.hover) { state.hover = over; state.onHover(over); }
    }
  }

  /** Which open face is under the pointer. */
  private under(pointer: { x: number; y: number }): Axis | undefined {
    const from = this.u.uEye.value, way = this.model.worldToLocal(new THREE.Vector3(pointer.x, pointer.y, 0.5).unproject(this.camera)).sub(from).normalize();
    for (const axis of ['axial', 'coronal', 'sagittal'] as Axis[]) {
      const k = AXIS[axis], d = (this.spot[k] - from[k]) / way[k], p = way.clone().multiplyScalar(d).add(from);
      const inside = (['x', 'y', 'z'] as const).every((q) => q === k || (p[q] > this.spot[q] && p[q] < HALF[q]));
      const e = p.clone().divide(HALF);
      if (d > 0 && inside && e.length() < 1.02) return axis;
    }
  }
}
