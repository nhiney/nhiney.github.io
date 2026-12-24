import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { mulberry32 } from "../sceneShapes";
import { FLOWER, INK, box, canvasTexture, fuse, print, rib, workshop, type World } from "./craft";
import { signals } from "./signals";

// A tabletop harbour. The signal only warns: there is no barrier on purpose,
// because Smart-Logi flags a shipment and waits for a person, it never blocks one.

const L = 1.24, H = 0.5, W = 0.48;
function containerGeometry() {
  const parts: THREE.BufferGeometry[] = [box(L - 0.03, H - 0.03, W - 0.03)];
  for (let i = 0; i < 17; i++) {
    const x = -L / 2 + 0.085 + i * ((L - 0.17) / 16);
    for (const s of [-1, 1]) parts.push(rib(0.034, H - 0.09, 0.018, x, 0, s * (W / 2 - 0.011)));
    parts.push(rib(0.03, 0.012, W - 0.08, x, H / 2 - 0.012, 0));
  }
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      parts.push(box(0.045, H, 0.045, x * (L / 2 - 0.022), 0, z * (W / 2 - 0.022)));
      parts.push(rib(0.014, H - 0.1, 0.014, x * (L / 2 - 0.004), 0, z * 0.07), rib(0.014, H - 0.1, 0.014, x * (L / 2 - 0.004), 0, z * 0.16));
      parts.push(box(L, 0.04, 0.04, 0, x * (H / 2 - 0.02), z * (W / 2 - 0.02)));
    }
    for (const y of [-1, 1]) parts.push(box(0.04, 0.04, W, x * (L / 2 - 0.02), y * (H / 2 - 0.02), 0));
  }
  return mergeGeometries(parts);
}

const paperTexture = (title: string, kind: number, font: string) => canvasTexture(512, 704, (g) => {
  g.fillStyle = "#fbfcff";
  g.fillRect(0, 0, 512, 704);
  g.fillStyle = INK;
  g.font = `600 ${title.length > 13 ? 66 : 74}px ${font}`;
  const words = title.split(" ");
  const cut = title.length > 9 ? Math.ceil(words.length / 2) : words.length;
  g.fillText(words.slice(0, cut).join(" "), 44, 108);
  g.fillText(words.slice(cut).join(" "), 44, 184);
  g.fillStyle = "#5B7DB1";
  g.fillRect(44, 226, 424, 6);
  const r = mulberry32(kind + 2);
  for (let i = 0; i < 9; i++) {
    const y = 276 + i * 44, w = 60 + r() * 60;
    g.fillStyle = "#b9c8de";
    g.fillRect(44, y, 90 + r() * 130, 13);
    g.fillStyle = "#8ca4c8";
    g.fillRect(468 - w, y, w, 13);
  }
});

export function createHarbour(papers: [string, string, string], font: string): World {
  const group = new THREE.Group();
  const { paint, add } = workshop(group);

  const pale = paint("#dfe8f3"), night = paint("#2c4474"), stone = paint("#c3cfde"), wood = paint("#c7a27a"), leaf = paint("#2F6B4F");

  // Base: a wooden tray with the water let into it and a stone quay on the right.
  add(box(8.6, 0.34, 6.2, 0, -0.33, 0, 0.05), wood);
  add(box(5.6, 0.36, 5.8, 1.3, -0.02, 0, 0.03), stone);
  const water = new THREE.PlaneGeometry(2.72, 5.8, 26, 52).rotateX(-Math.PI / 2);
  const wp = water.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < wp.count; i++) {
    const x = wp.getX(i), z = wp.getZ(i);
    wp.setY(i, Math.sin(x * 5 + z * 2.2) * 0.018 + Math.sin(z * 6.5 - x * 2) * 0.016 + Math.sin(x * 11 + z * 9) * 0.006);
  }
  const flatWater = water.toNonIndexed();
  flatWater.computeVertexNormals();
  // Flat shading reads its normals off the surface, so moving the points is enough to make the light run over the waves.
  const swell = { value: 0 }, sea = new THREE.MeshStandardMaterial({ color: "#3a639c", roughness: 0.42, flatShading: true });
  sea.onBeforeCompile = (shader) => {
    shader.uniforms.uSwell = swell;
    shader.vertexShader = shader.vertexShader.replace("void main() {", "uniform float uSwell;\nvoid main() {").replace(
      "#include <begin_vertex>",
      "#include <begin_vertex>\ntransformed.y += sin(position.x * 4.0 + position.z * 1.7 + uSwell * 1.3) * 0.022 + sin(position.z * 5.0 - uSwell * 1.7) * 0.014;",
    );
  };
  add(flatWater, sea).position.set(-2.86, -0.06, 0);
  // Quay edge, bollards and road markings.
  add(box(0.12, 0.08, 5.8, -1.46, 0.19, 0), night);
  for (let i = 0; i < 6; i++) add(new THREE.CylinderGeometry(0.05, 0.062, 0.13, 16).translate(-1.27, 0.23, -2.4 + i * 0.95), night);
  for (let i = 0; i < 7; i++) add(box(0.36, 0.006, 0.045, -0.85 + i * 0.72, 0.163, 0.98, 0.002), pale);

  // Container yard.
  const spots: [number, number, number, string][] = [
    [0.55, 0, -2.2, "#33598f"], [1.87, 0, -2.2, "#dbe5f1"], [3.19, 0, -2.2, "#2F6B4F"],
    [0.55, 1, -2.2, "#dbe5f1"], [1.87, 1, -2.2, "#33598f"], [3.19, 1, -2.2, "#8fabd0"], [1.9, 2, -2.2, "#a4604b"], [3.19, 2, -2.2, "#33598f"],
    [0.55, 0, -1.62, "#a4604b"], [1.87, 0, -1.62, "#2F6B4F"], [3.19, 0, -1.62, "#33598f"], [3.17, 1, -1.62, "#dbe5f1"],
    [1.87, 0, -1.04, "#8fabd0"], [3.19, 0, -1.04, "#a4604b"],
  ];
  const cg = containerGeometry();
  const yard = new THREE.InstancedMesh(cg, paint("#ffffff"), spots.length + 5);
  yard.castShadow = yard.receiveShadow = true;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), r = mulberry32(3);
  const put = (i: number, x: number, y: number, z: number, turn: number, color: string) => {
    yard.setMatrixAt(i, m.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(0, turn, 0)), one));
    yard.setColorAt(i, new THREE.Color(color));
  };
  spots.forEach(([x, level, z, color], i) => put(i, x + (r() - 0.5) * 0.03, 0.16 + H / 2 + level * (H + 0.006), z, (r() - 0.5) * 0.02, color));

  // Ship alongside the quay.
  const ship = new THREE.Group();
  const hull = new THREE.Shape();
  hull.moveTo(-0.52, -2.0);
  hull.lineTo(0.52, -2.0);
  hull.lineTo(0.52, 1.1);
  hull.quadraticCurveTo(0.46, 1.95, 0, 2.35);
  hull.quadraticCurveTo(-0.46, 1.95, -0.52, 1.1);
  const extrude = (depth: number, bevel: number) => new THREE.ExtrudeGeometry(hull, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 20 }).rotateX(-Math.PI / 2);
  add(extrude(0.2, 0.02), paint("#a4604b"), ship).position.y = -0.08;
  add(extrude(0.34, 0.03), night, ship).position.y = 0.14;
  add(box(0.92, 0.62, 0.42, 0, 0.82, 1.62, 0.03), pale, ship);
  add(box(1.02, 0.17, 0.46, 0, 1.2, 1.62, 0.03), pale, ship);
  add(box(0.94, 0.09, 0.02, 0, 1.2, 1.38, 0.005), night, ship);
  add(new THREE.CylinderGeometry(0.1, 0.12, 0.36, 20).translate(0.22, 1.42, 1.7), leaf, ship);
  ship.position.set(-2.55, 0, -0.35);
  group.add(ship);
  const n = spots.length;
  put(n, -2.55, 0.76, -1.55, Math.PI / 2 + Math.PI / 2, "#dbe5f1");
  put(n + 1, -2.55, 0.76, -1.02, Math.PI, "#33598f");
  put(n + 2, -2.55, 0.76, -0.49, 0, "#2F6B4F");
  put(n + 3, -2.55, 1.27, -1.02, 0, "#8fabd0");

  // Gantry crane reaching from the quay over the ship, one container on the hook.
  const crane = new THREE.Group();
  const beam = paint("#eef3f9");
  for (const x of [-0.95, 0.35]) for (const z of [-0.62, 0.62]) {
    add(box(0.12, 3.1, 0.12, x, 1.7, z), beam, crane);
    add(box(0.26, 0.16, 0.2, x, 0.24, z), night, crane);
  }
  for (const z of [-0.62, 0.62]) {
    add(box(1.42, 0.11, 0.1, -0.3, 1.5, z), beam, crane);
    add(box(4.1, 0.15, 0.12, -1.0, 3.24, z), beam, crane);
    const brace = add(box(0.07, 1.95, 0.07, 0, 0, 0), beam, crane);
    brace.position.set(-0.3, 2.36, z);
    brace.rotation.z = 0.72;
  }
  for (const x of [-3.0, -2.1, -0.95, 0.35, 0.98]) add(box(0.1, 0.1, 1.24, x, 3.24, 0), beam, crane);
  // The trolley runs along the beams; its cables pay out to the container below.
  const trolley = new THREE.Group(), cables = new THREE.Group(), grab = new THREE.Group();
  add(box(0.42, 0.18, 1.4, 0, 3.4, 0), night, trolley);
  for (const x of [-0.13, 0.13]) for (const z of [-0.16, 0.16]) add(new THREE.CylinderGeometry(0.008, 0.008, 1, 6).translate(x, -0.5, z), night, cables);
  cables.position.y = 3.32;
  add(box(0.5, 0.06, 0.4, 0, 0, 0), night, grab);
  trolley.add(cables, grab);
  crane.add(trolley);
  crane.position.set(-0.75, 0, -0.95);
  group.add(crane);
  const hooked = new THREE.Vector3(-2.35, 2.05, -0.95);
  put(n + 4, hooked.x, hooked.y, hooked.z, 0, "#a4604b");
  yard.instanceMatrix.needsUpdate = true;
  group.add(yard);

  // Port gate, with the truck this shipment travels on.
  const gate = new THREE.Group();
  for (const z of [-0.72, 0.72]) add(box(0.17, 1.42, 0.17, 0, 0.87, z), pale, gate);
  add(box(0.62, 0.15, 1.95, 0, 1.63, 0, 0.03), night, gate);
  add(box(0.5, 0.78, 0.44, 0.04, 0.55, -1.0, 0.02), pale, gate);
  add(box(0.52, 0.26, 0.3, 0.04, 0.66, -1.0, 0.01), night, gate);
  gate.position.set(2.85, 0, 0.45);
  group.add(gate);
  const truck = new THREE.Group();
  add(box(1.36, 0.07, 0.42, 0, 0.33, 0), night, truck);
  const load = new THREE.Mesh(cg, paint("#33598f"));
  load.castShadow = load.receiveShadow = true;
  load.position.set(0, 0.62, 0);
  truck.add(load);
  add(box(0.38, 0.5, 0.44, 0.92, 0.53, 0, 0.05), pale, truck);
  add(box(0.03, 0.18, 0.36, 1.105, 0.63, 0, 0.01), night, truck);
  for (const x of [-0.48, -0.26, 0.9]) for (const z of [-0.2, 0.2]) add(new THREE.CylinderGeometry(0.105, 0.105, 0.09, 24).rotateX(Math.PI / 2).translate(x, 0.265, z), night, truck);
  truck.position.set(0.95, 0, 0.45);
  group.add(truck);

  // Signal.
  const mast = new THREE.Group();
  add(new THREE.CylinderGeometry(0.045, 0.055, 1.75, 18).translate(0, 1.0, 0), night, mast);
  add(new THREE.CylinderGeometry(0.17, 0.2, 0.1, 24).translate(0, 0.2, 0), stone, mast);
  add(box(0.34, 0.78, 0.26, 0, 2.1, 0, 0.06), night, mast);
  const lens = (y: number, color: string) => {
    const material = new THREE.MeshStandardMaterial({ color: "#0b1424", emissive: color, emissiveIntensity: 0, roughness: 0.5 });
    const bulb = add(new THREE.SphereGeometry(0.115, 28, 20).scale(1, 1, 0.55).translate(0, y, 0.13), material, mast);
    bulb.castShadow = false;
    add(new THREE.CylinderGeometry(0.14, 0.14, 0.16, 28, 1, true, Math.PI / 2, Math.PI).rotateX(Math.PI / 2).translate(0, y, 0.19), new THREE.MeshStandardMaterial({ color: "#22355c", side: THREE.DoubleSide, roughness: 0.9 }), mast);
    return material;
  };
  const amber = lens(2.29, "#ff9d00"), green = lens(1.92, "#3fbf86");
  const lamp = new THREE.PointLight("#ffc238", 0, 4, 1.8);
  lamp.position.set(0, 2.0, 1.1);
  mast.add(lamp);
  mast.position.set(3.35, 0, 2.2);
  mast.rotation.y = 0.35;
  group.add(mast);

  // The three documents stand on the quay's front edge, as tall as the containers are stacked.
  const sheets = papers.map((title, i) => {
    const holder = new THREE.Group();
    add(box(0.96, 0.1, 0.26, 0, 0.21, 0, 0.02), wood, holder);
    const g = new THREE.PlaneGeometry(0.88, 1.21, 10, 14);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let k = 0; k < p.count; k++) p.setZ(k, Math.pow((p.getY(k) + 0.6) / 1.21, 2) * -0.09 + Math.cos(p.getX(k) * 2.4) * 0.03);
    g.computeVertexNormals();
    const sheet = add(g, print(paperTexture(title, i, font), 0.22), holder);
    sheet.position.set(0, 0.85, 0);
    // An empty wire frame marks the paper that is not there yet.
    const wire = new THREE.Group(), yellow = new THREE.MeshStandardMaterial({ color: FLOWER, roughness: 0.7 });
    for (const [w, h, x, y] of [[0.88, 0.022, 0, 1.45], [0.022, 1.2, -0.43, 0.85], [0.022, 1.2, 0.43, 0.85]] as const) add(box(w, h, 0.022, x, y, 0, 0.008), yellow, wire);
    holder.add(wire);
    holder.scale.setScalar(1.28);
    holder.position.set(-0.6 + i * 1.32, 0, 2.4);
    holder.rotation.y = 0.1 - i * 0.03;
    group.add(holder);
    return { holder, sheet, wire };
  });

  // Papers drop into place and slide forward; the lamp follows the rule.
  const goal = sheets.map(() => ({ y: 0.85, z: 0 }));
  const sync = () => {
    const stage = signals.shipment, clear = stage === "clear";
    amber.emissiveIntensity = clear ? 0.03 : 2.6;
    green.emissiveIntensity = clear ? 1.6 : 0.03;
    lamp.color.set(clear ? "#5fd6a0" : "#ffc238");
    lamp.intensity = 2.4;
    sheets.forEach(({ sheet, wire }, i) => {
      const here = i !== 2 || stage !== "missing";
      if (here && !sheet.visible) sheet.position.y = 2.6;
      sheet.visible = here;
      wire.visible = !here || (i === 1 && (stage === "review" || stage === "open"));
      goal[i].z = i === 1 && stage === "open" ? 0.5 : 0;
    });
  };
  const update = (time: number, delta: number) => {
    const k = 1 - Math.exp(-delta * 7);
    sheets.forEach(({ sheet }, i) => {
      sheet.position.y += (goal[i].y - sheet.position.y) * k;
      sheet.position.z += (goal[i].z - sheet.position.z) * k;
    });
    ship.position.y = Math.sin(time * 0.9) * 0.012;
    swell.value = time;
    // One round trip in 16 seconds: hoist, cross, lower to the quay, and back again.
    const t = (time / 8) % 2, half = t % 1, go = THREE.MathUtils.smoothstep(half, 0.28, 0.72), across = t < 1 ? go : 1 - go;
    const aloft = THREE.MathUtils.smoothstep(half, 0.06, 0.3) * (1 - THREE.MathUtils.smoothstep(half, 0.7, 0.94));
    const deck = across < 0.5 ? 1.83 : 0.16 + H / 2;
    hooked.set(-2.35 + across * 1.3, deck + (2.35 - deck) * aloft, -0.95);
    trolley.position.x = hooked.x - crane.position.x;
    grab.position.y = hooked.y + H / 2 + 0.05;
    cables.scale.y = cables.position.y - grab.position.y;
    yard.setMatrixAt(n + 4, m.compose(hooked, q.identity(), one));
    yard.instanceMatrix.needsUpdate = true;
    // Papers in order: the lorry goes through the gate.
    truck.position.x += ((signals.shipment === "clear" ? 2.62 : 0.95) - truck.position.x) * (1 - Math.exp(-delta * 1.3));
    if (signals.shipment !== "clear") lamp.intensity = 2.1 + Math.sin(time * 2.4) * 0.5;
  };
  sheets[2].sheet.visible = false;
  sync();
  fuse(group);
  return { group, grown: sheets.map((s) => s.holder), sync, update, solved: () => signals.shipment === "clear", cheer: new THREE.Vector3(3.35, 2, 2.4) };
}
