import test from 'node:test';
import assert from 'node:assert/strict';
import { decodeProgress, changeProgress, isApplied } from '../src/curriculum/progress.ts';

const ids = new Set(['a', 'b']);
test('invalid or corrupted local storage is ignored', () => {
  for (const raw of [null, '{', '[]', 'null', '5']) assert.deepEqual(decodeProgress(raw, ids), {});
});
test('unknown IDs and invalid values are discarded', () => {
  assert.deepEqual(decodeProgress('{"a":"studied","b":"invalid","future":"mastered"}', ids), {a:'studied'});
});
test('planned lessons cannot be marked', () => {
  const previous = {a:'studied'};
  assert.equal(changeProgress(previous, 'future', 'mastered', ids), previous);
});
test('progress can be updated and reset without mutation', () => {
  const previous = {a:'studied'};
  const next = changeProgress(previous, 'a', 'applied', ids);
  assert.deepEqual(previous, {a:'studied'});
  assert.deepEqual(next, {a:'applied'});
  assert.deepEqual(changeProgress(next, 'a', null, ids), {});
});
test('reading and practice are not equivalent to applied', () => {
  assert.equal(isApplied('studied'), false);
  assert.equal(isApplied('practiced'), false);
  assert.equal(isApplied('applied'), true);
  assert.equal(isApplied('mastered'), true);
});
