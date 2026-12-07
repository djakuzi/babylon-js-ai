import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { loadCurriculum } from '../../../curriculum/load.mjs';

export function generateCurriculum({ root, output = new URL('../src/curriculum/generated/', import.meta.url) } = {}) {
  const snapshot = loadCurriculum(root);
  mkdirSync(output, { recursive: true });
  writeFileSync(new URL('academy.json', output), JSON.stringify(snapshot) + '\n');
  return snapshot;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const snapshot = generateCurriculum();
  console.log('Curriculum snapshot: ' + snapshot.registries.length + ' registries.');
}
