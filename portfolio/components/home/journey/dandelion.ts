import * as THREE from "three";
import { createDandelion as clock, mulberry32 } from "../sceneShapes";

// The flower is made of points of light; seeds that fly close to the lens are drawn hair by hair, as ribbons
// that turn to the camera and are never thinner than a pixel.

const CORE = 0.1;
const APEX = 0.74;

type Strand = { from: THREE.Vector3; via: THREE.Vector3; to: THREE.Vector3; width: number; kind: number; steps: number };

function strandGeometry(strands: Strand[]) {
  const pos: number[] = [], dir: number[] = [], info: number[] = [], index: number[] = [];
  const p = new THREE.Vector3(), q = new THREE.Vector3();
  for (const s of strands) {
    const curve = new THREE.QuadraticBezierCurve3(s.from, s.via, s.to);
    const base = pos.length / 3;
    for (let i = 0; i <= s.steps; i++) {
      const t = i / s.steps;
      curve.getPoint(t, p);
      curve.getTangent(t, q);
      for (const side of [-1, 1]) {
        pos.push(p.x, p.y, p.z);
        dir.push(q.x, q.y, q.z);
        info.push(side, s.width, t, s.kind);
      }
      if (i < s.steps) {
        const a = base + i * 2;
        index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
  }
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("aDir", new THREE.Float32BufferAttribute(dir, 3));
  g.setAttribute("aInfo", new THREE.Float32BufferAttribute(info, 4));
  g.setIndex(index);
  return g;
}

export function seedGeometry(hairs: number) {
  const r = mulberry32(4);
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const strands: Strand[] = [
    { from: v(0, CORE, 0), via: v(0.004, 0.16, 0), to: v(0, 0.215, 0), width: 0.0125, kind: 0, steps: 5 },
    { from: v(0, 0.21, 0), via: v(0.008, 0.46, 0.004), to: v(0, APEX, 0), width: 0.0017, kind: 1, steps: 4 },
  ];
  for (let i = 0; i < hairs; i++) {
    const a = (i / hairs) * Math.PI * 2 + r() * 0.25;
    const spread = 0.55 + r() * 0.62; // radians away from the seed's axis
    const len = 0.185 + r() * 0.05;
    const x = Math.cos(a) * Math.sin(spread), z = Math.sin(a) * Math.sin(spread), y = Math.cos(spread);
    strands.push({
      from: v(0, APEX, 0),
      via: v(x * len * 0.5, APEX + y * len * 0.36, z * len * 0.5),
      to: v(x * len, APEX + y * len, z * len),
      width: 0.0011,
      kind: 2,
      steps: 3,
    });
  }
  return strandGeometry(strands);
}

const POINT = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha, vRot, vSeed;
  float seg(vec2 p, vec2 a, vec2 b) { vec2 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)); }
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float a;
    if (vSeed > 0.5) {
      // A fan of nine fine rays on a thin stalk, the seed itself at the bottom.
      float c = cos(vRot), s = sin(vRot), d = 1e3;
      vec2 p = mat2(c, s, -s, c) * vec2(uv.x, -uv.y), o = vec2(0.0, 0.06);
      for (int k = 0; k < 9; k++) { float r = (float(k) / 8.0 - 0.5) * 2.4; d = min(d, seg(p, o, o + vec2(sin(r), cos(r)) * 0.33)); }
      d = min(d, seg(p, o, vec2(0.0, -0.3)));
      d = min(d, length((p - vec2(0.0, -0.35)) * vec2(1.0, 0.6)) - 0.02);
      a = 1.0 - smoothstep(0.0, 0.03, d - 0.012);
    } else a = pow(smoothstep(0.5, 0.0, length(uv)), 1.6);
    if (a < 0.01) discard;
    gl_FragColor = vec4(vColor, a * vAlpha);
  }
`;
const light = (geometry: THREE.BufferGeometry, uniforms: Record<string, THREE.IUniform>, vertexShader: string) => {
  const points = new THREE.Points(geometry, new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader: POINT, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }));
  points.frustumCulled = false;
  return points;
};

/** The dandelion of the homepage: the shape from sceneShapes, one speck of light per point. */
export function createDandelion(count: number) {
  const r = mulberry32(9), { position, kind, order } = clock(count);
  const random = new Float32Array(count * 4).map(() => r());
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
  geometry.setAttribute("aRandom", new THREE.BufferAttribute(random, 4));
  geometry.setAttribute("aKind", new THREE.BufferAttribute(kind, 1));
  geometry.setAttribute("aOrder", new THREE.BufferAttribute(order, 1));

  // Points knocked loose by a hand: a spring on each brings it home again.
  const off = new Float32Array(count * 3), speed = new Float32Array(count * 3);
  const loose = new THREE.BufferAttribute(off, 3).setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute("aOff", loose);
  const uniforms = {
    uTime: { value: 0 }, uSize: { value: 60 }, uMost: { value: 60 },
    /** 0: every seed is loose in the night air. 1: they have come together into the head. */
    uGather: { value: 1 },
    uRelease: { value: 0 },
    uPointer: { value: new THREE.Vector3(99, 99, 0) },
  };
  const points = light(geometry, uniforms, /* glsl */ `
    attribute vec4 aRandom; attribute vec3 aOff; attribute float aKind, aOrder;
    uniform float uTime, uSize, uMost, uGather, uRelease;
    uniform vec3 uPointer;
    varying vec3 vColor; varying float vAlpha, vRot, vSeed;
    void main() {
      vec3 p = position;
      float head = step(-0.02, position.y - 0.32 + step(0.5, aKind)); // all but the stem
      // The head nods in the breeze, and some seeds are always leaving.
      float bend = clamp((position.y + 1.35) / 2.7, 0.0, 1.0);
      p.x += sin(uTime * 0.5) * 0.06 * bend * bend;
      float drift = fract(uTime * 0.035 + aRandom.z * 7.0), flying = step(1.5, aKind) * step(aKind, 2.5);
      p += flying * vec3(drift * 2.8, drift * 1.1 + sin(drift * 6.2831 + aRandom.y * 20.0) * 0.12, sin(drift * 4.0 + aRandom.x * 10.0) * 0.35);
      p += (aRandom.yzw - 0.5) * sin(uTime * 0.9 + aRandom.w * 6.2831) * 0.012;

      // Let go: the windward side first, the core last.
      float turnOf = aRandom.x * 0.55 + (0.5 - position.x * 0.5) * 0.3 + step(2.5, aKind) * 0.15;
      float gone = clamp((uRelease * 1.25 - turnOf) / 0.3, 0.0, 1.0) * head, fly = gone * gone;
      p += fly * vec3(3.6 + aRandom.y * 2.4, 0.8 + aRandom.z * 1.9, (aRandom.w - 0.5) * 2.6);
      p.y += sin(fly * 5.0 + aRandom.y * 9.0) * 0.2 * fly;

      // The opening: the stem rises; the rest comes from all over the sky, each on its own bend.
      float home = clamp((uGather - aOrder * 0.25 - aRandom.x * 0.25) / 0.5, 0.0, 1.0), far = pow(1.0 - home, 3.0);
      vec3 from = vec3(-6.0 + 9.0 * aRandom.y, -1.6 + 4.0 * aRandom.z, -3.0 + 5.0 * aRandom.w);
      p = mix(mix(vec3(0.0, -1.35, 0.0), p, 1.0 - far), p + from * far, head);
      p += head * far * home * 2.2 * vec3(sin(home * 5.0 + aRandom.z * 6.28), cos(home * 4.0 + aRandom.y * 6.28), 0.0);
      p += aOff;

      float climb = smoothstep(0.92, 1.0, fract(aOrder - uTime * 0.14)); // light climbing the stem and opening into the head
      vec4 world = modelMatrix * vec4(p, 1.0);
      vec3 d = world.xyz - uPointer;
      float part = smoothstep(1.0, 0.0, length(d));
      world.xyz += normalize(d + 1e-4) * part * 0.42;
      vec4 mv = viewMatrix * world;

      vec3 tuft = aRandom.w < 0.6 ? vec3(0.92, 0.93, 1.0) : aRandom.w < 0.85 ? vec3(0.72, 0.68, 1.0) : vec3(0.55, 0.72, 1.0);
      vColor = aKind > 2.5 ? vec3(1.0, 0.74, 0.32) : aKind > 0.5 ? tuft : position.y < 0.3 ? vec3(0.42, 0.62, 0.95) : vec3(0.68, 0.74, 1.0);
      vColor = vColor * (1.0 + part * 0.4) + vec3(0.6, 0.75, 1.0) * climb;
      vAlpha = (aKind > 2.5 ? 0.9 : aKind > 1.5 ? 0.85 : aKind > 0.5 ? 0.62 : 0.42) * (1.0 + climb);
      vAlpha *= mix(1.0, sin(drift * 3.14159), flying) * smoothstep(0.0, 0.3, home) * (1.0 - smoothstep(0.55, 1.0, gone));
      vAlpha *= smoothstep(0.25, 1.3, -mv.z); // nothing pokes the lens
      vSeed = step(0.5, aKind) * step(aKind, 2.5);
      vRot = atan(position.x, position.y - 0.45) + (flying + gone) * uTime * 0.4;
      float size = uSize * (0.55 + aRandom.y * 0.5) * mix(0.34, 1.0, vSeed) * (1.0 + flying * 0.6 + part * 0.6 + climb * 0.4);
      gl_PointSize = min(size / -mv.z, uMost);
      gl_Position = vAlpha < 0.01 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * mv;
    }
  `);
  points.renderOrder = 3;

  let awake = false;
  /** `push` carries points near `at` along with it; `burst` throws them outward. In the head's own size, facing the visitor. */
  const stir = (at: THREE.Vector3, push: THREE.Vector3, burst: number, reach: number) => {
    const c = Math.cos(points.rotation.y), s = Math.sin(points.rotation.y);
    for (let i = 0; i < count; i++) {
      const k = i * 3, px = position[k] + off[k], pz = position[k + 2] + off[k + 2];
      if (!kind[i] && position[k + 1] < 0.3) continue; // the stem stands
      const x = c * px + s * pz, z = c * pz - s * px, y = position[k + 1] + off[k + 1], d = Math.hypot(x - at.x, y - at.y);
      if (d > reach) continue;
      const f = (1 - d / reach) * (0.35 + random[i * 4] * 0.9);
      const vx = (push.x + x * burst) * f, vz = (z * burst + Math.hypot(push.x, push.y) * 0.35 * (random[i * 4 + 1] - 0.3)) * f;
      speed[k] += c * vx - s * vz;
      speed[k + 1] += (push.y + (y - 0.45) * burst + burst * 0.25) * f;
      speed[k + 2] += s * vx + c * vz;
      awake = true;
    }
  };
  const settle = (delta: number) => {
    if (!awake) return;
    let most = 0;
    for (let i = 0; i < count * 3; i++) {
      speed[i] += (-off[i] * (1.6 + random[Math.floor(i / 3) * 4 + 2] * 1.6) - speed[i] * 1.9) * delta;
      off[i] += speed[i] * delta;
      most = Math.max(most, Math.abs(off[i]) + Math.abs(speed[i]));
    }
    if (most < 0.002) { off.fill(0); speed.fill(0); awake = false; }
    loose.needsUpdate = true;
  };
  return { points, uniforms, stir, settle };
}

/** Seeds adrift at many depths behind the whole page. They keep to the lens, whatever camera draws them. */
export function createAmbient(count: number) {
  const r = mulberry32(5), at = new Float32Array(count * 3), random = new Float32Array(count * 4).map(() => r());
  for (let i = 0; i < count; i++) at.set([(r() - 0.5) * 12, (r() - 0.5) * 7, -9 + r() * 12], i * 3);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(at, 3));
  geometry.setAttribute("aRandom", new THREE.BufferAttribute(random, 4));
  const uniforms = { uTime: { value: 0 }, uScroll: { value: 0 }, uSize: { value: 80 } };
  const points = light(geometry, uniforms, /* glsl */ `
    attribute vec4 aRandom;
    uniform float uTime, uScroll, uSize;
    varying vec3 vColor; varying float vAlpha, vRot, vSeed;
    void main() {
      vec3 p = position;
      p.y = mod(p.y + uTime * 0.03 * (0.4 + aRandom.x) + uScroll + 3.5, 7.0) - 3.5;
      p.x += sin(uTime * 0.1 + aRandom.y * 6.2831) * 0.15;
      p.z -= 4.4;
      float depth = -p.z, soft = smoothstep(2.6, 0.9, depth);
      vColor = mix(aRandom.w < 0.45 ? vec3(0.50, 0.36, 1.0) : aRandom.w < 0.9 ? vec3(0.62, 0.66, 1.0) : vec3(1.0, 0.72, 0.22), vec3(0.9, 0.9, 1.0), 0.35);
      vAlpha = 0.45 * (1.0 - soft * 0.55) * smoothstep(12.0, 5.0, depth) * smoothstep(0.35, 0.9, depth);
      vAlpha *= mix(1.0, 0.4, smoothstep(0.2, 0.8, uScroll)); // steps back behind the words
      vRot = (aRandom.x - 0.5) * 1.2 + sin(uTime * 0.4 + aRandom.y * 6.2831) * 0.25;
      vSeed = 1.0;
      gl_PointSize = min(uSize * (0.6 + aRandom.y * 1.1) / depth, uSize * 1.1);
      gl_Position = projectionMatrix * vec4(p, 1.0);
    }
  `);
  return { points, uniforms };
}
