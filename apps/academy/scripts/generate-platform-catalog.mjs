// Build-time target catalog. Generated data is not a public route registration.
import {mkdirSync,writeFileSync} from 'node:fs';
import {loadPlatformCatalog} from '../../../courses/load.mjs';
import {createLegacyAliases,courseDirectoryCards,courseNavigationEntries} from '../../../courses/platform-catalog.mjs';
import {loadLegacyRouteManifest} from './route-manifest.mjs';
import {selectPublishedLegacyRoutes} from './published-legacy-routes.mjs';

export function generatePlatformCatalog({output=new URL('../src/curriculum/generated/',import.meta.url),platform=loadPlatformCatalog(),legacyRoutes=loadLegacyRouteManifest()}={}){
 const published=selectPublishedLegacyRoutes(legacyRoutes);
 const aliases=createLegacyAliases(platform,'babylon',published);
 const mapped=new Set(aliases.map(route=>route.from));
 const unresolvedLegacy=published.filter(route=>route.url&&!mapped.has('/'+route.url)).map(route=>({id:route.id,path:'/'+route.url}));
 const snapshot={schemaVersion:1,courses:platform.courses,routes:platform.routes,aliases,unresolvedLegacy};
 mkdirSync(output,{recursive:true});
 writeFileSync(new URL('platform-catalog.json',output),JSON.stringify(snapshot)+'\n');
 writeFileSync(new URL('course-directory.json',output),JSON.stringify({schemaVersion:1,courses:courseDirectoryCards(platform)})+'\n');
 writeFileSync(new URL('course-navigation.json',output),JSON.stringify({schemaVersion:1,courses:courseNavigationEntries(platform)})+'\n');
 return snapshot;
}
