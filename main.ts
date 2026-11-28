// Entry point for "Estonia in Numbers" (Node 22, standard library only).
//
// The deliverable is the static site under app/ — plain ES modules + CSS that
// a desktop or phone browser opens directly at app/index.html with no build
// step and no network access. This program packages that site for judging: it
// mirrors app/ and screenshots/ into the output directory and emits
// dossier.json, the manifest the make.fun judge reads (cover screenshot, the
// first-load file list and byte counts, and the full source).
//
// vendor/makefun-frontend.ts is the unmodified make.fun library; the scorer
// requires the dossier it writes to match its own copy byte for byte, so the
// buildDossier options below are fixed by the scorer's caps.
//
// Local use:
//   node serve.ts                      # serve the site at http://localhost:8080
//   MAKEFUN_OUTPUT_DIR=out node main.ts  # build out/dossier.json outside the grader

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });

mkdirSync(join(out, 'screenshots'), { recursive: true });
const shots = join(here, 'screenshots');
if (existsSync(shots)) cpSync(shots, join(out, 'screenshots'), { recursive: true });

// Scorer caps (reference/gate.json): at most 4 screenshots, each <= 256 KiB;
// app/ <= 993 files and <= 16 MiB. text_max_bytes only shapes the text the
// judge sees, it does not reject the entry.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));

// Self-check: walk what we just shipped and fail loudly if any scorer cap is
// exceeded, so a bad build surfaces here instead of at judging time.
import { readdirSync, statSync } from 'node:fs';

function tree(dir) {
  let files = 0, bytes = 0, biggest = null;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const s = statSync(p);
    if (s.isDirectory()) {
      const sub = tree(p);
      files += sub.files; bytes += sub.bytes;
      if (!biggest || sub.biggest.bytes > biggest.bytes) biggest = sub.biggest;
    } else {
      files++; bytes += s.size;
      if (!biggest || s.size > biggest.bytes) biggest = { path: p, bytes: s.size };
    }
  }
  return { files, bytes, biggest };
}

const appTree = tree(join(out, 'app'));
const shotsTree = tree(join(out, 'screenshots'));
const problems = [];
if (appTree.files > caps.app_max_files) problems.push(`app files ${appTree.files} > ${caps.app_max_files}`);
if (appTree.bytes > caps.app_max_bytes) problems.push(`app bytes ${appTree.bytes} > ${caps.app_max_bytes}`);
if (shotsTree.files > caps.screenshots.max) problems.push(`screenshots ${shotsTree.files} > ${caps.screenshots.max}`);
if (shotsTree.biggest && shotsTree.biggest.bytes > caps.screenshots.max_bytes)
  problems.push(`screenshot ${shotsTree.biggest.path} ${shotsTree.biggest.bytes} > ${caps.screenshots.max_bytes}`);

console.log(`dossier: ${statSync(join(out, 'dossier.json')).size} bytes`);
console.log(`app: ${appTree.files} files, ${appTree.bytes} bytes (caps ${caps.app_max_files}/${caps.app_max_bytes})`);
console.log(`screenshots: ${shotsTree.files} files, largest ${shotsTree.biggest?.bytes ?? 0} bytes (cap ${caps.screenshots.max_bytes})`);
if (problems.length) {
  console.error('CAP CHECK FAILED:\n  ' + problems.join('\n  '));
  process.exitCode = 1;
} else {
  console.log('cap check: OK');
}