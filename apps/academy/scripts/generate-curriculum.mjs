import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { loadCurriculum } from '../../../curriculum/load.mjs';
import { loadRegisteredCourse } from '../../../courses/load.mjs';

export function generateCurriculum({ root, output = new URL('../src/curriculum/generated/', import.meta.url) } = {}) {
  // Compatibility snapshot until course-aware UI replaces the single-course consumer.
  const snapshot = root ? loadCurriculum(root) : loadRegisteredCourse('babylon').curriculum;
  mkdirSync(output, { recursive: true });
  writeFileSync(new URL('academy.json', output), JSON.stringify(snapshot) + '\n');
  return snapshot;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const snapshot = generateCurriculum();
  console.log('Curriculum snapshot: ' + snapshot.registries.length + ' registries.');
}
