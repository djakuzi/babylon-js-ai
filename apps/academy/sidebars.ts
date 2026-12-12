import type { SidebarsConfig } from '@docusaurus/plugin-content-docs';
import snapshot from './src/curriculum/generated/academy.json';
import { createCatalog, lessonSource } from '../../packages/learning-core/core.mjs';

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
        customProps: { academyProgress: { kind: 'level', levelId: level.id } },
        items: level.modules.flatMap((module, index) => {
          const items = module.lessons
            .filter(lesson => lesson.status !== 'planned')
            .map(lesson => ({
              type: 'doc' as const,
              id: lessonSource(lesson).replace(/\.mdx$/, ''),
              customProps: { academyProgress: { kind: 'lesson', lessonId: lesson.id } },
            }));
          return items.length ? [{
            type: 'category' as const,
            label: String(index + 1).padStart(2, '0') + ' / ' + module.title,
            customProps: { academyProgress: { kind: 'module', levelId: level.id, moduleId: module.id } },
            items,
          }] : [];
        }),
      })),
  ],
};
export default sidebars;
