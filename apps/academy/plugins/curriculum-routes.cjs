const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');

module.exports = function curriculumRoutes(context) {
  return {
    name: 'academy-curriculum-routes',
    async loadContent() {
      const { assertImplementedCourseScope } = await import(pathToFileURL(resolve(__dirname, '../scripts/implemented-course-scope.mjs')).href);
      const { loadRegisteredCourse } = await import(pathToFileURL(resolve(__dirname, '../../../courses/load.mjs')).href);
      assertImplementedCourseScope();
      const course=loadRegisteredCourse('babylon');
      return {...course.curriculum,courseId:course.descriptor.id};
    },
    async contentLoaded({ content, actions }) {
      const {courseLevelRoute}=await import(pathToFileURL(resolve(__dirname,'../../../courses/platform-catalog.mjs')).href);
      const {hasPublishedLegacyRoute}=await import(pathToFileURL(resolve(__dirname,'../scripts/published-legacy-routes.mjs')).href);
      for (const level of content.manifest.levels) {
        if (level.status !== 'available') continue;
        const target=courseLevelRoute(content.courseId,level.id);
        const levelId = await actions.createData(content.courseId+'-'+level.id + '.json', JSON.stringify(level.id));
        const courseId = await actions.createData(content.courseId+'-scope.json', JSON.stringify(content.courseId));
        actions.addRoute({
          path: context.baseUrl + target.slice(1),
          component: '@site/src/components/education/LevelCatalogPage.tsx',
          modules: { levelId, courseId },
          exact: true,
        });
        if(content.courseId==='babylon'&&hasPublishedLegacyRoute(level.id+'/')){
          const to=await actions.createData(content.courseId+'-'+level.id+'-redirect.json',JSON.stringify(target));
          actions.addRoute({path:context.baseUrl+level.id+'/',component:'@site/src/components/platform/LegacyRedirect.tsx',modules:{to},exact:true});
        }
      }
    },
  };
};
