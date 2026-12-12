const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
module.exports=function platformEntryRoutes(context){
 return {
  name:'academy-platform-entry-routes',
  async loadContent(){
   const {loadLegacyRouteManifest}=await import(pathToFileURL(resolve(context.siteDir,'scripts/route-manifest.mjs')).href);
   const {buildPlatformEntryPages}=await import(pathToFileURL(resolve(context.siteDir,'scripts/platform-entry-pages.mjs')).href);
   return buildPlatformEntryPages(loadLegacyRouteManifest());
  },
  async contentLoaded({content,actions}){
   for(const entry of content){
    const data=await actions.createData(entry.id.replaceAll(':','-')+'.json',JSON.stringify(entry.page));
    actions.addRoute({path:context.baseUrl+entry.path.slice(1),component:'@site/src/components/platform/PlatformEntryPage.tsx',modules:{page:data},exact:true});
   }
  },
 };
};
