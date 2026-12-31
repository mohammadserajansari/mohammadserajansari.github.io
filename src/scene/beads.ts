// One material for everything made of atoms, so that all of it stands in the same light.
// Each atom is a flat square that the shader turns into a perfectly round, lit sphere.
import * as THREE from 'three';

export const GROUND = new THREE.Color().setRGB(5 / 255, 7 / 255, 12 / 255, THREE.LinearSRGBColorSpace);

/** The lights: a white-cyan one above and behind, a deep blue one low on the other side, a faint one in front. */
export const LIGHT = /* glsl */ `
  const vec3 BACK = vec3(0.47, 0.80, -0.37), LOW = vec3(-0.84, -0.28, -0.46), FRONT = vec3(0.30, 0.55, 0.78);
  vec3 lit(vec3 n, vec3 tone, float gloss) {
    float edge = pow(clamp(1.0 - n.z, 0.0, 1.0), 2.1);
    float back = smoothstep(-0.25, 0.95, dot(n, BACK)), low = smoothstep(-0.2, 1.0, dot(n, LOW));
    vec3 c = tone * (0.05 + 0.13 * max(dot(n, FRONT), 0.0)) + vec3(0.006, 0.026, 0.072);
    c += mix(tone, vec3(0.80, 0.95, 1.0), 0.45) * edge * (back * 1.75 + 0.22);
    c += vec3(0.08, 0.28, 0.95) * edge * low * 0.95;
    c += vec3(0.75, 0.93, 1.0) * pow(max(dot(reflect(-FRONT, n), vec3(0.0, 0.0, 1.0)), 0.0), 36.0) * gloss;
    return c;
  }
`;

/** shape: GLSL that sets \`c\` (centre), \`r\` (radius), \`tint\`, \`glow\` and \`out3\` (which way the whole form faces there). */
export function beadMaterial(shape: string, head: string, uniforms: Record<string, THREE.IUniform>) {
  return new THREE.ShaderMaterial({
    uniforms: { uLight: { value: 1 }, uNear: { value: 0 }, uFar: { value: 1e4 }, uSoft: { value: 0 }, ...uniforms },
    vertexShader: `
      ${head}
      varying vec2 vUv; varying vec3 vC; varying float vR; varying vec3 vTone; varying float vGlow; varying vec3 vOut;
      void main() {
        vec3 c = vec3(0.0), tint = vec3(1.0), out3 = vec3(0.0, 0.0, 1.0); float r = 1.0, glow = 0.0;
        ${shape}
        vec4 v = modelViewMatrix * vec4(c, 1.0);
        vR = r * length(modelViewMatrix[0].xyz); vC = v.xyz; vUv = position.xy; vTone = tint; vGlow = glow;
        vOut = normalize(mat3(modelViewMatrix) * out3 + 1e-5);
        v.xy += position.xy * vR;
        gl_Position = vR < 1e-4 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * v;
      }`,
    // Seen through as it fades, so that it never leaves a dark shape on the light behind it.
    transparent: true, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    fragmentShader: `
      uniform float uLight, uNear, uFar, uSoft; uniform mat4 projectionMatrix;
      varying vec2 vUv; varying vec3 vC; varying float vR; varying vec3 vTone; varying float vGlow; varying vec3 vOut;
      ${LIGHT}
      void main() {
        float d = dot(vUv, vUv);
        if (d > 1.0) discard;
        vec3 n = vec3(vUv, sqrt(1.0 - d));
        vec4 at = projectionMatrix * vec4(vC + n * vR, 1.0);
        gl_FragDepth = at.z / at.w * 0.5 + 0.5;
        // The bead's own roundness, then the roundness of the strand it belongs to.
        float bright = smoothstep(-0.9, 0.9, dot(vOut, BACK) + 0.45 * vOut.z);
        vec3 col = lit(n, vTone, 0.3) * (0.62 + 0.88 * bright);
        col += lit(normalize(vOut + n * 0.45), vTone, 0.0) * 0.30 * (0.3 + 0.7 * (1.0 - n.z));
        col += (vTone * 0.92 + 0.06) * vGlow * (0.35 + 0.65 * n.z);
        col *= mix(1.0, 0.45, smoothstep(0.93, 1.0, d));
        float far = smoothstep(uNear, uFar, -vC.z);
        float a = uLight * (1.0 - far * 0.9) * (1.0 - uSoft * far * smoothstep(0.3, 1.0, d)); // softer edges in the distance
        gl_FragColor = vec4(col * a, a);
      }`,
  });
}

export function beadGeometry(count: number, attributes: Record<string, [Float32Array, number]>) {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  for (const [name, [data, size]] of Object.entries(attributes)) g.setAttribute(name, new THREE.InstancedBufferAttribute(data, size));
  g.instanceCount = count;
  return g;
}

/** Light is added to what is behind it. In a see-through picture its alpha must be as high as its brightest colour, or Safari shifts the hue. */
export const ADD = {
  transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
  blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
} as const;

/** Thin lines with light running along them. Attribute along: x is the place on the line, y tells lines apart. */
export function lineMaterial(uniforms: Record<string, THREE.IUniform>, head = '', shape = '') {
  return new THREE.ShaderMaterial({
    ...ADD,
    uniforms: { uLight: { value: 1 }, ...uniforms },
    vertexShader: `attribute vec2 along; ${head} varying vec2 vT; varying float vShow;
      void main() { vec3 c = position; float show = 1.0; ${shape} vT = along; vShow = show; gl_Position = projectionMatrix * modelViewMatrix * vec4(c, 1.0); }`,
    fragmentShader: `uniform float uTime, uLight; varying vec2 vT; varying float vShow;
      void main() {
        float p = fract(vT.x * 0.8 - uTime * 0.17 - vT.y * 0.618);
        float spark = vT.y < 0.0 ? 0.0 : smoothstep(0.86, 1.0, p);
        vec3 c = min(mix(vec3(0.07, 0.24, 0.62), vec3(0.55, 0.95, 1.0), spark) * (0.55 + spark * 1.1) * vShow * uLight, 1.0);
        gl_FragColor = vec4(c, c.b);
      }`,
  });
}
