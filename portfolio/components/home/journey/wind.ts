import * as THREE from "three";
import { mulberry32 } from "../sceneShapes";
import { seedGeometry } from "./dandelion";

/** Loose seeds that travel with the camera from one scene to the next, in three streams. */
export function createWind(count: number, hairs: number) {
  const geometry = seedGeometry(hairs);
  const r = mulberry32(61), at = new Float32Array(count * 4), rand = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    at.set([r(), r() - 0.5, r(), i % 3], i * 4);
    rand.set([r(), r(), r(), r()], i * 4);
  }
  geometry.setAttribute("aAt", new THREE.InstancedBufferAttribute(at, 4));
  geometry.setAttribute("aRand", new THREE.InstancedBufferAttribute(rand, 4));
  geometry.instanceCount = count;
  const uniforms = {
    uTravel: { value: 0 }, uAmount: { value: 0 }, uTime: { value: 0 }, uPixel: { value: 0.001 }, uAspect: { value: 1 }, uDawn: { value: 0 }, uLinear: { value: 0 },
    /** Seeds left of this point (-1 to 1 across the screen) fly behind words, so they dim. */
    uWords: { value: 0.3 },
  };
  const mesh = new THREE.Mesh(geometry, new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      attribute vec3 aDir; attribute vec4 aInfo, aAt, aRand;
      uniform float uTravel, uAmount, uTime, uPixel, uAspect, uWords;
      varying float vAlpha, vKind, vT, vNear;
      void main() {
        // A tube of air in front of the lens: x runs with the scroll, depth sets the speed.
        float depth = 2.2 + aAt.z * 7.0;
        float span = depth * 0.62 * uAspect + 1.5;
        float x = fract(aAt.x - uTravel * (3.4 / depth) - uTime * 0.012) * 2.0 - 1.0;
        float lane = (aAt.w - 1.0) * 0.52;
        float y = lane + aAt.y * 0.5 + sin(x * 2.6 + aAt.w * 2.1 + uTime * 0.25) * 0.14;
        vec3 c = vec3(-x * span, y * depth * 0.42, -depth);

        float tilt = 0.7 + (aRand.x - 0.5) * 1.3 + sin(uTime * 0.7 + aRand.y * 6.28) * 0.18;
        float turn = aRand.z * 6.28 + uTime * 0.2;
        mat3 Z = mat3(cos(tilt), -sin(tilt), 0.0, sin(tilt), cos(tilt), 0.0, 0.0, 0.0, 1.0);
        mat3 Y = mat3(cos(turn), 0.0, sin(turn), 0.0, 1.0, 0.0, -sin(turn), 0.0, cos(turn));
        mat3 X = mat3(1.0, 0.0, 0.0, 0.0, 0.92, 0.39, 0.0, -0.39, 0.92);
        mat3 B = X * Z * Y;
        float scale = 0.5 + aRand.w * 0.35;
        vec3 p = c + B * (position - vec3(0.0, 0.5, 0.0)) * scale;
        vec3 side = normalize(cross(B * aDir, normalize(-p)));
        float w = aInfo.y * scale * (aInfo.w < 0.5 ? pow(sin(clamp(aInfo.z, 0.04, 0.97) * 3.14159), 0.7) : 1.0);
        float drawn = max(w, uPixel * -p.z * 0.62);
        p += side * aInfo.x * drawn;
        gl_Position = projectionMatrix * vec4(p, 1.0);
        float shown = step(aRand.y, uAmount * 1.05) * smoothstep(0.0, 0.35, uAmount);
        vAlpha = (w / drawn) * shown * smoothstep(1.0, 0.86, abs(x)) * smoothstep(9.2, 6.0, depth);
        vAlpha *= mix(0.26, 1.0, smoothstep(uWords - 0.25, uWords + 0.25, gl_Position.x / gl_Position.w));
        vKind = aInfo.w; vT = aInfo.z; vNear = 1.0 - aAt.z;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uDawn, uLinear;
      varying float vAlpha, vKind, vT, vNear;
      void main() {
        vec3 hair = mix(vec3(0.82, 0.88, 0.98), vec3(1.0, 0.98, 0.93), vNear);
        vec3 col = vKind < 0.5 ? vec3(0.42, 0.30, 0.20) : hair;
        gl_FragColor = vec4(mix(col, pow(col, vec3(2.2)), uLinear), vAlpha * (vKind > 1.5 ? 0.95 - vT * 0.3 : 0.9));
      }
    `,
  }));
  mesh.frustumCulled = false;
  mesh.renderOrder = 6;
  return { mesh, uniforms };
}

/** Seeds that fly down to `targets` (model space) and are taken in by the things growing there. */
export function createLanding(targets: THREE.Vector3[], each: number, hairs: number) {
  const geometry = seedGeometry(hairs), count = targets.length * each;
  const r = mulberry32(83), to = new Float32Array(count * 4), rand = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    const n = Math.floor(i / each), t = targets[n];
    to.set([t.x + (r() - 0.5) * 0.5, t.y + r() * 0.5, t.z + (r() - 0.5) * 0.3, n / targets.length], i * 4);
    rand.set([r(), r(), r(), r()], i * 4);
  }
  geometry.setAttribute("aTo", new THREE.InstancedBufferAttribute(to, 4));
  geometry.setAttribute("aRand", new THREE.InstancedBufferAttribute(rand, 4));
  geometry.instanceCount = count;
  const uniforms = { uArrive: { value: 0 }, uTime: { value: 0 }, uPixel: { value: 0.001 }, uLinear: { value: 0 } };
  const mesh = new THREE.Mesh(geometry, new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      attribute vec3 aDir; attribute vec4 aInfo, aTo, aRand;
      uniform float uArrive, uTime, uPixel;
      varying float vAlpha, vKind, vT;
      void main() {
        // Same order as growth() below: a seed is home just before its object stands up.
        float t = clamp((uArrive - aTo.w * 0.45 - aRand.x * 0.08) / 0.4, 0.0, 1.0);
        float left = 1.0 - t; left *= left;
        vec3 c = aTo.xyz + left * vec3(-5.5 - aRand.y * 4.0, 5.0 + aRand.z * 3.5, 1.5 + (aRand.w - 0.5) * 5.0);
        c.y += sin(t * 7.0 + aRand.y * 6.28) * 0.35 * left;
        float tilt = 0.9 * left + sin(uTime + aRand.y * 6.28) * 0.12, turn = aRand.z * 6.28 + t * 3.0;
        mat3 Z = mat3(cos(tilt), -sin(tilt), 0.0, sin(tilt), cos(tilt), 0.0, 0.0, 0.0, 1.0);
        mat3 Y = mat3(cos(turn), 0.0, sin(turn), 0.0, 1.0, 0.0, -sin(turn), 0.0, cos(turn));
        mat3 B = Z * Y;
        float scale = 1.1 + aRand.w * 0.5;
        vec4 mv = modelViewMatrix * vec4(c + B * position * scale, 1.0);
        vec3 side = normalize(cross(mat3(modelViewMatrix) * (B * aDir), normalize(-mv.xyz)));
        float w = aInfo.y * scale * (aInfo.w < 0.5 ? pow(sin(clamp(aInfo.z, 0.04, 0.97) * 3.14159), 0.7) : 1.0);
        float drawn = max(w, uPixel * -mv.z * 0.62);
        mv.xyz += side * aInfo.x * drawn;
        gl_Position = projectionMatrix * mv;
        vAlpha = (w / drawn) * smoothstep(0.0, 0.18, t) * smoothstep(1.0, 0.86, t);
        vKind = aInfo.w; vT = aInfo.z;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uLinear;
      varying float vAlpha, vKind, vT;
      void main() {
        vec3 col = vKind < 0.5 ? vec3(0.42, 0.30, 0.20) : vec3(1.0, 0.98, 0.93);
        gl_FragColor = vec4(mix(col, pow(col, vec3(2.2)), uLinear), vAlpha * (vKind > 1.5 ? 0.95 - vT * 0.3 : 0.9));
      }
    `,
  }));
  mesh.frustumCulled = false;
  mesh.renderOrder = 7;
  return { mesh, uniforms };
}

/** Size of the `i`-th of `n` grown things: 0 until its seeds land, then up with a small overshoot. */
export function growth(arrive: number, i: number, n: number) {
  const t = Math.min(1, Math.max(0, (arrive - (i / n) * 0.45 - 0.34) / 0.2));
  return t === 0 ? 0.0001 : 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
}
