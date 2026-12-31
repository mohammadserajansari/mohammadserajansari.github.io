// The space every section stands in: slow light, particles that can join into a network, and the contour lines of a data landscape.
// One system for the whole page. Each section only sets how much of each it wants.
import * as THREE from 'three';
import { ADD, lineMaterial } from './beads';

/** Where the light stands, how strong it is, its colour (0 cyan, 0.5 blue, 1 violet), then how much network and how many contours. */
export type AirPose = [x: number, y: number, light: number, hue: number, net: number, lines: number];

const NODES = 84, TALL = 13; // one tile of particles; two tiles always cover the screen
const chance = (n: number) => { const s = Math.sin(n * 71.3 + 5.9) * 43758.5453; return s - Math.floor(s); };

/** Round points of light. Attribute seed tells them apart. */
export const pointMaterial = (uniforms: Record<string, THREE.IUniform>, head = '', shape = '') => new THREE.ShaderMaterial({
  ...ADD, uniforms: { uSize: { value: 1 }, ...uniforms },
  vertexShader: `attribute float seed; ${head} uniform float uTime, uSize; varying float vOn;
    void main(){ vec3 c = position; float show = 1.0; ${shape} vOn = show * (0.45 + 0.55 * pow(0.5 + 0.5 * sin(uTime * 0.8 + seed * 2.4), 4.0));
      vec4 v = modelViewMatrix * vec4(c, 1.0); gl_Position = projectionMatrix * v;
      gl_PointSize = uSize * (mod(seed, 7.0) < 1.0 ? 0.34 : 0.17) * projectionMatrix[1][1] * 450.0 / -v.z; }`,
  fragmentShader: `uniform float uLight; varying float vOn; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0;
    gl_FragColor = vec4((vec3(0.62, 0.90, 1.0) * smoothstep(0.36, 0.14, d) + vec3(0.10, 0.36, 0.85) * pow(max(0.0, 1.0 - d), 2.2) * 0.6) * vOn * uLight, 1.0); }`,
});

export class Air {
  group = new THREE.Group();
  private light = { uAt: { value: new THREE.Vector2(0.4, 0.2) }, uAspect: { value: 1 }, uLight: { value: 1 }, uHue: { value: 0.5 }, uLines: { value: 0 }, uScroll: { value: 0 } };
  private net = { uShift: { value: 0 }, uWide: { value: 1 }, uNet: { value: 0 }, uLight: { value: 1 } };

  constructor(time: THREE.IUniform<number>) {
    const back = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false, uniforms: { ...this.light, uTime: time },
      vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = vec4(position.xy, 0.999, 1.0); }',
      fragmentShader: /* glsl */ `
        uniform float uAspect, uLight, uHue, uLines, uScroll, uTime; uniform vec2 uAt; varying vec2 vP;
        float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
          return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
        vec3 tone(float h) { h = clamp(h, 0.0, 1.0); return h < 0.5 ? mix(vec3(0.006, 0.088, 0.120), vec3(0.012, 0.062, 0.165), h * 2.0) : mix(vec3(0.012, 0.062, 0.165), vec3(0.062, 0.044, 0.168), h * 2.0 - 1.0); }
        void main() {
          vec2 w = vec2(uAspect, 1.0), p = vP * w;
          vec2 drift = vec2(sin(uTime * 0.07), cos(uTime * 0.053)) * 0.16;
          // Uneven, like light in mist, so that it never reads as a round spot.
          float mist = 0.55 + 0.9 * noise(p * 0.75 + vec2(uTime * 0.018, uScroll * 0.35)) * (0.6 + 0.8 * noise(p * 1.9 - vec2(uTime * 0.022, uScroll * -0.5)));
          vec2 a = (vP - uAt - drift) * vec2(max(uAspect, 1.0) * 0.52, 0.86), b = (vP + uAt * vec2(0.9, 0.7) - drift.yx) * vec2(max(uAspect, 1.0) * 0.44, 0.95);
          vec3 c = vec3(0.0196, 0.0275, 0.050) + vec3(0.002, 0.007, 0.018) * (vP.y * 0.5 + 0.5);
          c += tone(uHue) * exp(-dot(a, a) * 1.5) * mist * uLight;
          c += tone(uHue + (uHue < 0.5 ? 0.42 : -0.38)) * exp(-dot(b, b) * 2.0) * mist * uLight * 0.62;
          if (uLines > 0.004) {
            vec2 q = p * 0.85 + vec2(uTime * 0.008, uScroll * -0.55);
            float h = (noise(q) + 0.35 * noise(q * 2.1 + 4.0)) * 9.0 + uTime * 0.05, d = abs(fract(h) - 0.5) / fwidth(h);
            c += mix(vec3(0.05, 0.22, 0.40), vec3(0.16, 0.18, 0.46), uHue) * (1.0 - smoothstep(0.0, 1.3, d)) * uLines * (0.25 + 0.75 * smoothstep(0.1, 1.0, length(vP - vec2(-0.5, 0.0)))) * 0.8;
          }
          gl_FragColor = vec4(c + (hash(gl_FragCoord.xy) - 0.5) / 255.0, 1.0);
        }`,
    }));
    back.renderOrder = -3;

    const nodes = Array.from({ length: NODES }, (_, i) => new THREE.Vector3((chance(i) - 0.5) * 2, (i + chance(i + 200)) / NODES * TALL, -7 + 6.5 * chance(i + 400)));
    const at: number[] = [], along: number[] = [];
    nodes.forEach((a, i) => {
      const near = nodes.map((b, j) => [Math.hypot((a.x - b.x) * 7, a.y - b.y, (a.z - b.z) * 0.6), j]).filter(([, j]) => j > i).sort((p, q) => p[0] - q[0]).slice(0, 3);
      for (const [d, j] of near) if (d < 3.6) { at.push(...a.toArray(), ...nodes[j].toArray()); along.push(0, i * 0.37 + j, 1, i * 0.37 + j); }
    });
    const tile = (list: number[]) => {
      const g = new THREE.InstancedBufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(list, 3));
      g.instanceCount = 2;
      return g;
    };
    const place = `c.x *= uWide * (1.0 - c.z * 0.055); c.y += uShift + float(gl_InstanceID - 1) * ${TALL.toFixed(1)}; c.y -= ${(TALL / 2).toFixed(1)}; c.x += sin(uTime * 0.11 + position.y * 1.7) * 0.22;
      float calm = mix(0.30, 1.0, smoothstep(0.35, 1.0, abs(position.x))); // quiet in the middle, where the text is
      `;
    const head = 'uniform float uShift, uWide, uNet;';
    const lines = tile(at);
    lines.setAttribute('along', new THREE.Float32BufferAttribute(along, 2));
    const web = new THREE.LineSegments(lines, lineMaterial({ ...this.net, uTime: time }, `${head} uniform float uTime;`, `${place} show = uNet * smoothstep(-8.0, -1.0, c.z) * 0.58 * calm;`));
    const dots = tile(nodes.flatMap((n) => n.toArray()));
    dots.setAttribute('seed', new THREE.Float32BufferAttribute(nodes.map((_, i) => i), 1));
    const points = new THREE.Points(dots, pointMaterial({ ...this.net, uTime: time }, head, `${place} show = (0.34 + 0.5 * uNet) * smoothstep(-9.0, 0.0, c.z) * calm;`));
    web.renderOrder = points.renderOrder = -2;
    this.group.add(back, web, points);
  }

  /** scroll: screens scrolled so far. The air moves slower than the page, which gives it depth. */
  set([x, y, light, hue, net, lines]: AirPose, scroll: number, aspect: number, halfW: number, t: number) {
    const l = this.light;
    l.uAt.value.set(x, y); l.uLight.value = light; l.uHue.value = hue; l.uLines.value = lines; l.uScroll.value = scroll; l.uAspect.value = aspect;
    this.net.uWide.value = halfW * 1.1;
    this.net.uNet.value = net;
    this.net.uShift.value = (scroll * 2.4 + t * 0.045) % TALL;
  }
}
