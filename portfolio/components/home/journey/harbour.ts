import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { mulberry32 } from "../sceneShapes";
import { AMBER, INK, TINT, box, canvasTexture, finish, halo, instancedEdges, lit, print, workshop, type World } from "./craft";
import { signals } from "./signals";

// A harbour in dark glass. The signal only warns: there is no barrier on purpose,
// because Smart-Logi flags a shipment and waits for a person, it never blocks one.

const L = 1.24, H = 0.5, W = 0.48;
function containerGeometry() {
  const parts: THREE.BufferGeometry[] = [box(L - 0.03, H - 0.03, W - 0.03)];
  for (let i = 0; i < 9; i++) {
    const x = -L / 2 + 0.085 + i * ((L - 0.17) / 8);
    for (const s of [-1, 1]) parts.push(box(0.034, H - 0.09, 0.018, x, 0, s * (W / 2 - 0.011)));
    parts.push(box(0.03, 0.012, W - 0.08, x, H / 2 - 0.012, 0));
  }
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      parts.push(box(0.045, H, 0.045, x * (L / 2 - 0.022), 0, z * (W / 2 - 0.022)));
      parts.push(box(0.014, H - 0.1, 0.014, x * (L / 2 - 0.004), 0, z * 0.07), box(0.014, H - 0.1, 0.014, x * (L / 2 - 0.004), 0, z * 0.16));
      parts.push(box(L, 0.04, 0.04, 0, x * (H / 2 - 0.02), z * (W / 2 - 0.02)));
    }
    for (const y of [-1, 1]) parts.push(box(0.04, 0.04, W, x * (L / 2 - 0.02), y * (H / 2 - 0.02), 0));
  }
  return mergeGeometries(parts);
}

const paperTexture = (title: string, kind: number, font: string) => canvasTexture(512, 704, (g) => {
  g.fillStyle = "rgba(22, 17, 40, 0.9)";
  g.fillRect(0, 0, 512, 704);
  g.strokeStyle = TINT.lilac;
  g.lineWidth = 5;
  g.strokeRect(3, 3, 506, 698);
  g.fillStyle = INK;
  g.font = `600 ${title.length > 13 ? 66 : 74}px ${font}`;
  const words = title.split(" ");
  const cut = title.length > 9 ? Math.ceil(words.length / 2) : words.length;
  g.fillText(words.slice(0, cut).join(" "), 44, 108);
  g.fillText(words.slice(cut).join(" "), 44, 184);
  g.fillStyle = TINT.violet;
  g.fillRect(44, 226, 424, 6);
  const r = mulberry32(kind + 2);
  for (let i = 0; i < 9; i++) {
    const y = 276 + i * 44, w = 60 + r() * 60;
    g.fillStyle = "#57506f";
    g.fillRect(44, y, 90 + r() * 130, 13);
    g.fillStyle = "#8d84b3";
    g.fillRect(468 - w, y, w, 13);
  }
});

export function createHarbour(papers: [string, string, string], font: string): World {
  const group = new THREE.Group();
  const { paint, add } = workshop(group);

  const pale = paint(TINT.moon), night = paint(TINT.violet), stone = paint(TINT.deep), wood = paint(TINT.deep), leaf = paint(TINT.blue);

  // Base: a tray with the water let into it and a quay on the right.
  add(box(8.6, 0.34, 6.2, 0, -0.33, 0), wood);
  add(box(5.6, 0.36, 5.8, 1.3, -0.02, 0), stone);
  // The sea is a net of light that rises and falls.
  const wide = 34, long = 72, sea = new Float32Array(wide * long * 3);
  for (let i = 0; i < wide * long; i++) sea.set([-4.2 + ((i % wide) / (wide - 1)) * 2.66, -0.04, -2.85 + (Math.floor(i / wide) / (long - 1)) * 5.7], i * 3);
  const swell = { value: 0 }, dot = { value: 3 };
  const water = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(sea, 3)), new THREE.ShaderMaterial({
    uniforms: { uSwell: swell, uDot: dot },
    transparent: true,
    depthWrite: false,
    vertexShader: `uniform float uSwell, uDot; varying float vUp;
      void main() {
        vec3 p = position;
        vUp = sin(p.x * 4.0 + p.z * 1.7 + uSwell * 1.3) * 0.6 + sin(p.z * 5.0 - uSwell * 1.7) * 0.4;
        p.y += vUp * 0.075;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = uDot * (1.0 + vUp * 0.35);
      }`,
    fragmentShader: `varying float vUp;
      void main() {
        float a = smoothstep(0.5, 0.2, length(gl_PointCoord - 0.5));
        gl_FragColor = vec4(mix(vec3(0.30, 0.42, 1.0), vec3(0.85, 0.85, 1.0), vUp * 0.5 + 0.5), a * (0.5 + vUp * 0.4));
      }`,
  }));
  group.add(water);
  group.userData.dot = dot;
  // Quay edge, bollards and road markings.
  add(box(0.12, 0.08, 5.8, -1.46, 0.19, 0), night);
  for (let i = 0; i < 6; i++) add(new THREE.CylinderGeometry(0.05, 0.062, 0.13, 16).translate(-1.27, 0.23, -2.4 + i * 0.95), night);
  for (let i = 0; i < 7; i++) add(box(0.36, 0.006, 0.045, -0.85 + i * 0.72, 0.163, 0.98), pale);

  // Container yard.
  const spots: [number, number, number, string][] = [
    [0.55, 0, -2.2, TINT.violet], [1.87, 0, -2.2, TINT.moon], [3.19, 0, -2.2, TINT.blue],
    [0.55, 1, -2.2, TINT.moon], [1.87, 1, -2.2, TINT.violet], [3.19, 1, -2.2, TINT.lilac], [1.9, 2, -2.2, TINT.blue], [3.19, 2, -2.2, TINT.violet],
    [0.55, 0, -1.62, TINT.blue], [1.87, 0, -1.62, TINT.blue], [3.19, 0, -1.62, TINT.violet], [3.17, 1, -1.62, TINT.moon],
    [1.87, 0, -1.04, TINT.lilac], [3.19, 0, -1.04, TINT.blue],
  ];
  const cg = containerGeometry();
  const yard = new THREE.InstancedMesh(cg, paint(TINT.moon), spots.length + 5);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), r = mulberry32(3);
  const put = (i: number, x: number, y: number, z: number, turn: number, color: string) => {
    yard.setMatrixAt(i, m.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(0, turn, 0)), one));
    yard.setColorAt(i, new THREE.Color(color).convertLinearToSRGB());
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
  add(extrude(0.2, 0.02), leaf, ship).position.y = -0.08;
  add(extrude(0.34, 0.03), night, ship).position.y = 0.14;
  add(box(0.92, 0.62, 0.42, 0, 0.82, 1.62), pale, ship);
  add(box(1.02, 0.17, 0.46, 0, 1.2, 1.62), pale, ship);
  add(box(0.94, 0.09, 0.02, 0, 1.2, 1.38), night, ship);
  add(new THREE.CylinderGeometry(0.1, 0.12, 0.36, 20).translate(0.22, 1.42, 1.7), leaf, ship);
  ship.position.set(-2.55, 0, -0.35);
  group.add(ship);
  const n = spots.length;
  put(n, -2.55, 0.76, -1.55, Math.PI / 2 + Math.PI / 2, TINT.moon);
  put(n + 1, -2.55, 0.76, -1.02, Math.PI, TINT.violet);
  put(n + 2, -2.55, 0.76, -0.49, 0, TINT.blue);
  put(n + 3, -2.55, 1.27, -1.02, 0, TINT.lilac);

  // Gantry crane reaching from the quay over the ship, one container on the hook.
  const crane = new THREE.Group();
  const beam = paint(TINT.lilac);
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
  for (const x of [-0.13, 0.13]) for (const z of [-0.16, 0.16]) add(new THREE.CylinderGeometry(0.008, 0.008, 1, 3).translate(x, -0.5, z), night, cables);
  cables.position.y = 3.32;
  add(box(0.5, 0.06, 0.4, 0, 0, 0), night, grab);
  trolley.add(cables, grab);
  crane.add(trolley);
  crane.position.set(-0.75, 0, -0.95);
  group.add(crane);
  const hooked = new THREE.Vector3(-2.35, 2.05, -0.95);
  put(n + 4, hooked.x, hooked.y, hooked.z, 0, TINT.blue);
  yard.instanceMatrix.needsUpdate = true;
  group.add(yard, instancedEdges(yard));

  // Port gate, with the truck this shipment travels on.
  const gate = new THREE.Group();
  for (const z of [-0.72, 0.72]) add(box(0.17, 1.42, 0.17, 0, 0.87, z), pale, gate);
  add(box(0.62, 0.15, 1.95, 0, 1.63, 0), night, gate);
  add(box(0.5, 0.78, 0.44, 0.04, 0.55, -1.0), pale, gate);
  add(box(0.52, 0.26, 0.3, 0.04, 0.66, -1.0), night, gate);
  gate.position.set(2.85, 0, 0.45);
  group.add(gate);
  const truck = new THREE.Group();
  add(box(1.36, 0.07, 0.42, 0, 0.33, 0), night, truck);
  const load = new THREE.Mesh(cg, paint(TINT.lilac));
  load.position.set(0, 0.62, 0);
  truck.add(load);
  add(box(0.38, 0.5, 0.44, 0.92, 0.53, 0), pale, truck);
  add(box(0.03, 0.18, 0.36, 1.105, 0.63, 0), night, truck);
  for (const x of [-0.48, -0.26, 0.9]) for (const z of [-0.2, 0.2]) add(new THREE.CylinderGeometry(0.105, 0.105, 0.09, 24).rotateX(Math.PI / 2).translate(x, 0.265, z), night, truck);
  truck.position.set(0.95, 0, 0.45);
  group.add(truck);

  // Signal.
  const mast = new THREE.Group();
  add(new THREE.CylinderGeometry(0.045, 0.055, 1.75, 18).translate(0, 1.0, 0), night, mast);
  add(new THREE.CylinderGeometry(0.17, 0.2, 0.1, 24).translate(0, 0.2, 0), stone, mast);
  add(box(0.34, 0.78, 0.26, 0, 2.1, 0), night, mast);
  const lens = (y: number, color: string) => {
    const material = lit(color, 0);
    add(new THREE.SphereGeometry(0.115, 28, 20).scale(1, 1, 0.55).translate(0, y, 0.13), material, mast);
    add(new THREE.CylinderGeometry(0.14, 0.14, 0.16, 28, 1, true, Math.PI / 2, Math.PI).rotateX(Math.PI / 2).translate(0, y, 0.19), night, mast);
    return material;
  };
  const amber = lens(2.29, AMBER), green = lens(1.92, "#5fe0a8");
  const lamp = halo(1.5);
  lamp.position.set(0, 2.29, 0.3);
  mast.add(lamp);
  mast.position.set(3.35, 0, 2.2);
  mast.rotation.y = 0.35;
  group.add(mast);

  // The three documents stand on the quay's front edge, as tall as the containers are stacked.
  const sheets = papers.map((title, i) => {
    const holder = new THREE.Group();
    add(box(0.96, 0.1, 0.26, 0, 0.21, 0), wood, holder);
    const g = new THREE.PlaneGeometry(0.88, 1.21, 10, 14);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let k = 0; k < p.count; k++) p.setZ(k, Math.pow((p.getY(k) + 0.6) / 1.21, 2) * -0.09 + Math.cos(p.getX(k) * 2.4) * 0.03);
    g.computeVertexNormals();
    const sheet = add(g, print(paperTexture(title, i, font)), holder);
    sheet.position.set(0, 0.85, 0);
    // An empty wire frame marks the paper that is not there yet.
    const wire = new THREE.Group(), yellow = lit(AMBER);
    for (const [w, h, x, y] of [[0.88, 0.022, 0, 1.45], [0.022, 1.2, -0.43, 0.85], [0.022, 1.2, 0.43, 0.85]] as const) add(box(w, h, 0.022, x, y, 0), yellow, wire);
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
    amber.emissiveIntensity = clear ? 0.05 : 1;
    green.emissiveIntensity = clear ? 1 : 0.05;
    lamp.material.color.set(clear ? "#5fe0a8" : AMBER);
    lamp.position.y = clear ? 1.92 : 2.29;
    lamp.material.opacity = 1;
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
    if (signals.shipment !== "clear") lamp.material.opacity = 0.75 + Math.sin(time * 2.4) * 0.25;
  };
  sheets[2].sheet.visible = false;
  sync();
  finish(group);
  return { group, grown: sheets.map((s) => s.holder), sync, update, solved: () => signals.shipment === "clear", cheer: new THREE.Vector3(3.35, 2, 2.4) };
}
