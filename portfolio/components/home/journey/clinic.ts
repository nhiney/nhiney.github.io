import * as THREE from "three";
import { FLOWER, INK, box, canvasTexture, fuse, print, workshop, type World } from "./craft";
import { SLOTS } from "./rules";
import { signals } from "./signals";

// A clinic wall in early sun: every appointment time is a small door.

const COLS = 4, W = 1.18, H = 1.12, GAP = 0.12;

export function createClinic(font: string): World {
  const group = new THREE.Group();
  const { paint, add } = workshop(group);
  const wood = paint("#c7a27a"), wall = paint("#e9f0f8"), pale = paint("#f8fbff"), night = paint("#2c4474"), floor = paint("#b8cbe2"), leaf = paint("#2F6B4F");

  add(box(8.0, 0.34, 5.0, 0, -0.33, 0.3, 0.05), wood);
  add(box(7.6, 0.2, 4.6, 0, -0.08, 0.3, 0.03), floor);
  for (let i = -3; i <= 3; i++) add(box(0.02, 0.012, 4.5, i * 0.95, 0.02, 0.3, 0.004), wall);

  // The wall is a cabinet: a back, a frame, and eight openings.
  const wide = COLS * W + (COLS + 1) * GAP, tall = 2 * H + 3 * GAP;
  const cabinet = new THREE.Group();
  add(box(wide + 0.16, tall + 0.16, 0.1, 0, tall / 2, -0.5, 0.02), wall, cabinet);
  for (let c = 0; c <= COLS; c++) add(box(GAP, tall, 0.55, -wide / 2 + GAP / 2 + c * (W + GAP), tall / 2, -0.24, 0.015), wall, cabinet);
  for (let r = 0; r <= 2; r++) add(box(wide, GAP, 0.55, 0, GAP / 2 + r * (H + GAP), -0.24, 0.015), wall, cabinet);
  add(box(wide + 0.3, 0.12, 0.72, 0, tall + 0.05, -0.22, 0.03), night, cabinet);
  cabinet.position.set(-0.25, 0.03, -0.75);
  group.add(cabinet);

  const doors = SLOTS.map(({ time, kind }, i) => {
    const col = i % COLS, row = 1 - Math.floor(i / COLS);
    const x = -wide / 2 + GAP + col * (W + GAP), y = GAP + row * (H + GAP);
    const hinge = new THREE.Group();
    hinge.position.set(x, y, 0.03);
    const face = canvasTexture(320, 300, (g) => {
      g.fillStyle = kind === "taken" ? "#8fa3bf" : kind === "own" ? FLOWER : "#fbfdff";
      g.fillRect(0, 0, 320, 300);
      g.fillStyle = INK;
      g.font = `600 92px ${font}`;
      g.textAlign = "center";
      g.fillText(time, 160, 180);
      if (kind === "taken") {
        g.fillRect(34, 146, 252, 8);
      }
    });
    add(box(W - 0.03, H - 0.03, 0.06, W / 2, H / 2, 0, 0.02), kind === "taken" ? night : kind === "own" ? wood : pale, hinge);
    const label = add(new THREE.PlaneGeometry(W - 0.12, H - 0.12).translate(W / 2, H / 2, 0.034), print(face, 0.16), hinge);
    label.castShadow = false;
    add(new THREE.SphereGeometry(0.045, 16, 12).translate(W - 0.12, H / 2 - 0.3, 0.07), night, hinge);
    if (kind === "taken") add(box(W + 0.02, 0.1, 0.05, W / 2, 0.2, 0.075, 0.015), night, hinge);
    const light = new THREE.MeshStandardMaterial({ color: "#fff3d2", emissive: "#ffd98a", emissiveIntensity: 0, roughness: 1 });
    const inside = add(new THREE.PlaneGeometry(W - 0.02, H - 0.02).translate(x + W / 2, y + H / 2, -0.44), light, cabinet);
    inside.castShadow = false;
    cabinet.add(hinge);
    return { hinge, light, kind, shake: 0 };
  });

  // A microphone as tall as the wall is what an older patient should notice first.
  const mic = new THREE.Group();
  add(new THREE.CylinderGeometry(0.42, 0.48, 0.12, 40).translate(0, 0.08, 0), night, mic);
  add(new THREE.CylinderGeometry(0.05, 0.05, 0.75, 16).translate(0, 0.5, 0), night, mic);
  add(new THREE.CylinderGeometry(0.2, 0.13, 0.5, 32).translate(0, 1.05, 0), pale, mic);
  add(new THREE.TorusGeometry(0.29, 0.045, 12, 48).rotateX(Math.PI / 2).translate(0, 1.36, 0), new THREE.MeshStandardMaterial({ color: FLOWER, roughness: 0.7 }), mic);
  add(new THREE.SphereGeometry(0.31, 40, 30).scale(1, 1.12, 1).translate(0, 1.6, 0), night, mic);
  const mesh = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.SphereGeometry(0.317, 22, 16).scale(1, 1.12, 1).translate(0, 1.6, 0)), new THREE.LineBasicMaterial({ color: "#c5d6ec", transparent: true, opacity: 0.55 }));
  mic.add(mesh);
  mic.rotation.set(0.05, 0, -0.12);
  mic.position.set(2.75, 0.02, 1.35);
  group.add(mic);
  const waves = [0, 1, 2].map((i) => {
    const material = new THREE.MeshBasicMaterial({ color: "#fff1c4", transparent: true, opacity: 0, depthWrite: false });
    const wave = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.012, 8, 64), material);
    wave.position.set(2.6, 1.62, 1.5);
    wave.userData.offset = i / 3;
    group.add(wave);
    return { wave, material };
  });

  // Waiting bench and a plant, for scale.
  add(box(2.1, 0.12, 0.5, -1.75, 0.5, 1.55, 0.04), wood);
  add(box(2.1, 0.42, 0.09, -1.75, 0.82, 1.32, 0.03), wood);
  for (const x of [-2.6, -0.9]) add(box(0.1, 0.48, 0.42, x, 0.25, 1.55, 0.02), night);
  add(new THREE.CylinderGeometry(0.22, 0.16, 0.34, 28).translate(-3.3, 0.2, 1.4), pale);
  for (let i = 0; i < 9; i++) {
    const blade = add(new THREE.SphereGeometry(0.1, 12, 10).scale(0.5, 3.2, 0.9).translate(0, 0.3, 0), leaf);
    blade.position.set(-3.3, 0.36, 1.4);
    blade.rotation.set(Math.sin(i * 2.4) * 0.6, i, Math.cos(i * 2.4) * 0.6);
  }
  // Out of frame: a window whose bars draw the morning light across the floor and wall.
  const casement = new THREE.Group();
  for (const [w, h, x, y] of [[5.2, 1.6, 0, 4.0], [5.2, 0.7, 0, 0], [0.16, 4, 0, 2], [5.2, 0.14, 0, 1.9], [0.9, 5, -2.8, 2], [0.9, 5, 2.8, 2]]) add(box(w, h, 0.08, x, y, 0, 0.01), wall, casement);
  const unseen = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  casement.traverse((o) => { if (o instanceof THREE.Mesh) o.material = unseen; });
  casement.position.set(-3.6, 1.6, 6.2);
  casement.rotation.y = -0.5;
  group.add(casement);
  group.userData.shadowOnly = [casement];

  let last: number | null = null;
  const cheer = new THREE.Vector3();
  const sync = () => {
    if (signals.slot !== last && signals.slot !== null) doors[signals.slot].shake = 1;
    last = signals.slot;
    if (last !== null) for (let p: THREE.Object3D | null = doors[last].hinge, o = cheer.set(0.4, 0, 0.3); p && p !== group; p = p.parent) o.add(p.position);
  };
  const update = (time: number, delta: number) => {
    const k = 1 - Math.exp(-delta * 6);
    doors.forEach((d, i) => {
      const picked = signals.slot === i;
      d.shake = Math.max(0, d.shake - delta * 2.2);
      // A free door swings open; the other two only rattle.
      const goal = picked && d.kind === "free" ? -1.95 : picked && d.kind === "own" ? -0.16 : 0;
      d.hinge.rotation.y += (goal - d.hinge.rotation.y) * k;
      d.hinge.position.z = 0.03 + (d.kind === "free" ? 0 : Math.sin(d.shake * 32) * d.shake * 0.05);
      d.light.emissiveIntensity += ((picked && d.kind === "free" ? 0.9 : 0) - d.light.emissiveIntensity) * k;
    });
    for (const { wave, material } of waves) {
      const t = (time * 0.7 + wave.userData.offset) % 1;
      wave.scale.setScalar(0.7 + t * 1.5);
      material.opacity += ((signals.speaking ? (1 - t) * 0.8 : 0) - material.opacity) * (1 - Math.exp(-delta * 13));
      wave.visible = material.opacity > 0.01;
    }
  };
  sync();
  fuse(group);
  return { group, grown: doors.map((d) => d.hinge), sync, update, solved: () => signals.slot !== null && doors[signals.slot].kind === "free", cheer };
}
