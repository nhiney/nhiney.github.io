import * as THREE from "three";
import { mulberry32 } from "../sceneShapes";

/** A dandelion in flower: four rings of narrow rays, flatter toward the outside. */
function bloom() {
  const at: number[] = [], tint: number[] = [];
  const root = new THREE.Color("#c98a06"), tip = new THREE.Color("#F5C518"), top = new THREE.Color("#ffdc4d");
  const rays = [[26, 0.125, 0.1], [22, 0.105, 0.5], [16, 0.075, 0.95], [9, 0.04, 1.3]];
  rays.forEach(([count, length, lift], ring) => {
    for (let i = 0; i < count; i++) {
      const a = ((i + ring * 0.37) / count) * Math.PI * 2, w = 0.013;
      const x = Math.cos(a), z = Math.sin(a), out = Math.cos(lift) * length, up = Math.sin(lift) * length + 0.012 * ring;
      const p = (r: number, y: number, side: number) => [x * r - z * side, y, z * r + x * side];
      const [a1, a2, b1, b2] = [p(0.012, 0.004 * ring, -w * 0.5), p(0.012, 0.004 * ring, w * 0.5), p(out, up, -w), p(out, up, w)];
      at.push(...a1, ...b1, ...a2, ...a2, ...b1, ...b2);
      const end = ring > 1 ? top : tip;
      for (const c of [root, end, root, root, end, end]) tint.push(c.r, c.g, c.b);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(tint, 3));
  return g;
}

/** Grass in front of the hills, dark with a lit edge, and other seed heads far out of focus. */
export function createMeadow(blades: number, distantHeads: boolean) {
  const group = new THREE.Group();
  const r = mulberry32(77);
  const uTime = { value: 0 }, uDawn = { value: 0 };

  const blade = new THREE.PlaneGeometry(0.03, 1, 1, 6);
  blade.translate(0, 0.5, 0);
  const g = new THREE.InstancedBufferGeometry();
  g.index = blade.index;
  g.setAttribute("position", blade.attributes.position);
  const at = new Float32Array(blades * 4), look = new Float32Array(blades * 3);
  for (let i = 0; i < blades; i++) {
    const z = -3.2 + r() * 4.6;
    at.set([(r() - 0.5) * (9 - z), -2.0 + r() * 0.1, z, 0.35 + r() * r() * 0.85], i * 4);
    look.set([(r() - 0.5) * 1.1, r(), r() * 6.28], i * 3);
  }
  g.setAttribute("aAt", new THREE.InstancedBufferAttribute(at, 4));
  g.setAttribute("aLook", new THREE.InstancedBufferAttribute(look, 3));
  g.instanceCount = blades;
  const grass = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { uTime, uDawn },
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      attribute vec4 aAt; attribute vec3 aLook;
      uniform float uTime; varying float vT; varying float vDepth; varying float vTone;
      void main() {
        float t = position.y;
        vec3 p = vec3(position.x * (1.0 - t * 0.92), t * aAt.w, 0.0);
        float bend = aLook.x * t * t * aAt.w + sin(uTime * 0.8 + aAt.x * 1.3 + aLook.z) * 0.05 * t * t;
        p.x += bend; p.y -= abs(bend) * 0.35 * t;
        vec4 mv = modelViewMatrix * vec4(p + aAt.xyz, 1.0);
        vT = t; vDepth = smoothstep(2.0, 8.5, -mv.z); vTone = aLook.y;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      varying float vT, vDepth, vTone;
      uniform float uDawn;
      void main() {
        vec3 near = mix(vec3(0.012, 0.026, 0.040), vec3(0.070, 0.145, 0.130), vT * (0.4 + vTone * 0.6));
        vec3 c = mix(near, vec3(0.115, 0.190, 0.300), vDepth * 0.75);
        c += vec3(0.34, 0.36, 0.33) * pow(vT, 4.0) * vTone * 0.38;
        vec3 day = mix(mix(vec3(0.13, 0.33, 0.20), vec3(0.48, 0.68, 0.33), vT * (0.45 + vTone * 0.55)), vec3(0.66, 0.79, 0.78), vDepth * 0.72);
        gl_FragColor = vec4(mix(c, day, uDawn), 1.0);
      }
    `,
  }));
  grass.frustumCulled = false;
  group.add(grass);

  // Soft discs stand in for the rest of the field; cheaper than real depth of field.
  const far: [number, number, number, number][] = [[0.55, -1.2, -3.2, 0.22], [3.7, -0.95, -2.2, 0.34], [3.05, -1.3, -3, 0.18]];
  const disc = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: "varying vec2 vUv; void main() { vUv = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        float d = length(vUv - vec2(0.0, 0.35)) / 0.62;
        float head = smoothstep(1.0, 0.62, d) * (0.34 + 0.3 * smoothstep(0.2, 0.9, d));
        float stem = smoothstep(0.05, 0.0, abs(vUv.x)) * step(vUv.y, 0.0) * 0.22 * smoothstep(-1.0, -0.6, vUv.y);
        gl_FragColor = vec4(mix(vec3(0.42, 0.55, 0.78), vec3(0.98, 0.95, 0.88), smoothstep(-0.5, 0.9, vUv.x)), max(head, stem) * 0.8);
      }
    `,
  });
  for (const [x, y, z, s] of distantHeads ? far : []) {
    const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), disc);
    q.position.set(x, y, z);
    q.scale.setScalar(s);
    q.renderOrder = 1;
    group.add(q);
  }
  // Morning: the same field in flower. Yellow heads on thin stems, turned a little toward the sun.
  const flowers = new THREE.Group();
  const petals = new THREE.InstancedMesh(bloom(), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), 70);
  const stems = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.008, 0.011, 1, 6).translate(0, -0.5, 0), new THREE.MeshStandardMaterial({ color: "#6f9a4e", roughness: 0.9 }), 70);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let i = 0; i < 70; i++) {
    const z = -3.4 + r() * 3.9, x = (r() - 0.5) * (8.5 - z), top = -1.55 + r() * 0.42, s = 0.6 + r() * 0.5;
    q.setFromEuler(e.set(0.55 + r() * 0.5, r() * 0.8, -0.35 + r() * 0.7));
    petals.setMatrixAt(i, m.compose(new THREE.Vector3(x, top, z), q, new THREE.Vector3(s, s, s)));
    stems.setMatrixAt(i, m.compose(new THREE.Vector3(x, top, z), q.identity(), new THREE.Vector3(1, top + 2.2, 1)));
  }
  flowers.add(petals, stems);
  flowers.visible = false;
  group.add(flowers);
  return { group, flowers, uTime, uDawn };
}
