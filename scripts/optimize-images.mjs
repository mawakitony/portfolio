import { readdir, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const publicDir = path.join(root, "public");
const QUALITY = 78;

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(full)));
    else if (/\.(png|jpe?g)$/i.test(entry.name)) files.push(full);
  }
  return files;
}

function maxWidthFor(relativePath) {
  if (relativePath.startsWith("projets/affiches/")) return 1600;
  if (relativePath.startsWith("projets/web/")) return 800;
  return null;
}

async function toWebp(input, output, maxWidth) {
  const image = sharp(input, { failOn: "none" }).rotate();
  const meta = await image.metadata();
  const width = Math.min(maxWidth, meta.width || maxWidth);
  const info = await image
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: QUALITY })
    .toFile(output);
  return { width: info.width, height: info.height, size: info.size };
}

async function squarePng(input, output, size) {
  await sharp(input, { failOn: "none" })
    .rotate()
    .resize(size, size, { fit: "cover", position: "centre" })
    .png({ compressionLevel: 9 })
    .toFile(output);
}

async function squareWebp(input, output, size) {
  const info = await sharp(input, { failOn: "none" })
    .rotate()
    .resize(size, size, { fit: "cover", position: "centre" })
    .webp({ quality: QUALITY })
    .toFile(output);
  return { width: info.width, height: info.height, size: info.size };
}

const avatarSource = path.join(root, "src", "assets", "hero-profile.png");
await mkdir(publicDir, { recursive: true });
await squarePng(avatarSource, path.join(publicDir, "favicon-32.png"), 32);
await squarePng(avatarSource, path.join(publicDir, "apple-touch-icon.png"), 180);
const avatar96 = await squareWebp(avatarSource, path.join(publicDir, "avatar-96.webp"), 96);
const avatar600 = await squareWebp(avatarSource, path.join(publicDir, "avatar-600.webp"), 600);

const files = await walk(publicDir);
for (const file of files) {
  const relative = path.relative(publicDir, file).replaceAll("\\", "/");
  const maxWidth = maxWidthFor(relative);
  if (!maxWidth) continue;
  const parsed = path.parse(file);
  const fullOut = path.join(parsed.dir, `${parsed.name}.webp`);
  const smallOut = path.join(parsed.dir, `${parsed.name}-400.webp`);
  const full = await toWebp(file, fullOut, maxWidth);
  const small = await toWebp(file, smallOut, 400);
  console.log(`${relative} -> ${full.width}x${full.height} (${full.size} o), ${small.width}x${small.height}`);
}

console.log(`avatar 96 ${avatar96.size} o, avatar 600 ${avatar600.size} o`);
