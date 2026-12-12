// Build-time target catalog. Generated data is not a public route registration.
import {mkdirSync,writeFileSync} from 'node:fs';
import {loadPlatformCatalog} from '../../../courses/load.mjs';
import {createLegacyAliases} from '../../../courses/platform-catalog.mjs';
import {loadLegacyRouteManifest} from './route-manifest.mjs';
import {compatibilityCourseId} from './babylon-compatibility.mjs';

export function generatePlatformCatalog({output=new URL('../src/curriculum/generated/',import.meta.url),platform=loadPlatformCatalog(),legacyRoutes=loadLegacyRouteManifest()}={}){
 const aliases=createLegacyAliases(platform,compatibilityCourseId,legacyRoutes);
 const mapped=new Set(aliases.map(route=>route.from));
 const unresolvedLegacy=legacyRoutes.filter(route=>route.url&&!mapped.has('/'+route.url)).map(route=>({id:route.id,path:'/'+route.url}));
 const snapshot={schemaVersion:1,courses:platform.courses,routes:platform.routes,aliases,unresolvedLegacy};
 mkdirSync(output,{recursive:true});
 writeFileSync(new URL('platform-catalog.json',output),JSON.stringify(snapshot)+'\n');
 return snapshot;
}
