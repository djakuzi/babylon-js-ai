import { existsSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export function validateCurriculum(registry) {
  const errors = [];
  if (registry.schemaVersion !== 1 || registry.level !== 'beginner' || !Array.isArray(registry.modules)) {
    return ['Invalid registry envelope'];
  }
  const modules = new Set();
  const seen = new Set();
  const ready = new Set();
  const review = new Set();
  for (const module of registry.modules) {
    if (!module.id || modules.has(module.id) || !Array.isArray(module.lessons)) {
      errors.push('Invalid or duplicate module: ' + module.id);
      continue;
    }
    modules.add(module.id);
    for (const lesson of module.lessons) {
      if (!lesson.id?.startsWith('beginner-' + module.id + '-') || seen.has(lesson.id)) errors.push('Invalid or duplicate ID: ' + lesson.id);
      if (lesson.module !== module.id || lesson.level !== registry.level || !lesson.title?.trim()) errors.push('Invalid metadata: ' + lesson.id);
      if (!['planned', 'review', 'ready'].includes(lesson.status)) errors.push('Invalid status: ' + lesson.id);
      if (!Array.isArray(lesson.outcomes) || !lesson.outcomes.length || lesson.outcomes.some(x => typeof x !== 'string' || !x.trim())) errors.push('Missing outcomes: ' + lesson.id);
      if (!Array.isArray(lesson.prerequisites)) errors.push('Invalid prerequisites: ' + lesson.id);
      else {
        const dependencies = new Set();
        for (const prerequisite of lesson.prerequisites) {
          if (!seen.has(prerequisite) || dependencies.has(prerequisite)) errors.push('Missing, forward, cyclic or duplicate prerequisite: ' + lesson.id + ' -> ' + prerequisite);
          if (lesson.status === 'ready' && !ready.has(prerequisite)) errors.push('Unavailable prerequisite for ready lesson: ' + lesson.id);
          if (lesson.status === 'review' && !ready.has(prerequisite) && !review.has(prerequisite)) errors.push('Unavailable prerequisite for review lesson: ' + lesson.id);
          dependencies.add(prerequisite);
        }
      }
      seen.add(lesson.id);
      if (lesson.status === 'ready') ready.add(lesson.id);
      if (lesson.status === 'review') review.add(lesson.id);
    }
  }
  return errors;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const registry = JSON.parse(readFileSync(new URL('../../../docs/project/curriculum/beginner.json', import.meta.url), 'utf8'));
  const errors = validateCurriculum(registry);
  for (const module of registry.modules) for (const lesson of module.lessons) {
    if (lesson.status === 'planned') continue;
    const path = new URL('../../../docs/learning/beginner/' + module.id + '/' + lesson.id + '.mdx', import.meta.url);
    if (!existsSync(path)) errors.push('Ready lesson has no MDX file: ' + lesson.id);
    else if (!readFileSync(path, 'utf8').split(/\r?\n/).includes('slug: /beginner/' + lesson.id)) errors.push('Wrong lesson slug: ' + lesson.id);
  }
  if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
  else console.log('Validated ' + registry.modules.reduce((n, m) => n + m.lessons.length, 0) + ' curriculum topics.');
}
