import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// Shared workshop for the models: dark glass whose edges carry the light. Nothing here needs a lamp or a shadow.

export const VOID = "#09090a";
export const INK = "#f4f1ea";
export const AMBER = "#ffb829";
/** One cool family for everything that is only there; amber is kept for what the rule is about. */
export const TINT = { moon: "#d9d4ff", lilac: "#a99bff", violet: "#8052ff", blue: "#5b86ff", deep: "#4a3f8c" } as const;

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

export const box = (w: number, h: number, d: number, x = 0, y = 0, z = 0): THREE.BufferGeometry =>
  new THREE.BoxGeometry(w, h, d).toNonIndexed().translate(x, y, z);

/** Almost black, so parts hide what is behind them; the tint gathers where a surface turns away. */
const glass = (color: string) => new THREE.ShaderMaterial({
  uniforms: { uTint: { value: new THREE.Color(color).convertLinearToSRGB() } },
  polygonOffset: true, // lets the edge lines lie on top
  polygonOffsetFactor: 1,
  polygonOffsetUnits: 1,
  vertexShader: /* glsl */ `
    varying vec3 vN, vV, vTint;
    uniform vec3 uTint;
    void main() {
      vec4 p = vec4(position, 1.0);
      vec3 n = normal;
      vTint = uTint;
      #ifdef USE_INSTANCING
        p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
      #endif
      #ifdef USE_INSTANCING_COLOR
        vTint = instanceColor;
      #endif
      vec4 mv = modelViewMatrix * p;
      vN = normalMatrix * n; vV = -mv.xyz;
      gl_Position = projectionMatrix * mv;
    }
  `,
  fragmentShader: /* glsl */ `
    varying vec3 vN, vV, vTint;
    void main() {
      vec3 n = normalize(vN);
      float rim = pow(1.0 - abs(dot(n, normalize(vV))), 2.5);
      gl_FragColor = vec4(vec3(0.036, 0.034, 0.045) + vTint * (0.045 + 0.05 * max(n.y, 0.0) + rim * 0.5), 1.0);
    }
  `,
});

export function workshop(group: THREE.Group) {
  const add = (g: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D = group) => {
    const mesh = new THREE.Mesh(g, m);
    parent.add(mesh);
    return mesh;
  };
  return { paint: glass, add };
}

const FINE = 0.6;
/** Joins parts that share a parent and a material, so a model costs a handful of draw calls, then draws their edges. `keep` holds parts that move alone. */
export function finish(root: THREE.Object3D, keep: THREE.Object3D[] = []) {
  const parents: THREE.Object3D[] = [];
  root.traverse((o) => { if (!(o instanceof THREE.Mesh)) parents.push(o); });
  for (const parent of parents) {
    const alike = new Map<string, THREE.Mesh[]>();
    for (const o of parent.children) {
      if (!(o instanceof THREE.Mesh) || o instanceof THREE.InstancedMesh || o.children.length || keep.includes(o)) continue;
      const name = (o.material as THREE.Material).uuid;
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
  const solid: THREE.Mesh[] = [];
  root.traverse((o) => { if (o instanceof THREE.Mesh && !(o instanceof THREE.InstancedMesh) && (o.material as THREE.ShaderMaterial).uniforms?.uTint) solid.push(o); });
  const lines = new Map<THREE.Material, THREE.LineBasicMaterial>();
  for (const mesh of solid) {
    const m = mesh.material as THREE.ShaderMaterial;
    // The tint is a display colour already; the line material converts once more, so hand it the linear one.
    if (!lines.has(m)) lines.set(m, new THREE.LineBasicMaterial({ color: (m.uniforms.uTint.value as THREE.Color).clone().convertSRGBToLinear(), transparent: true, opacity: FINE, depthWrite: false }));
    mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, 28), lines.get(m)));
  }
}

/** The same edges for many copies of one part. They read the copies' own buffers, so they move along. */
export function instancedEdges(mesh: THREE.InstancedMesh) {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute("position", new THREE.EdgesGeometry(mesh.geometry, 28).attributes.position);
  g.setAttribute("aAt", mesh.instanceMatrix);
  g.setAttribute("aTint", mesh.instanceColor!);
  g.instanceCount = mesh.count;
  const lines = new THREE.LineSegments(g, new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: "attribute mat4 aAt; attribute vec3 aTint; varying vec3 vTint; void main() { vTint = aTint; gl_Position = projectionMatrix * modelViewMatrix * aAt * vec4(position, 1.0); }",
    fragmentShader: `varying vec3 vTint; void main() { gl_FragColor = vec4(vTint, ${FINE}); }`,
  }));
  lines.frustumCulled = false;
  return lines;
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

/** Something that gives its own light: `emissiveIntensity` is how much. */
export const lit = (color: string, amount = 1) => new THREE.MeshStandardMaterial({ color: "#000", emissive: color, emissiveIntensity: amount, roughness: 1 });

/** Lettering on dark glass. */
export const print = (map: THREE.Texture) =>
  new THREE.MeshStandardMaterial({ color: "#000", map, emissive: "#fff", emissiveMap: map, roughness: 1, transparent: true });

/** A soft halo that always faces the visitor. */
export const halo = (size: number) => {
  const map = canvasTexture(128, 128, (g) => {
    const fade = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    fade.addColorStop(0, "rgba(255,255,255,0.7)");
    fade.addColorStop(0.3, "rgba(255,255,255,0.18)");
    fade.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = fade;
    g.fillRect(0, 0, 128, 128);
  });
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: AMBER, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  sprite.scale.setScalar(size);
  return sprite;
};
