const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');

module.exports = function curriculumRoutes(context) {
  return {
    name: 'academy-curriculum-routes',
    async loadContent() {
      const { loadCompatibilityCourse } = await import(pathToFileURL(resolve(context.siteDir, 'scripts/babylon-compatibility.mjs')).href);
      return loadCompatibilityCourse().curriculum;
    },
    async contentLoaded({ content, actions }) {
      for (const level of content.manifest.levels) {
        if (level.status !== 'available') continue;
        const levelId = await actions.createData(level.id + '.json', JSON.stringify(level.id));
        actions.addRoute({
          path: context.baseUrl + level.id + '/',
          component: '@site/src/components/education/LevelCatalogPage.tsx',
          modules: { levelId },
          exact: true,
        });
      }
    },
  };
};
