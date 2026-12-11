import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const source = fileURLToPath(new URL('.', import.meta.url));
const destination = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000
};

function describeRefusal(error, folder) {
  const lines = [
    'OVERPRINT packaging stopped before writing a dossier.',
    'Staged files: ' + folder,
    'make.fun validation: ' + error.message
  ];
  if (/screen|image/i.test(error.message)) {
    lines.push('Place up to four real PNG or JPEG captures in screenshots/ beside main.ts. Each must be at most 256 KiB.');
  }
  return lines.join('\n');
}

mkdirSync(destination, { recursive: true });
cpSync(join(source, 'game'), join(destination, 'game'), { recursive: true });
const captures = join(destination, 'screenshots');
mkdirSync(captures, { recursive: true });
if (existsSync(join(source, 'screenshots'))) {
  cpSync(join(source, 'screenshots'), captures, { recursive: true });
}

try {
  const dossier = buildDossier(destination, caps);
  writeFileSync(join(destination, 'dossier.json'), dossier);
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  console.error(describeRefusal(error, destination));
  process.exitCode = 1;
}
