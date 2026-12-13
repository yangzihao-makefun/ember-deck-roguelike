// Ember Deck hand-in, written for the deckbuilder bounty.
// Play lives in game/index.html: eight kiln rooms, a five-card
// hand, an energy counter, enemy attack intents, block, poison
// and a reward draft after every cleared room.
// This script only stages files for the judge: it mirrors
// game/ and screenshots/ into the output directory and asks
// the vendored helper to summarise them as dossier.json.
// Try it locally with MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });
cpSync(join(here, 'game'), join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
  console.log('Ember Deck dossier written to ' + outDir);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error('Ember Deck: no dossier written: ' + err.message);
  process.exitCode = 1;
}
