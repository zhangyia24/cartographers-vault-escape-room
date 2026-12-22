// Hand-in program for "The Cartographer's Vault", an escape room game.
// Copies game/ and screenshots/ from this repository into the output
// directory and writes dossier.json with the kit's buildDossier library.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's caps for this bounty: dossier text, screenshot count and size,
// and the game/ tree limits.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyEntryTree(name: string): void {
  cpSync(join(repoRoot, name), join(outDir, name), { recursive: true });
}

mkdirSync(outDir, { recursive: true });
copyEntryTree('game');
copyEntryTree('screenshots');
writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
console.log('dossier.json written to', outDir);
