import {
  BoxGeometry, CanvasTexture, Color, ExtrudeGeometry, Fog, Group, MathUtils, Matrix4, Mesh, MeshBasicMaterial,
  MeshPhysicalMaterial, NeutralToneMapping, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Quaternion,
  Raycaster, Scene, Shape, SRGBColorSpace, Vector2, Vector3, WebGLRenderer,
} from 'three';
import type { Project } from '@/data/portfolio';
import { drawPoster } from './posters';

const NIGHT = '#0b1012';
const STEP = 4.6;
const PANEL = { w: 2.1, h: 2.8, y: 1.95 };
const { damp, smoothstep } = MathUtils;

function roundedSlab(w: number, h: number, r: number, depth: number) {
  const s = new Shape();
  const x = w / 2;
  const y = h / 2;
  s.moveTo(-x + r, -y).lineTo(x - r, -y).quadraticCurveTo(x, -y, x, -y + r);
  s.lineTo(x, y - r).quadraticCurveTo(x, y, x - r, y);
  s.lineTo(-x + r, y).quadraticCurveTo(-x, y, -x, y - r);
  s.lineTo(-x, -y + r).quadraticCurveTo(-x, -y, -x + r, -y);
  return new ExtrudeGeometry(s, { depth, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 4, curveSegments: 12 });
}

/** A dark hall of lit panels. Scrolling walks from one project to the next. */
export class Hall {
  /** Position in projects: 0 stands in front of the first one. */
  progress = 0;
  private current = 0;
  private renderer: WebGLRenderer;
  private scene = new Scene();
  private camera = new PerspectiveCamera(42, 1, 0.1, 60);
  private posters: Mesh[] = [];
  private stops: { position: Vector3; turn: Quaternion }[] = [];
  private pointer = new Vector2();
  private lean = new Vector2();
  private ray = new Raycaster();
  private frame = 0;
  private last = 0;
  private observers: { disconnect(): void }[] = [];

  constructor(private canvas: HTMLCanvasElement, projects: Project[], private still: boolean) {
    this.renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = NeutralToneMapping;
    this.scene.background = new Color(NIGHT);
    this.scene.fog = new Fog(NIGHT, 7, 27);
    this.scene.environment = this.lights();

    const room = new Group();
    const slab = roundedSlab(PANEL.w + 0.22, PANEL.h + 0.22, 0.16, 0.1);
    const glass = new MeshPhysicalMaterial({
      color: '#5d747b', roughness: 0.08, metalness: 0.2, clearcoat: 1, iridescence: 0.6, transparent: true, opacity: 0.55,
    });
    const paper = new PlaneGeometry(PANEL.w, PANEL.h);

    projects.forEach((project, i) => {
      const side = i % 2 ? 1 : -1;
      const panel = new Group();
      panel.position.set(side * 2.1, PANEL.y, -i * STEP);
      panel.rotation.y = -side * 0.42;

      const texture = new CanvasTexture(drawPoster(project, i));
      texture.colorSpace = SRGBColorSpace;
      texture.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
      const poster = new Mesh(paper, new MeshBasicMaterial({ map: texture, toneMapped: false }));
      poster.position.z = 0.14;
      poster.userData.index = i;
      this.posters.push(poster);
      panel.add(new Mesh(slab, glass), poster);
      room.add(panel);

      // Stand square to the panel, a few steps back.
      const normal = new Vector3(0, 0, 1).applyEuler(panel.rotation);
      const position = panel.position.clone().addScaledVector(normal, 5.7).setY(1.75);
      const target = panel.position.clone().setY(1.8);
      const turn = new Quaternion().setFromRotationMatrix(new Matrix4().lookAt(position, target, new Vector3(0, 1, 0)));
      this.stops.push({ position, turn });
    });

    const length = projects.length * STEP + 24;
    const strip = new BoxGeometry(0.05, 5, 0.05);
    const cool = new MeshBasicMaterial({ color: '#5f8088' });
    const warm = new MeshBasicMaterial({ color: '#ff5a1f' });
    for (let z = 4; z > -length; z -= 2.3) {
      for (const side of [-1, 1]) {
        const fin = new Mesh(strip, Math.round((4 - z) / 2.3) % 5 === 4 ? warm : cool);
        fin.position.set(side * 5.6, 2.5, z);
        room.add(fin);
      }
    }

    // The polished floor is a dark sheet over an upside-down copy of the room.
    const reflection = room.clone();
    reflection.scale.y = -1;
    const floor = new Mesh(
      new PlaneGeometry(40, length + 30),
      new MeshBasicMaterial({ color: NIGHT, transparent: true, opacity: 0.84 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.z = -length / 2;
    this.scene.add(room, reflection, floor);

    const resize = new ResizeObserver(() => this.resize());
    resize.observe(canvas);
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

  /** Index of the project under the pointer, or -1. */
  pick(event: { clientX: number; clientY: number }) {
    const rect = this.canvas.getBoundingClientRect();
    const at = new Vector2(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      1 - ((event.clientY - rect.top) / rect.height) * 2,
    );
    this.ray.setFromCamera(at, this.camera);
    return this.ray.intersectObjects(this.posters)[0]?.object.userData.index ?? -1;
  }

  private lights() {
    const scene = new Scene();
    const add = (color: string, power: number, p: [number, number, number], s: [number, number, number]) => {
      const mesh = new Mesh(new BoxGeometry(...s), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power) }));
      mesh.position.set(...p);
      scene.add(mesh);
    };
    add('#dbe2e4', 6, [0, 6, 2], [5, 0.2, 3]);
    add('#8fb3bb', 5, [-6, 1, 3], [0.2, 6, 1]);
    add('#ff5a1f', 5, [6, 0, 3], [0.2, 5, 1]);
    const pmrem = new PMREMGenerator(this.renderer);
    const texture = pmrem.fromScene(scene, 0.02).texture;
    pmrem.dispose();
    return texture;
  }

  private onPointer = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse' || this.still) return;
    this.pointer.set((event.clientX / window.innerWidth) * 2 - 1, (event.clientY / window.innerHeight) * 2 - 1);
  };

  private resize() {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    if (!w || !h) return;
    const portrait = w < 820;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, portrait ? 1.5 : 1.75));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.fov = portrait ? 62 : 42;
    // Shift the lens so the panel leaves room for its caption: beside it, or below it on phones.
    this.camera.setViewOffset(w, h, portrait ? 0 : -w * 0.19, portrait ? h * 0.15 : 0, w, h);
    this.camera.updateProjectionMatrix();
  }

  private tick = (now: number) => {
    this.frame = requestAnimationFrame(this.tick);
    const dt = Math.min((now - this.last) / 1000, 0.05);
    this.last = now;
    this.current = this.still ? Math.round(this.progress) : damp(this.current, this.progress, 6, dt);

    const from = Math.min(Math.floor(this.current), this.stops.length - 2);
    const mix = smoothstep(this.current - from, 0.15, 0.85);
    const a = this.stops[from];
    const b = this.stops[from + 1];
    this.camera.position.lerpVectors(a.position, b.position, mix);
    this.camera.quaternion.slerpQuaternions(a.turn, b.turn, mix);
    this.lean.x = damp(this.lean.x, this.pointer.x, 4, dt);
    this.lean.y = damp(this.lean.y, this.pointer.y, 4, dt);
    this.camera.translateX(this.lean.x * 0.22);
    this.camera.translateY(-this.lean.y * 0.1);
    this.renderer.render(this.scene, this.camera);
  };

  dispose() {
    cancelAnimationFrame(this.frame);
    this.observers.forEach((observer) => observer.disconnect());
    window.removeEventListener('pointermove', this.onPointer);
    this.posters.forEach((poster) => (poster.material as MeshBasicMaterial).map?.dispose());
    this.renderer.dispose();
  }
}
