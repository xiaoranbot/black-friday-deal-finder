// Hand-in program: copy app/ and screenshots/ to the output directory and
// write dossier.json with the kit's buildDossier. Outside the grader,
// MAKEFUN_OUTPUT_DIR stands in for /output.
import { buildDossier } from './vendor/makefun-frontend.ts';
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR
  ? resolve(repoRoot, process.env.MAKEFUN_OUTPUT_DIR)
  : '/output';

const appSrc = resolve(repoRoot, 'app');
const shotsSrc = resolve(repoRoot, 'screenshots');

if (!existsSync(appSrc)) throw new Error(`main.ts: no app/ directory at ${appSrc}`);
if (!existsSync(shotsSrc)) throw new Error(`main.ts: no screenshots/ directory at ${shotsSrc}`);

mkdirSync(outDir, { recursive: true });
// Never remove outDir itself: in the grader /output is a mounted volume,
// and removing a mount point fails. Clean only what we own inside it.
rmSync(resolve(outDir, 'app'), { recursive: true, force: true });
rmSync(resolve(outDir, 'screenshots'), { recursive: true, force: true });
rmSync(resolve(outDir, 'dossier.json'), { force: true });
cpSync(appSrc, resolve(outDir, 'app'), { recursive: true });
cpSync(shotsSrc, resolve(outDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 3, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(resolve(outDir, 'dossier.json'), dossier);
console.log(`main.ts: wrote ${resolve(outDir, 'dossier.json')} (${dossier.length} bytes)`);
