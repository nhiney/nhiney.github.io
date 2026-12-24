import * as THREE from "three";
import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js";
import { FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js";
import { createClinic } from "./clinic";
import type { World } from "./craft";
import { createDandelion } from "./dandelion";
import { createHarbour } from "./harbour";
import { createMeadow } from "./meadow";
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

/** How far the night has gone when each section reaches the top of the screen. */
const DAWN = { hero: 0, wind: 0.08, harbour: 0.32, track: 0.56, clinic: 0.82, experience: 1, contact: 1 } as const;
type Station = keyof typeof DAWN;
const STATIONS = Object.keys(DAWN) as Station[];

const clamp = THREE.MathUtils.clamp, mix = THREE.MathUtils.lerp, ease = THREE.MathUtils.smoothstep;

/** One renderer, one canvas, one number: the scroll position. React never renders for it. */
export function createStage(canvas: HTMLCanvasElement, { root, papers, days, still, onLost }: StageOptions) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false; // asked for once a frame, not once a pass
  renderer.autoClear = false;

  const mobile = window.innerWidth < 768;
  const font = getComputedStyle(root).getPropertyValue("--j-text") || "sans-serif";

  // Back to front: sky, the scene itself, loose seeds. Apart, so contact shading only touches the scene.
  const back = new THREE.Scene(), scene = new THREE.Scene(), front = new THREE.Scene();
  const field = new THREE.PerspectiveCamera(30, 1, 0.1, 60), table = new THREE.PerspectiveCamera(26, 1, 1, 60);
  const sky = createSky(), wind = createWind(mobile ? 70 : 190, mobile ? 16 : 24);
  back.add(sky.mesh);
  const swarm = createSwarm(mobile ? 1500 : 3400);
  const cheer = createCheer(mobile ? 90 : 160);
  const wish = createWish(mobile ? 6000 : 9000, font);
  front.add(wind.mesh, swarm.mesh, cheer.mesh, wish.mesh);

  const key = new THREE.DirectionalLight("#ffd2a0", 3);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(mobile ? 1024 : 2048);
  key.shadow.radius = 5;
  key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30 });
  const fill = new THREE.HemisphereLight("#a9c6f2", "#3b4c6d", 1);
  scene.add(key, key.target, fill);
  const nightKey = new THREE.Color("#ffd2a0"), dayKey = new THREE.Color("#fff3df");

  const dandelion = createDandelion({ seeds: mobile ? 170 : 290, hairs: mobile ? 26 : 38 });
  const meadow = createMeadow(mobile ? 500 : 1500);
  const flower = new THREE.Group();
  flower.add(dandelion.group);
  scene.add(flower, meadow.group);
  const nightShade = new THREE.Color("#6f8fc4"), dayShade = new THREE.Color("#7f9cc9");

  const shade = new THREE.Mesh(new THREE.PlaneGeometry(17, 13).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: "varying vec2 vUv; void main() { vUv = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "varying vec2 vUv; void main() { vec2 q = max(abs(vUv) - vec2(0.36, 0.34), 0.0); gl_FragColor = vec4(0.004, 0.009, 0.025, 0.5 * exp(-dot(q, q) * 26.0)); }",
  }));
  shade.position.y = -0.52;
  const model = (name: Station, world: World) => {
    world.group.add(shade.clone());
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

  // Contact shading, laid over the finished picture as a multiply: the scene itself goes straight to the screen.
  let contact: { resize: (w: number, h: number) => void; prepare: () => void; draw: () => void; dispose: () => void } | null = null;
  if (!mobile) {
    const ao = new GTAOPass(scene, table, 1, 1);
    ao.output = GTAOPass.OUTPUT.Off;
    ao.updateGtaoMaterial({ radius: 0.45, distanceExponent: 1.2, thickness: 1.2, scale: 1.25, samples: 16 });
    // Shadow-only props must not darken the air around them.
    const props = models.flatMap((m) => (m.group.userData.shadowOnly ?? []) as THREE.Object3D[]);
    const over = new FullScreenQuad(new THREE.ShaderMaterial({
      uniforms: { map: { value: ao.pdRenderTarget.texture } },
      depthTest: false,
      depthWrite: false,
      transparent: true,
      blending: THREE.CustomBlending,
      blendSrc: THREE.ZeroFactor,
      blendDst: THREE.SrcColorFactor,
      vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
      // The screen already holds display colours, so the shade is turned into one before it multiplies them.
      fragmentShader: "varying vec2 vUv; uniform sampler2D map; void main() { gl_FragColor = vec4(vec3(pow(mix(1.0, texture2D(map, vUv).r, 0.95), 1.0 / 2.2)), 1.0); }",
    }));
    contact = {
      // Soft by nature: a quarter of the pixels looks the same.
      resize: (w, h) => ao.setSize(Math.ceil((w * ratio) / 2), Math.ceil((h * ratio) / 2)),
      prepare: () => {
        for (const o of props) o.visible = false;
        ao.render(renderer, ao.pdRenderTarget, ao.pdRenderTarget, 0, false);
        for (const o of props) o.visible = true;
        renderer.setRenderTarget(null);
      },
      draw: () => over.render(renderer),
      dispose: () => { ao.dispose(); over.material.dispose(); over.dispose(); },
    };
  }

  // --- layout: section positions and camera framing, read only when something resizes
  const at = Object.fromEntries(STATIONS.map((n) => [n, { top: 0, height: 1 }])) as Record<Station, { top: number; height: number }>;
  let vh = 1, narrow = false, ratio = 1, quality = 1, tall = 1;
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
    for (const m of models) m.landing.uniforms.uPixel.value = (2 * Math.tan(THREE.MathUtils.degToRad(13))) / (h * ratio);
    dandelion.uniforms.uPixel.value = wind.uniforms.uPixel.value = (2 * Math.tan(THREE.MathUtils.degToRad(15))) / (h * ratio);
    contact?.resize(w, h);
    wish.uniforms.uSize.value = Math.max(4, Math.min(w * (narrow ? 1.35 : 1), h * 1.1) * ratio * 0.0072);
    cheer.uniforms.uSize.value = h * ratio * 0.016;
    swarm.uniforms.uSize.value = Math.max(6, Math.min(w * 0.8, h) * ratio * 0.0145);
  };

  /** 1 while a section waits below the screen, 0 while it is here, -1 once it has gone above. */
  const shiftOf = (name: Station, y: number) => {
    const { top, height } = at[name];
    return clamp((top - y) / vh, 0, 1) - clamp((y + vh - top - Math.max(height, vh)) / vh, 0, 1);
  };
  const dawnAt = (y: number) => {
    let i = 0;
    while (i < STATIONS.length - 1 && at[STATIONS[i + 1]].top <= y) i++;
    const a = STATIONS[i], b = STATIONS[Math.min(i + 1, STATIONS.length - 1)];
    return mix(DAWN[a], DAWN[b], clamp((y - at[a].top) / Math.max(1, at[b].top - at[a].top), 0, 1));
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
    // Models sit beside words, so they keep to the scroll exactly; the camera and the light may glide after it.
    const now = to ?? window.scrollY;
    y = to ?? y + (now - y) * (1 - Math.exp(-delta * 14));
    const dawn = dawnAt(y);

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
      if (Math.abs(m.shift) < 0.5) key.target.position.copy(m.group.position);
    }

    cheer.uniforms.uAge.value += delta / 2.6;
    cheer.mesh.visible = !still && busy && cheer.uniforms.uAge.value < 1;

    // The field: the first dandelion at night, a fresh one in the morning.
    const left = at.hero.height ? (y - at.hero.top) / at.hero.height : 0, morning = 1 - shiftOf("contact", y);
    const open = !busy && (left < 1.7 || morning > 0.02);
    flower.visible = meadow.group.visible = open;
    if (open) {
      const day = morning > 0.02;
      const x = narrow ? (day ? 0.42 : 0.18) : field.aspect * (day ? 0.92 : 0.8);
      const rise = day ? (1 - Math.min(morning, 1)) * 3.2 : still ? left * 3.4 : ease(left, 1.2, 1.7) * 5;
      // Scrolling flies the camera into the head, and out the other side as it comes apart.
      const dive = day || still ? 0 : ease(left, 0.03, 1.35);
      field.position.set(dive * x, rise + dive * dive * (narrow ? 1.75 : 1.12), 6.6 - dive * 7.6);
      if (day && breath >= 0 && !still) {
        breath += delta;
        blow = Math.min(1.1, breath * 0.2);
        // Once the last seed is out of sight they come together again, ready for the next need.
        if (breath > WISH) { breath = -1; blow = gathered = 0; }
      }
      if (day && signals.blown && still) blow = 1.1;
      dandelion.uniforms.uRelease.value = day ? blow : still ? 0 : ease(left, 0.5, 1.6);
      dandelion.uniforms.uTime.value = meadow.uTime.value = time;
      dandelion.uniforms.uShade.value.lerpColors(nightShade, dayShade, dawn);
      meadow.uDawn.value = dawn;
      meadow.flowers.visible = day;
      dandelion.group.position.set(x, narrow ? (day ? -0.62 : 0.62) : day ? 0.05 : 0.34, 0);
      dandelion.group.rotation.set(0.1, 0.3, -0.1);
      dandelion.group.scale.setScalar(narrow ? (day ? 0.42 : 0.72) : day ? 0.8 : 1.12);
      dandelion.stem.scale.x = narrow ? -1 : 1; // lean away from the words
      field.updateMatrixWorld();
      ray.set(pointer.x, pointer.y, 0.5).unproject(field).sub(field.position).normalize();
      ray.multiplyScalar(-(field.position.z - 0.5) / ray.z).add(field.position);
      dandelion.group.worldToLocal(ray);
      // A slow hand parts the seeds; a quick one, or a tap, knocks them loose.
      push.copy(ray).sub(last).divideScalar(Math.max(delta, 0.008)).clampLength(0, 14);
      if (!still && last.x < 50 && push.length() > 2.5) dandelion.stir(ray, push.multiplyScalar(0.2), 0, 0.55);
      if (!still && tapped) dandelion.stir(ray, push.set(0, 0, 0), 3.4, 0.95);
      last.copy(ray);
      tapped = false;
      dandelion.settle(Math.min(delta, 0.034));
      seen.lerp(ray, 0.12);
      dandelion.uniforms.uPointer.value.copy(seen);
      gathered = Math.min(1, gathered + delta / 3.4);
      dandelion.uniforms.uGather.value = gathered;
      key.target.position.set(0, 0, 0);
      sky.uniforms.uLift.value = (narrow && !day ? 0.13 : 0) - rise * 0.16;
      sky.uniforms.uHills.value = 1;
    } else {
      // Between the fields the horizon lies below the screen: read from the scroll, so a jump lands under the same sky.
      sky.uniforms.uHills.value = 0;
      sky.uniforms.uLift.value = -0.8 * clamp(models[0].shift, 0, 1) - 0.51 * clamp(-models[2].shift, 0, 1);
    }

    // Light: low and warm at night, high and clear by morning.
    key.color.lerpColors(nightKey, dayKey, dawn);
    if (busy) key.position.set(7.5 - dawn * 12, 6.2 + dawn * 1.5, 5.2 + dawn * 2).add(key.target.position);
    else key.position.set(4, 1.4 + dawn * 4, dawn > 0.5 ? 5 : -6);
    key.intensity = busy ? 2.9 : 3.4 - dawn;
    fill.intensity = busy ? 1.75 + dawn * 0.7 : 1.1 + dawn;
    sky.uniforms.uDawn.value = wind.uniforms.uDawn.value = dawn;
    sky.uniforms.uTime.value = wind.uniforms.uTime.value = time;
    sky.uniforms.uSun.value.set(busy ? 0.8 : 0.74, busy ? 0.34 : 0.3);

    wish.uniforms.uAge.value += delta;
    wish.mesh.visible = open && morning > 0.3 && wish.uniforms.uAge.value < WISH;
    if (wish.mesh.visible) {
      // In front of the bare stem: over the flower on wide screens, under the form on phones.
      const half = 5 * Math.tan(THREE.MathUtils.degToRad(15));
      const size = narrow ? half * field.aspect * 0.88 : Math.min(half * field.aspect * 0.42, half * 1.05);
      wish.mesh.scale.setScalar(size);
      wish.mesh.position.set(narrow ? 0 : half * field.aspect * 0.53, half * (narrow ? -0.34 : 0.3), -5).add(field.position);
      wish.mesh.updateMatrixWorld();
      wish.mesh.worldToLocal(wish.uniforms.uHead.value.copy(dandelion.group.position));
    }

    // While the words about people are held on screen, the seeds draw each of them in turn.
    const told = (now - at.wind.top) / Math.max(1, at.wind.height - vh);
    const form = still ? 0 : ease(told, -0.42, 0.04) + ease(told, 0.28, 0.42) + ease(told, 0.58, 0.72) + ease(told, 0.9, 1.02);
    swarm.mesh.visible = form > 0 && form < 4 && !busy;
    if (swarm.mesh.visible) {
      const half = 6 * Math.tan(THREE.MathUtils.degToRad(15));
      swarm.mesh.position.copy(field.position).add(push.set(narrow ? 0 : half * field.aspect * 0.5, narrow ? half * 0.36 : -0.04, -6));
      swarm.mesh.scale.setScalar(narrow ? half * field.aspect * 0.8 : Math.min(half * 0.72, half * field.aspect * 0.42));
      swarm.uniforms.uForm.value = form;
      swarm.uniforms.uTime.value = time;
    }
    const step = form > 0.5 && form < 3.9 ? String(Math.round(form)) : "";
    if (root.dataset.step !== step) root.dataset.step = step;

    // Loose seeds carry the eye between scenes and settle once a scene has arrived.
    const flight = ease(left, 0.9, 1.6) * ease(models[0].shift, 0.05, 0.8);
    const between = Math.max(0, ...models.map((m) => (m.shift > 0 && m.shift < 1 ? Math.sin(m.shift * Math.PI) : 0))) * 0.5;
    const gust = blow > 0.2 && morning > 0.5 ? Math.sin(clamp((blow - 0.2) / 0.9, 0, 1) * Math.PI) * 0.5 : 0;
    wind.uniforms.uAmount.value = still ? 0 : Math.max(flight * (form > 0 && form < 4 ? 0.14 : 1), between, gust);
    wind.uniforms.uTravel.value = y / vh * 0.4 + (morning > 0.5 ? blow : 0);
    wind.mesh.visible = wind.uniforms.uAmount.value > 0.01;

    const camera = busy ? table : field;
    if (busy) contact?.prepare();
    // Only the models cast, but the map must exist from the first frame: without it every lit material fails to draw.
    renderer.shadowMap.needsUpdate = busy || !key.shadow.map;
    renderer.clear();
    renderer.render(back, camera);
    if (busy || open) renderer.render(scene, camera);
    if (busy) contact?.draw();
    if (wind.mesh.visible || swarm.mesh.visible || wish.mesh.visible || busy) renderer.render(front, camera);
    if (!still && to === undefined) pace(timer.getDelta());
  };

  // When only clouds move, ten frames a second look the same as sixty.
  let touched = performance.now(), ticks = 0;
  const wake = () => { touched = performance.now(); };
  const tick = () => {
    if (!busy && !flower.visible && !swarm.mesh.visible && performance.now() - touched > 1500 && ++ticks % 6) return;
    frame();
  };

  // Below about 50 frames a second, spend less: fewer pixels, then no contact shading, then fewer still.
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
    if (contact && quality < 1) { contact.dispose(); contact = null; } else quality *= 0.8;
    layout();
  };

  let queued = 0;
  const draw = () => { if (!queued) queued = requestAnimationFrame(() => { queued = 0; frame(); }); };
  const refresh = () => { layout(); frame(); };
  const watch = () => renderer.setAnimationLoop(still || document.hidden ? null : tick);
  const move = (e: PointerEvent) => {
    wake();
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
    wake();
  };
  const right = models.map(() => "");
  let breaths = signals.blown;
  const signalled = () => {
    wake();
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
  window.addEventListener("scroll", still ? draw : wake, { passive: true });
  document.addEventListener("visibilitychange", watch);
  canvas.addEventListener("webglcontextlost", lost);
  layout();
  signalled();
  frame();
  watch();

  // Get every model ready while the visitor is still on the first screen: shaders in the background,
  // then one unseen drawing each. Otherwise each scene freezes the page as it scrolls in.
  let gone = false;
  const pause = () => new Promise((next) => setTimeout(next, 60));
  const warm = async () => {
    await Promise.all([scene, front].map((part) => renderer.compileAsync(part, table)));
    for (const m of models) {
      // Not during the opening, unless the visitor is already on the way down.
      do { await pause(); if (gone) return; } while (gathered < 1 && window.scrollY < 40);
      frame(at[m.name].top);
      frame(window.scrollY); // same task, so the other drawing never reaches the screen
    }
  };
  void warm();

  return {
    info: () => ({ ...renderer.info.render, quality, ao: !!contact }),
    dispose() {
      gone = true;
      renderer.setAnimationLoop(null);
      cancelAnimationFrame(queued);
      sizes.disconnect();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", tap);
      window.removeEventListener("journey:signal", signalled);
      window.removeEventListener("scroll", still ? draw : wake);
      document.removeEventListener("visibilitychange", watch);
      canvas.removeEventListener("webglcontextlost", lost);
      for (const part of [back, scene, front]) part.traverse((o) => {
        const mesh = o as THREE.Mesh;
        mesh.geometry?.dispose();
        for (const material of [mesh.material].flat()) {
          if (!material) continue;
          const { map, bumpMap } = material as THREE.MeshStandardMaterial;
          map?.dispose();
          bumpMap?.dispose();
          material.dispose();
        }
      });
      contact?.dispose();
      key.dispose();
      renderer.dispose();
      // three keeps one shared texture that holds on to every renderer, so let the context go by hand.
      renderer.forceContextLoss();
    },
  };
}
