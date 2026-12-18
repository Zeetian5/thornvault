// THORNVAULT hand-in entrypoint.
//
// Before copying anything to the output directory this validates the
// screenshot gate for this bounty: 3-4 PNG/JPEG shots, each at most
// 256 KiB, long side at most 1280 px, short side at least 480 px.
// Failing loudly here beats failing silently at the scorer.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const GATE = {
  minShots: 3,
  maxShots: 4,
  maxBytes: 256 * 1024,
  maxLongSide: 1280,
  minShortSide: 480,
};

// Read pixel dimensions from a PNG IHDR or the first JPEG SOF segment.
// Headers only; the image data itself is never decoded.
function dimensionsOf(bytes: Uint8Array): { width: number; height: number } | null {
  const be32 = (i: number) => ((bytes[i] << 24) | (bytes[i + 1] << 16) | (bytes[i + 2] << 8) | bytes[i + 3]) >>> 0;
  const be16 = (i: number) => (bytes[i] << 8) | bytes[i + 1];
  const pngMagic = bytes.length >= 24 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  if (pngMagic) return { width: be32(16), height: be32(20) };
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  let i = 2;
  while (i + 9 < bytes.length) {
    if (bytes[i] !== 0xff) return null;
    const marker = bytes[i + 1];
    const isSof = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
    if (isSof) return { width: be16(i + 7), height: be16(i + 5) };
    i += 2 + be16(i + 2);
  }
  return null;
}

function validateShots(dir: string): string[] {
  const names = readdirSync(dir).filter((n) => !n.startsWith('.')).sort();
  if (names.length < GATE.minShots || names.length > GATE.maxShots) {
    throw new Error(`screenshots/: found ${names.length} files, gate wants ${GATE.minShots}-${GATE.maxShots}`);
  }
  for (const name of names) {
    const ext = extname(name).toLowerCase();
    if (!['.png', '.jpg', '.jpeg'].includes(ext)) {
      throw new Error(`screenshots/${name}: only PNG or JPEG pass the gate`);
    }
    const file = join(dir, name);
    const size = statSync(file).size;
    if (size > GATE.maxBytes) {
      throw new Error(`screenshots/${name}: ${size} bytes exceeds the ${GATE.maxBytes}-byte cap`);
    }
    const dims = dimensionsOf(readFileSync(file));
    if (!dims) throw new Error(`screenshots/${name}: unreadable PNG/JPEG header`);
    const longSide = Math.max(dims.width, dims.height);
    const shortSide = Math.min(dims.width, dims.height);
    if (longSide > GATE.maxLongSide || shortSide < GATE.minShortSide) {
      throw new Error(
        `screenshots/${name}: ${dims.width}x${dims.height} outside gate ` +
          `(long <= ${GATE.maxLongSide}, short >= ${GATE.minShortSide})`,
      );
    }
    console.log(`shot ok: ${name} ${dims.width}x${dims.height} ${size} bytes`);
  }
  return names;
}

const shots = validateShots(join(here, 'screenshots'));
if (!existsSync(join(here, 'game', 'index.html'))) {
  throw new Error('game/index.html is missing');
}

mkdirSync(outDir, { recursive: true });
for (const part of ['game', 'screenshots']) {
  rmSync(join(outDir, part), { recursive: true, force: true });
  cpSync(join(here, part), join(outDir, part), { recursive: true });
}

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: GATE.maxShots, max_bytes: GATE.maxBytes },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`thornvault hand-in: ${shots.length} shots, dossier ${dossier.length} bytes -> ${outDir}`);
