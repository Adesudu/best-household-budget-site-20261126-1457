// Dapur & Dompet — entry program for make.fun's household budget site bounty.
// Node 22, standard library only. It takes this repository's app/ (the static
// budget site) and screenshots/ (renders of the site in a browser) and hands
// them in: it copies both into the output directory and writes dossier.json,
// the summary the judge reads, using the vendored make.fun library.
// The library file vendor/makefun-frontend.ts must stay exactly as the kit
// shipped it: the scorer rebuilds the dossier with its own copy and compares
// the two byte for byte, so this program never edits the library's output.
//
// Run it outside the grader with MAKEFUN_OUTPUT_DIR set:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Inside the grader the output directory is /output. Both runs must produce
// the same bytes, so nothing here depends on the time, the environment, or
// any file outside this repository.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// The directory this file lives in is the repository root.
const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Start from a clean output directory so a stale file from an earlier run
// can never leak into the handed-in entry. Only the directory's contents
// are cleared, never the directory itself: the grader runs as an
// unprivileged user whose parent directory is read-only, so removing the
// directory itself fails with EACCES. The dossier builder always sees
// exactly this repository's app/ and screenshots/ — and two runs write
// identical bytes.
mkdirSync(outputDir, { recursive: true });
for (const entry of readdirSync(outputDir)) {
  rmSync(join(outputDir, entry), { recursive: true, force: true });
}

// The whole static site, exactly as it ships.
cpSync(join(repoRoot, 'app'), join(outputDir, 'app'), { recursive: true });

// The screenshots, in name order; the first one is the cover image.
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// The dossier the judge reads: screenshots, first-load totals and source.
// Limits match the gate's caps: text at most 160 KiB, at most 4 screenshots
// of at most 256 KiB each, app/ at most 993 entries and 16 MiB.
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
