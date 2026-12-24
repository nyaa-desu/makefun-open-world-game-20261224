// Emberfall Vale — hand-in runner for the open-world entry.
//
// This program gathers the finished game and its four screenshots into
// the output folder the grader expects, then asks the vendored dossier
// builder to describe that bundle and stores the result as dossier.json.
// It only ever creates or overwrites its own outputs (game/, screenshots/
// and dossier.json); anything else already sitting in the output folder
// is left exactly as found.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildDossier, DossierError } from './vendor/makefun-game.ts';

// Size ceilings the dossier builder enforces while it inventories the
// bundle: roomy for the game itself, strict for text and screenshots.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// The folder this file lives in; game/ and screenshots/ sit beside it.
function entryDir(): string {
  return dirname(fileURLToPath(import.meta.url));
}

// Where the bundle goes: the harness points MAKEFUN_OUTPUT_DIR at its
// collection folder, and /output is the fallback when it does not.
function outputDir(): string {
  return resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
}

// Mirror one source tree into the bundle. A missing source still leaves
// an empty destination folder behind, so the bundle shape stays stable
// and the dossier builder is the one to complain about absent content.
function copyTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  if (existsSync(from)) {
    cpSync(from, to, { recursive: true });
  }
}

// Build the dossier text for a finished bundle and store it. Returns
// how many bytes were written, for the receipt line in main().
function writeDossier(outDir: string): number {
  const text = buildDossier(outDir, CAPS);
  writeFileSync(join(outDir, 'dossier.json'), text);
  return Buffer.byteLength(text, 'utf8');
}

function main(): void {
  const here = entryDir();
  const outDir = outputDir();

  mkdirSync(outDir, { recursive: true });
  copyTree(join(here, 'game'), join(outDir, 'game'));
  copyTree(join(here, 'screenshots'), join(outDir, 'screenshots'));

  try {
    const dossierBytes = writeDossier(outDir);
    console.log(
      `Emberfall Vale bundled into ${outDir} (dossier.json: ${dossierBytes} bytes)`,
    );
  } catch (err) {
    if (err instanceof DossierError) {
      // A rejected bundle gets a clear message and a failing exit code,
      // and no half-written dossier is left behind.
      console.error(`Emberfall Vale dossier failed: ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
}

main();
