import * as THREE from "three";

// Sky, far hills and ground mist in one full-screen quad. uDawn runs from 0 (night) to 1 (morning).
export function createSky() {
  const uniforms = {
    uDawn: { value: 0 },
    uAspect: { value: 1 },
    uTime: { value: 0 },
    uHills: { value: 1 },
    uLift: { value: 0 }, // raises the horizon on phones, where the copy sits lower
    uSun: { value: new THREE.Vector2(0.74, 0.3) },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      uniform float uDawn, uAspect, uTime, uHills, uLift;
      uniform vec2 uSun;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
      }
      float fbm(vec2 p) { return noise(p) * 0.55 + noise(p * 2.1 + 7.0) * 0.28 + noise(p * 4.3 + 3.0) * 0.17; }
      void main() {
        vec2 at = vec2(vUv.x, vUv.y - uLift);
        vec2 p = vec2(at.x * uAspect, at.y);
        vec3 top = mix(vec3(0.030, 0.052, 0.115), vec3(0.62, 0.77, 0.93), uDawn);
        vec3 mid = mix(vec3(0.062, 0.110, 0.225), vec3(0.79, 0.88, 0.97), uDawn);
        vec3 low = mix(vec3(0.200, 0.310, 0.480), vec3(0.94, 0.97, 0.99), uDawn);
        vec3 c = mix(low, mid, smoothstep(0.16, 0.52, at.y));
        c = mix(c, top, smoothstep(0.45, 1.05, at.y));

        // Stars: one per cell, most of them faint, each with its own slow flicker; gone before the morning.
        float night = 1.0 - smoothstep(0.0, 0.42, uDawn);
        if (night > 0.0) {
          vec2 cell = p * 46.0, id = floor(cell), spot = vec2(hash(id), hash(id + 17.0)) * 0.7 + 0.15;
          float bright = pow(hash(id + 5.0), 14.0), flicker = 0.7 + 0.3 * sin(uTime * (0.6 + hash(id + 9.0) * 1.8) + id.x);
          float star = smoothstep(0.13, 0.0, length(fract(cell) - spot)) * bright * flicker;
          // One falls every nine seconds, high on the left, away from the flower.
          float beat = uTime / 9.0, n = floor(beat), t = fract(beat) * 12.0;
          vec2 q = p - vec2((0.12 + hash(vec2(n, 3.0)) * 0.42) * uAspect, 0.93 - hash(vec2(n, 8.0)) * 0.14) - vec2(0.42, -0.2) * t;
          float along = dot(q, normalize(vec2(-0.42, 0.2))), aside = abs(dot(q, normalize(vec2(0.2, 0.42))));
          star += step(0.0, along) * smoothstep(0.16, 0.0, along) * smoothstep(0.0016, 0.0, aside) * smoothstep(1.0, 0.6, t) * 0.8;
          c += vec3(0.86, 0.91, 1.0) * star * night * smoothstep(0.36, 0.62, vUv.y);
        }

        // Light gathers where the sun will come up.
        vec2 d = vec2((at.x - uSun.x) * uAspect * 0.62, (at.y - uSun.y) * 1.25);
        float glow = exp(-dot(d, d) * 7.0);
        c += mix(vec3(0.36, 0.32, 0.27), vec3(0.24, 0.16, 0.05), uDawn) * glow;
        c += vec3(0.05, 0.07, 0.10) * (fbm(p * vec2(1.6, 5.0) + uTime * 0.006) - 0.45) * smoothstep(0.2, 0.6, at.y);

        // Daybreak: long soft rays turn slowly out of the light.
        vec2 way = d / max(length(d), 1e-4); // a direction, not an angle: an angle has a seam
        float ray = noise(way * 4.0 + uTime * 0.03 + 20.0) * noise(way * 9.0 - uTime * 0.02 + 40.0);
        c += vec3(1.0, 0.93, 0.78) * ray * 0.34 * smoothstep(0.45, 1.0, uDawn) * smoothstep(1.5, 0.1, length(d)) * smoothstep(-0.05, 0.3, d.y + 0.2);

        // Three ridges, each closer one darker, with mist lying between them.
        for (int i = 0; i < 3; i++) {
          float f = float(i);
          float ridge = 0.285 - f * 0.062 + (fbm(vec2(p.x * (1.1 + f * 0.7) + f * 9.0, f)) - 0.5) * (0.13 - f * 0.02);
          float inside = smoothstep(0.004, -0.004, at.y - ridge) * uHills;
          vec3 near = mix(vec3(0.030, 0.058, 0.110), vec3(0.24, 0.42, 0.36), uDawn);
          vec3 far = mix(low * 0.62, low * 0.88, uDawn);
          vec3 hill = mix(far, near, 0.25 + f * 0.33);
          hill += low * smoothstep(0.10, 0.0, abs(at.y - ridge + 0.09)) * 0.22;
          hill += vec3(0.30, 0.28, 0.24) * glow * (0.55 - f * 0.2);
          c = mix(c, hill, inside);
        }
        c += (hash(gl_FragCoord.xy) - 0.5) / 160.0; // hides banding
        gl_FragColor = vec4(c, 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  return { mesh, uniforms };
}
