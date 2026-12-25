import * as THREE from "three";
import { createClinic } from "./clinic";
import type { World } from "./craft";
import { createAmbient, createDandelion } from "./dandelion";
import { createHarbour } from "./harbour";
import { signals } from "./signals";
import { createSky } from "./sky";
import { createCheer, createSwarm, createWish, WISH } from "./swarm";
import { createTrack } from "./track";
import { createLanding, createWind, growth } from "./wind";

export type StageOptions = {
  /** Holds the `data-station` sections whose positions drive the scenes. */
  root: HTMLElement;
  papers: [string, string, string];
  days: string[];
  /** Reduced motion: draw on scroll and on play only, nothing moves by itself. */
  still: boolean;
  onLost: () => void;
};

const STATIONS = ["hero", "wind", "harbour", "track", "clinic", "contact"] as const;
type Station = (typeof STATIONS)[number];

const clamp = THREE.MathUtils.clamp, ease = THREE.MathUtils.smoothstep;

/** One renderer, one canvas, one number: the scroll position. React never renders for it. */
export function createStage(canvas: HTMLCanvasElement, { root, papers, days, still, onLost }: StageOptions) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.autoClear = false;

  const mobile = window.innerWidth < 768;
  const font = getComputedStyle(root).getPropertyValue("--font-inter") || "sans-serif";

  // Back to front: sky, the scene itself, loose seeds.
  const back = new THREE.Scene(), scene = new THREE.Scene(), front = new THREE.Scene();
  const field = new THREE.PerspectiveCamera(30, 1, 0.1, 60), table = new THREE.PerspectiveCamera(26, 1, 1, 60);
  const sky = createSky(), wind = createWind(mobile ? 70 : 190, mobile ? 16 : 24);
  const ambient = createAmbient(mobile ? 120 : 260);
  back.add(sky.mesh, ambient.points);
  const swarm = createSwarm(mobile ? 1500 : 3400);
  const cheer = createCheer(mobile ? 90 : 160);
  const wish = createWish(mobile ? 6000 : 9000, font);
  front.add(wind.mesh, swarm.mesh, cheer.mesh, wish.mesh);

  const dandelion = createDandelion(mobile ? 9000 : 16000);
  scene.add(dandelion.points);

  // Each model stands in a pool of its own light.
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(17, 13).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: "varying vec2 vUv; void main() { vUv = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "varying vec2 vUv; void main() { vec2 q = max(abs(vUv) - vec2(0.36, 0.34), 0.0); gl_FragColor = vec4(0.50, 0.32, 1.0, 0.3 * exp(-dot(q, q) * 30.0) * smoothstep(1.0, 0.7, max(abs(vUv.x), abs(vUv.y)))); }",
  }));
  pool.position.y = -0.52;
  const model = (name: Station, world: World) => {
    world.group.add(pool.clone());
    if (name === "track") world.group.scale.setScalar(0.92);
    scene.add(world.group);
    const size = world.grown.map((o) => o.scale.x);
    const landing = createLanding(world.grown.map((o) => {
      const at = new THREE.Vector3();
      for (let p: THREE.Object3D | null = o; p && p !== world.group; p = p.parent) at.add(p.position);
      return at;
    }), mobile ? 3 : 5, mobile ? 16 : 24);
    front.add(landing.mesh);
    return { name, ...world, size, landing, shift: 1, scale: world.group.scale.x };
  };
  const models = [
    model("harbour", createHarbour(papers, font)),
    model("track", createTrack(days, font)),
    model("clinic", createClinic(font)),
  ];

  // --- layout: section positions and camera framing, read only when something resizes
  const at = Object.fromEntries(STATIONS.map((n) => [n, { top: 0, height: 1 }])) as Record<Station, { top: number; height: number }>;
  let vh = 1, narrow = false, ratio = 1, quality = 1, tall = 1, speck = 60;
  const base = new THREE.Vector3();
  const stacked = window.matchMedia("(max-width: 767px), (max-aspect-ratio: 9/10)");
  const layout = () => {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1; // hidden while printing
    vh = window.innerHeight;
    narrow = w / h < 0.9;
    ratio = Math.min(window.devicePixelRatio || 1, narrow ? 2 : 1.75) * quality;
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    for (const el of root.querySelectorAll<HTMLElement>("[data-station]")) {
      // Upright screens read about the project first; its model arrives with the rule below that.
      const { bottom } = el.getBoundingClientRect(), stand = stacked.matches && el.querySelector("[data-stand]");
      const { top } = (stand || el).getBoundingClientRect();
      at[el.dataset.station as Station] = { top: top + window.scrollY, height: bottom - top };
    }
    field.aspect = table.aspect = w / h;
    const above = stacked.matches; // the model has the space over the rule, not beside it
    table.position.set(6.8, 7.4, 13.2).multiplyScalar(above ? (narrow ? 2.15 : 1.9) : clamp(2.1 / table.aspect, 1.12, 1.5));
    table.lookAt(0.1, 0.75, 0);
    if (above) table.setViewOffset(w, h, 0, h * 0.285, w, h);
    else table.setViewOffset(w, h, -w * 0.185, h * 0.025, w, h);
    for (const c of [field, table]) c.updateProjectionMatrix();
    table.updateMatrixWorld();
    base.setFromMatrixColumn(table.matrixWorld, 1); // the camera's up: models slide along it
    tall = 2 * Math.tan(THREE.MathUtils.degToRad(13)) * table.position.length() * 1.15;
    const facing = Math.atan2(table.position.x, table.position.z);
    for (const m of models) for (const o of (m.group.userData.faceCamera ?? []) as THREE.Object3D[]) o.rotation.y = facing;
    wind.uniforms.uWords.value = narrow ? 0.75 : 0.3;
    sky.uniforms.uAspect.value = wind.uniforms.uAspect.value = w / h;
    ambient.uniforms.uSize.value = 80 * ratio;
    for (const m of models) if (m.group.userData.dot) m.group.userData.dot.value = Math.max(1.6, h * 0.0027) * ratio;
    for (const m of models) m.landing.uniforms.uPixel.value = (2 * Math.tan(THREE.MathUtils.degToRad(13))) / (h * ratio);
    wind.uniforms.uPixel.value = (2 * Math.tan(THREE.MathUtils.degToRad(15))) / (h * ratio);
    speck = 60 * clamp(h / 900, 0.7, 1.2) * ratio;
    dandelion.uniforms.uMost.value = 44 * ratio;
    wish.uniforms.uSize.value = Math.max(4, Math.min(w * (narrow ? 1.35 : 1), h * 1.1) * ratio * 0.0072);
    cheer.uniforms.uSize.value = h * ratio * 0.016;
    swarm.uniforms.uSize.value = Math.max(6, Math.min(w * 0.8, h) * ratio * 0.0145);
  };

  /** 1 while a section waits below the screen, 0 while it is here, -1 once it has gone above. */
  const shiftOf = (name: Station, y: number) => {
    const { top, height } = at[name];
    return clamp((top - y) / vh, 0, 1) - clamp((y + vh - top - Math.max(height, vh)) / vh, 0, 1);
  };
  // --- the frame
  const pointer = { x: 9, y: 9 }, seen = new THREE.Vector3(99, 99, 0), ray = new THREE.Vector3();
  const timer = new THREE.Timer();
  const last = new THREE.Vector3(99, 99, 0), push = new THREE.Vector3();
  let y = window.scrollY, blow = 0, breath = -1, turn = 0, busy = false, gathered = still ? 1 : 0, tapped = false;
  /** Draws the page as it is, or as it would be scrolled to `to`. */
  const frame = (to?: number) => {
    timer.update();
    const time = still ? 4 : timer.getElapsed(), delta = still ? 10 : Math.min(timer.getDelta(), 0.1);
    // Models sit beside words, so they keep to the scroll exactly; the camera may glide after it.
    const now = to ?? window.scrollY;
    y = to ?? y + (now - y) * (1 - Math.exp(-delta * 14));

    busy = false;
    for (const m of models) {
      m.shift = shiftOf(m.name, now);
      m.group.visible = Math.abs(m.shift) < 0.999;
      if (!m.group.visible) { m.landing.mesh.visible = false; continue; }
      busy = true;
      m.group.position.copy(base).multiplyScalar(-m.shift * tall);
      turn += ((pointer.x > 2 || still ? 0 : pointer.x * 0.05) - turn) * 0.05;
      // It swings in from the side and close to the lens, then keeps turning slowly while its words are held.
      const { top, height } = at[m.name], enter = Math.max(0, m.shift), held = clamp((now - top) / Math.max(1, height - vh), 0, 1);
      m.group.rotation.y = turn + (still ? 0 : enter * enter * 1.15 + (stacked.matches ? 0 : (0.5 - held) * 0.3)) + Math.min(0, m.shift) * 0.3;
      m.group.scale.setScalar(m.scale * (still ? 1 : 1 + ease(enter, 0, 1) * 0.45));
      // Counts from when the model has mostly come into view, and stays done once it is above.
      const arrive = still ? 1 : clamp((0.62 - m.shift) / 0.62, 0, 1);
      m.grown.forEach((o, i) => o.scale.setScalar(m.size[i] * growth(arrive, i, m.grown.length)));
      m.landing.uniforms.uArrive.value = arrive;
      m.landing.uniforms.uTime.value = time;
      m.landing.mesh.visible = arrive > 0 && arrive < 1;
      m.landing.mesh.position.copy(m.group.position);
      m.landing.mesh.scale.copy(m.group.scale);
      m.update?.(time, delta);
    }

    cheer.uniforms.uAge.value += delta / 2.6;
    cheer.mesh.visible = !still && busy && cheer.uniforms.uAge.value < 1;

    // The flower opens the page, and is whole again at the end of it.
    const left = at.hero.height ? (y - at.hero.top) / at.hero.height : 0, again = 1 - shiftOf("contact", y);
    const open = !busy && (left < 1.7 || again > 0.02);
    dandelion.points.visible = open;
    if (open) {
      const end = again > 0.02;
      const x = narrow ? (end ? 0.3 : 0.12) : field.aspect * (end ? 0.8 : 0.72);
      const rise = end ? (1 - Math.min(again, 1)) * 3.2 : still ? left * 3.4 : ease(left, 1.2, 1.7) * 5;
      // Scrolling flies the camera into the head, and out the other side as it comes apart.
      const dive = end || still ? 0 : ease(left, 0.03, 1.35);
      field.position.set(dive * x, rise + dive * dive * (narrow ? 0.82 : 0.68), 6.6 - dive * 7.6);
      if (end && breath >= 0 && !still) {
        breath += delta;
        blow = Math.min(1.1, breath * 0.36);
        // Once the last seed is out of sight they come together again, ready for the next need.
        if (breath > WISH) { breath = -1; blow = gathered = 0; }
      }
      if (end && signals.blown && still) blow = 1.1;
      dandelion.uniforms.uRelease.value = end ? blow : still ? 0 : ease(left, 0.5, 1.6);
      dandelion.uniforms.uTime.value = time;
      // On phones the last flower stands in the room under the form and scrolls in with it.
      const below = Math.max(0, (at.contact.top + at.contact.height - vh - now) / vh) * 3.54;
      const size = narrow ? (end ? 0.42 : 0.62) : end ? 1.02 : 1.08;
      dandelion.points.position.set(x, narrow ? (end ? -0.7 - below : 0.36) : end ? 0.02 : 0.03, 0);
      dandelion.points.rotation.set(0.06, still ? 0 : time * 0.03 + Math.sin(time * 0.4) * 0.07, 0);
      dandelion.points.scale.setScalar(size);
      dandelion.uniforms.uSize.value = speck * Math.sqrt(size / 1.08); // a smaller flower has finer seeds
      field.updateMatrixWorld();
      ray.set(pointer.x, pointer.y, 0.5).unproject(field).sub(field.position).normalize();
      ray.multiplyScalar(-field.position.z / ray.z).add(field.position);
      seen.lerp(ray, 0.12);
      dandelion.uniforms.uPointer.value.copy(seen);
      ray.sub(dandelion.points.position).divideScalar(size);
      // A slow hand parts the seeds; a quick one, or a tap, knocks them loose.
      push.copy(ray).sub(last).divideScalar(Math.max(delta, 0.008)).clampLength(0, 14);
      if (!still && last.x < 50 && push.length() > 2.5) dandelion.stir(ray, push.multiplyScalar(0.2), 0, 0.55);
      if (!still && tapped) dandelion.stir(ray, push.set(0, 0, 0), 3.4, 0.95);
      last.copy(ray);
      tapped = false;
      dandelion.settle(Math.min(delta, 0.034));
      gathered = Math.min(1, gathered + delta / 2.6);
      dandelion.uniforms.uGather.value = gathered;
    }

    sky.uniforms.uTime.value = wind.uniforms.uTime.value = ambient.uniforms.uTime.value = time;
    ambient.uniforms.uScroll.value = y * 0.0009;
    // The violet stands behind whatever the page is showing: the flower, the figures, the models.
    sky.uniforms.uGlow.value.set(narrow ? 0.5 : 0.7, narrow ? 0.68 : 0.55);

    wish.uniforms.uAge.value += delta;
    wish.mesh.visible = open && again > 0.3 && wish.uniforms.uAge.value < WISH;
    if (wish.mesh.visible) {
      // In front of the bare stem: over the flower on wide screens, under the form on phones.
      const half = 5 * Math.tan(THREE.MathUtils.degToRad(15));
      const size = narrow ? half * field.aspect * 0.88 : Math.min(half * field.aspect * 0.42, half * 1.05);
      wish.mesh.scale.setScalar(size);
      wish.mesh.position.set(narrow ? 0 : half * field.aspect * 0.53, half * (narrow ? -0.34 : 0.3), -5).add(field.position);
      wish.mesh.updateMatrixWorld();
      wish.mesh.worldToLocal(wish.uniforms.uHead.value.copy(dandelion.points.position));
    }

    // While the words about people are held on screen, the seeds draw each of them in turn.
    const told = (now - at.wind.top) / Math.max(1, at.wind.height - vh);
    const form = still ? 0 : ease(told, -0.42, 0.04) + ease(told, 0.28, 0.42) + ease(told, 0.58, 0.72) + ease(told, 0.9, 1.02);
    swarm.mesh.visible = form > 0 && form < 4 && !busy;
    if (swarm.mesh.visible) {
      const half = 6 * Math.tan(THREE.MathUtils.degToRad(15));
      swarm.mesh.position.copy(field.position).add(push.set(narrow ? 0 : half * field.aspect * 0.46, half * (narrow ? 0.36 : -0.36), -6));
      swarm.mesh.scale.setScalar(narrow ? half * field.aspect * 0.8 : Math.min(half * 0.56, half * field.aspect * 0.42));
      swarm.uniforms.uForm.value = form;
      swarm.uniforms.uTime.value = time;
    }
    const step = form > 0.5 && form < 3.9 ? String(Math.round(form)) : "";
    if (root.dataset.step !== step) root.dataset.step = step;

    // Loose seeds carry the eye between scenes and settle once a scene has arrived.
    const flight = ease(left, 0.9, 1.6) * (1 - ease(told, 1, 1.2)); // gone before there is a list to read
    const between = Math.max(0, ...models.map((m) => (m.shift > 0 && m.shift < 1 ? Math.sin(m.shift * Math.PI) : 0))) * 0.5;
    const gust = blow > 0.2 && again > 0.5 ? Math.sin(clamp((blow - 0.2) / 0.9, 0, 1) * Math.PI) * 0.5 : 0;
    wind.uniforms.uAmount.value = still ? 0 : Math.max(flight * (form > 0 && form < 4 ? 0.14 : 1), between, gust);
    wind.uniforms.uTravel.value = y / vh * 0.4 + (again > 0.5 ? blow : 0);
    wind.mesh.visible = wind.uniforms.uAmount.value > 0.01;

    const camera = busy ? table : field;
    renderer.clear();
    renderer.render(back, camera);
    if (busy || open) renderer.render(scene, camera);
    if (wind.mesh.visible || swarm.mesh.visible || wish.mesh.visible || busy) renderer.render(front, camera);
    if (!still && to === undefined) pace(timer.getDelta());
  };

  // Below about 50 frames a second, spend less: fewer pixels.
  let spent = 0, counted = 0, before = 0;
  const pace = (delta: number) => {
    if (delta > 0.1) return; // came back from another tab, or one hiccup
    spent += delta;
    if (++counted < 60) return;
    const each = spent / counted;
    spent = counted = 0;
    if (each < 0.02 || quality < 0.5) return;
    // A phone saving power is held at 30 a second whatever we draw: if the last step bought nothing, stop there.
    if (before && each > before * 0.93) return;
    before = each;
    quality *= 0.8;
    layout();
  };

  let queued = 0;
  const draw = () => { if (!queued) queued = requestAnimationFrame(() => { queued = 0; frame(); }); };
  const refresh = () => { layout(); frame(); };
  const watch = () => renderer.setAnimationLoop(still || document.hidden ? null : () => frame());
  const move = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = 1 - (e.clientY / window.innerHeight) * 2;
  };
  // A tap anywhere on the flower blows it; taps on links and buttons are left alone.
  const tap = (e: PointerEvent) => {
    if ((e.target as Element).closest("a, button, input, label, dialog, summary")) return;
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = 1 - (e.clientY / window.innerHeight) * 2;
    tapped = true;
  };
  const right = models.map(() => "");
  let breaths = signals.blown;
  const signalled = () => {
    models.forEach((m, i) => {
      m.sync();
      // Once per answer: the same right answer does not cheer twice, another right one does.
      const answer = m.solved() ? `${signals.slot}` : "";
      if (answer && answer !== right[i] && Math.abs(m.shift) < 0.6) {
        cheer.uniforms.uAge.value = 0;
        m.group.localToWorld(cheer.mesh.position.copy(m.cheer));
      }
      right[i] = answer;
    });
    if (signals.blown > breaths) {
      breath = 0;
      if (signals.words && !still) wish.write(signals.words);
    }
    breaths = signals.blown;
    if (still) draw();
  };
  const lost = (e: Event) => { e.preventDefault(); renderer.setAnimationLoop(null); onLost(); };
  const sizes = new ResizeObserver(refresh);
  sizes.observe(canvas);
  sizes.observe(root);
  window.addEventListener("pointermove", move, { passive: true });
  window.addEventListener("pointerdown", tap, { passive: true });
  window.addEventListener("journey:signal", signalled);
  if (still) window.addEventListener("scroll", draw, { passive: true });
  document.addEventListener("visibilitychange", watch);
  canvas.addEventListener("webglcontextlost", lost);
  layout();
  signalled();

  // Everything heavy happens before the curtain, while the visitor reads the name on a plain night sky: shaders in the
  // background, then one unseen drawing of each model. Otherwise each scene freezes the page as it scrolls in.
  let gone = false;
  const prepare = async () => {
    await Promise.all([back, scene, front].map((part) => renderer.compileAsync(part, table)));
    for (const m of models) {
      await new Promise((next) => setTimeout(next, 0)); // the page stays free to scroll and click in between
      if (gone) return;
      frame(at[m.name].top);
    }
    if (gone) return;
    gathered = still ? 1 : 0.15; // the first moments of the gathering show nothing yet
    frame(window.scrollY);
    watch();
  };

  const free = () => {
    for (const part of [back, scene, front]) part.traverse((o) => {
      const mesh = o as THREE.Mesh;
      mesh.geometry?.dispose();
      for (const material of [mesh.material].flat()) {
        if (!material) continue;
        (material as THREE.MeshStandardMaterial).map?.dispose();
        material.dispose();
      }
    });
    renderer.dispose();
    // three keeps one shared texture that holds on to every renderer, so let the context go by hand.
    renderer.forceContextLoss();
  };

  const ready = prepare();
  return {
    ready,
    info: () => ({ ...renderer.info.render, quality }),
    dispose() {
      gone = true;
      renderer.setAnimationLoop(null);
      cancelAnimationFrame(queued);
      sizes.disconnect();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", tap);
      window.removeEventListener("journey:signal", signalled);
      window.removeEventListener("scroll", draw);
      document.removeEventListener("visibilitychange", watch);
      canvas.removeEventListener("webglcontextlost", lost);
      // three goes on asking the materials whether their shaders are ready, so they must outlive the compiling.
      ready.catch(() => {}).then(free);
    },
  };
}
