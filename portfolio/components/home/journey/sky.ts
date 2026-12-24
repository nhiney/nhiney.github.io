import * as THREE from "three";

/** Black, a breath of violet that wanders with the scroll, and a few stars. */
export function createSky() {
  const uniforms = { uAspect: { value: 1 }, uTime: { value: 0 }, uGlow: { value: new THREE.Vector2(0.7, 0.55) } };
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }",
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      uniform float uAspect, uTime;
      uniform vec2 uGlow;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main() {
        vec2 p = vec2(vUv.x * uAspect, vUv.y), d = p - vec2(uGlow.x * uAspect, uGlow.y);
        vec3 c = vec3(0.035, 0.035, 0.039) + vec3(0.066, 0.040, 0.150) * exp(-dot(d, d) * (uAspect < 0.9 ? 6.0 : 3.6));

        // One star per cell, most of them faint, each with its own slow flicker.
        vec2 cell = p * 40.0, id = floor(cell), spot = vec2(hash(id), hash(id + 17.0)) * 0.7 + 0.15;
        float flicker = 0.7 + 0.3 * sin(uTime * (0.6 + hash(id + 9.0) * 1.8) + id.x);
        float star = smoothstep(0.09, 0.0, length(fract(cell) - spot)) * pow(hash(id + 5.0), 16.0) * flicker * 0.6;
        // One falls every eleven seconds, high on the left, away from the flower.
        float beat = uTime / 11.0, n = floor(beat), t = fract(beat) * 14.0;
        vec2 way = normalize(vec2(-0.42, 0.2)), q = p - vec2((0.12 + hash(vec2(n, 3.0)) * 0.42) * uAspect, 0.93 - hash(vec2(n, 8.0)) * 0.14) + way * 0.46 * t;
        float along = dot(q, way), aside = abs(dot(q, vec2(-way.y, way.x)));
        star += step(0.0, along) * smoothstep(0.16, 0.0, along) * smoothstep(0.0014, 0.0, aside) * smoothstep(1.0, 0.6, t) * 0.7;
        c += vec3(0.84, 0.83, 1.0) * star;
        c += (hash(gl_FragCoord.xy) - 0.5) / 160.0; // hides banding
        gl_FragColor = vec4(c, 1.0);
      }
    `,
  }));
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  return { mesh, uniforms };
}
