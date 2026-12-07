import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export function validateCurriculum(registry) {
  const errors = [];
  if (registry.schemaVersion !== 1 || registry.level !== 'beginner' || !Array.isArray(registry.modules)) {
    return ['Invalid registry envelope'];
  }
  const modules = new Set();
  const seen = new Set();
  for (const module of registry.modules) {
    if (!module.id || modules.has(module.id) || !Array.isArray(module.lessons)) {
      errors.push('Invalid or duplicate module: ' + module.id);
      continue;
    }
    modules.add(module.id);
    for (const lesson of module.lessons) {
      if (!lesson.id?.startsWith('beginner-' + module.id + '-') || seen.has(lesson.id)) errors.push('Invalid or duplicate ID: ' + lesson.id);
      if (lesson.module !== module.id || lesson.level !== registry.level || !lesson.title?.trim()) errors.push('Invalid metadata: ' + lesson.id);
      if (!['planned', 'ready'].includes(lesson.status)) errors.push('Invalid status: ' + lesson.id);
      if (!Array.isArray(lesson.outcomes) || !lesson.outcomes.length || lesson.outcomes.some(x => typeof x !== 'string' || !x.trim())) errors.push('Missing outcomes: ' + lesson.id);
      if (!Array.isArray(lesson.prerequisites)) errors.push('Invalid prerequisites: ' + lesson.id);
      else {
        const dependencies = new Set();
        for (const prerequisite of lesson.prerequisites) {
          if (!seen.has(prerequisite) || dependencies.has(prerequisite)) errors.push('Missing, forward, cyclic or duplicate prerequisite: ' + lesson.id + ' -> ' + prerequisite);
          dependencies.add(prerequisite);
        }
      }
      seen.add(lesson.id);
    }
  }
  return errors;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const registry = JSON.parse(readFileSync(new URL('../../../docs/project/curriculum/beginner.json', import.meta.url), 'utf8'));
  const errors = validateCurriculum(registry);
  if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
  else console.log('Validated ' + registry.modules.reduce((n, m) => n + m.lessons.length, 0) + ' planned lessons.');
}
