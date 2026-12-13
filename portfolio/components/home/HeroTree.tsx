"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import type { MotionValue } from "framer-motion";
import * as THREE from "three";

// A tree of glowing particles that grows from its root on load, its canopy spreading
// wide, with water-like rings pulsing out from the base. Two draw calls.

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Seg = { a: THREE.Vector3; b: THREE.Vector3; r0: number; r1: number; o0: number; o1: number };

/** Recursive branching tree → particle positions + per-point growth order (0 root → 1 tips). */
function buildTree(count: number) {
  const rand = mulberry32(11);
  const segs: Seg[] = [];
  const tips: { p: THREE.Vector3; o: number }[] = [];
  const MAX_DEPTH = 6;
  const up = new THREE.Vector3(0, 1, 0);

  const grow = (start: THREE.Vector3, dir: THREE.Vector3, len: number, radius: number, depth: number, order: number) => {
    const end = start.clone().addScaledVector(dir, len);
    segs.push({ a: start, b: end, r0: radius, r1: radius * 0.72, o0: order, o1: order + len });
    if (depth >= MAX_DEPTH) {
      tips.push({ p: end, o: order + len });
      return;
    }
    const n = depth === 0 ? 4 : rand() < 0.55 ? 2 : 3;
    // Basis perpendicular to the parent direction.
    const u = new THREE.Vector3().crossVectors(dir, Math.abs(dir.y) < 0.9 ? up : new THREE.Vector3(1, 0, 0)).normalize();
    const v = new THREE.Vector3().crossVectors(dir, u).normalize();
    const az0 = rand() * Math.PI * 2;
    for (let i = 0; i < n; i++) {
      const spread = 0.38 + depth * 0.08 + rand() * 0.25;
      const az = az0 + (i / n) * Math.PI * 2 + (rand() - 0.5) * 0.6;
      const side = u.clone().multiplyScalar(Math.cos(az)).addScaledVector(v, Math.sin(az));
      const nd = dir.clone().multiplyScalar(Math.cos(spread)).addScaledVector(side, Math.sin(spread));
      nd.y *= depth > 2 ? 0.8 : 1; // deeper branches lean outward: a wide canopy
      nd.normalize();
      grow(end, nd, len * (0.7 + rand() * 0.12), radius * 0.62, depth + 1, order + len);
    }
  };
  grow(new THREE.Vector3(0, -1.55, 0), up.clone(), 0.95, 0.075, 0, 0);

  const maxOrder = Math.max(...tips.map((t) => t.o));
  const pos = new Float32Array(count * 3);
  const order = new Float32Array(count);
  const rnd = new Float32Array(count);
  const leaf = new Float32Array(count);

  const branchCount = Math.floor(count * 0.55);
  const totalLen = segs.reduce((s, g) => s + g.a.distanceTo(g.b) * (0.4 + g.r0 * 8), 0);
  let i = 0;
  const gauss = () => (rand() + rand() + rand() - 1.5) / 1.5;

  for (const g of segs) {
    const w = g.a.distanceTo(g.b) * (0.4 + g.r0 * 8);
    const n = Math.round((w / totalLen) * branchCount);
    for (let k = 0; k < n && i < branchCount; k++, i++) {
      const t = rand();
      const r = g.r0 + (g.r1 - g.r0) * t;
      const p = g.a.clone().lerp(g.b, t);
      pos[i * 3] = p.x + gauss() * r;
      pos[i * 3 + 1] = p.y + gauss() * r;
      pos[i * 3 + 2] = p.z + gauss() * r;
      order[i] = (g.o0 + (g.o1 - g.o0) * t) / maxOrder;
      rnd[i] = rand();
      leaf[i] = 0;
    }
  }
  // Canopy: soft clusters of points around every branch tip.
  for (; i < count; i++) {
    const tip = tips[Math.floor(rand() * tips.length)];
    const s = 0.11 + rand() * 0.12;
    pos[i * 3] = tip.p.x + gauss() * s * 1.6;
    pos[i * 3 + 1] = tip.p.y + gauss() * s;
    pos[i * 3 + 2] = tip.p.z + gauss() * s * 1.6;
    order[i] = Math.min(1, tip.o / maxOrder + rand() * 0.05);
    rnd[i] = rand();
    leaf[i] = 1;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("aOrder", new THREE.BufferAttribute(order, 1));
  geo.setAttribute("aRand", new THREE.BufferAttribute(rnd, 1));
  geo.setAttribute("aLeaf", new THREE.BufferAttribute(leaf, 1));
  return geo;
}

const treeVertex = /* glsl */ `
uniform float uTime;
uniform float uGrow;
uniform float uSize;
uniform float uFade;
attribute float aOrder;
attribute float aRand;
attribute float aLeaf;
varying float vAlpha;
varying vec3 vColor;
void main(){
  vec3 p = position;
  float h = clamp((p.y + 1.55) / 3.4, 0.0, 1.0);
  float sway = h * h;
  p.x += sin(uTime * 0.55 + p.y * 1.3 + aRand * 0.4) * 0.07 * sway;
  p.z += cos(uTime * 0.45 + p.x * 1.2) * 0.05 * sway;
  p += aLeaf * vec3(sin(uTime * 0.7 + aRand * 40.0), cos(uTime * 0.6 + aRand * 31.0), sin(uTime * 0.5 + aRand * 23.0)) * 0.03;

  // A few canopy points are blossoms; some of those drift down as petals.
  float bloom = aLeaf * step(0.975, aRand);
  float petal = aLeaf * step(0.96, aRand) * (1.0 - step(0.975, aRand));
  float fall = fract(uTime * 0.045 + aRand * 37.0);
  p.y -= petal * fall * 2.6;
  p.x += petal * sin(fall * 6.0 + aRand * 20.0) * 0.18;

  float grown = smoothstep(aOrder - 0.05, aOrder, uGrow);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = uSize * (0.55 + aRand * 0.9) * mix(0.8, 1.0, aLeaf) * (1.0 + bloom * 0.7 + petal * 0.3) / -mv.z;
  gl_Position = projectionMatrix * mv;

  float twinkle = 0.6 + 0.4 * sin(uTime * 1.8 + aRand * 60.0);
  vColor = mix(vec3(0.25, 0.45, 1.0), vec3(0.45, 0.75, 1.0), h);
  vec3 blossom = mix(vec3(0.98, 0.62, 0.85), vec3(1.0, 0.78, 0.62), fract(aRand * 13.0));
  vColor = mix(vColor, blossom, max(bloom, petal));
  vAlpha = grown * twinkle * mix(0.75, 0.45 + 0.35 * h, aLeaf) * uFade;
  vAlpha *= mix(1.0, 1.2, bloom) * mix(1.0, sin(fall * 3.1416), petal);
}
`;

const treeFragment = /* glsl */ `
varying float vAlpha;
varying vec3 vColor;
void main(){
  float r = length(gl_PointCoord - 0.5);
  float a = pow(smoothstep(0.5, 0.0, r), 1.5) * vAlpha;
  if (a < 0.01) discard;
  gl_FragColor = vec4(vColor, a);
}
`;

const rippleVertex = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;

const rippleFragment = /* glsl */ `
uniform float uTime;
uniform float uFade;
varying vec2 vUv;
void main(){
  float r = length(vUv - 0.5) * 8.0;
  float rings = pow(0.5 + 0.5 * sin(r * 7.0 - uTime * 1.4), 14.0);
  float falloff = exp(-r * 0.6) * smoothstep(0.05, 0.5, r);
  float glow = exp(-r * r * 4.0) * 0.35;
  float a = (rings * falloff * 0.4 + glow) * uFade * smoothstep(4.0, 2.5, r);
  gl_FragColor = vec4(vec3(0.3, 0.55, 1.0), a);
}
`;

type Pointer = React.MutableRefObject<{ x: number; y: number; active: number }>;

function Tree({ progress, pointer, reducedMotion, mobile }: {
  progress?: MotionValue<number>; pointer: Pointer; reducedMotion: boolean; mobile: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const treeMat = useRef<THREE.ShaderMaterial>(null);
  const rippleMat = useRef<THREE.ShaderMaterial>(null);
  const { viewport, gl } = useThree();
  const geometry = useMemo(() => buildTree(mobile ? 14000 : 30000), [mobile]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  const treeUniforms = useMemo(
    () => ({ uTime: { value: 0 }, uGrow: { value: reducedMotion ? 1.1 : 0 }, uSize: { value: 20 }, uFade: { value: 1 } }),
    [reducedMotion],
  );
  const rippleUniforms = useMemo(() => ({ uTime: { value: 0 }, uFade: { value: 0 } }), []);

  useFrame((state, delta) => {
    const tu = treeMat.current?.uniforms;
    const ru = rippleMat.current?.uniforms;
    const g = group.current;
    if (!tu || !ru || !g) return;
    const dt = Math.min(delta, 0.05);
    if (!reducedMotion) {
      tu.uTime.value += dt;
      ru.uTime.value += dt;
      tu.uGrow.value = Math.min(1.1, tu.uGrow.value + dt * 0.42);
    }
    const scroll = progress?.get() ?? 0;
    // Stay fully visible while the tree is on screen; fade only as the hero leaves.
    const fade = 1 - THREE.MathUtils.smoothstep(scroll, 0.6, 1.0);
    tu.uFade.value = fade;
    ru.uFade.value = fade * Math.min(1, tu.uGrow.value * 2);
    tu.uSize.value = (mobile ? 16 : 22) * gl.getPixelRatio();

    // Fit the tree between a canopy-top line and a root line (fractions of the stage height).
    // The camera looks straight down -z from y = 0.5, so screen fraction f ↦ y = 0.5 + (0.5 - f) * height.
    const top = 0.06;
    const base = 0.93;
    const s = Math.min(((base - top) * viewport.height) / 3.4, viewport.width * (mobile ? 0.3 : 0.3));
    g.scale.setScalar(s);
    g.position.set(0, 0.5 + (0.5 - base) * viewport.height + 1.55 * s + scroll * 0.3, 0);

    const p = pointer.current;
    const auto = reducedMotion ? 0 : state.clock.elapsedTime * 0.06;
    g.rotation.y += (p.x * 0.4 * p.active + auto - g.rotation.y) * 0.04;
    g.rotation.x += (-p.y * 0.08 * p.active - g.rotation.x) * 0.04;
  });

  return (
    <group ref={group}>
      <points geometry={geometry}>
        <shaderMaterial
          ref={treeMat}
          vertexShader={treeVertex}
          fragmentShader={treeFragment}
          uniforms={treeUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
      <mesh position={[0, -1.56, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.6, 4.6]} />
        <shaderMaterial
          ref={rippleMat}
          vertexShader={rippleVertex}
          fragmentShader={rippleFragment}
          uniforms={rippleUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

export type HeroTreeProps = {
  /** 0 → 1 while the hero scrolls away; fades the tree. */
  progress?: MotionValue<number>;
  /** Element whose pointer movement turns the tree (defaults to the canvas wrapper). */
  interactionTarget?: React.RefObject<HTMLElement | null>;
  className?: string;
};

export default function HeroTree({ progress, interactionTarget, className }: HeroTreeProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0, active: 0 });
  const [visible, setVisible] = useState(true);
  const [env] = useState(() => {
    if (typeof window === "undefined") return { reduced: false, mobile: false, dpr: 1 };
    const mobile = window.matchMedia("(max-width: 1023px)").matches;
    return {
      reduced: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      mobile,
      dpr: Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2),
    };
  });

  // Pause rendering when the hero is off-screen or the tab is hidden.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    let inView = true;
    const sync = () => setVisible(inView && !document.hidden);
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  useEffect(() => {
    const target = interactionTarget?.current ?? wrapRef.current;
    if (!target || env.reduced) return;
    const move = (e: PointerEvent) => {
      const r = wrapRef.current?.getBoundingClientRect();
      if (!r) return;
      pointer.current.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      pointer.current.y = -((e.clientY - r.top) / r.height) * 2 + 1;
      pointer.current.active = 1;
    };
    const leave = () => {
      pointer.current.active = 0;
    };
    target.addEventListener("pointermove", move, { passive: true });
    target.addEventListener("pointerleave", leave);
    return () => {
      target.removeEventListener("pointermove", move);
      target.removeEventListener("pointerleave", leave);
    };
  }, [interactionTarget, env.reduced]);

  const frameloop = env.reduced ? "demand" : visible ? "always" : "never";

  return (
    <div ref={wrapRef} className={className} aria-hidden="true">
      <Canvas
        frameloop={frameloop}
        dpr={env.dpr}
        camera={{ position: [0, 0.5, 6], fov: 40, near: 0.1, far: 50 }}
        gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
        style={{ pointerEvents: "none" }}
      >
        <Tree progress={progress} pointer={pointer} reducedMotion={env.reduced} mobile={env.mobile} />
      </Canvas>
    </div>
  );
}
