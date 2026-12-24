import * as THREE from "three";
import { mulberry32 } from "../sceneShapes";

// The people each product is for, drawn by the same loose seeds: a container ship, a runner, a heart.

type Pen = CanvasRenderingContext2D;
const line = (g: Pen, width: number, ...at: number[]) => {
  g.lineWidth = width;
  g.beginPath();
  for (let i = 0; i < at.length; i += 2) g.lineTo(at[i], at[i + 1]);
  g.stroke();
};
const SHAPES: ((g: Pen) => void)[] = [
  (g) => {
    g.beginPath();
    for (const [x, y] of [[4, 158], [252, 146], [222, 208], [26, 208]]) g.lineTo(x, y);
    g.fill();
    // Bridge and funnel at the stern, three tiers of containers toward the bow.
    g.fillRect(14, 66, 34, 80);
    g.fillRect(8, 58, 46, 9);
    g.fillRect(24, 34, 13, 18);
    [[0, 1, 2], [0, 1, 2], [0, 1]].forEach((row, up) => row.forEach((i) => g.fillRect(68 + i * 58, 118 - up * 36, 47, 25)));
    line(g, 6, ...Array.from({ length: 27 }, (_, i) => [i * 10, 230 + Math.sin(i * 0.95) * 6]).flat());
    g.globalCompositeOperation = "destination-out";
    line(g, 7, 20, 82, 42, 82);
    line(g, 7, 20, 100, 42, 100);
  },
  (g) => {
    g.beginPath();
    g.arc(164, 34, 20, 0, 7);
    g.fill();
    line(g, 32, 148, 74, 124, 128);
    line(g, 15, 150, 72, 180, 104, 210, 84);
    line(g, 15, 142, 72, 100, 82, 84, 118);
    line(g, 21, 126, 132, 172, 154, 158, 208, 182, 212);
    line(g, 21, 120, 132, 100, 182, 44, 186, 36, 166);
  },
  (g) => {
    g.beginPath();
    g.moveTo(128, 226);
    g.bezierCurveTo(-30, 118, 34, 8, 128, 74);
    g.bezierCurveTo(222, 8, 286, 118, 128, 226);
    g.fill();
    g.globalCompositeOperation = "destination-out";
    line(g, 11, 0, 128, 84, 128, 100, 96, 122, 164, 142, 112, 152, 128, 256, 128);
  },
];

const NIGHT = new THREE.Vector3(0.95, 0.97, 1), DAY = new THREE.Vector3(0.08, 0.13, 0.24);

/** A seed seen from above, as one point. */
const SEED = /* glsl */ `
  varying float vAlpha, vSpin, vGold;
  uniform vec3 uTint;
  void main() {
    // A bright heart and nine fine hairs.
    vec2 q = gl_PointCoord * 2.0 - 1.0;
    float d = length(q);
    float hair = pow(abs(cos(atan(q.y, q.x) * 4.5 + vSpin)), 10.0) * smoothstep(1.0, 0.25, d);
    float a = max(smoothstep(0.3, 0.08, d), hair * 0.75) * vAlpha;
    if (a < 0.02) discard;
    gl_FragColor = vec4(mix(uTint, vec3(0.98, 0.80, 0.20), vGold), a);
  }
`;

/** `count` points inside a drawing, more of them on its outline so it reads at a glance. */
function scatterIn(draw: (g: Pen) => void, count: number, r: () => number) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.lineCap = g.lineJoin = "round";
  draw(g);
  const { data } = g.getImageData(0, 0, 256, 256);
  const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < 256 && y < 256 && data[(Math.floor(y) * 256 + Math.floor(x)) * 4 + 3] > 127;
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count;) {
    const x = r() * 256, y = r() * 256;
    if (!inside(x, y)) continue;
    const edge = !(inside(x - 5, y) && inside(x + 5, y) && inside(x, y - 5) && inside(x, y + 5));
    if (!edge && r() > 0.12) continue;
    out.set([x / 128 - 1, 1 - y / 128, (r() - 0.5) * 0.24], i++ * 3);
  }
  return out;
}

export function createSwarm(count: number) {
  const r = mulberry32(47);
  const geometry = new THREE.BufferGeometry();
  const rand = new Float32Array(count * 4).map(() => r());
  const [ship, runner, heart] = SHAPES.map((draw) => scatterIn(draw, count, r));
  geometry.setAttribute("position", new THREE.BufferAttribute(ship, 3));
  geometry.setAttribute("aRunner", new THREE.BufferAttribute(runner, 3));
  geometry.setAttribute("aHeart", new THREE.BufferAttribute(heart, 3));
  geometry.setAttribute("aRand", new THREE.BufferAttribute(rand, 4));
  const uniforms = {
    /** 0 loose, 1 ship, 2 runner, 3 heart, 4 loose again and falling toward the first model. */
    uForm: { value: 0 }, uTime: { value: 0 }, uSize: { value: 20 }, uTint: { value: NIGHT },
  };
  const mesh = new THREE.Points(geometry, new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    vertexShader: /* glsl */ `
      attribute vec3 aRunner, aHeart; attribute vec4 aRand;
      uniform float uForm, uTime, uSize;
      varying float vAlpha, vSpin, vGold;
      vec3 turned(vec3 p, float a) { return vec3(p.x * cos(a) + p.z * sin(a), p.y, p.z * cos(a) - p.x * sin(a)); }
      void main() {
        float leg = min(floor(uForm), 3.0);
        // Each seed sets off in its own time, on its own bend.
        float t = smoothstep(0.0, 1.0, clamp((uForm - leg) * 1.7 - aRand.x * 0.7, 0.0, 1.0));
        vec3 loose = vec3(aRand.y * 7.0 - 4.8, aRand.z * 4.4 - 2.2, aRand.w * 3.0 - 1.8);
        vec3 down = vec3(aRand.y * 6.0 - 3.0, -2.4 - aRand.z * 1.6, aRand.w * 2.0);
        float sway = sin(uTime * 0.45) * 0.3;
        vec3 ship = turned(position, sway), runner = turned(aRunner, sway), heart = turned(aHeart * (1.0 + 0.035 * pow(max(0.0, sin(uTime * 3.6)), 6.0)), sway);
        vec3 a = leg < 0.5 ? loose : leg < 1.5 ? ship : leg < 2.5 ? runner : heart;
        vec3 b = leg < 0.5 ? ship : leg < 1.5 ? runner : leg < 2.5 ? heart : down;
        float mid = sin(t * 3.14159);
        vec3 p = mix(a, b, t);
        p += mid * 0.5 * vec3(sin(aRand.y * 40.0 + t * 4.0), cos(aRand.z * 40.0 + t * 3.0), sin(aRand.w * 40.0));
        p += 0.012 * vec3(sin(uTime + aRand.y * 40.0), cos(uTime * 1.2 + aRand.z * 40.0), 0.0);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uSize * (0.55 + aRand.w * 0.75) * (1.0 + mid * 0.5) * 6.0 / -mv.z;
        float there = leg < 0.5 ? t : leg > 2.5 ? 1.0 - t : 1.0;
        vAlpha = there * (0.7 + aRand.z * 0.3);
        vSpin = aRand.x * 6.28 + mid * 2.0;
        vGold = step(0.93, aRand.y);
      }
    `,
    fragmentShader: SEED,
  }));
  mesh.frustumCulled = false;
  mesh.renderOrder = 8;
  mesh.visible = false;
  return { mesh, uniforms };
}

/** The reward for getting a rule right: a handful of seeds, mostly gold, thrown up and left to the wind. */
export function createCheer(count: number) {
  const r = mulberry32(19);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  geometry.setAttribute("aRand", new THREE.BufferAttribute(new Float32Array(count * 4).map(() => r()), 4));
  const uniforms = { uAge: { value: 1 }, uSize: { value: 20 }, uTint: { value: NIGHT } };
  const mesh = new THREE.Points(geometry, new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    vertexShader: /* glsl */ `
      attribute vec4 aRand;
      uniform float uAge, uSize;
      varying float vAlpha, vSpin, vGold;
      void main() {
        float t = clamp(uAge * 1.25 - aRand.w * 0.25, 0.0, 1.0), out_ = 1.0 - pow(1.0 - t, 3.0);
        float a = aRand.x * 6.28318, lift = 0.5 + aRand.y * 1.1;
        vec3 p = vec3(cos(a), 0.0, sin(a)) * (0.3 + aRand.z * 1.5) * out_;
        p.y = lift * 2.1 * out_ - t * t * 1.5;
        p.x += t * t * 1.4 + sin(t * 9.0 + a) * 0.12 * t;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uSize * (1.0 + aRand.y) * (1.0 - t * 0.4);
        vAlpha = smoothstep(0.0, 0.08, t) * smoothstep(1.0, 0.55, t);
        vSpin = a + t * 5.0;
        vGold = step(0.35, aRand.z);
      }
    `,
    fragmentShader: SEED,
  }));
  mesh.frustumCulled = false;
  mesh.renderOrder = 9;
  mesh.visible = false;
  return { mesh, uniforms };
}

/** How long the words stay, from the breath to the last seed out of sight. */
export const WISH = 11;

/** The visitor's own words, written across the morning by the seeds they have just blown, then carried off. */
export function createWish(count: number, font: string) {
  const r = mulberry32(29);
  const geometry = new THREE.BufferGeometry(), at = new THREE.BufferAttribute(new Float32Array(count * 3), 3);
  geometry.setAttribute("position", at);
  geometry.setAttribute("aRand", new THREE.BufferAttribute(new Float32Array(count * 4).map(() => r()), 4));
  const uniforms = {
    /** Seconds since the breath. */
    uAge: { value: WISH }, uSize: { value: 14 }, uTint: { value: DAY }, uHead: { value: new THREE.Vector3() },
  };
  const mesh = new THREE.Points(geometry, new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    vertexShader: /* glsl */ `
      attribute vec4 aRand;
      uniform float uAge, uSize;
      uniform vec3 uHead;
      varying float vAlpha, vSpin, vGold;
      void main() {
        float come = smoothstep(0.0, 1.0, clamp((uAge - 0.5 - aRand.x * 1.1) / 1.7, 0.0, 1.0));
        float go = clamp((uAge - 6.4 - (position.x + 1.0) * 0.5 - aRand.y * 0.7) / 1.9, 0.0, 1.0);
        vec3 from = uHead + (aRand.yzw - 0.5) * 0.7;
        vec3 p = mix(from, position, come);
        float mid = sin(come * 3.14159);
        p += mid * 0.28 * vec3(sin(aRand.y * 40.0 + come * 5.0), cos(aRand.z * 40.0 + come * 4.0), 0.0);
        p += go * go * vec3(1.9 + aRand.z, 0.7 + aRand.w * 1.2, 0.0) + vec3(0.0, sin(go * 7.0 + aRand.x * 6.28) * 0.12 * go, 0.0);
        p.xy += 0.004 * vec2(sin(uAge * 2.0 + aRand.y * 40.0), cos(uAge * 1.7 + aRand.z * 40.0));
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uSize * (0.7 + aRand.w * 0.6) * (1.0 + mid * 0.8 + go);
        vAlpha = smoothstep(0.0, 0.2, come) * (1.0 - go);
        vSpin = aRand.x * 6.28 + mid * 3.0 + go * 4.0;
        vGold = 0.0;
      }
    `,
    fragmentShader: SEED,
  }));
  mesh.frustumCulled = false;
  mesh.renderOrder = 10;
  mesh.visible = false;

  const write = (words: string) => {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 640;
    const g = c.getContext("2d", { willReadFrequently: true })!;
    const set = (width: number) => {
      const out = [""];
      for (const word of words.split(/\s+/)) {
        const longer = `${out[out.length - 1]} ${word}`.trim();
        if (g.measureText(longer).width <= width || !out[out.length - 1]) out[out.length - 1] = longer; else out.push(word);
      }
      return out;
    };
    let lines: string[] = [], size = 170;
    // The largest letters that fit; anything past five lines is left out rather than made too small to read.
    for (; size > 80; size -= 10) {
      g.font = `600 ${size}px ${font}`;
      lines = set(1000);
      const wide = lines.map((l) => g.measureText(l).width);
      // Letters may shrink a little rather than leave one short word alone at the end.
      const alone = size > 110 && lines.length > 1 && wide[wide.length - 1] < Math.max(...wide) * 0.4;
      if (lines.length * size * 1.2 <= 640 && Math.max(...wide) <= 1000 && !alone) break;
    }
    // Even lines: narrow the column until one more line would be needed.
    for (let width = 960; width > 300; width -= 40) { const even = set(width); if (even.length > lines.length) break; lines = even; }
    lines = lines.slice(0, Math.floor(640 / (size * 1.2)));
    g.textAlign = "center";
    g.textBaseline = "middle";
    lines.forEach((l, i) => g.fillText(l, 512, 320 + (i - (lines.length - 1) / 2) * size * 1.2, 1000));
    const { data } = g.getImageData(0, 0, 1024, 640), ink: number[] = [];
    for (let i = 3; i < data.length; i += 8) if (data[i] > 127) ink.push((i - 3) / 4);
    if (!ink.length) return;
    for (let i = 0; i < count; i++) {
      const p = ink[Math.floor(r() * ink.length)];
      at.setXYZ(i, ((p % 1024) + r() * 2) / 512 - 1, (320 - Math.floor(p / 1024) + r() * 2) / 512, 0);
    }
    at.needsUpdate = true;
    uniforms.uAge.value = 0;
  };
  return { mesh, uniforms, write };
}
