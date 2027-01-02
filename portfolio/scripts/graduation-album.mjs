// Fills the album of /tot-nghiep: node scripts/graduation-album.mjs <folder of photos>
// Every photo becomes a 2048px JPEG and a small preview, without the place and camera details phones write into them.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const from = process.argv[2];
if (!from) throw new Error("Usage: node scripts/graduation-album.mjs <folder of photos>");
const site = fileURLToPath(new URL("..", import.meta.url));
const out = join(site, "public/images/tot-nghiep/album");
const photos = readdirSync(from).filter((f) => /\.(jpe?g|png|webp|heic)$/i.test(f) && !f.startsWith(".")).sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
if (!photos.length) throw new Error(`No photos in ${from}`);

rmSync(out, { recursive: true, force: true }); // only ever holds what this script made
mkdirSync(join(out, "nho"), { recursive: true });
const temp = mkdtempSync(join(tmpdir(), "album-"));
const names = [];
for (const photo of photos) {
  let file = join(from, photo);
  if (extname(photo).toLowerCase() === ".heic") { // sharp cannot open these; macOS can
    const jpg = join(temp, `${names.length}.jpg`);
    execFileSync("sips", ["-s", "format", "jpeg", file, "--out", jpg], { stdio: "ignore" });
    file = jpg;
  }
  const name = String(names.length + 1).padStart(3, "0");
  const upright = sharp(file).rotate();
  await upright.clone().resize(2048, 2048, { fit: "inside", withoutEnlargement: true }).jpeg({ quality: 84, mozjpeg: true }).toFile(join(out, `${name}.jpg`));
  await upright.clone().resize(520, 650, { fit: "cover", position: "attention" }).webp({ quality: 74 }).toFile(join(out, "nho", `${name}.webp`));
  names.push(name);
}
rmSync(temp, { recursive: true });
writeFileSync(join(site, "app/tot-nghiep/album.json"), `${JSON.stringify(names)}\n`);
console.log(`${names.length} photos in the album`);
