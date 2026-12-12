import { existsSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { validateAcademy, lessonSlug, lessonSource } from '../../../packages/learning-core/core.mjs';
import { loadCompatibilityCourse } from './babylon-compatibility.mjs';
import { checkLearningVersions } from './learning-versions.mjs';

// Single-registry compatibility helper for existing unit tests.
export function validateCurriculum(registry) {
  return validateAcademy({
    schemaVersion: 1,
    levels: [{id: registry?.level, title: 'Level', description: 'Level', status: 'available'}],
  }, [registry]);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const versions = checkLearningVersions();
    console.log('Learning target: Babylon.js '+versions.babylon+'; all locked projects agree.');
    const { curriculumRoot, curriculum: { registries }, version } = loadCompatibilityCourse();
    if (version !== versions.babylon) throw Error('Registered course version does not match learning policy');
    const errors = [];
    let count = 0;
    for (const registry of registries) for (const module of registry.modules) for (const lesson of module.lessons) {
      count++;
      if (lesson.status === 'planned') continue;
      const path = new URL(lessonSource(lesson), curriculumRoot);
      if (!existsSync(path)) errors.push('Available lesson has no MDX file: ' + lesson.id);
      else {
        const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(readFileSync(path, 'utf8'));
        if (!frontmatter?.[1].split(/\r?\n/).includes('slug: ' + lessonSlug(lesson))) errors.push('Wrong lesson slug: ' + lesson.id);
      }
    }
    if (errors.length) throw Error(errors.join('\n'));
    console.log('Validated ' + count + ' curriculum topics.');
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
