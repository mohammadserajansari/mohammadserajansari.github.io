// A glass head: a human profile, the cortex inside it, and the wiring that joins the two.
import * as THREE from 'three';
import { ADD, GROUND, LIGHT, lineMaterial } from './beads';

// Numbers printed when head.bin was made: first byte of the points, how many, first byte of the triangles, how many corners.
const PARTS = { head: [0, 3421, 20526, 19920], brain: [60366, 9315, 116256, 56232] } as const;
function part(file: ArrayBuffer, name: keyof typeof PARTS) {
  const [p, points, t, corners] = PARTS[name];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(new Int16Array(file, p, points * 3), (v) => v / 16000), 3));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(file, t, corners), 1));
  g.computeVertexNormals();
  return g;
}

/** Four triangles for one, with the new corners pushed out onto the curve that the normals describe. Rounds off a coarse mesh. */
function smooth(g: THREE.BufferGeometry) {
  const p = g.getAttribute('position'), n = g.getAttribute('normal'), old = g.getIndex()!;
  const at = Array.from(p.array), index: number[] = [], made = new Map<string, number>();
  const a = new THREE.Vector3(), b = new THREE.Vector3(), na = new THREE.Vector3(), nb = new THREE.Vector3(), m = new THREE.Vector3(), q = new THREE.Vector3();
  const middle = (i: number, j: number) => {
    const key = i < j ? `${i},${j}` : `${j},${i}`;
    if (!made.has(key)) {
      a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, j); na.fromBufferAttribute(n, i); nb.fromBufferAttribute(n, j);
      m.copy(a).add(b).multiplyScalar(0.5);
      const da = q.copy(m).sub(a).dot(na), db = q.copy(m).sub(b).dot(nb);
      m.addScaledVector(na, -da * 0.5).addScaledVector(nb, -db * 0.5);
      made.set(key, at.length / 3);
      at.push(m.x, m.y, m.z);
    }
    return made.get(key)!;
  };
  for (let i = 0; i < old.count; i += 3) {
    const [x, y, z] = [old.getX(i), old.getX(i + 1), old.getX(i + 2)], xy = middle(x, y), yz = middle(y, z), zx = middle(z, x);
    index.push(x, xy, zx, xy, y, yz, zx, yz, z, xy, yz, zx);
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
  out.setIndex(index);
  out.computeVertexNormals();
  return out;
}

const SURFACE = 'varying vec3 vAt; varying vec3 vN; varying vec3 vV; void main(){ vAt = position; vec4 v = modelViewMatrix * vec4(position,1.0); vN = normalMatrix * normal; vV = -v.xyz; gl_Position = projectionMatrix * v; }';
const STEM = new THREE.Vector3(0, -0.3, -0.02); // where the wiring starts

const chance = (n: number) => { const s = Math.sin(n * 91.7 + 3.1) * 43758.5453; return s - Math.floor(s); };

export function buildHead(file: ArrayBuffer, time: THREE.IUniform<number>) {
  const group = new THREE.Group();
  const light = { value: 1 };
  const shared = { uTime: time, uLight: light, uGround: { value: GROUND } };
  const skin = smooth(smooth(part(file, 'head'))), brain = part(file, 'brain');
  const put = (o: THREE.Object3D, order: number) => { o.renderOrder = order; o.frustumCulled = false; group.add(o); };
  const FADE = 'smoothstep(-1.46, -0.92, vAt.y)';

  // 1. A dark body, so that the inside reads against whatever is behind.
  put(new THREE.Mesh(skin, new THREE.ShaderMaterial({
    uniforms: shared, transparent: true, depthWrite: false, side: THREE.BackSide, vertexShader: SURFACE,
    fragmentShader: `uniform float uLight; uniform vec3 uGround; varying vec3 vAt; varying vec3 vN; varying vec3 vV;
      void main(){ float e = 1.0 - abs(dot(normalize(vN), normalize(vV)));
        gl_FragColor = vec4(uGround * 0.8 + vec3(0.02, 0.09, 0.20) * pow(e, 1.5), 0.88 * uLight * ${FADE}); }`,
  })), 1);

  // 2. The cortex, from the same modelled brain as the MRI project further down the page.
  put(new THREE.Mesh(brain, new THREE.ShaderMaterial({
    uniforms: shared, transparent: true, vertexShader: SURFACE,
    fragmentShader: `uniform float uTime, uLight; uniform vec3 uGround; varying vec3 vAt; varying vec3 vN; varying vec3 vV;
      ${LIGHT}
      void main(){ vec3 n = normalize(vN);
        vec3 c = lit(n, vec3(0.10, 0.34, 0.80), 0.12) * 0.85;
        float wave = sin(vAt.x * 9.0 + uTime * 0.9) * sin(vAt.z * 8.0 - uTime * 0.7) * sin(vAt.y * 10.0 + uTime * 0.5);
        c += vec3(0.16, 0.62, 1.0) * smoothstep(0.35, 0.95, wave) * 0.55 * n.z;
        gl_FragColor = vec4(mix(uGround, c, 0.95), uLight * smoothstep(-0.10, 0.10, vAt.y)); }`,
  })), 2);

  // 3. Wiring: from the stem up over the cortex, and down the neck. It runs just outside the brain, under the glass.
  const p = brain.getAttribute('position');
  const at: number[] = [], along: number[] = [], nodes: number[] = [];
  const wire = (points: THREE.Vector3[], seed: number) => {
    const curve = new THREE.CatmullRomCurve3(points), N = 26;
    let last = curve.getPoint(0);
    for (let i = 1; i <= N; i++) { const next = curve.getPoint(i / N); at.push(...last.toArray(), ...next.toArray()); along.push((i - 1) / N, seed, i / N, seed); last = next; }
  };
  const middle = new THREE.Vector3(0, 0.42, 0.02);
  for (let i = 0; i < 64; i++) {
    const end = new THREE.Vector3().fromBufferAttribute(p, Math.floor(chance(i) * p.count)).sub(middle).multiplyScalar(1.05).add(middle);
    if (end.y < 0.1) continue;
    const start = STEM.clone().add(new THREE.Vector3((chance(i + 100) - 0.5) * 0.25, 0, (chance(i + 200) - 0.5) * 0.25));
    const side = end.clone().sub(middle).multiply(new THREE.Vector3(1.05, 0.15, 1.05)).add(middle).setY(0.12 + 0.35 * chance(i + 300));
    wire([start, side, end], i);
    nodes.push(...end.toArray());
  }
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4, r = 0.10 + 0.24 * chance(i + 400);
    wire([new THREE.Vector3(Math.cos(a) * r * 1.2, -1.46, -0.22 + Math.sin(a) * r), new THREE.Vector3(Math.cos(a) * r * 0.9, -0.85, -0.10 + Math.sin(a) * r * 0.8), STEM.clone().add(new THREE.Vector3((chance(i) - 0.5) * 0.2, 0, (chance(i + 9) - 0.5) * 0.2))], i + 70);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
  g.setAttribute('along', new THREE.Float32BufferAttribute(along, 2));
  put(new THREE.LineSegments(g, lineMaterial(shared, '', 'show = smoothstep(-1.42, -0.8, position.y) * 0.85;')), 3);

  const dots = new THREE.BufferGeometry();
  dots.setAttribute('position', new THREE.Float32BufferAttribute(nodes, 3));
  put(new THREE.Points(dots, new THREE.ShaderMaterial({
    ...ADD, uniforms: shared,
    vertexShader: `uniform float uTime; varying float vOn; void main(){ float k = float(gl_VertexID);
      vOn = 0.25 + 0.75 * pow(0.5 + 0.5 * sin(uTime * 0.9 + k * 2.4), 6.0);
      vec4 v = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * v;
      gl_PointSize = (mod(k, 9.0) < 1.0 ? 0.30 : 0.13) * length(modelViewMatrix[0].xyz) * projectionMatrix[1][1] * 450.0 / -v.z; }`,
    fragmentShader: `uniform float uLight; varying float vOn; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0;
      gl_FragColor = vec4((vec3(0.85, 0.97, 1.0) * smoothstep(0.34, 0.16, d) + vec3(0.12, 0.45, 0.95) * pow(max(0.0, 1.0 - d), 2.2) * 0.8) * vOn * uLight, 1.0); }`,
  })), 4);

  // 4. The glass itself: bright only where it turns away from the eye, with a soft light on the face so that it reads as a person.
  put(new THREE.Mesh(skin, new THREE.ShaderMaterial({
    ...ADD, uniforms: shared, vertexShader: SURFACE,
    fragmentShader: `uniform float uTime, uLight; varying vec3 vAt; varying vec3 vN; varying vec3 vV;
      ${LIGHT}
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float line(float d, float w) { float a = fwidth(d); return 1.0 - smoothstep(w, w + a * 1.5, abs(d)); }
      // Circuit traces: every cell of a grid carries a straight run, an end point, or nothing.
      vec2 traces(vec2 p) { vec2 c = floor(p), f = fract(p) - 0.5; float h = hash(c), on = 0.0;
        if (h < 0.22) on = line(f.y, 0.02); else if (h < 0.40) on = line(f.x, 0.02); else if (h < 0.52) on = f.x < 0.0 ? line(f.y, 0.02) : 0.0;
        if (h > 0.46 && h < 0.58) on = max(on, 1.0 - smoothstep(0.07, 0.11, abs(length(f) - 0.06)));
        return vec2(on, h); }
      void main(){
        vec3 n = normalize(vN); if (n.z < 0.0) discard;
        float e = 1.0 - clamp(dot(n, normalize(vV)), 0.0, 1.0);
        float back = smoothstep(-0.35, 0.9, dot(n, BACK)), low = smoothstep(-0.3, 1.0, dot(n, LOW));
        vec3 c = vec3(0.50, 0.86, 1.0) * pow(e, 2.6) * (0.35 + 1.15 * back) + vec3(0.10, 0.34, 1.0) * pow(e, 2.2) * low * 1.1;
        float face = smoothstep(0.30, 0.75, vAt.z) * smoothstep(0.62, 0.30, vAt.y);
        c += vec3(0.10, 0.30, 0.62) * pow(max(dot(n, normalize(vec3(0.62, 0.42, 0.45))), 0.0), 2.5) * (0.22 + 0.55 * face);
        vec2 t = traces(vec2(atan(vAt.x, vAt.z + 0.1) * 7.0, vAt.y * 8.5));
        float where = smoothstep(0.30, 0.52, abs(vAt.x)) * step(vAt.z, 0.30) * smoothstep(0.42, 0.18, vAt.y);
        c += vec3(0.10, 0.50, 1.0) * t.x * where * (0.16 + 0.6 * pow(0.5 + 0.5 * sin(uTime * 1.2 - vAt.y * 5.0 + t.y * 6.3), 6.0));
        gl_FragColor = vec4(c * uLight * ${FADE}, 1.0); }`,
  })), 5);
  return { group, light };
}
