import * as THREE from "three";
import { FLOWER, INK, box, canvasTexture, fuse, print, workshop, type World } from "./craft";
import { signals } from "./signals";

// The club's week as a running track: seven posts for seven days, and the fund jar in the middle.

/** Rounded-rectangle loop, `t` from 0 to 1. */
const loop = (t: number, half: number, r: number, out = new THREE.Vector3()) => {
  const straight = half * 2, arc = Math.PI * r, total = straight * 2 + arc * 2;
  let d = (((t % 1) + 1) % 1) * total;
  if (d < straight) return out.set(-half + d, 0, r);
  d -= straight;
  if (d < arc) return out.set(half + Math.sin(d / r) * r, 0, Math.cos(d / r) * r);
  d -= arc;
  if (d < straight) return out.set(half - d, 0, -r);
  d -= straight;
  return out.set(-half - Math.sin(d / r) * r, 0, -Math.cos(d / r) * r);
};
const stadium = (half: number, r: number) => {
  const s = new THREE.Shape();
  s.moveTo(-half, -r);
  s.lineTo(half, -r);
  s.absarc(half, 0, r, -Math.PI / 2, Math.PI / 2, false);
  s.lineTo(-half, r);
  s.absarc(-half, 0, r, Math.PI / 2, Math.PI * 1.5, false);
  return s;
};
const slab = (shape: THREE.Shape, depth: number) =>
  new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 40 }).rotateX(-Math.PI / 2);

const HALF = 1.65, INNER = 1.02, OUTER = 2.32, MID = (INNER + OUTER) / 2;

export function createTrack(days: string[], font: string): World {
  const group = new THREE.Group();
  const { paint, add } = workshop(group);
  const wood = paint("#c7a27a"), turf = paint("#4b8a68"), clay = paint("#b0654e"), pale = paint("#eef3f9"), night = paint("#2c4474");

  add(box(8.8, 0.34, 6.0, 0, -0.33, 0, 0.05), wood);
  add(box(8.4, 0.2, 5.6, 0, -0.08, 0, 0.04), turf);
  const ring = stadium(HALF, OUTER);
  ring.holes.push(stadium(HALF, INNER));
  add(slab(ring, 0.05), clay).position.y = 0.03;
  for (const r of [INNER + 0.05, INNER + 0.45, INNER + 0.86, OUTER - 0.05]) {
    const line = new THREE.CatmullRomCurve3(Array.from({ length: 80 }, (_, i) => loop(i / 80, HALF, r)), true);
    add(new THREE.TubeGeometry(line, 160, 0.012, 5, true).scale(1, 0.5, 1), pale).position.y = 0.105;
  }
  // Start line, right in front of the first post.
  add(box(0.07, 0.01, OUTER - INNER - 0.1, -1.55, 0.108, MID, 0.003), pale);

  // Seven posts along the outside; each disc lights when its day counts.
  const posts = days.map((day, i) => {
    const post = new THREE.Group();
    loop(0.02 + i * 0.088, HALF + 0.12, OUTER + 0.2, post.position);
    add(new THREE.CylinderGeometry(0.035, 0.045, 1.0, 14).translate(0, 0.5, 0), night, post);
    add(new THREE.CylinderGeometry(0.12, 0.14, 0.07, 20).translate(0, 0.07, 0), pale, post);
    const face = (on: boolean) => canvasTexture(256, 256, (g) => {
      g.fillStyle = on ? FLOWER : "#d5e0ef";
      g.fillRect(0, 0, 256, 256);
      g.fillStyle = INK;
      g.font = `600 ${day.length > 2 ? 92 : 112}px ${font}`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(day, 128, 136);
    });
    add(new THREE.CylinderGeometry(0.33, 0.33, 0.07, 40).rotateX(Math.PI / 2).translate(0, 1.22, 0), night, post);
    const label = add(new THREE.CircleGeometry(0.29, 40).translate(0, 1.22, 0.042), print(face(false), 0.12), post);
    label.castShadow = false;
    return { post, material: label.material as THREE.MeshStandardMaterial, on: face(true), off: (label.material as THREE.MeshStandardMaterial).map!, glow: 0 };
  });

  // The jar, open at the top, with four coins already inside and one waiting.
  const jar = new THREE.Group();
  const profile = [[0, 0], [0.5, 0], [0.56, 0.06], [0.56, 0.86], [0.46, 1.0], [0.46, 1.1], [0.5, 1.12]].map(([x, y]) => new THREE.Vector2(x, y));
  const glass = new THREE.MeshStandardMaterial({ color: "#dcecff", roughness: 0.25, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false });
  const body = add(new THREE.LatheGeometry(profile, 48), glass, jar);
  body.castShadow = false;
  add(new THREE.TorusGeometry(0.48, 0.03, 10, 48).rotateX(Math.PI / 2).translate(0, 1.11, 0), pale, jar);
  add(new THREE.CylinderGeometry(0.72, 0.76, 0.1, 40).translate(0, -0.05, 0), wood, jar);
  const gold = paint("#d9a514", 0.55);
  const coin = new THREE.CylinderGeometry(0.2, 0.2, 0.05, 32);
  [[-0.16, 0.05, 0.12, 0.1], [0.2, 0.06, 0.05, -0.12], [-0.02, 0.12, -0.18, 0.16], [0.05, 0.17, 0.1, -0.08]].forEach(([x, y, z, tilt]) => {
    const c = add(coin, gold, jar);
    c.position.set(x, y, z);
    c.rotation.set(tilt, 0, tilt);
  });
  const fine = add(coin, gold, jar);
  jar.position.set(0, 0.14, 0);
  jar.scale.setScalar(1.15);
  group.add(jar);

  // A peg runner who gets as far as the week does.
  const runner = new THREE.Group();
  add(new THREE.CapsuleGeometry(0.12, 0.26, 6, 16).translate(0, 0.32, 0), night, runner);
  add(new THREE.SphereGeometry(0.115, 24, 18).translate(0, 0.72, 0), wood, runner);
  add(new THREE.TorusGeometry(0.113, 0.022, 8, 24).rotateX(Math.PI / 2 - 0.15).translate(0, 0.76, 0), pale, runner);
  group.add(runner);

  let place = 0, height = 2.6, landed = false;
  const ahead = new THREE.Vector3();
  const sync = () => {
    posts.forEach((p, i) => {
      const on = signals.counted[i];
      p.material.map = p.material.emissiveMap = on ? p.on : p.off;
      p.glow = on ? 0.5 : 0.1;
    });
    landed = !signals.pass;
  };
  const update = (time: number, delta: number) => {
    const k = 1 - Math.exp(-delta * 5);
    for (const p of posts) p.material.emissiveIntensity += (p.glow - p.material.emissiveIntensity) * k;
    // Passed weeks keep running laps; otherwise the runner waits by the last counted day.
    const active = signals.counted.filter(Boolean).length;
    // Still frames arrive as one big step: no laps then, straight to the last day.
    const laps = signals.pass && delta < 1;
    place = laps ? place + delta * 0.055 : place + (Math.round(place) + 0.02 + active * 0.088 - place) * (1 - Math.exp(-delta * 2));
    loop(place, HALF, MID, runner.position);
    loop(place + 0.01, HALF, MID, ahead);
    runner.lookAt(group.localToWorld(ahead.setY(0)));
    runner.position.y = 0.1 + Math.abs(Math.sin(time * 9)) * (signals.pass ? 0.07 : 0.012);
    height += ((landed ? 0.24 : 2.2) - height) * (1 - Math.exp(-delta * (landed ? 6 : 3)));
    fine.position.set(-0.05, height, 0.02);
    fine.rotation.set(height > 0.4 ? time * 2 : 0.1, 0, 0.06);
    fine.visible = height < 2.1;
  };
  group.userData.faceCamera = posts.map((p) => p.post);
  posts.forEach((p) => group.add(p.post));
  sync();
  fuse(group, [fine]);
  return { group, grown: posts.map((p) => p.post), sync, update, solved: () => signals.pass, cheer: new THREE.Vector3(0, 1.3, 0) };
}
