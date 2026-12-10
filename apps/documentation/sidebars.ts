import type { SidebarsConfig } from '@docusaurus/plugin-content-docs';
import snapshot from './src/curriculum/generated/academy.json';
import { createCatalog, lessonSource } from '../../curriculum/core.mjs';

// The same validated curriculum snapshot drives the catalog and lesson navigation.
// Explicit doc IDs preserve the public slugs; folder names never determine teaching order.
const catalog = createCatalog(snapshot.manifest, snapshot.registries);
const sidebars: SidebarsConfig = {
  learning: [
    'index',
    ...Array.from(catalog.levels.values())
      .filter(level => level.status === 'available' && level.availableLessons.length > 0)
      .map(level => ({
        type: 'category' as const,
        label: level.title,
        items: level.modules.flatMap((module, index) => {
          const items = module.lessons
            .filter(lesson => lesson.status !== 'planned')
            .map(lesson => lessonSource(lesson).replace(/\.mdx$/, ''));
          return items.length ? [{
            type: 'category' as const,
            label: String(index + 1).padStart(2, '0') + ' / ' + module.title,
            items,
          }] : [];
        }),
      })),
  ],
};
export default sidebars;
