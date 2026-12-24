import * as THREE from "three";
import { mulberry32 } from "../sceneShapes";

// A seed head built from real parts: receptacle, bracts, stem and a few hundred
// seeds, each a dark achene on a thin beak under an umbrella of fine hairs.
// Every hair is a ribbon that turns to the camera, never thinner than a pixel.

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

const seedUniforms = () => ({
  uTime: { value: 0 },
  uRelease: { value: 0 },
  /** 0: every seed is loose in the night air. 1: they have come together into the head. */
  uGather: { value: 1 },
  uPointer: { value: new THREE.Vector3(99, 99, 0) },
  uPixel: { value: 0.001 },
  uLight: { value: new THREE.Vector3(0.45, 0.12, -1).normalize() },
  uShade: { value: new THREE.Color("#6f8fc4") },
  uLit: { value: new THREE.Color("#fff4dc") },
});

export function createDandelion({ seeds, hairs }: { seeds: number; hairs: number }) {
  const group = new THREE.Group();
  const r = mulberry32(21);
  const uniforms = seedUniforms();

  const geometry = seedGeometry(hairs);
  const normals = new Float32Array(seeds * 3), rand = new Float32Array(seeds * 4);
  for (let i = 0; i < seeds; i++) {
    // Fibonacci sphere, with a small bare patch where the stem joins.
    const y = 1 - (i + 0.5) / seeds * 1.93;
    const a = i * 2.399963 + (r() - 0.5) * 0.12, ring = Math.sqrt(Math.max(0, 1 - y * y));
    normals.set([Math.cos(a) * ring, y, Math.sin(a) * ring], i * 3);
    rand.set([r(), r(), r(), r()], i * 4);
  }
  geometry.setAttribute("aN", new THREE.InstancedBufferAttribute(normals, 3));
  geometry.setAttribute("aRand", new THREE.InstancedBufferAttribute(rand, 4));
  geometry.instanceCount = seeds;

  // Seeds knocked loose by a hand: a spring on each brings it home again.
  const off = new Float32Array(seeds * 3), speed = new Float32Array(seeds * 3);
  const loose = new THREE.InstancedBufferAttribute(off, 3).setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute("aOff", loose);
  let awake = false;
  /** `push` carries seeds near `at` along with it; `burst` throws them outward. All in the head's own space. */
  const stir = (at: THREE.Vector3, push: THREE.Vector3, burst: number, reach: number) => {
    for (let i = 0; i < seeds; i++) {
      const k = i * 3, d = Math.hypot(normals[k] * 0.8 + off[k] - at.x, normals[k + 1] * 0.8 + off[k + 1] - at.y);
      if (d > reach) continue;
      const f = (1 - d / reach) * (0.35 + rand[i * 4] * 0.9);
      speed[k] += (push.x + normals[k] * burst) * f;
      speed[k + 1] += (push.y + normals[k + 1] * burst + burst * 0.25) * f;
      speed[k + 2] += (normals[k + 2] * burst + Math.hypot(push.x, push.y) * 0.35 * (rand[i * 4 + 1] - 0.3)) * f;
      awake = true;
    }
  };
  const settle = (delta: number) => {
    if (!awake) return;
    let most = 0;
    for (let i = 0; i < seeds * 3; i++) {
      speed[i] += (-off[i] * (1.6 + rand[Math.floor(i / 3) * 4 + 2] * 1.6) - speed[i] * 1.9) * delta;
      off[i] += speed[i] * delta;
      most = Math.max(most, Math.abs(off[i]) + Math.abs(speed[i]));
    }
    if (most < 0.002) { off.fill(0); speed.fill(0); awake = false; }
    loose.needsUpdate = true;
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      attribute vec3 aDir, aN, aOff;
      attribute vec4 aInfo, aRand;
      uniform float uTime, uRelease, uGather, uPixel;
      uniform vec3 uPointer, uLight;
      varying float vAlpha, vKind, vT, vLit;
      varying vec2 vSide;

      void main() {
        // Which seeds have let go, and how far the wind has taken them.
        float order = aRand.x * 0.6 + (0.5 - aN.x * 0.5) * 0.4;
        float gone = clamp((uRelease * 1.25 - order) / 0.25, 0.0, 1.0);
        // Two or three seeds are always leaving, even before the scroll starts.
        float restless = step(0.982, aRand.w);
        float loop = fract(uTime * 0.03 + aRand.y);
        float fly = max(gone * gone * 5.0, restless * loop * 4.2);

        // Breath: the whole head stirs, and seeds bend away from the pointer.
        vec3 n = aN;
        n += 0.028 * vec3(sin(uTime * 0.9 + aRand.y * 6.28), sin(uTime * 0.7 + aRand.z * 6.28), cos(uTime * 0.8 + aRand.w * 6.28));
        vec3 away = aN * 0.85 - uPointer;
        n += normalize(away + 1e-4) * smoothstep(0.75, 0.0, length(away)) * 0.55;
        n = normalize(n);

        vec3 up = abs(n.y) < 0.98 ? vec3(0, 1, 0) : vec3(1, 0, 0);
        vec3 t1 = normalize(cross(up, n)), t2 = cross(n, t1);
        float roll = aRand.z * 6.28, c = cos(roll), s = sin(roll);
        mat3 B = mat3(t1 * c + t2 * s, n, t2 * c - t1 * s);
        float scale = 0.93 + aRand.y * 0.12;
        vec3 p = B * position * scale;
        vec3 wind = vec3(1.0, 0.34 + 0.4 * (aRand.y - 0.4), 0.5 * (aRand.z - 0.35));
        p += wind * fly + vec3(0.0, sin(fly * 2.2 + aRand.y * 9.0) * 0.16, 0.0) * min(fly, 1.0);
        p += aN * gone * 0.9;

        // The opening: from all over the sky, each on its own bend, into place.
        float home = clamp(uGather * 1.6 - aRand.x * 0.6, 0.0, 1.0);
        float far = pow(1.0 - home, 3.0);
        vec3 from = vec3(-6.5 + 9.0 * aRand.y, -1.2 + 4.2 * aRand.z, -3.0 + 5.5 * aRand.w);
        p += from * far + vec3(sin(home * 5.0 + aRand.z * 6.28), cos(home * 4.0 + aRand.y * 6.28), 0.0) * 0.55 * far * home * 4.0;
        p += aOff;

        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vec3 tangent = normalize(mat3(modelViewMatrix) * (B * aDir));
        vec3 side = normalize(cross(tangent, normalize(-mv.xyz)));
        // Taper the achene at both ends; keep hairs at least about a pixel wide and fade them instead.
        float w = aInfo.y * (aInfo.w < 0.5 ? pow(sin(clamp(aInfo.z, 0.04, 0.97) * 3.14159), 0.7) : 1.0 - aInfo.z * 0.35 * step(1.5, aInfo.w));
        float least = uPixel * -mv.z * 0.62;
        float drawn = max(w, least);
        mv.xyz += side * aInfo.x * drawn;
        gl_Position = projectionMatrix * mv;

        vec3 view = normalize(mv.xyz);
        vec3 L = normalize(mat3(viewMatrix) * uLight);
        vec3 nv = normalize(mat3(modelViewMatrix) * n);
        float through = pow(max(dot(view, L), 0.0), 3.0);
        float facing = smoothstep(-0.55, 0.95, dot(nv, L));
        float rim = pow(1.0 - abs(nv.z), 2.0);
        vLit = clamp(facing * 0.62 + rim * 0.34 + through * 0.18, 0.0, 1.0);
        vAlpha = (w / drawn) * mix(1.0, 1.0 - smoothstep(2.8, 4.2, fly), step(0.001, fly));
        vAlpha *= smoothstep(0.0, 0.25, home) * smoothstep(0.12, 0.6, -mv.z); // nothing pokes the lens
        vKind = aInfo.w;
        vT = aInfo.z;
        vSide = vec2(aInfo.x, 0.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uShade, uLit;
      varying float vAlpha, vKind, vT, vLit;
      varying vec2 vSide;
      void main() {
        vec3 hair = mix(uShade, uLit, vLit) * (0.72 + vLit * 0.55);
        vec3 col = hair;
        float a = vAlpha;
        if (vKind < 0.5) { col = mix(vec3(0.09, 0.055, 0.035), vec3(0.25, 0.155, 0.085), vLit * 0.7 + 0.3 * (1.0 - abs(vSide.x))); }
        else if (vKind < 1.5) { col = mix(vec3(0.30, 0.36, 0.38), hair, 0.35 + vT * 0.65); a *= 0.85; }
        else { a *= 0.92 - vT * 0.32; col += uLit * smoothstep(0.12, 0.0, vT) * 0.5; }
        gl_FragColor = vec4(col, a);
        #include <colorspace_fragment>
      }
    `,
  });
  const head = new THREE.Mesh(geometry, material);
  head.frustumCulled = false;
  head.renderOrder = 3;
  group.add(head);

  const core = new THREE.Mesh(
    new THREE.SphereGeometry(CORE * 1.12, 32, 24),
    new THREE.MeshStandardMaterial({ color: "#8d8464", roughness: 1 }),
  );
  core.scale.y = 0.86;
  group.add(core);

  // Bracts fold back against the stem once the head opens.
  const leaf = new THREE.MeshStandardMaterial({ color: "#5c7a4c", roughness: 0.85, side: THREE.DoubleSide });
  const bract = new THREE.PlaneGeometry(0.052, 0.34, 2, 10);
  const bp = bract.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < bp.count; i++) {
    const t = 0.5 - bp.getY(i) / 0.34; // 0 at the head, 1 at the tip
    const x = bp.getX(i) * Math.pow(Math.max(0, 1 - t), 0.6) * 1.1;
    bp.setXYZ(i, x, -0.055 - Math.sin(t * 1.75) * 0.17 - t * 0.06, 0.045 + Math.sin(t * 2.6) * 0.105 + Math.abs(x) * 0.35);
  }
  bract.computeVertexNormals();
  const bracts = new THREE.InstancedMesh(bract, leaf, 17);
  const m = new THREE.Matrix4(), e = new THREE.Euler();
  for (let i = 0; i < 17; i++) {
    const k = 0.85 + r() * 0.35;
    m.makeRotationFromEuler(e.set(0, (i / 17) * Math.PI * 2 + r() * 0.2, 0)).scale(new THREE.Vector3(1, k, k));
    bracts.setMatrixAt(i, m);
  }
  group.add(bracts);

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.06, 0),
    new THREE.Vector3(0.03, -0.9, 0.02),
    new THREE.Vector3(-0.05, -2, 0.02),
    new THREE.Vector3(-0.26, -3.4, 0),
  ]);
  const stemGeometry = new THREE.TubeGeometry(curve, 48, 0.034, 14);
  const colours = new Float32Array(stemGeometry.attributes.position.count * 3);
  const top = new THREE.Color("#8fa678"), bottom = new THREE.Color("#7a5a55"), k = new THREE.Color();
  for (let i = 0; i < colours.length / 3; i++) {
    k.lerpColors(top, bottom, THREE.MathUtils.clamp(-stemGeometry.attributes.position.getY(i) / 3, 0, 1)).toArray(colours, i * 3);
  }
  stemGeometry.setAttribute("color", new THREE.BufferAttribute(colours, 3));
  const stem = new THREE.Mesh(stemGeometry, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }));
  group.add(stem);

  return { group, stem, uniforms, stir, settle };
}
