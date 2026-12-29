import {
  BackSide, BoxGeometry, CanvasTexture, Color, Group, LatheGeometry, LinearFilter, MathUtils, Mesh,
  MeshBasicMaterial, MeshPhysicalMaterial, NeutralToneMapping, PerspectiveCamera, PlaneGeometry,
  PMREMGenerator, Scene, ShaderMaterial, SphereGeometry, Vector2, Vector3, WebGLRenderer,
} from 'three';
import { DROPS, shapes } from './dropShapes';

const DAYLIGHT = '#dbe2e4';
const INK = '#0f1719';
const EMBER = '#ff5a1f';
const UP = new Vector3(0, 1, 0);
const { smoothstep, lerp, clamp, damp } = MathUtils;

/** Soft boxes and dark flags: glass on a bright page only reads if its rim has something dark to reflect. */
function studio(renderer: WebGLRenderer) {
  const scene = new Scene();
  const box = new BoxGeometry();
  const add = (color: string, power: number, p: [number, number, number], s: [number, number, number]) => {
    const mesh = new Mesh(box, new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power) }));
    mesh.position.set(...p);
    mesh.scale.set(...s);
    scene.add(mesh);
  };
  scene.add(new Mesh(new SphereGeometry(20), new MeshBasicMaterial({ color: '#aab6ba', side: BackSide })));
  add('#ffffff', 7, [0, 9, 3], [9, 0.2, 5]);
  add('#ffffff', 4, [-9, 2, 4], [0.2, 7, 3]);
  add('#1a2528', 1, [9, 0, 0], [0.2, 14, 9]);
  add('#1a2528', 1, [0, -9, 0], [16, 0.2, 12]);
  add(EMBER, 5, [7, -4, 6], [2, 2, 0.2]);
  const pmrem = new PMREMGenerator(renderer);
  const texture = pmrem.fromScene(scene, 0.02).texture;
  pmrem.dispose();
  return texture;
}

/** A liquid bridge: wide where it meets each drop, thin in the middle. */
function neckGeometry() {
  const profile = Array.from({ length: 21 }, (_, i) => {
    const y = i / 20 - 0.5;
    return new Vector2(0.3 + 2.8 * y * y, y);
  });
  return new LatheGeometry(profile, 24);
}

export class DropStage {
  /** Scroll position in shapes: 0 is the hero, 4 the last chapter. */
  progress = 0;
  private current = 0;
  private renderer: WebGLRenderer;
  private scene = new Scene();
  private camera = new PerspectiveCamera(30, 1, 0.1, 50);
  private group = new Group();
  private drops: Mesh[] = [];
  private necks: Mesh[] = [];
  private ember = new Mesh(new SphereGeometry(1, 32, 24), new MeshBasicMaterial({ color: EMBER, toneMapped: false }));
  private glass: MeshPhysicalMaterial;
  private time = { value: 0 };
  private backdrop: ShaderMaterial;
  private type: CanvasTexture[] = [];
  private pointer = new Vector2();
  private lean = new Vector2();
  private frame = 0;
  private last = 0;
  private portrait = false;
  private observers: { disconnect(): void }[] = [];

  /** Each layer holds one element marked data-etch: its text is drawn behind the glass. */
  constructor(canvas: HTMLCanvasElement, private layers: HTMLElement[], private still: boolean) {
    this.renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = NeutralToneMapping;
    // The glass hides whatever is behind it, so draw the nearest drops first and skip the covered pixels.
    this.renderer.setTransparentSort((x, y) => x.z - y.z);
    this.scene.environment = studio(this.renderer);
    this.camera.position.z = 12;

    this.glass = new MeshPhysicalMaterial({
      transmission: 1, roughness: 0.03, ior: 1.36, thickness: 0.7,
      attenuationColor: new Color('#a9c6cc'), attenuationDistance: 5,
      iridescence: 0.25, iridescenceIOR: 1.3, specularIntensity: 1, envMapIntensity: 1.1,
    });
    // Slow ripples in the normals make the surface read as liquid, not marble.
    this.glass.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = this.time;
      shader.vertexShader = `uniform float uTime;\n${shader.vertexShader}`.replace(
        '#include <beginnormal_vertex>',
        `#include <beginnormal_vertex>
        objectNormal = normalize(objectNormal + 0.09 * vec3(
          sin(position.y * 4.0 + uTime), sin(position.z * 3.6 + uTime * 1.2), sin(position.x * 4.4 - uTime * 0.9)));`,
      );
      // Real glass darkens towards its outline. Without this, drops vanish on a plain background.
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `outgoingLight *= 1.0 - 0.6 * pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.6);
        #include <opaque_fragment>`,
      );
    };

    this.backdrop = new ShaderMaterial({
      depthWrite: false,
      uniforms: {
        uFrom: { value: null }, uTo: { value: null }, uMix: { value: 0 },
        uPaper: { value: new Color(DAYLIGHT) }, uInk: { value: new Color(INK) },
      },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.9999, 1.0); }',
      fragmentShader: `
        varying vec2 vUv; uniform sampler2D uFrom; uniform sampler2D uTo; uniform float uMix;
        uniform vec3 uPaper; uniform vec3 uInk;
        void main() {
          float out_ = smoothstep(0.0, 0.42, uMix);
          float in_ = smoothstep(0.58, 1.0, uMix);
          float ink = max(texture2D(uFrom, vUv - vec2(0.0, out_ * 0.08)).r * (1.0 - out_),
                          texture2D(uTo, vUv + vec2(0.0, (1.0 - in_) * 0.08)).r * in_);
          vec3 paper = uPaper * mix(0.93, 1.12, smoothstep(0.0, 1.0, vUv.y));
          gl_FragColor = vec4(mix(paper, uInk, ink), 1.0);
          #include <colorspace_fragment>
        }`,
    });
    const wall = new Mesh(new PlaneGeometry(2, 2), this.backdrop);
    wall.frustumCulled = false;
    wall.renderOrder = -1;
    this.scene.add(wall, this.group);

    const ball = new SphereGeometry(1, 48, 32);
    for (let i = 0; i < DROPS; i++) this.drops.push(new Mesh(ball, this.glass));
    const neck = neckGeometry();
    const count = Math.max(...shapes.map((s) => s.bonds.length));
    for (let i = 0; i < count; i++) this.necks.push(new Mesh(neck, this.glass));
    this.group.add(...this.drops, ...this.necks, this.ember);

    const resize = new ResizeObserver(() => this.resize());
    resize.observe(canvas);
    // Only draw while the stage is on screen.
    const visible = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(this.frame);
      if (entry.isIntersecting) {
        this.last = performance.now();
        this.frame = requestAnimationFrame(this.tick);
      }
    });
    visible.observe(canvas);
    this.observers.push(resize, visible);
    window.addEventListener('pointermove', this.onPointer, { passive: true });
  }

  private onPointer = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse' || this.still) return;
    this.pointer.set((event.clientX / window.innerWidth) * 2 - 1, (event.clientY / window.innerHeight) * 2 - 1);
  };

  private resize() {
    const { clientWidth: w, clientHeight: h } = this.renderer.domElement;
    if (!w || !h) return;
    this.portrait = w < 820;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.type.forEach((texture) => texture.dispose());
    this.type = this.layers.map((layer) => this.etch(layer, w, h));
  }

  /** Draws the layer's display type exactly where the DOM has it, so the glass can bend it. */
  private etch(layer: HTMLElement, w: number, h: number) {
    const scale = this.renderer.getPixelRatio();
    const canvas = document.createElement('canvas');
    canvas.width = w * scale;
    canvas.height = h * scale;
    const ctx = canvas.getContext('2d')!;
    ctx.scale(scale, scale);
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff';
    const origin = layer.getBoundingClientRect();
    layer.querySelectorAll<HTMLElement>('[data-etch]').forEach((el) => {
      const style = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      ctx.font = `${style.fontWeight} expanded ${style.fontSize} ${style.fontFamily}`;
      ctx.letterSpacing = style.letterSpacing === 'normal' ? '0px' : style.letterSpacing;
      ctx.textBaseline = 'alphabetic';
      const m = ctx.measureText(el.textContent!);
      const baseline = (rect.height + m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2;
      ctx.fillText(el.textContent!, rect.left - origin.left, rect.top - origin.top + baseline);
    });
    const texture = new CanvasTexture(canvas);
    texture.generateMipmaps = false;
    texture.minFilter = LinearFilter;
    return texture;
  }

  private tick = (now: number) => {
    this.frame = requestAnimationFrame(this.tick);
    const dt = Math.min((now - this.last) / 1000, 0.05);
    this.last = now;
    if (this.still) {
      this.current = Math.round(this.progress);
    } else {
      this.time.value += dt;
      this.current = damp(this.current, this.progress, 7, dt);
    }
    this.pose(dt);
    this.renderer.render(this.scene, this.camera);
  };

  private pose(dt: number) {
    const from = Math.min(Math.floor(this.current), shapes.length - 2);
    // Each shape holds still for a while before it turns into the next.
    const mix = smoothstep(this.current - from, 0.22, 0.78);
    const a = shapes[from];
    const b = shapes[from + 1];
    const t = this.time.value;

    this.drops.forEach((drop, i) => {
      const m = smoothstep(mix * 1.5 - (((i * 7) % DROPS) / DROPS) * 0.5, 0, 1);
      drop.position.lerpVectors(a.position[i], b.position[i], m);
      drop.position.z += Math.sin(m * Math.PI) * (i % 2 ? 1.1 : -1.1);
      drop.position.y += Math.sin(t * 0.7 + i * 1.7) * 0.025;
      drop.scale.lerpVectors(a.scale[i], b.scale[i], m);
      drop.visible = drop.scale.x > 0.004;
    });

    const near = mix < 0.5 ? a : b;
    const hold = 1 - smoothstep(Math.min(mix, 1 - mix), 0, 0.2);
    this.necks.forEach((neck, i) => {
      const bond = near.bonds[i];
      neck.visible = !!bond && hold > 0.01;
      if (!neck.visible) return;
      const p = this.drops[bond[0]];
      const q = this.drops[bond[1]];
      const axis = new Vector3().subVectors(q.position, p.position);
      const width = Math.min(p.scale.x, q.scale.x) * 0.62 * hold;
      // Start and end just under each surface so the bridge grows out of the drops.
      const dir = axis.clone().normalize();
      const start = p.position.clone().addScaledVector(dir, p.scale.x * 0.86);
      const end = q.position.clone().addScaledVector(dir, -q.scale.x * 0.86);
      neck.position.lerpVectors(start, end, 0.5);
      neck.scale.set(width, Math.max(start.distanceTo(end), 0.01), width);
      neck.quaternion.setFromUnitVectors(UP, dir);
    });

    const pa = this.drops[a.ember];
    const pb = this.drops[b.ember];
    const size = (d: Mesh) => Math.min(d.scale.x, d.scale.y * 1.6, d.scale.z) * 0.34;
    this.ember.position.lerpVectors(pa.position, pb.position, mix);
    this.ember.scale.setScalar(Math.max(lerp(size(pa), size(pb), mix), 0.05));

    // Chapters put the object beside the text, or above it on phones.
    const toChapter = clamp(from + mix, 0, 1);
    const fit = this.portrait ? 0.5 : clamp(this.camera.aspect / 1.6, 0.62, 1.08);
    this.group.scale.setScalar(fit);
    this.group.position.set(
      this.portrait ? lerp(0.55, 0, toChapter) : lerp(1.5, 2.3, toChapter) * this.camera.aspect * 0.62,
      this.portrait ? lerp(0.2, 1.15, toChapter) : lerp(0.02, 0, toChapter),
      0,
    );
    this.lean.x = damp(this.lean.x, this.pointer.x, 4, dt);
    this.lean.y = damp(this.lean.y, this.pointer.y, 4, dt);
    this.group.rotation.set(
      lerp(a.tilt.x, b.tilt.x, mix) + this.lean.y * 0.18,
      lerp(a.tilt.y, b.tilt.y, mix) + this.lean.x * 0.3 + Math.sin(t * 0.28) * 0.3 * toChapter,
      lerp(a.tilt.z, b.tilt.z, mix),
    );

    const u = this.backdrop.uniforms;
    u.uFrom.value = this.type[from] ?? null;
    u.uTo.value = this.type[from + 1] ?? null;
    u.uMix.value = mix;
  }

  dispose() {
    cancelAnimationFrame(this.frame);
    this.observers.forEach((observer) => observer.disconnect());
    window.removeEventListener('pointermove', this.onPointer);
    this.type.forEach((texture) => texture.dispose());
    this.renderer.dispose();
  }
}
