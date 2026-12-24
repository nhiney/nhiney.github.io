import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { mulberry32 } from "../sceneShapes";

// Shared workshop for the tabletop models: painted wood, card and paper.

export const INK = "#14213D";
export const FLOWER = "#F5C518";

/** What every model gives the stage. `update` runs each frame while the model is on screen. */
export type World = {
  group: THREE.Group;
  /** What the seeds turn into, in landing order. */
  grown: THREE.Object3D[];
  sync: () => void;
  /** Whether the visitor has the rule right just now, and where on the model to celebrate it. */
  solved: () => boolean;
  cheer: THREE.Vector3;
  update?: (time: number, delta: number) => void;
};

export const box = (w: number, h: number, d: number, x = 0, y = 0, z = 0, round = 0.012): THREE.BufferGeometry =>
  new RoundedBoxGeometry(w, h, d, 2, Math.min(round, w / 2.1, h / 2.1, d / 2.1)).translate(x, y, z);

/** A sharp-edged part, for details too small to show a rounded edge. */
export const rib = (w: number, h: number, d: number, x: number, y: number, z: number): THREE.BufferGeometry =>
  new THREE.BoxGeometry(w, h, d).toNonIndexed().translate(x, y, z);

/** Fine grain, so painted wood and card never look like plastic. */
function grain() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const image = g.createImageData(128, 128), r = mulberry32(5);
  for (let i = 0; i < image.data.length; i += 4) {
    const v = 118 + r() * 40;
    image.data.set([v, v, v, 255], i);
  }
  g.putImageData(image, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 3);
  return t;
}

export function workshop(group: THREE.Group) {
  const bump = grain();
  const paint = (color: string, roughness = 0.88) => new THREE.MeshStandardMaterial({ color, roughness, bumpMap: bump, bumpScale: 0.7 });
  const add = (g: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D = group) => {
    const mesh = new THREE.Mesh(g, m);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  return { paint, add };
}

/** Joins parts that share a parent and a material, so a model costs a handful of draw calls. `keep` holds parts that move alone. */
export function fuse(root: THREE.Object3D, keep: THREE.Object3D[] = []) {
  const parents: THREE.Object3D[] = [];
  root.traverse((o) => { if (!(o instanceof THREE.Mesh)) parents.push(o); });
  for (const parent of parents) {
    const alike = new Map<string, THREE.Mesh[]>();
    for (const o of parent.children) {
      if (!(o instanceof THREE.Mesh) || o instanceof THREE.InstancedMesh || o.children.length || keep.includes(o)) continue;
      const name = `${(o.material as THREE.Material).uuid} ${o.castShadow}`;
      alike.set(name, [...(alike.get(name) ?? []), o]);
    }
    for (const parts of alike.values()) {
      if (parts.length < 2) continue;
      const whole = mergeGeometries(parts.map((part) => {
        part.updateMatrix();
        return (part.geometry.index ? part.geometry.toNonIndexed() : part.geometry.clone()).applyMatrix4(part.matrix);
      }));
      const [first] = parts;
      parent.remove(...parts);
      first.geometry = whole;
      first.position.set(0, 0, 0);
      first.rotation.set(0, 0, 0);
      parent.add(first);
    }
  }
}

export function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
/** Printed matter: keeps its white under any light. */
export const print = (map: THREE.Texture, glow = 0.2) =>
  new THREE.MeshStandardMaterial({ map, emissive: "#ffffff", emissiveMap: map, emissiveIntensity: glow, roughness: 0.95 });
