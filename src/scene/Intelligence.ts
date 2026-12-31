// The stage behind the whole site, and the only renderer on it. Biology on the left, intelligence on the right:
// a molecular DNA helix that unwinds into neural pathways, which enter a glass head with a cortex inside.
import * as THREE from 'three';
import headFile from '@/assets/head.bin?url';
import pocketFile from '@/assets/pocket.bin?url';
import { Air, pointMaterial, type AirPose } from './air';
import { beadGeometry, beadMaterial, lineMaterial } from './beads';
import { Brain } from './brain';
import { REPEAT, RISE, TWIST, helix } from './dna';
import { buildHead } from './head';
import { Journey } from './journey';
import { onRefresh, views, type View } from './views';

/** x and y are fractions of the visible half-width and half-height; light is 0 to 1. */
export interface Pose {
  /** Where the helix ends, close to the head; then how far it turns in the page and away from the reader, its size and light. */
  dna: [x: number, y: number, tilt: number, away: number, size: number, light: number];
  head: [x: number, y: number, turn: number, size: number, light: number];
  /** form: see journey.ts */
  journey: [x: number, y: number, size: number, light: number, form: number];
  /** see air.ts */
  air: AirPose;
}

const PAIRS = 46, BEND = 0.0062, UNWIND = 34; // the last 34 Å unwind
const LONG = (PAIRS - 1) * RISE;
const PATHS = 22, POINTS = 44;
const KNOTS = [0.3, 0.44, 0.58, 0.72, 0.86]; // where a pathway is joined to its neighbours: from here on it is a network
const SPAN = 420; // ångströms of helix that fill any screen
const DARK = 0.004; // below this light a thing is not drawn at all

export class Intelligence {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(30, 1, 1, 60);
  private time = { value: 0 };
  private dna = new THREE.Group();
  private dnaLook: THREE.ShaderMaterial;
  private head?: ReturnType<typeof buildHead>;
  private journey?: Journey;
  private brain?: Brain;
  private paths: THREE.LineSegments;
  private pathLight = { value: 1 };
  private knots: THREE.Points;
  private air: Air;
  private scroll = -1;
  private rail: { scene: THREE.Scene; camera: THREE.PerspectiveCamera; helix: THREE.Mesh; look: THREE.ShaderMaterial };
  private pose?: Pose;
  private goal?: Pose;
  private pointer = new THREE.Vector2();
  private lean = new THREE.Vector2();
  private frame = 0;
  private asked = 0;
  private last = 0;

  private gone = false;

  constructor(private canvas: HTMLCanvasElement, private still: boolean) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.autoClear = false;
    this.renderer.setClearColor(0x000000, 0);
    this.camera.position.z = 16;

    const h = helix(PAIRS);
    this.dnaLook = beadMaterial(/* glsl */ `
      float ca = cos(uSpin), sa = sin(uSpin);
      vec2 q = vec2(at.y * ca - at.z * sa, at.y * sa + at.z * ca);
      float s = at.x - ${(LONG / 2).toFixed(2)};           // 0 at the head, negative away from it
      float open = smoothstep(-${UNWIND.toFixed(1)}, 0.0, s);
      q *= 1.0 + open * 0.45;
      float a = s * ${BEND};                                // the axis follows a gentle arc
      vec2 way = vec2(cos(a), sin(a)), side = vec2(-sin(a), cos(a));
      c = vec3(vec2(sin(a), 1.0 - cos(a)) / ${BEND} + side * q.x, q.y);
      r = size * (part > 1.5 ? 1.0 - smoothstep(0.0, 0.55, open) : mix(1.0, 0.16, open));
      tint = mix(tone, vec3(0.45, 0.88, 1.0), open);
      // Light runs along both strands towards the head.
      float p = fract(s * 0.0125 - uTime * 0.10 + part * 0.5);
      glow = part < 1.5 ? smoothstep(0.90, 1.0, p) * 0.5 + open * 0.5 : 0.26 * (1.0 - open);
      out3 = part < 1.5 ? vec3(side * q.x, q.y) : vec3(0.1, 0.5, 0.8);`,
      'attribute vec3 at, tone; attribute float size, part; uniform float uSpin, uTime;', { uSpin: { value: 0 }, uTime: this.time });
    this.dna.add(new THREE.Mesh(beadGeometry(h.count, { at: [h.at, 3], tone: [h.tone, 3], size: [h.size, 1], part: [h.part, 1] }), this.dnaLook));

    const lines = new THREE.BufferGeometry(), size = PATHS * (POINTS - 1 + KNOTS.length * 2) * 2;
    lines.setAttribute('position', new THREE.BufferAttribute(new Float32Array(size * 3), 3));
    lines.setAttribute('along', new THREE.BufferAttribute(new Float32Array(size * 2), 2));
    this.paths = new THREE.LineSegments(lines, lineMaterial({ uTime: this.time, uLight: this.pathLight }));

    const knots = new THREE.BufferGeometry();
    knots.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PATHS * KNOTS.length * 3), 3));
    knots.setAttribute('seed', new THREE.Float32BufferAttribute(Array.from({ length: PATHS * KNOTS.length }, (_, i) => i), 1));
    this.knots = new THREE.Points(knots, pointMaterial({ uTime: this.time, uLight: this.pathLight, uSize: { value: 1.15 } }));

    this.air = new Air(this.time);
    this.scene.add(this.air.group, this.dna, this.paths, this.knots);
    this.scene.traverse((o) => { o.frustumCulled = false; });

    // The helix beside the career timeline: the same atoms, standing upright.
    const v = helix(Math.ceil(SPAN / RISE)), look = beadMaterial(/* glsl */ `
      float ca = cos(uSpin), sa = sin(uSpin);
      c = vec3(at.x, at.y * ca - at.z * sa, at.y * sa + at.z * ca);
      r = size; out3 = part < 1.5 ? vec3(0.0, c.yz) : vec3(-0.5, 0.1, 0.8);
      float x = at.x + uShift, near = exp(-pow((x - uRead) / 16.0, 2.0));
      // The newest work is at the top. Molecular blue below turns into the colours of the network above.
      float now = 1.0 - smoothstep(0.0, uLong, x);
      tint = mix(tone, part < 1.5 ? vec3(0.36, 0.84, 1.0) : vec3(0.50, 0.56, 1.0), now * now * 0.75);
      float p = fract(x * 0.0125 - uTime * 0.11 + part * 0.5);
      glow = part < 1.5 ? smoothstep(0.90, 1.0, p) * 0.5 + near * 0.10 : 0.24 + near * 0.22;
      for (int i = 0; i < 5; i++) glow += (1.0 - smoothstep(1.4, 3.4, abs(x - uMarks[i]))) * (part > 1.5 ? 0.85 : 0.4) * smoothstep(-30.0, 10.0, uRead - uMarks[i]);`,
      'attribute vec3 at, tone; attribute float size, part; uniform float uSpin, uTime, uShift, uRead, uLong; uniform float uMarks[5];',
      { uSpin: { value: 0 }, uTime: this.time, uShift: { value: 0 }, uRead: { value: 0 }, uLong: { value: 1e4 }, uMarks: { value: [1e5, 1e5, 1e5, 1e5, 1e5] } });
    const mesh = new THREE.Mesh(beadGeometry(v.count, { at: [v.at, 3], tone: [v.tone, 3], size: [v.size, 1], part: [v.part, 1] }), look);
    mesh.frustumCulled = false;
    const scene = new THREE.Scene();
    scene.add(mesh);
    this.rail = { scene, camera: new THREE.PerspectiveCamera(24, 1, 1, 5000), helix: mesh, look };
    onRefresh(() => { if (this.still && !this.asked) this.asked = requestAnimationFrame(() => { this.asked = 0; this.draw(0); }); });
  }

  /** Resolves once the head has arrived too, so nothing pops in later. The brain volume follows on its own. */
  async load() {
    const [head, pocket] = await Promise.all([headFile, pocketFile].map(async (url) => {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`${url} did not load`);
      return response.arrayBuffer();
    }));
    if (this.gone) return;
    this.head = buildHead(head, this.time);
    this.journey = new Journey(new Int16Array(pocket), this.time);
    this.scene.add(this.head.group, this.journey.group);
    this.brain = new Brain(this.time);
    this.resize();
  }

  /** Two hundred kilobytes that only the MRI needs, so they wait until someone comes near it. */
  private volume?: Promise<void>;
  private wantVolume() { this.volume ??= this.brain!.load().then(() => { if (this.still) this.draw(0); }, () => {}); }

  resize() {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    if (!w || !h) return;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, w < 820 ? 1.5 : 1.75));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.draw(0);
  }

  aim(pose: Pose) {
    this.goal = pose;
    if (!this.pose || this.still) { this.pose = structuredClone(pose); this.draw(0); }
  }

  point(x: number, y: number) { this.pointer.set(x, y); }

  start() {
    if (this.frame || this.still) return;
    this.last = 0;
    const tick = (now: number) => {
      this.frame = requestAnimationFrame(tick);
      // Never negative: a frame can carry a time earlier than the one before it.
      const dt = this.last ? Math.min(0.05, Math.max(0, (now - this.last) / 1000)) : 0;
      this.last = now;
      this.draw(dt);
    };
    this.frame = requestAnimationFrame(tick);
  }

  stop() { cancelAnimationFrame(this.frame); this.frame = 0; }

  private draw(dt: number) {
    const { pose, goal, head, journey } = this;
    if (!pose || !goal || !head || !journey) return;
    this.time.value += dt;

    this.drawViews(dt);

    const ease = 1 - Math.exp(-dt * 2.6);
    for (const part of ['dna', 'head', 'journey', 'air'] as const) goal[part].forEach((v, i) => { pose[part][i] += (v - pose[part][i]) * (part === 'journey' && i === 4 ? 1 - Math.exp(-dt * 6) : ease); });
    this.lean.lerp(this.pointer, ease);
    const t = this.time.value;
    const halfH = Math.tan((15 * Math.PI) / 180) * 16, halfW = halfH * this.camera.aspect;

    const [dx, dy, tilt, away, size, dnaLight] = pose.dna;
    this.dna.visible = dnaLight > DARK;
    this.dna.position.set(dx * halfW, dy * halfH, 0);
    this.dna.rotation.set(0, away + this.lean.x * 0.05, tilt - this.lean.y * 0.02, 'ZYX');
    this.dna.scale.setScalar(size);
    this.dnaLook.uniforms.uSpin.value = -t * 0.28; // one rigid turn about its own axis; the shape never changes
    this.dnaLook.uniforms.uLight.value = dnaLight;
    this.dnaLook.uniforms.uNear.value = 15;
    this.dnaLook.uniforms.uFar.value = 25;

    const [hx, hy, turn, scale, headLight] = pose.head;
    head.group.visible = headLight > DARK;
    head.group.position.set(hx * halfW, hy * halfH, 0);
    head.group.rotation.set(0.03 + Math.sin(t * 0.4) * 0.012 + this.lean.y * 0.04, turn + Math.sin(t * 0.27) * 0.04 + this.lean.x * 0.10, 0);
    head.group.scale.setScalar(scale);
    head.light.value = headLight;

    const [jx, jy, js, journeyLight, form] = pose.journey;
    journey.group.visible = journeyLight > DARK;
    journey.group.position.set(jx * halfW, jy * halfH, 0);
    journey.group.scale.setScalar(js);
    journey.set(form, journeyLight);

    this.pathLight.value = Math.min(dnaLight, headLight);
    this.paths.visible = this.knots.visible = this.pathLight.value > DARK;
    if (this.paths.visible) this.drawPaths();
    const scroll = scrollY / innerHeight;
    this.scroll = this.scroll < 0 || !dt ? scroll : this.scroll + (scroll - this.scroll) * (1 - Math.exp(-dt * 9));
    this.air.set(pose.air, this.scroll, this.camera.aspect, halfW, t);

    const { clientWidth: w, clientHeight: h } = this.canvas;
    this.renderer.setScissorTest(false);
    this.renderer.setViewport(0, 0, w, h);
    this.renderer.setClearColor('#05070d', 1);
    this.renderer.clear();
    this.renderer.render(this.scene, this.camera);
  }

  /** The point on a strand where a pathway starts. Follows the same arithmetic as the shader above. */
  private strand(s: number, side: number, out: THREE.Vector3) {
    const spin = this.dnaLook.uniforms.uSpin.value as number, open = THREE.MathUtils.smoothstep(s, -UNWIND, 0);
    const angle = ((s + LONG) / RISE) * TWIST + (side ? -0.13 : 0.13) + spin, r = 9.3 * (1 + open * 0.45);
    const y = r * Math.cos(angle), z = r * Math.sin(angle), a = s * BEND;
    return out.set(Math.sin(a) / BEND - Math.sin(a) * y, (1 - Math.cos(a)) / BEND + Math.cos(a) * y, z).applyMatrix4(this.dna.matrixWorld);
  }

  /** Strands become pathways, pathways join into a network, and the network enters the forehead that looks at it. */
  private drawPaths() {
    const { group } = this.head!;
    this.dna.updateMatrixWorld();
    group.updateMatrixWorld();
    const at = this.paths.geometry.getAttribute('position') as THREE.BufferAttribute, along = this.paths.geometry.getAttribute('along') as THREE.BufferAttribute;
    const knots = this.knots.geometry.getAttribute('position') as THREE.BufferAttribute;
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c1 = new THREE.Vector3(), c2 = new THREE.Vector3(), p = new THREE.Vector3(), way = new THREE.Vector3();
    const ahead = new THREE.Vector3(0, 0.1, 1).transformDirection(group.matrixWorld);
    const point = (t: number) => { const u = 1 - t; return p.set(0, 0, 0).addScaledVector(a, u * u * u).addScaledVector(c1, 3 * u * u * t).addScaledVector(c2, 3 * u * t * t).addScaledVector(b, t * t * t); };
    let n = 0;
    for (let i = 0; i < PATHS; i++) {
      const s = -UNWIND * 0.72 * ((i >> 1) / (PATHS / 2)), round = (i / PATHS) * Math.PI * 2, r = 0.55 + 0.45 * Math.abs(Math.sin(i * 1.9));
      this.strand(s, i % 2, a);
      this.strand(s - 1.5, i % 2, way);
      b.set(Math.cos(round) * 0.40 * r, 0.56 + Math.sin(round) * 0.32 * r, 0.62).applyMatrix4(group.matrixWorld);
      const gap = a.distanceTo(b);
      c1.copy(a).add(p.copy(a).sub(way).normalize().multiplyScalar(gap * 0.3)); // leaves in the direction of the strand
      c2.copy(b).addScaledVector(ahead, gap * 0.42).add(p.set(0, Math.sin(round) * gap * 0.22, Math.cos(round) * gap * 0.2));
      for (let k = 0; k < POINTS - 1; k++) for (const q of [k, k + 1]) {
        const t = q / (POINTS - 1);
        point(t);
        at.setXYZ(n, p.x, p.y, p.z);
        along.setXY(n++, t, i);
      }
      KNOTS.forEach((t, k) => { point(t + 0.05 * Math.sin(i * 4.7 + k)); knots.setXYZ(i * KNOTS.length + k, p.x, p.y, p.z); });
    }
    const knot = (i: number, k: number) => ((i + PATHS) % PATHS) * KNOTS.length + k;
    for (let i = 0; i < PATHS; i++) for (let k = 0; k < KNOTS.length; k++) for (const to of [knot(i + 1, k), knot(i + 2, Math.min(k + 1, KNOTS.length - 1))]) {
      for (const q of [knot(i, k), to]) { at.setXYZ(n, knots.getX(q), knots.getY(q), knots.getZ(q)); along.setXY(n++, 0, -1); }
    }
    at.needsUpdate = along.needsUpdate = knots.needsUpdate = true;
  }

  // ---- pictures inside the page

  private drawViews(dt: number) {
    for (const view of views) {
      const box = view.canvas.getBoundingClientRect();
      if (!box.width || box.bottom < -40 || box.top > innerHeight + 40) {
        if (view.kind === 'brain' && box.width && box.top < innerHeight * 3 && box.bottom > -innerHeight) this.wantVolume();
        continue;
      }
      if (view.kind === 'rail') { this.drawRail(view, box); continue; }
      if (view.kind === 'brain') {
        this.wantVolume();
        if (!this.brain!.ready) continue;
      }
      this.drawView(view, box.width, box.height, dt);
    }
  }

  private drawView(view: Exclude<View, { kind: 'rail' }>, w: number, h: number, dt: number) {
    const { renderer, canvas } = this, own = renderer.getPixelRatio();
    // Never larger than the renderer's own picture. The volume is costly, so it is drawn a little softer.
    const ratio = Math.min(view.kind === 'brain' ? Math.min(own, 1.4) : own, canvas.width / w, canvas.height / h);
    const W = Math.floor(w * ratio), H = Math.floor(h * ratio);
    if (view.canvas.width !== W || view.canvas.height !== H) { view.canvas.width = W; view.canvas.height = H; }
    let scene: THREE.Scene, camera: THREE.Camera;
    if (view.kind === 'strip') {
      this.setStrip(w, h);
      ({ scene, camera } = this.rail);
    } else {
      this.brain!.explore(view.state, w, h, dt);
      ({ scene, camera } = this.brain!);
    }
    renderer.setViewport(0, 0, W / own, H / own);
    renderer.setScissor(0, 0, W / own, H / own);
    renderer.setScissorTest(true);
    renderer.setClearColor(0x000000, 0);
    renderer.clear();
    renderer.render(scene, camera);
    const c = view.canvas.getContext('2d')!;
    c.clearRect(0, 0, W, H);
    c.drawImage(canvas, 0, canvas.height - H, W, H, 0, 0, W, H);
    view.canvas.dataset.drawn = '';
  }

  /** One unit is one ångström. The camera stands far off, so that every rung is level with its text. */
  private lookAtHelix(w: number, h: number, tall: number, fov: number) {
    const { camera, look } = this.rail, z = tall / 2 / Math.tan((fov / 2) * (Math.PI / 180));
    camera.aspect = w / h;
    camera.fov = fov;
    camera.position.z = z;
    camera.near = z * 0.5; camera.far = z * 2;
    camera.updateProjectionMatrix();
    look.uniforms.uNear.value = z - 3; look.uniforms.uFar.value = z + 17; // the far strand sinks into the dark
  }

  private setStrip(w: number, h: number) {
    const { helix: mesh, look: { uniforms: u } } = this.rail;
    this.lookAtHelix(w, h, 27, 24);
    u.uSpin.value = this.still ? 0.6 : this.time.value * -0.42;
    mesh.rotation.z = 0; mesh.position.set(0, 0, 0); u.uShift.value = 0; u.uRead.value = 1e5; u.uLong.value = 1; u.uMarks.value.fill(1e6);
  }

  /** The helix is painted onto the page itself, a little beyond the screen, so scrolling moves it together with the text. */
  private drawRail(view: Extract<View, { kind: 'rail' }>, box: DOMRect) {
    const { renderer, canvas } = this, own = renderer.getPixelRatio(), { helix: mesh, scene, camera, look: { uniforms: u } } = this.rail;
    const w = box.width, W = Math.floor(w * own), whole = Math.round(box.height * own);
    if (view.canvas.width !== W || view.canvas.height !== whole) { view.canvas.width = W; view.canvas.height = whole; }
    const from = Math.max(0, -box.top - innerHeight * 0.3), to = Math.min(box.height, innerHeight * 1.3 - box.top);
    // Taller than the renderer's own picture, so it is drawn as two pieces side by side.
    const H = Math.min(canvas.height, Math.ceil(((to - from) / 2) * own)), h = H / own, px = w / 27, tall = h / px;
    this.lookAtHelix(w, h, tall, 1.5);
    u.uSpin.value = this.still ? 0.6 : this.time.value * 0.42;
    u.uRead.value = (innerHeight * 0.5 - box.top) / px;
    u.uLong.value = box.height / px;
    const marks = view.marks();
    u.uMarks.value.forEach((_: number, i: number) => { u.uMarks.value[i] = marks[i] === undefined ? 1e6 : marks[i] / px; });
    mesh.rotation.z = -Math.PI / 2;
    const c = view.canvas.getContext('2d')!, first = Math.round(from * own), loop = REPEAT * RISE;
    renderer.setScissorTest(true);
    renderer.setClearColor(0x000000, 0);
    for (const i of [0, 1]) {
      const top = (first + i * H) / own / px, start = Math.floor(top / loop) * loop;
      mesh.position.y = tall / 2 + top - start - SPAN / 2;
      u.uShift.value = start + SPAN / 2; // ångströms from the top of the timeline
      renderer.setViewport((i * W) / own, 0, W / own, H / own);
      renderer.setScissor((i * W) / own, 0, W / own, H / own);
      renderer.clear();
      renderer.render(scene, camera);
      c.clearRect(0, first + i * H, W, H);
      c.drawImage(canvas, i * W, canvas.height - H, W, H, 0, first + i * H, W, H);
    }
    view.canvas.dataset.drawn = '';
  }

  dispose() {
    this.gone = true;
    this.stop();
    cancelAnimationFrame(this.asked);
    onRefresh(() => {});
    for (const s of [this.scene, this.rail.scene, this.brain?.scene]) s?.traverse((o) => {
      if (o instanceof THREE.Mesh || o instanceof THREE.LineSegments || o instanceof THREE.Points) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); }
    });
    this.renderer.dispose();
  }
}
