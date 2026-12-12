import { existsSync, readFileSync } from 'node:fs';
import { validateAcademy } from './core.mjs';

// Explicit source required: the shared loader does not select a default course.
export function loadCurriculum(root) {
  if (!(root instanceof URL) || root.protocol !== 'file:' || !root.pathname.endsWith('/')) throw Error('Expected explicit file URL for curriculum directory');
  const manifest = JSON.parse(readFileSync(new URL('levels.json', root), 'utf8'));
  if (!Array.isArray(manifest?.levels)) throw Error('Invalid level manifest');
  const registries = [];
  for (const level of manifest.levels) {
    if (typeof level?.id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(level.id)) {
      throw Error('Invalid level ID');
    }
    const source = new URL(level.id + '/registry.json', root);
    if (existsSync(source)) {
      const registry = JSON.parse(readFileSync(source, 'utf8'));
      if (registry?.level !== level.id) throw Error('Registry level mismatch: ' + level.id);
      registries.push(registry);
    }
  }
  const errors = validateAcademy(manifest, registries);
  if (errors.length) throw Error(errors.join('\n'));
  return { manifest, registries };
}
