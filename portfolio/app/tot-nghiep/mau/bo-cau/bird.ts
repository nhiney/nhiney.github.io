import { CatmullRomCurve3, DoubleSide, Group, Mesh, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, SRGBColorSpace, TextureLoader, Vector2, Vector3, Vector4, WebGLRenderer } from "three";

// A painted dove cut into sheets that bend in depth round the line where they join the body, so a wing really comes
// towards you and goes away again. It crosses far away, circles out of sight and swoops in from the left.

export const PICTURE = { w: 800, h: 830 };
const FOV = 32;

type Pair = [number, number];
type Box = [number, number, number, number];
/** Pixels of the painting. `down` is which way the sheet leans on the downstroke: 1 towards the viewer, -1 away. */
type Sheet = { name: string; box: Box; hinge?: Pair; out?: Pair; reach?: number; role?: "near" | "far" | "tail" | "feet" | "sprig" | "bill"; down?: number; turn?: number };
const CENTRE: Pair = [410, 435];
const BEAK: Pair = [604, 428];
/** Belly and head: x, y, and radii. */
const BELLY: Box = [430, 490, 150, 120];
const SKULL: Box = [555, 390, 58, 55];
/** Back to front. */
const SHEETS: Sheet[] = [
  { name: "canhxa", box: [363, 18, 732, 411], hinge: [485, 365], out: [0.68, -0.733], reach: 415, role: "far", down: -1, turn: 0.72 },
  { name: "duoi", box: [43, 481, 382, 722], hinge: [310, 565], out: [-0.86, 0.51], reach: 270, role: "tail" },
  { name: "hoa", box: [271, 626, 550, 771], hinge: [385, 646], role: "sprig" },
  { name: "chan-xa", box: [385, 577, 434, 649], hinge: [400, 580], role: "feet" },
  { name: "chan-gan", box: [311, 591, 360, 663], hinge: [326, 594], role: "feet" },
  { name: "than", box: [283, 348, 611, 632] },
  { name: "canhgan", box: [18, 27, 433, 495], hinge: [398, 440], out: [-0.75, -0.661], reach: 535, role: "near", down: 1, turn: -0.8 },
  { name: "mo", box: [570, 390, 611, 446], role: "bill" },
];
const LETTER = { w: 216, h: 160 };
const HANG = 0.62; // how steeply the envelope hangs from the corner in the beak

const vertex = /* glsl */ `
uniform vec4 box, belly, skull;   // box: left, top, right, bottom in the painting
uniform vec2 centre, hinge, outward, head;
uniform float reach, curl, tip, sweep, swing, fold, fan, follow;
varying vec2 vUv;
varying float vShade;
float dome(vec2 p, vec4 e) { vec2 d = (p - e.xy) / e.zw; return 0.55 * min(e.z, e.w) * sqrt(max(0.0, 1.0 - dot(d, d))); }
void main() {
  vUv = uv;
  vec2 p = mix(box.xw, box.zy, uv);
  float z = max(dome(p, belly), dome(p, skull));
  float held = max(follow, 1.0 - smoothstep(0.9, 2.4, length((p - skull.xy) / skull.zw)));
  float s = dot(p - hinge, outward);
  vShade = 0.0;
  if (reach > 0.0 && s > 0.0) {
    held = 0.0;
    // Walk out along the sheet, turning a little more at every step.
    vec2 along = p - hinge - outward * s;
    float flat_ = 0.0, lift = 0.0, angle = 0.0;
    float ds = s / 18.0;
    for (int i = 0; i < 18; i++) {
      float t = (float(i) + 0.5) * ds / reach;
      angle = curl * smoothstep(0.0, 0.5, t) + tip * t * t;
      flat_ += cos(angle) * ds;
      lift += sin(angle) * ds;
    }
    float u = s / reach;
    // Going up the wing closes: shorter as a whole, and folded back at the wrist.
    flat_ *= 1.0 - 0.14 * abs(fold) * smoothstep(0.0, 0.5, u);
    float past = flat_ - reach * 0.42;
    float wrist = 0.5 * (past + sqrt(past * past + reach * reach * 0.06)) * smoothstep(0.0, 0.4, u); // a round joint, not a crease
    vec2 across = vec2(-outward.y, outward.x);
    vec2 q = along * (1.0 + fan * smoothstep(0.0, 0.7, u)) + outward * (flat_ - wrist * (1.0 - cos(fold * 0.6))) + across * wrist * sin(fold * 0.6);
    float a = sweep * smoothstep(0.0, 0.5, u);
    p = hinge + mat2(cos(a), sin(a), -sin(a), cos(a)) * q;
    z = z * smoothstep(1.0, 0.0, u * 3.0) + lift;
    vShade = sin(angle);
  }
  if (swing != 0.0) p = hinge + mat2(cos(swing), sin(swing), -sin(swing), cos(swing)) * (p - hinge);
  p += head * held;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p.x - centre.x, centre.y - p.y, z, 1.0);
}`;
const letterVertex = /* glsl */ `
uniform float time, wind, bend;
varying vec2 vUv;
varying float vShade;
void main() {
  vUv = uv;
  // Held by its top left corner: down is how far along the diagonal, and the paper is free at the far end.
  vec2 p = vec2(uv.x * ${LETTER.w}.0, (uv.y - 1.0) * ${LETTER.h}.0);
  float down = length(p) / ${Math.hypot(LETTER.w, LETTER.h).toFixed(1)};
  float wave = down * 5.0 - time * 6.0 + uv.x * 1.5;
  float ripple = wind * down * sin(wave);
  float z = ripple * 9.0 + bend * down * down * 60.0;
  vShade = 0.55 * wind * down * cos(wave) + bend * down;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, z, 1.0);
}`;
const fragment = /* glsl */ `
uniform sampler2D map;
varying vec2 vUv;
varying float vShade;
void main() {
  vec4 c = texture2D(map, vUv);
  // Turned away from the light it goes a little grey.
  c.rgb *= 1.0 - 0.17 * max(0.0, -vShade) - 0.07 * max(0.0, vShade);
  gl_FragColor = c;
  #include <colorspace_fragment>
}`;

/** x and y as parts of the screen from its middle, z the size it looks (1 is at rest). */
const path = (points: [number, number, number][]) => new CatmullRomCurve3(points.map(([x, y, k]) => new Vector3(x, y, Math.log(k))), false, "centripetal");
/** The far side of the circle, right to left. */
const FAR = path([[0.6, 0.15, 0.17], [0.36, 0.24, 0.18], [0.02, 0.27, 0.2], [-0.34, 0.2, 0.25], [-0.66, 0.11, 0.34]]);
/** The near side: down in a long swoop, then up to a stop. */
const NEAR = path([[-0.68, 0.12, 0.4], [-0.46, 0.05, 0.52], [-0.24, -0.09, 0.7], [-0.07, -0.1, 0.92], [0.01, -0.02, 1.04], [0, 0, 1]]);

export type Pose = {
  /** -1 to 0 is the far side of the circle, 0 to 1 the near side; 1 is hovering in front of you. */
  flown: number;
  /** Wing beats a second, and how far they go. */
  rate: number;
  beat: number;
  /** 1 holds the wings out and sails. */
  glide: number;
  yaw: number;
  pitch: number;
  roll: number;
  /** The tail opens like a fan to brake. */
  fan: number;
  /** 0 is in front of you, 1 has flown off over the top right corner. */
  leave: number;
  /** The letter is in the beak. */
  holds: boolean;
};
/** Where the letter is on the screen: its middle and width in CSS pixels, its tilt in degrees. */
export type LetterAt = { x: number; y: number; width: number; tilt: number };
export type Bird = { ready: Promise<unknown>; draw: (pose: Pose, dt: number) => void; letterAt: () => LetterAt; resize: () => void; dispose: () => void };

/** Throws where there is no WebGL. */
export function createBird(canvas: HTMLCanvasElement, art: (name: string) => string): Bird {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setClearColor(0xffffff, 0);
  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 10, 100000);

  const loader = new TextureLoader();
  const paint = (material: ShaderMaterial, name: string) => loader.loadAsync(art(name)).then((map) => {
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = renderer.capabilities.getMaxAnisotropy();
    renderer.initTexture(map);
    material.uniforms.map.value = map;
  });
  const loads: Promise<unknown>[] = [];
  const grid = new PlaneGeometry(1, 1, 72, 72);
  const materials: ShaderMaterial[] = [];
  const add = (parent: Group, vertexShader: string, uniforms: ShaderMaterial["uniforms"], name: string, order: number) => {
    const material = new ShaderMaterial({ vertexShader, fragmentShader: fragment, transparent: true, depthTest: false, side: DoubleSide, uniforms: { map: { value: null }, ...uniforms } });
    materials.push(material);
    loads.push(paint(material, name));
    const mesh = new Mesh(grid, material);
    mesh.renderOrder = order;
    mesh.frustumCulled = false; // the shader moves it, three only knows the flat plane
    parent.add(mesh);
    return material.uniforms;
  };

  const bird = new Group();
  scene.add(bird);
  const sheets = SHEETS.map((sheet, i) => ({
    ...sheet,
    u: add(bird, vertex, {
      box: { value: new Vector4(...sheet.box) },
      belly: { value: new Vector4(...BELLY) },
      skull: { value: new Vector4(...SKULL) },
      centre: { value: new Vector2(...CENTRE) },
      hinge: { value: new Vector2(...(sheet.hinge ?? [0, 0])) },
      outward: { value: new Vector2(...(sheet.out ?? [0, 0])) },
      head: { value: new Vector2() },
      reach: { value: sheet.reach ?? 0 },
      follow: { value: sheet.role === "bill" ? 1 : 0 },
      curl: { value: 0 }, tip: { value: 0 }, sweep: { value: 0 }, swing: { value: 0 }, fold: { value: 0 }, fan: { value: 0 },
    }, `truoc-${sheet.name}`, sheet.role === "bill" ? 50 : i),
  }));
  const letterGroup = new Group();
  scene.add(letterGroup);
  const letter = add(letterGroup, letterVertex, { time: { value: 0 }, wind: { value: 0 }, bend: { value: 0 } }, "thu", 40);

  let width = 1, height = 1, far = 1, size = 1, aside = 0, lift = 0;
  const resize = () => {
    width = canvas.clientWidth || 1;
    height = canvas.clientHeight || 1;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(width, height, false);
    far = height / 2 / Math.tan((FOV * Math.PI) / 360); // at this distance one unit is one CSS pixel
    camera.position.z = far;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    // On a phone the open wing needs room on the left; on its side, the bird sits below the buttons.
    const upright = width < height;
    aside = upright ? width * 0.02 : 0;
    lift = upright ? 0.07 : height < 480 ? -0.03 : 0.1;
    size = Math.min((width * (upright ? 0.79 : 0.84)) / PICTURE.w, (height * 0.64) / PICTURE.h, 1);
  };
  resize();

  const at = new Vector3(), way = new Vector3();
  let phase = 0, clock = 0, hang = 0, speed = 0, lastX = 0;
  const draw = (pose: Pose, dt: number) => {
    clock += dt;
    phase += dt * pose.rate * Math.PI * 2;
    // One beat, as pigeons do it: the wing sweeps down open and wide, closes at the wrist on the way up, and opens again
    // before the next. The shoulder leads and the tip follows late. 1 is right down, -1 right up.
    const sail = pose.glide;
    const beat = (late: number) => Math.sin(phase - late - 0.18 * Math.cos(phase - late)) * (1 - sail) + 0.12 * sail;
    const b = pose.beat;
    const stroke = beat(0);
    const late = beat(1.05);
    const bend = (0.5 * late - 0.16 * late * late) * b; // quills give way going up and stay stiff pushing down
    const rising = Math.max(0, -Math.cos(phase - 0.25));
    const fold = rising * rising * (3 - 2 * rising) * b * (1 - sail);
    // Pushing air down lifts the body, a little after the push; the head stays level so the bird can see.
    const bob = -Math.cos(phase - 0.2) * 14 * b * (1 - sail);

    const away = pose.flown < 0;
    const leg = away ? FAR : NEAR;
    const along = away ? pose.flown + 1 : pose.flown;
    leg.getPoint(along, at);
    leg.getTangent(along, way);
    // It points where it is going, and lets go of that as it comes to a stop.
    const climb = Math.atan2(way.y * height, Math.abs(way.x) * width) * 0.75 * (away ? 1 : Math.max(0, 1 - along * 1.25));
    const flip = away ? -1 : 1;
    const k = Math.exp(at.z);
    const x = at.x * width + aside + Math.sin(clock * 0.9) * 5 + pose.leave * width * 1.15;
    const y = at.y * height + height * lift + bob * size + Math.sin(clock * 1.3) * 4 + pose.leave * pose.leave * height * 0.75;
    const z = far * (1 - 1 / k);

    bird.position.set((x * (far - z)) / far, (y * (far - z)) / far, z);
    bird.rotation.set(pose.pitch, pose.yaw * flip, (pose.roll + climb) * flip);
    bird.scale.set(size * flip, size, size);
    const held = bob * 0.75; // the painting counts downwards, so this takes the bob back out
    for (const { role, down = 0, turn = 0, u } of sheets) {
      u.head.value.y = held;
      if (role === "near" || role === "far") {
        u.curl.value = down * (0.42 + stroke * 0.6) * b;
        u.tip.value = down * bend;
        u.sweep.value = turn * (0.35 + stroke * 0.65) * b;
        u.fold.value = fold * (role === "near" ? 0.55 : -0.55);
      } else if (role === "tail") {
        u.curl.value = -0.08 + beat(1.6) * 0.16 * b;
        u.tip.value = beat(2.2) * 0.16 * b;
        u.fan.value = pose.fan;
      } else if (role === "feet") u.swing.value = beat(1.2) * 0.05 * b;
      else if (role === "sprig") u.swing.value = beat(1.2) * 0.05 * b + hang * 0.35 + 0.035 * Math.sin(clock * 2.1);
    }
    bird.updateMatrixWorld();
    letterGroup.visible = pose.holds;
    letterGroup.position.set(BEAK[0] - CENTRE[0], CENTRE[1] - BEAK[1] - held, 11).applyMatrix4(bird.matrixWorld);

    // The letter hangs from the beak like a pendulum, so it trails behind the flight and settles after it.
    const step = Math.min(dt, 1 / 30);
    const pushed = step ? Math.max(-2, Math.min(2, (x * k - lastX) / step / width)) * flip : 0;
    lastX = x * k;
    speed += (-34 * hang - 3.2 * speed - pushed * 4 - stroke * 4.5 * b + Math.sin(clock * 2.6) * 2.4) * step;
    hang += speed * step;
    letterGroup.rotation.set(0.06 * Math.sin(clock * 1.7), Math.sin(clock * 1.35) * 0.3 * Math.min(1, pose.rate) + pose.yaw, Math.max(-0.7, Math.min(0.7, hang)) - HANG, "ZYX");
    letterGroup.rotation.z *= flip;
    letterGroup.scale.set(size * flip, size, size);
    letter.wind.value = pose.rate ? 0.5 + 0.4 * b : 0;
    letter.bend.value = pose.rate ? Math.sin(clock * 1.7 - 0.8) * 0.3 : 0.1;
    letter.time.value = clock;
    renderer.render(scene, camera);
  };

  const letterAt = () => {
    letterGroup.updateMatrixWorld();
    const { left, top } = canvas.getBoundingClientRect();
    const spot = (x: number, y: number) => {
      at.set(x, y, 0).applyMatrix4(letterGroup.matrixWorld);
      const k = far / (far - at.z);
      return [left + width / 2 + at.x * k, top + height / 2 - at.y * k];
    };
    const [x, y] = spot(LETTER.w / 2, -LETTER.h / 2);
    const [x2, y2] = spot(LETTER.w, -LETTER.h / 2);
    return { x, y, width: LETTER.w * size, tilt: (Math.atan2(y2 - y, x2 - x) * 180) / Math.PI };
  };

  return {
    letterAt,
    ready: Promise.all(loads),
    draw,
    resize,
    dispose: () => {
      grid.dispose();
      materials.forEach((m) => { m.uniforms.map.value?.dispose(); m.dispose(); });
      renderer.dispose();
    },
  };
}
