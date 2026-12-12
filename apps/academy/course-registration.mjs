// Implemented Academy adapters, not the available course directory.
export const courseRegistrations=Object.freeze([
 Object.freeze({courseId:'babylon',docsPluginId:'default',sidebarPath:'./sidebars.ts',overviewComponent:'@site/src/components/courses/BabylonCourseHome.tsx'}),
]);

export function buildCourseDocsOptions(course,registration,repositoryUrl){
 if(!course||course.id!==registration.courseId||course.status!=='available')throw Error('Course docs registration identity mismatch');
 if(typeof course.id!=='string'||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(course.id)||/[\r\n]/.test(course.id))throw Error('Invalid docs course ID');
 if(registration.docsPluginId!=='default'&&registration.docsPluginId!==course.id)throw Error('Invalid docs plugin identity');
 if(typeof course.curriculumRoot!=='string'||!course.curriculumRoot.startsWith('courses/'+course.id+'/')||!course.curriculumRoot.split('/').every(part=>/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(part)&&!/[\r\n]/.test(part)))throw Error('Invalid course docs root');
 if(typeof registration.sidebarPath!=='string'||!/^\.\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.ts$/.test(registration.sidebarPath)||/[\r\n]/.test(registration.sidebarPath))throw Error('Invalid course sidebar path');
 return {
  id:registration.docsPluginId,path:'../../'+course.curriculumRoot,routeBasePath:'courses/'+course.id+'/learn',
  exclude:['**/AGENTS.md'],sidebarPath:registration.sidebarPath,sidebarCollapsible:true,sidebarCollapsed:true,
  editUrl:({docPath})=>repositoryUrl+'/edit/main/'+course.curriculumRoot+'/'+docPath,
 };
}
