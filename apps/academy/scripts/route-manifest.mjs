import {createCatalog,lessonRoute,lessonSource} from '../../../packages/learning-core/core.mjs';
import {loadCompatibilityCourse} from './babylon-compatibility.mjs';
import {buildPlatformEntryPages} from './platform-entry-pages.mjs';
import {loadPlatformCatalog} from '../../../courses/load.mjs';
import {createLegacyAliases} from '../../../courses/platform-catalog.mjs';
import {compatibilityCourseId} from './babylon-compatibility.mjs';
import {isMigratedRoute} from './route-migration.mjs';
import {hasPublishedLegacyRoute,selectPublishedLegacyRoutes} from './published-legacy-routes.mjs';

// URLs are relative to the project base URL, not to the domain root.
export function buildRouteManifest(manifest,registries){
 const catalog=createCatalog(manifest,registries);
 const routes=[
  {id:'home',url:''},
  {id:'roadmap',url:'roadmap/'},
  {id:'versions',url:'versions/'},
  {id:'transform-lab',url:'labs/transform/'},
  {id:'learning',url:'learn/',source:'index.md'},
 ];
 for(const level of catalog.levels.values()){
  if(level.status!=='available')continue;
  routes.push({id:'catalog-'+level.id,url:level.id+'/'});
  for(const lesson of level.availableLessons)routes.push({id:lesson.id,url:lessonRoute(lesson).slice(1),source:lessonSource(lesson)});
 }
 if(new Set(routes.map(r=>r.url)).size!==routes.length||new Set(routes.map(r=>r.id)).size!==routes.length)throw Error('Duplicate public route or route ID');
 return routes;
}
export function loadLegacyRouteManifest(){
 const {curriculum:{manifest,registries}}=loadCompatibilityCourse();
 return buildRouteManifest(manifest,registries);
}
export function loadRouteManifest(){
 const legacy=loadLegacyRouteManifest();
 const entries=buildPlatformEntryPages(legacy).map(({id,path})=>({id,url:path.slice(1)}));
 // Activate only migrations whose canonical Docusaurus page and legacy stub exist.
 const active=new Set(legacy.filter(isMigratedRoute).map(route=>route.id));
 const aliases=new Map(createLegacyAliases(loadPlatformCatalog(),compatibilityCourseId,legacy).map(a=>[a.from,a.to]));
 selectPublishedLegacyRoutes(legacy); // Fail closed rather than silently dropping a published URL.
 const redirects=[];
 const canonical=legacy.map(route=>{
  if(!active.has(route.id))return route;
  const target=aliases.get('/'+route.url);
  if(!target)throw Error('Missing active route alias: '+route.id);
  if(hasPublishedLegacyRoute(route.url))redirects.push({id:'legacy:'+route.id,url:route.url,redirectTo:target.slice(1)});
  return {...route,url:target.slice(1)};
 });
 if(redirects.length!==selectPublishedLegacyRoutes(legacy).length)throw Error('Published route migration is incomplete');
 const manifest=[...canonical,...redirects,...entries];
 if(new Set(manifest.map(r=>r.id)).size!==manifest.length||new Set(manifest.map(r=>r.url)).size!==manifest.length)throw Error('Duplicate implemented route');
 return manifest;
}
export function availableSearchIds(routes){
 return routes.filter(r=>r.scope!=='project'&&r.source?.endsWith('.mdx')).map(r=>r.id).sort();
}

export function loadActiveRedirectOptions(basePath){
 const routes=loadRouteManifest();
 return {basePath,canonicalPaths:routes.filter(r=>!r.redirectTo).map(r=>'/'+r.url),aliases:routes.filter(r=>r.redirectTo).map(r=>({from:'/'+r.url,to:'/'+r.redirectTo}))};
}
