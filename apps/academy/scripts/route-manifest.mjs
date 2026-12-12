import {createCatalog,lessonRoute,lessonSource} from '../../../curriculum/core.mjs';
import {loadCompatibilityCourse} from './babylon-compatibility.mjs';
import {buildPlatformEntryPages} from './platform-entry-pages.mjs';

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
 return [...legacy,...entries];
}
export function availableSearchIds(routes){
 return routes.filter(r=>r.scope!=='project'&&r.source?.endsWith('.mdx')).map(r=>r.id).sort();
}
