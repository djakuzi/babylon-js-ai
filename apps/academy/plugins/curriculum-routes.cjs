const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');

module.exports = function curriculumRoutes(context) {
  return {
    name: 'academy-curriculum-routes',
    async loadContent() {
      const { loadCompatibilityCourse } = await import(pathToFileURL(resolve(context.siteDir, 'scripts/babylon-compatibility.mjs')).href);
      const course=loadCompatibilityCourse();
      return {...course.curriculum,courseId:course.descriptor.id};
    },
    async contentLoaded({ content, actions }) {
      const {courseLevelRoute}=await import(pathToFileURL(resolve(__dirname,'../../../courses/platform-catalog.mjs')).href);
      const {hasPublishedLegacyRoute}=await import(pathToFileURL(resolve(context.siteDir,'scripts/published-legacy-routes.mjs')).href);
      for (const level of content.manifest.levels) {
        if (level.status !== 'available') continue;
        const target=courseLevelRoute(content.courseId,level.id);
        const levelId = await actions.createData(content.courseId+'-'+level.id + '.json', JSON.stringify(level.id));
        
        actions.addRoute({
          path: context.baseUrl + target.slice(1),
          component: '@site/src/components/education/LevelCatalogPage.tsx',
          modules: { levelId },
          exact: true,
        });
        if(hasPublishedLegacyRoute(level.id+'/')){
          const to=await actions.createData(content.courseId+'-'+level.id+'-redirect.json',JSON.stringify(target));
          actions.addRoute({path:context.baseUrl+level.id+'/',component:'@site/src/components/platform/LegacyRedirect.tsx',modules:{to},exact:true});
        }
      }
    },
  };
};
