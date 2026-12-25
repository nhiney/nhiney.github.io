/**
 * Build-time Open Graph image generator.
 *
 * Produces 1200x630 PNGs for social previews. The design goal is content-first:
 * big readable titles, one precise description, route-specific context, and a
 * consistent Yen Nhi visual system across Facebook, Zalo, LinkedIn, and X.
 */

import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import matter from "gray-matter";
import ts from "typescript";
import vm from "vm";
import { createRequire } from "module";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "fs";
import { dirname, resolve } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const ROOT_DIR = resolve(__dirname, "..");
const OUT_DIR = resolve(ROOT_DIR, "public/og");
const BLOG_DIR = resolve(ROOT_DIR, "content/blog");
const PROJECTS_DIR = resolve(ROOT_DIR, "content/projects");
const BOOKS_DATA = resolve(ROOT_DIR, "data/books.ts");

mkdirSync(OUT_DIR, { recursive: true });

const SITE = {
  name: "Nguyễn Thị Yến Nhi",
  shortName: "Yến Nhi",
  domain: "startup.id.vn",
};

const LOCALE_VARIANT_RE = /\.(en|vi|ja|zh|es|fr|de|ko|ru|pt)\.mdx?$/;

// Mirrors the live site palette: white surfaces, navy ink, a vivid blue primary
// (#2563EB) for portfolio pages and a teal (#0D8BA0) for the writing/library.
// The old colour keys are remapped onto this two-tone system so the page configs
// below keep working without edits.
const PALETTE = {
  ink: "#16243C",
  muted: "#52617a",
  soft: "#8aa0bd",
  line: "#dbe6f3",
  page: "#eef4fc",
  card: "#ffffff",
  charcoal: "#16243C",
  cream: "#ffffff",
  blue: "#2563EB",
  indigo: "#2563EB",
  violet: "#2563EB",
  coral: "#2563EB",
  cyan: "#2563EB",
  teal: "#0D8BA0",
  emerald: "#0D8BA0",
  amber: "#0D8BA0",
  rose: "#0D8BA0",
};

const PAGE_CARDS = [
  {
    slug: "home",
    label: "Nguyen Thi Yen Nhi",
    name: "Nguyễn Thị Yến Nhi",
    title: "Product Owner",
    description: "I turn user needs into clear specs, then work with developers sprint by sprint until the product ships.",
    // Facts from the homepage copy (homeCopy.ts / homeProjects.ts).
    highlights: [
      ["Led a 4-person team", "· ICare healthcare app"],
      ["99.5% on header fields", "· Smart-Logi, 12 real documents"],
      ["4 sport groups scored by rule", "· StravaOps"],
    ],
    accent: PALETTE.blue,
  },
  {
    slug: "blog",
    label: "Blog",
    title: "Nhật ký tuổi trẻ, sống chậm & chữa lành",
    subtitle: "Personal essays",
    description:
      "Những ghi chép về tuổi trẻ, overthinking, tự trọng, trưởng thành và những bài học mình nhặt nhạnh trên đường đi.",
    chips: ["Reflection", "Slow living", "Healing", "Growth"],
    footer: "Personal essays · Slow living · Books",
    statLabel: "Essays",
    statValue: "60+",
    accent: PALETTE.rose,
    accentAlt: PALETTE.amber,
    variant: "editorial",
  },
  {
    slug: "projects",
    label: "Case Studies",
    title: "Product Case Studies",
    subtitle: "Product + Engineering",
    description:
      "Clinic booking, sports field management, English learning, and database security projects with real flows and implementation detail.",
    chips: ["Laravel", "Flutter", "ASP.NET MVC", "Oracle", "Firebase"],
    footer: "Product flows · System design · Delivery",
    statLabel: "Built",
    statValue: "4 apps",
    accent: PALETTE.cyan,
    accentAlt: PALETTE.blue,
  },
  {
    slug: "certificates",
    label: "Credentials",
    title: "Certificates & verified learning",
    subtitle: "Software · Mobile · Security",
    description:
      "A focused record of coursework and credentials across software engineering, mobile development, databases, and application security.",
    chips: ["Software Engineering", "Mobile Dev", "Security", "Databases"],
    footer: "Software · Mobile · Security",
    statLabel: "Status",
    statValue: "Verified",
    accent: PALETTE.violet,
    accentAlt: PALETTE.blue,
  },
  {
    slug: "resume",
    label: "CV",
    title: "Product Owner CV",
    subtitle: "CV · Product Owner",
    description:
      "Product discovery, user stories, backlog and sprint delivery — the experience and projects behind my work as a Product Owner.",
    chips: ["Product discovery", "User stories", "Backlog", "Agile / Scrum"],
    footer: "CV · Projects · Product Owner",
    accent: PALETTE.blue,
  },
  {
    slug: "portfolio",
    label: "Portfolio",
    title: "The story behind the work",
    subtitle: "Principles · Process · Proof",
    description:
      "The part that does not fit on a CV: how I think, what I build, how I work with ambiguity, and what keeps me improving.",
    chips: ["Product Mindset", "Execution", "Systems", "Learning"],
    footer: "Principles · Process · Proof",
    statLabel: "Shipped",
    statValue: "Apps",
    accent: PALETTE.coral,
    accentAlt: PALETTE.amber,
  },
  {
    slug: "books",
    label: "Library",
    title: "Reading Library",
    subtitle: "Reading library",
    description:
      "Books I have read, ideas I keep returning to, and notes that turn reading into something I can actually use.",
    chips: ["Book notes", "Reflection", "Learning", "Mind map"],
    footer: "Book notes · Reflection · Learning",
    statLabel: "Shelf",
    statValue: "Curated",
    accent: PALETTE.amber,
    accentAlt: PALETTE.rose,
    variant: "editorial",
  },
  {
    slug: "mind-map",
    label: "Knowledge Garden",
    title: "Knowledge Garden",
    subtitle: "Mind map",
    description:
      "A visual knowledge garden that connects lessons, principles, and questions across the things I am learning.",
    chips: ["Books", "Code", "Design", "Life"],
    footer: "Books · Code · Design · Life",
    statLabel: "Map",
    statValue: "Notes",
    accent: PALETTE.emerald,
    accentAlt: PALETTE.violet,
  },
];

function toArrayBuffer(buffer) {
  return buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength);
}

function loadLocalFont(candidates) {
  for (const filePath of candidates) {
    if (!existsSync(filePath)) continue;
    return toArrayBuffer(readFileSync(filePath));
  }
  return new ArrayBuffer(0);
}

const FONTS_DIR = resolve(__dirname, "fonts");

// Satori keeps only one font per (name, weight), so subsets must each get their
// OWN name and be listed together in the CSS fontFamily stack — that is how a
// glyph missing in "latin" falls through to "latin-ext" and "vietnamese".
function loadSubsetFonts(base, baseName, weights, style = "normal") {
  const subsets = { latin: baseName, "latin-ext": `${baseName}X`, vietnamese: `${baseName}V` };
  const out = [];
  for (const weight of weights) {
    for (const [subset, name] of Object.entries(subsets)) {
      const suffix = style === "italic" ? "-italic" : "";
      const filePath = resolve(FONTS_DIR, `${base}-${subset}-${weight}${suffix}.woff`);
      if (!existsSync(filePath)) continue;
      out.push({ name, data: toArrayBuffer(readFileSync(filePath)), weight, style });
    }
  }
  return out;
}

// Full fontFamily stacks (latin → latin-ext → vietnamese → unicode fallback).
// Be Vietnam Pro (drawn for Vietnamese, so diacritics stay clean) for text;
// Fraunces, a soft editorial serif, for headlines.
const SANS = "'OGSans', 'OGSansX', 'OGSansV', 'OGUni'";
const DISP = "'OGDisp', 'OGDispX', 'OGDispV', 'OGUni'";

function el(type, props, ...rest) {
  const children = rest
    .flat(Infinity)
    .filter((c) => c !== undefined && c !== null && c !== false && c !== "");
  const childProp =
    children.length === 0
      ? {}
      : children.length === 1
        ? { children: children[0] }
        : { children };
  return { type, props: { ...props, ...childProp } };
}

function truncate(value, max) {
  const chars = Array.from(String(value ?? "").replace(/\s+/g, " ").trim());
  if (chars.length <= max) return chars.join("");
  const cut = chars.slice(0, max - 1).join("");
  const space = cut.lastIndexOf(" ");
  // Break on a word boundary so the ellipsis never lands mid-word.
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,.;:·—-]+$/, "")}…`;
}

function compactDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function readingMinutes(content) {
  const words = String(content ?? "").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

function titleSize(title, base = 58) {
  const length = Array.from(title).length;
  if (length > 92) return Math.max(36, base - 20);
  if (length > 76) return Math.max(39, base - 16);
  if (length > 58) return Math.max(43, base - 11);
  if (length > 42) return Math.max(48, base - 6);
  return base;
}

// Dark "profile card" layout: name pill + site badge on top, one big headline,
// a line of context, highlight tags, then a meta line and one stat badge.
// Sizes stay legible when chat apps shrink the card to ~500px wide.

const DARK = {
  bg: "#09090A",
  text: "#FFFFFF",
  muted: "#CFCBD8",
  faint: "#9A95A8",
  chip: "rgba(255,255,255,0.05)",
  chipLine: "rgba(255,255,255,0.08)",
  rule: "rgba(255,255,255,0.09)",
};

// The homepage's violet, softened so it reads on near-black.
const ACCENT = "#B9A2FF";

function text(value, style) {
  return el("div", { style: { display: "flex", ...style } }, value);
}

function rgba(hex, alpha) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

function glow(left, top, size, hex, alpha) {
  return el("div", {
    style: {
      display: "flex",
      position: "absolute",
      left,
      top,
      width: size,
      height: size,
      borderRadius: "50%",
      background: `radial-gradient(circle at center, ${rgba(hex, alpha)} 0%, ${rgba(hex, alpha * 0.45)} 35%, ${rgba(hex, 0)} 70%)`,
    },
  });
}

function namePill(value, accent) {
  return el(
    "div",
    {
      style: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
        height: "40px",
        padding: "0 18px",
        borderRadius: "999px",
        background: `${accent}24`,
        color: accent,
        fontSize: "18px",
        fontWeight: 600,
      },
    },
    el("div", { style: { display: "flex", width: "8px", height: "8px", borderRadius: "50%", background: accent } }),
    value,
  );
}

const AVATAR = `data:image/jpeg;base64,${readFileSync(resolve(ROOT_DIR, "public/avatar.jpg")).toString("base64")}`;

function siteBadge(accent) {
  return el(
    "div",
    { style: { display: "flex", alignItems: "center", gap: "12px" } },
    el("img", {
      src: AVATAR,
      width: 40,
      height: 40,
      style: { borderRadius: "50%", border: `2px solid ${accent}` },
    }),
    text(SITE.domain, { color: DARK.muted, fontSize: "18px", fontWeight: 400 }),
  );
}

function tag(value) {
  return text(value, {
    alignItems: "center",
    height: "36px",
    padding: "0 14px",
    borderRadius: "6px",
    background: DARK.chip,
    border: `1px solid ${DARK.chipLine}`,
    color: "#E4E0EE",
    fontSize: "16px",
    fontWeight: 400,
    whiteSpace: "nowrap",
  });
}

function statBadge([k, v], accent) {
  return el(
    "div",
    {
      style: {
        display: "flex",
        flexDirection: "column",
        gap: "4px",
        padding: "12px 20px",
        borderRadius: "10px",
        background: rgba(accent, 0.1),
        border: `1px solid ${rgba(accent, 0.35)}`,
      },
    },
    text(k.toUpperCase(), { color: accent, fontSize: "13px", fontWeight: 600, letterSpacing: "0.14em" }),
    text(v, { color: DARK.text, fontSize: "28px", fontWeight: 600, letterSpacing: "-0.01em" }),
  );
}

// ── Dandelion ────────────────────────────────────────────────────────────────
// A 2D take on the homepage's particle dandelion (components/home/sceneShapes.ts):
// same Fibonacci-sphere seed directions, filaments to small tufts, a curved stem,
// and a few seeds drifting off. Rendered as an SVG <img> so satori stays fast.

const VIOLET = "#A68AFF";

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function mix(a, b, t) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (sh) => Math.round(((pa >> sh) & 255) * (1 - t) + ((pb >> sh) & 255) * t);
  // Hex out, so mixes can be mixed again.
  return `#${((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, "0")}`;
}

// A 3D seed head projected with perspective. Each seed is a beak plus a pappus:
// a soft umbrella of slightly curved hairs. The windward side has gaps where
// seeds already left; those seeds drift off along a curved gust. The head is
// drawn twice — blurred underneath for a soft bloom, crisp on top.
function dandelionSvg({ w, h, cx, cy, R, seed = 29, drift = 9, stem = true }) {
  const rnd = mulberry32(seed);
  const f = (n) => n.toFixed(1);
  const D = 4.6;
  const ry = 0.5;
  const rx = 0.3;
  const rot = ([x, y, z]) => {
    const x1 = x * Math.cos(ry) + z * Math.sin(ry);
    const z1 = -x * Math.sin(ry) + z * Math.cos(ry);
    return [x1, y * Math.cos(rx) - z1 * Math.sin(rx), y * Math.sin(rx) + z1 * Math.cos(rx)];
  };
  const project = (p, at = [0, 0, 0]) => {
    const [x, y, z] = rot(p);
    const zz = z + at[2];
    const s = D / (D - zz);
    return { x: cx + (x + at[0]) * R * s, y: cy - (y + at[1]) * R * s, z: zz, s };
  };
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const scale = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const norm = (a) => scale(a, 1 / Math.hypot(...a));
  const basis = (d) => {
    const u0 = Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    const u = norm([d[1] * u0[2] - d[2] * u0[1], d[2] * u0[0] - d[0] * u0[2], d[0] * u0[1] - d[1] * u0[0]]);
    return [u, [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]]];
  };
  const hair = (d, depth) => {
    // Lavender at the rim, pink toward the light, near-white at the front.
    const base = mix(VIOLET, ACCENT, Math.min(1, Math.max(0, (d[1] * 0.6 - d[0] * 0.5 + 1) / 2)));
    return mix(base, "#F4F0FF", Math.max(0, depth - 0.6) * 0.8);
  };

  // A pappus: fine silky hairs that open like a parasol and droop at the ends.
  // No dots on the tips: real pappus hairs taper away, and dots read as a node graph.
  const pappus = (tipW, d, size, color, op, at) => {
    const out = [];
    const tip = project(tipW, at);
    const [u, v] = basis(d);
    const silk = mix(color, "#FFFFFF", 0.45);
    const n = 15;
    const twist = rnd() * Math.PI;
    for (let j = 0; j < n; j++) {
      const phi = twist + (j / n) * Math.PI * 2 + (rnd() - 0.5) * 0.3;
      const theta = 1.1 + rnd() * 0.3; // opening angle from the beak axis
      const len = size * (0.85 + rnd() * 0.3);
      const side = add(scale(u, Math.cos(phi)), scale(v, Math.sin(phi)));
      const dirH = norm(add(scale(d, Math.cos(theta)), side, Math.sin(theta)));
      // Rise first, then sag: the control point sits above the end point.
      const ctrl = project(add(add(tipW, dirH, len * 0.55), d, len * 0.28), at);
      const end = project(add(add(tipW, dirH, len), d, -len * 0.04), at);
      out.push(
        `<path d="M${f(tip.x)} ${f(tip.y)} Q${f(ctrl.x)} ${f(ctrl.y)} ${f(end.x)} ${f(end.y)}" fill="none" stroke="${silk}" stroke-opacity="${(op * 0.85).toFixed(2)}" stroke-width="${(0.5 * end.s).toFixed(2)}" stroke-linecap="round"/>`,
      );
    }
    return out.join("");
  };

  const N = 190;
  const dirs = [];
  // Windward side (upper right) loses seeds first: thin it out irregularly.
  const wind = norm([0.75, 0.55, 0.2]);
  for (let k = 0; k < N; k++) {
    const y = 1 - (2 * (k + 0.5)) / N;
    if (y < -0.78) continue;
    const r = Math.sqrt(1 - y * y);
    const a = k * 2.399963;
    const d = norm([Math.cos(a) * r + (rnd() - 0.5) * 0.08, y + (rnd() - 0.5) * 0.08, Math.sin(a) * r + (rnd() - 0.5) * 0.08]);
    const facing = d[0] * wind[0] + d[1] * wind[1] + d[2] * wind[2];
    if (facing > 0.45 && rnd() < (facing - 0.45) * 1.6) continue;
    dirs.push(d);
  }
  dirs.sort((p, q) => rot(p)[2] - rot(q)[2]);

  const far = [];
  const front = [];
  for (const d of dirs) {
    const depth = (rot(d)[2] + 1) / 2;
    const color = hair(d, depth);
    const reach = 0.8 + rnd() * 0.08;
    const tipW = scale(d, reach);
    const tip = project(tipW);
    const base = project(scale(d, 0.13));
    const op = (0.34 + depth * 0.6).toFixed(2);
    const svg =
      `<line x1="${f(base.x)}" y1="${f(base.y)}" x2="${f(tip.x)}" y2="${f(tip.y)}" stroke="${color}" stroke-opacity="${(op * 0.5).toFixed(2)}" stroke-width="${(0.5 * tip.s).toFixed(2)}"/>` +
      pappus(tipW, d, 0.17 + rnd() * 0.04, color, op);
    (depth < 0.42 ? far : front).push(svg);
  }

  // Core: a domed receptacle studded with seed sockets, lit from the upper left.
  const core = [];
  for (let k = 0; k < 220; k++) {
    const y = 1 - 2 * rnd();
    const r = Math.sqrt(1 - y * y);
    const a = rnd() * Math.PI * 2;
    const dW = [Math.cos(a) * r, y, Math.sin(a) * r];
    const p = project(scale(dW, 0.085));
    const lit = Math.max(0, (-dW[0] * 0.6 + dW[1] * 0.8 + rot(dW)[2]) / 1.8);
    core.push({
      z: p.z,
      svg: `<circle cx="${f(p.x)}" cy="${f(p.y)}" r="${(0.9 + lit * 1.1).toFixed(2)}" fill="${mix("#C98A12", "#FFE0A0", lit)}" fill-opacity="${(0.6 + lit * 0.4).toFixed(2)}"/>`,
    });
  }
  core.sort((p, q) => p.z - q.z);

  const head =
    `<g filter="url(#dof)">${far.join("")}</g>` + core.map((c) => c.svg).join("") + front.join("");

  // Stem: a tapering, translucent tube with a highlight on its lit edge.
  let stemSvg = "";
  if (stem) {
    const s0 = project([0, -0.12, 0]);
    const path = (dx) =>
      `M${f(s0.x + dx)} ${f(s0.y)} C ${f(s0.x - R * 0.04 + dx)} ${f(s0.y + R * 0.75)} ${f(s0.x - R * 0.3 + dx)} ${f(s0.y + R * 1.25)} ${f(s0.x - R * 0.16 + dx)} ${h + 30}`;
    stemSvg =
      `<path d="${path(0)}" fill="none" stroke="url(#stem)" stroke-width="5" stroke-linecap="round"/>` +
      `<path d="${path(-1.4)}" fill="none" stroke="#E6DEFF" stroke-opacity="0.4" stroke-width="1" stroke-linecap="round"/>`;
  }

  // Seeds riding a curved gust up and to the right; size and focus vary with depth.
  const drifting = [];
  const blurred = [];
  for (let k = 0; k < drift; k++) {
    const t = (k + 0.6) / drift;
    const pos = [0.95 + t * 1.25, 0.35 + t * 0.9 + Math.sin(t * 5) * 0.12, (rnd() - 0.5) * 1.4];
    const dir = norm([0.3 + rnd() * 0.5, 1, (rnd() - 0.5) * 0.9]);
    const color = mix(ACCENT, VIOLET, rnd() * 0.6);
    const op = (0.85 - t * 0.35).toFixed(2);
    const beakEnd = scale(dir, -0.2);
    const b0 = project([0, 0, 0], pos);
    const b1 = project(beakEnd, pos);
    const svg =
      `<line x1="${f(b0.x)}" y1="${f(b0.y)}" x2="${f(b1.x)}" y2="${f(b1.y)}" stroke="${color}" stroke-opacity="${op}" stroke-width="${(0.8 * b0.s).toFixed(2)}"/>` +
      `<circle cx="${f(b1.x)}" cy="${f(b1.y)}" r="${(1.6 * b1.s).toFixed(2)}" fill="${color}" fill-opacity="${op}"/>` +
      pappus([0, 0, 0], dir, 0.17, color, op, pos);
    (pos[2] > 0.45 || pos[2] < -0.5 ? blurred : drifting).push(svg);
  }
  // One seed right in front of the lens: big and out of focus.
  const lensDir = norm([0.5, 1, 0.3]);
  const lens = drift ? pappus([0, 0, 0], lensDir, 0.3, mix(ACCENT, VIOLET, 0.3), "0.5", [0.85, -0.6, 2]) : "";

  const dust = [];
  for (let k = 0; k < 120; k++) {
    dust.push(
      `<circle cx="${f(rnd() * w)}" cy="${f(rnd() * h)}" r="${(0.4 + rnd() * 1.1).toFixed(2)}" fill="${mix(ACCENT, VIOLET, rnd())}" fill-opacity="${(0.06 + rnd() * 0.3).toFixed(2)}"/>`,
    );
  }
  const bokeh = [];
  for (let k = 0; k < 8; k++) {
    bokeh.push(
      `<circle cx="${f(cx + (rnd() - 0.3) * R * 2.8)}" cy="${f(cy + (rnd() - 0.5) * R * 2.6)}" r="${f(8 + rnd() * 28)}" fill="${mix(ACCENT, VIOLET, rnd())}" fill-opacity="${(0.05 + rnd() * 0.1).toFixed(2)}"/>`,
    );
  }

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
    `<defs>` +
    `<radialGradient id="g"><stop offset="0" stop-color="${ACCENT}" stop-opacity="0.26"/><stop offset="0.5" stop-color="${VIOLET}" stop-opacity="0.08"/><stop offset="1" stop-color="${VIOLET}" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="stem" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${VIOLET}" stop-opacity="0.8"/><stop offset="1" stop-color="${ACCENT}" stop-opacity="0.15"/></linearGradient>` +
    `<filter id="dof" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="1.1"/></filter>` +
    `<filter id="bloom" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="7"/></filter>` +
    `<filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>` +
    `<filter id="lens" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.8"/></filter>` +
    `<filter id="mid" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.4"/></filter>` +
    `<g id="head">${head}</g>` +
    `</defs>` +
    `<circle cx="${cx}" cy="${cy}" r="${R * 1.55}" fill="url(#g)"/>` +
    `<g filter="url(#soft)">${bokeh.join("")}</g>` +
    dust.join("") +
    stemSvg +
    `<use xlink:href="#head" href="#head" filter="url(#bloom)" opacity="0.75"/>` +
    `<use xlink:href="#head" href="#head"/>` +
    `<g filter="url(#mid)">${blurred.join("")}</g>` +
    drifting.join("") +
    (lens ? `<g filter="url(#lens)">${lens}</g>` : "") +
    `</svg>`
  );
}

// Rasterize each dandelion once and reuse the PNG: ~100 article cards share one.
const artCache = new Map();
function dandelionPng(opts) {
  const key = JSON.stringify(opts);
  if (!artCache.has(key)) {
    const png = new Resvg(dandelionSvg(opts), { fitTo: { mode: "width", value: opts.w } }).render().asPng();
    artCache.set(key, `data:image/png;base64,${Buffer.from(png).toString("base64")}`);
  }
  return artCache.get(key);
}

function art(src, w, h, style = {}) {
  return el("img", { src, width: w, height: h, style: { position: "absolute", left: 0, top: 0, ...style } });
}

// Homepage card: name pill + site badge on top, the role as the headline, one
// line about the work, then three highlights — with the 3D dandelion on the right.
function homeCard(config) {
  const accent = ACCENT;
  const highlight = ([strong, rest]) =>
    el(
      "div",
      { style: { display: "flex", alignItems: "center", gap: "14px" } },
      el("div", {
        style: { display: "flex", width: "9px", height: "9px", borderRadius: "2px", background: accent, transform: "rotate(45deg)" },
      }),
      el(
        "div",
        { style: { display: "flex", gap: "8px", fontSize: "21px" } },
        text(strong, { color: DARK.text, fontWeight: 600 }),
        text(rest, { color: DARK.muted, fontWeight: 400 }),
      ),
    );

  return el(
    "div",
    {
      style: {
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "1200px",
        height: "630px",
        padding: "52px 68px 58px",
        background: DARK.bg,
        fontFamily: SANS,
        position: "relative",
        overflow: "hidden",
      },
    },
    art(dandelionPng({ w: 1200, h: 630, cx: 900, cy: 320, R: 190 }), 1200, 630),
    el(
      "div",
      { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } },
      namePill(config.name, accent),
      siteBadge(accent),
    ),
    el(
      "div",
      { style: { display: "flex", flexDirection: "column", width: "640px" } },
      el(
        "div",
        {
          style: {
            display: "flex",
            gap: "20px",
            alignItems: "baseline",
            fontFamily: DISP,
            color: DARK.text,
            fontSize: "84px",
            fontWeight: 600,
            letterSpacing: "-0.02em",
            lineHeight: 1.05,
          },
        },
        // Last word in amber, as on the homepage.
        ...config.title.split(" ").map((word, i, all) =>
          text(word, i === all.length - 1 ? { color: "#FFB829" } : {}),
        ),
      ),
      text(config.description, {
        marginTop: "18px",
        color: DARK.muted,
        fontSize: "24px",
        lineHeight: 1.45,
        fontWeight: 400,
        maxWidth: "600px",
      }),
      el(
        "div",
        { style: { display: "flex", flexDirection: "column", gap: "14px", marginTop: "34px" } },
        ...config.highlights.map(highlight),
      ),
    ),
  );
}

// The three case studies: the product's name, its one result (same facts as homeProjects.ts)
// and a real screenshot running off the edge, in the homepage's colours.
const PRODUCTS = {
  "smart-logi": { value: "99.5%", label: "accuracy on header fields, tested on 12 real documents", shot: { w: 760, h: 547, left: 610, top: 150 } },
  stravaops: { value: "4", label: "sport groups scored automatically every week", shot: { w: 740, h: 563, left: 610, top: 150 } },
  "smart-medical-booking-app": { value: "0", label: "overlapping appointments: booking rules block them", shot: { w: 330, h: 714, left: 740, top: 86 } },
};

function productCard(slug, title) {
  const { value, label, shot } = PRODUCTS[slug];
  const [name, subtitle] = title.split(": ");
  const src = `data:image/jpeg;base64,${readFileSync(resolve(__dirname, `og-shots/${slug}.jpg`)).toString("base64")}`;
  return el(
    "div",
    { style: { display: "flex", width: "1200px", height: "630px", background: "#09090a", fontFamily: SANS, position: "relative", overflow: "hidden" } },
    glow(560, -120, 820, "#8052ff", 0.34),
    art(src, shot.w, shot.h, { left: shot.left, top: shot.top, borderRadius: "18px", border: "1px solid rgba(255,255,255,0.22)" }),
    el(
      "div",
      { style: { display: "flex", flexDirection: "column", justifyContent: "space-between", width: "590px", height: "630px", padding: "56px 0 56px 64px" } },
      el(
        "div",
        { style: { display: "flex", alignItems: "center", gap: "16px" } },
        el("img", { src: AVATAR, width: 52, height: 52, style: { borderRadius: "50%" } }),
        el(
          "div",
          { style: { display: "flex", flexDirection: "column" } },
          text(SITE.name, { color: "#fff", fontSize: "24px", fontWeight: 600 }),
          text("Product Owner", { color: "#ffb829", fontSize: "20px", fontWeight: 500 }),
        ),
      ),
      el(
        "div",
        { style: { display: "flex", flexDirection: "column" } },
        text(name, { color: "#fff", fontSize: "88px", fontWeight: 600, letterSpacing: "-0.04em", lineHeight: 1 }),
        text(subtitle, { marginTop: "18px", color: "#cfcbd8", fontSize: "30px", lineHeight: 1.3, maxWidth: "480px" }),
      ),
      el(
        "div",
        { style: { display: "flex", alignItems: "center", gap: "20px" } },
        text(value, { color: "#ffb829", fontSize: "64px", fontWeight: 600, letterSpacing: "-0.04em", lineHeight: 1 }),
        text(label, { color: "#cfcbd8", fontSize: "21px", lineHeight: 1.35, maxWidth: "270px" }),
      ),
    ),
  );
}

function socialCard(config, { article = false } = {}) {
  const accent = ACCENT;
  const title = truncate(config.title, article ? 90 : 80);
  const description = truncate(config.description, 140);
  const pill = config.pill ?? (article ? config.label : config.subtitle);
  const meta =
    config.meta ??
    [SITE.name, article && config.date ? compactDate(config.date) : null].filter(Boolean).join(" · ");
  const stat =
    config.stat ??
    // Only real numbers earn the badge ("5 min", "60+"), not words like "Verified".
    (/\d/.test(config.statValue ?? "") ? [config.statLabel, config.statValue] : null);

  return el(
    "div",
    {
      style: {
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "1200px",
        height: "630px",
        padding: "52px 68px 46px",
        background: DARK.bg,
        fontFamily: SANS,
        position: "relative",
        overflow: "hidden",
      },
    },
    glow("-260px", "-380px", "980px", accent, 0.3),
    art(dandelionPng({ w: 1200, h: 630, cx: 1120, cy: 305, R: 160, seed: 7, drift: 0, stem: false }), 1200, 630, { opacity: 0.5 }),
    el("div", {
      style: {
        display: "flex",
        position: "absolute",
        left: "20px",
        top: "20px",
        width: "1160px",
        height: "590px",
        borderRadius: "22px",
        border: `1px solid ${DARK.rule}`,
      },
    }),
    el(
      "div",
      { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } },
      namePill(pill, accent),
      siteBadge(accent),
    ),
    el(
      "div",
      { style: { display: "flex", flexDirection: "column", gap: "20px" } },
      text(title, {
        fontFamily: DISP,
        color: DARK.text,
        fontSize: `${titleSize(title, 64)}px`,
        fontWeight: 600,
        lineHeight: 1.12,
        letterSpacing: "-0.03em",
        maxWidth: "900px",
      }),
      text(description, {
        color: DARK.muted,
        fontSize: "24px",
        lineHeight: 1.45,
        fontWeight: 400,
        maxWidth: "860px",
      }),
      el(
        "div",
        { style: { display: "flex", flexWrap: "wrap", gap: "10px", marginTop: "6px" } },
        ...(config.chips ?? []).slice(0, 4).map((t) => tag(truncate(t, 34))),
      ),
    ),
    el(
      "div",
      {
        style: {
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          minHeight: "92px",
          paddingTop: "22px",
          borderTop: `1px solid ${DARK.rule}`,
        },
      },
      text(meta, { color: DARK.muted, fontSize: "18px", fontWeight: 400 }),
      stat ? statBadge(stat, accent) : null,
    ),
  );
}

function buildPageCard(config) {
  if (config.highlights) return homeCard(config);
  return socialCard(config);
}

function buildArticleCard(config) {
  return socialCard(config, { article: true });
}

function readMatter(filePath) {
  return matter(readFileSync(filePath, "utf8"));
}

function readLocalizedPost(dir, slug, preferredLocale = "vi") {
  const basePath = resolve(dir, `${slug}.mdx`);
  const baseMdPath = resolve(dir, `${slug}.md`);
  const baseActual = existsSync(basePath) ? basePath : baseMdPath;
  const base = readMatter(baseActual);
  const localizedPath = resolve(dir, `${slug}.${preferredLocale}.mdx`);
  const localizedMdPath = resolve(dir, `${slug}.${preferredLocale}.md`);
  const localizedActual = existsSync(localizedPath)
    ? localizedPath
    : existsSync(localizedMdPath)
      ? localizedMdPath
      : null;
  const localized = localizedActual ? readMatter(localizedActual) : null;
  return {
    data: localized?.data ?? base.data,
    content: localized?.content ?? base.content,
    baseData: base.data,
    baseContent: base.content,
  };
}

function blogConfig(slug) {
  const { data, content } = readLocalizedPost(BLOG_DIR, slug, "vi");
  const tags = Array.isArray(data.tags) ? data.tags.slice(0, 5) : [];
  const minutes = readingMinutes(content);
  return {
    label: tags[0] ? `Blog · ${tags[0]}` : "Blog",
    title: String(data.title ?? "Untitled"),
    description: String(data.description ?? ""),
    date: data.date,
    chips: tags,
    footer: "Personal essays · Slow living · Books",
    statLabel: "Read",
    statValue: `${minutes} min`,
    accent: PALETTE.rose,
    accentAlt: PALETTE.amber,
    variant: "editorial",
  };
}

function projectConfig(slug) {
  const { data, content } = readLocalizedPost(PROJECTS_DIR, slug, "vi");
  const tags = Array.isArray(data.tags) ? data.tags.slice(0, 5) : [];
  return {
    label: "Project",
    title: String(data.title ?? slug),
    description: String(data.description ?? ""),
    date: data.date,
    chips: tags.length ? tags : ["Case study", "System design", "Implementation"],
    footer: "Case studies · System design · Delivery",
    statLabel: "Read",
    statValue: `${readingMinutes(content)} min`,
    accent: PALETTE.cyan,
    accentAlt: PALETTE.blue,
  };
}

function loadLibraryBooks() {
  if (!existsSync(BOOKS_DATA)) return [];
  const source = readFileSync(BOOKS_DATA, "utf8");
  const output = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
    },
  }).outputText;
  const sandbox = {
    module: { exports: {} },
    exports: {},
    // The OG cards only consume shelf metadata. Curated reading-page modules
    // are TypeScript source files and are intentionally not evaluated inside
    // this small VM loader; provide their exported data shape instead.
    require: (specifier) => specifier.startsWith("./reading/")
      ? { LAWS_OF_POWER_PAGES: [] }
      : require(specifier),
  };
  sandbox.exports = sandbox.module.exports;
  vm.runInNewContext(output, sandbox, { filename: BOOKS_DATA });
  return sandbox.module.exports.LIBRARY_BOOKS ?? [];
}

function bookConfig(book) {
  const title = book.titleEn ? `${book.title} · ${book.titleEn}` : book.title;
  const points = book.keyPoints?.vi ?? book.keyPoints?.en ?? [];
  return {
    label: "Book notes",
    title,
    description:
      book.coverNote?.vi ??
      book.coverNote?.en ??
      points[0] ??
      `${book.title} by ${book.author} — reading notes and reflection.`,
    chips: [],
    footer: book.author ? `${book.author} · Reading notes` : "Reading notes",
    stat: book.author ? ["by", book.author] : null,
    accent: PALETTE.amber,
    accentAlt: PALETTE.rose,
    variant: "editorial",
  };
}

async function renderPng(node, outPath, fonts) {
  const svg = await satori(node, {
    width: 1200,
    height: 630,
    fonts,
  });
  const png = new Resvg(svg, { fitTo: { mode: "width", value: 1200 } }).render().asPng();
  writeFileSync(outPath, png);
}

async function main() {
  console.log("🎨  Generating OG images…");

  // Bundled webfonts that match the live site: Plus Jakarta Sans for display
  // headings, Inter for body and labels. Arial Unicode is kept only as a last
  // resort for any glyph the subsets happen to miss.
  const unicode = loadLocalFont([
    "/Library/Fonts/Arial Unicode.ttf",
    "/System/Library/Fonts/Supplemental/Arial Unicode.ttf",
  ]);
  const fonts = [
    ...loadSubsetFonts("be-vietnam-pro", "OGSans", [400, 500, 600]),
    ...loadSubsetFonts("fraunces", "OGDisp", [600]),
    ...loadSubsetFonts("fraunces", "OGDisp", [400, 500], "italic"),
    ...(unicode.byteLength
      ? [
          { name: "OGUni", data: unicode, weight: 400, style: "normal" },
          { name: "OGUni", data: unicode, weight: 700, style: "normal" },
        ]
      : []),
  ].filter((font) => font.data && font.data.byteLength > 0);

  console.log(fonts.length > 0 ? `   ✓ Social-preview fonts loaded (${fonts.length})` : "   ⚠  No fonts loaded");

  for (const page of PAGE_CARDS) {
    await renderPng(buildPageCard(page), resolve(OUT_DIR, `${page.slug}.png`), fonts);
    console.log(`   ✓ public/og/${page.slug}.png`);
  }

  const blogOutDir = resolve(OUT_DIR, "blog");
  mkdirSync(blogOutDir, { recursive: true });
  const blogFiles = readdirSync(BLOG_DIR).filter(
    (file) => /\.mdx?$/.test(file) && !LOCALE_VARIANT_RE.test(file),
  );
  for (const file of blogFiles) {
    const slug = file.replace(/\.mdx?$/, "");
    await renderPng(
      buildArticleCard(blogConfig(slug)),
      resolve(blogOutDir, `${slug}.png`),
      fonts,
    );
    console.log(`   ✓ public/og/blog/${slug}.png`);
  }

  const projectsOutDir = resolve(OUT_DIR, "projects");
  mkdirSync(projectsOutDir, { recursive: true });
  const projectFiles = readdirSync(PROJECTS_DIR).filter(
    (file) => /\.mdx?$/.test(file) && !LOCALE_VARIANT_RE.test(file),
  );
  for (const file of projectFiles) {
    const slug = file.replace(/\.mdx?$/, "");
    await renderPng(
      PRODUCTS[slug] ? productCard(slug, readLocalizedPost(PROJECTS_DIR, slug, "en").data.title) : buildArticleCard(projectConfig(slug)),
      resolve(projectsOutDir, `${slug}.png`),
      fonts,
    );
    console.log(`   ✓ public/og/projects/${slug}.png`);
  }

  const books = loadLibraryBooks();
  const booksOutDir = resolve(OUT_DIR, "books");
  mkdirSync(booksOutDir, { recursive: true });
  for (const book of books) {
    await renderPng(
      buildArticleCard(bookConfig(book)),
      resolve(booksOutDir, `${book.slug}.png`),
      fonts,
    );
    console.log(`   ✓ public/og/books/${book.slug}.png`);
  }

  console.log("✅  Done\n");
}

main().catch((err) => {
  console.error("❌  OG generation failed:", err);
  process.exit(1);
});
