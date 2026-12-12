import assert from 'node:assert/strict';
import {cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname, join} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {createCatalog, lessonRoute, lessonSlug, lessonSource} from '../../../packages/learning-core/core.mjs';
import {loadCurriculum} from '../../../packages/learning-core/load.mjs';
import {loadRegisteredCourse} from '../../../courses/load.mjs';

export const MODULES_PER_LEVEL = 10;
export const LESSONS_PER_MODULE = 10;
const pad = n => String(n).padStart(2, '0');
const vocabulary = 'buffer vertex matrix texture camera mesh material light coordinate pipeline transform sample frame shader index vector normal tangent projection clipping visibility resource scene render engine object position direction rotation scale input timing update state device viewport fragment geometry depth alpha color layout storage browser memory compute uniform attribute instance command graph node pass surface'.split(' ');

// Deterministic varied text exercises indexing and MDX compilation without inventing lessons.
function fixtureText(lesson, ordinal) {
  let state = ordinal + 1;
  const word = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return vocabulary[(state >>> 16) % vocabulary.length];
  };
  const sections = Array.from({length: 5 + ordinal % 4}, (_, i) =>
    '## Fixture section ' + (i + 1) + '\n\n' +
    Array.from({length: 4}, () => Array.from({length: 24}, word).join(' ') + '.').join('\n\n')
  ).join('\n\n');
  return [
    '---', 'title: ' + lesson.title, 'slug: ' + lessonSlug(lesson),
    'sidebar_position: ' + (ordinal % LESSONS_PER_MODULE + 1), '---', '',
    "import LessonPrerequisites from '@site/src/components/education/LessonPrerequisites';",
    "import LessonProgress from '@site/src/components/education/LessonProgress';", '',
    '# ' + lesson.title, '',
    '<LessonPrerequisites id="' + lesson.id + '" />', '',
    'Synthetic F10 fixture only. Not educational content.', '',
    'f10marker' + lesson.id.replaceAll('-', ''), '', sections, '',
    '## Fixture code', '', '```ts', 'const fixtureOrdinal = ' + ordinal + ';',
    'console.log(fixtureOrdinal);', '```', '',
    '<LessonProgress id="' + lesson.id + '" />', '',
  ].join('\n');
}

// Always create a fresh OS temporary directory; never write into the source curriculum.
// The caller owns cleanup. No option to overwrite an existing destination.
export function createScalabilityFixture() {
  const {curriculumRoot,curriculum:{manifest,registries}}=loadRegisteredCourse('babylon');
  assert.equal(manifest.levels.length, 6);
  assert.deepEqual(manifest.levels.filter(l => l.status === 'available').map(l => l.id), ['beginner']);
  assert.equal(registries.length, 1);
  const original = createCatalog(manifest, registries);
  assert.equal(original.readyIds.size, 72);
  assert.equal(original.lessons.length, 72);
  const workspace = mkdtempSync(join(tmpdir(), 'academy-f10-'));
  const root = join(workspace, 'curriculum');
  try {
    cpSync(fileURLToPath(curriculumRoot), root, {recursive: true, errorOnExist: true, force: false});
    const fixtureManifest = structuredClone(manifest);
    const fixtureRegistries = structuredClone(registries);
    const beginnerAnchor = original.lessons.at(-1).id;
    let previous = beginnerAnchor;
    let ordinal = 0;
    for (const level of fixtureManifest.levels.slice(1)) {
      level.status = 'available';
      assert.ok(!existsSync(join(root, level.id)), 'Fixture would overwrite an existing level');
      const registry = {schemaVersion: 1, level: level.id, modules: []};
      for (let m = 1; m <= MODULES_PER_LEVEL; m++) {
        const module = {id: 'f10-' + pad(m), title: 'Fixture module ' + pad(m), lessons: []};
        for (let n = 1; n <= LESSONS_PER_MODULE; n++) {
          const id = level.id + '-' + module.id + '-lesson-' + pad(n);
          const lesson = {
            id, level: level.id, module: module.id,
            title: 'Fixture ' + level.id + ' ' + pad(m) + '-' + pad(n),
            status: 'ready', outcomes: ['Synthetic benchmark only'],
            prerequisites: [...new Set([previous, beginnerAnchor])],
          };
          const path = join(root, lessonSource(lesson));
          mkdirSync(dirname(path), {recursive: true});
          writeFileSync(path, fixtureText(lesson, ordinal++), {flag: 'wx'});
          module.lessons.push(lesson);
          previous = id;
        }
        registry.modules.push(module);
      }
      writeFileSync(join(root, level.id, 'registry.json'), JSON.stringify(registry, null, 2) + '\n', {flag: 'wx'});
      fixtureRegistries.push(registry);
    }
    writeFileSync(join(root, 'levels.json'), JSON.stringify(fixtureManifest, null, 2) + '\n');
    const loaded = loadCurriculum(pathToFileURL(root + '/'));
    assert.deepEqual(loaded, {manifest: fixtureManifest, registries: fixtureRegistries});
    const catalog = createCatalog(loaded.manifest, loaded.registries);
    assert.equal(ordinal, 500);
    assert.equal(catalog.readyIds.size, 572);
    assert.equal(new Set(catalog.lessons.map(lessonRoute)).size, 572);
    for (const lesson of original.lessons) {
      const path = lessonSource(lesson);
      assert.deepEqual(catalog.byId.get(lesson.id), lesson);
      assert.deepEqual(readFileSync(join(root, path)), readFileSync(new URL(path, curriculumRoot)));
    }
    return {workspace, root, syntheticLessons: ordinal, totalLessons: catalog.lessons.length};
  } catch (error) {
    rmSync(workspace, {recursive: true, force: true});
    throw error;
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const fixture = createScalabilityFixture();
  console.log(JSON.stringify(fixture));
}
