import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { loadCurriculum } from '../../../packages/learning-core/load.mjs';
import { loadRegisteredCourse } from '../../../courses/load.mjs';
import { assertImplementedCourseScope } from './implemented-course-scope.mjs';
import { generatePlatformCatalog } from './generate-platform-catalog.mjs';

export function generateCurriculum({ root, output = new URL('../src/curriculum/generated/', import.meta.url) } = {}) {
  // Compatibility snapshot until course-aware UI replaces the single-course consumer.
  if (!root) assertImplementedCourseScope();
  const snapshot = root ? loadCurriculum(root) : loadRegisteredCourse('babylon').curriculum;
  mkdirSync(output, { recursive: true });
  writeFileSync(new URL('academy.json', output), JSON.stringify(snapshot) + '\n');
  if (!root) generatePlatformCatalog({output});
  return snapshot;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const snapshot = generateCurriculum();
  console.log('Curriculum snapshot: ' + snapshot.registries.length + ' registries.');
}
