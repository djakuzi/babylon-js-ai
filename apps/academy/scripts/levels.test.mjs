import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const readJson = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const manifest = readJson('../../../courses/babylon/curriculum/levels.json');
const registry = readJson('../../../courses/babylon/curriculum/beginner/registry.json');

test('academy declares exactly six levels in competency order', () => {
  assert.equal(manifest.schemaVersion, 1);
  assert.deepEqual(manifest.levels.map(level => level.id), ['beginner', 'junior', 'middle', 'senior', 'expert', 'boss']);
  for (const level of manifest.levels) {
    assert.ok(level.title.trim());
    assert.ok(level.description.trim());
    assert.ok(['available', 'planned'].includes(level.status));
  }
});

test('only implemented Beginner is available before Foundation acceptance', () => {
  assert.deepEqual(manifest.levels.filter(level => level.status === 'available').map(level => level.id), [registry.level]);
  assert.equal(registry.level, 'beginner');
});
