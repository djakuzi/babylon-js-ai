import {createCatalog,lessonRoute,lessonSource} from '../../../curriculum/core.mjs';
import {loadCurriculum} from '../../../curriculum/load.mjs';
import {listProjectDocs} from './project-doc-routes.mjs';

// URLs are relative to the project base URL, not to the domain root.
export function buildRouteManifest(manifest,registries,projectDocs=[]){
 const catalog=createCatalog(manifest,registries);
 const routes=[
  {id:'home',url:''},
  {id:'roadmap',url:'roadmap/'},
  {id:'versions',url:'versions/'},
  {id:'transform-lab',url:'labs/transform/'},
  {id:'learning',url:'learn/',source:'index.md'},
  {id:'project-search',url:'docs/search/'},
 ];
 for(const level of catalog.levels.values()){
  if(level.status!=='available')continue;
  routes.push({id:'catalog-'+level.id,url:level.id+'/'});
  for(const lesson of level.availableLessons)routes.push({id:lesson.id,url:lessonRoute(lesson).slice(1),source:lessonSource(lesson)});
 }
 routes.push(...projectDocs);
 if(new Set(routes.map(r=>r.url)).size!==routes.length||new Set(routes.map(r=>r.id)).size!==routes.length)throw Error('Duplicate public route or route ID');
 return routes;
}
export function loadRouteManifest(){
 const {manifest,registries}=loadCurriculum();
 return buildRouteManifest(manifest,registries,listProjectDocs());
}
export function availableSearchIds(routes){
 return routes.filter(r=>r.scope!=='project'&&r.source?.endsWith('.mdx')).map(r=>r.id).sort();
}
