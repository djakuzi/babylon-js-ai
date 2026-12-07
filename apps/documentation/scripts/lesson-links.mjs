import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export function inspectLinks(registry, sources) {
 const ids=new Set(registry.modules.flatMap(m=>m.lessons).filter(l=>l.status!=='planned').map(l=>l.id));
 const errors=[], external=new Map();
 for(const [id,source] of Object.entries(sources)){
  for(const [,url] of source.matchAll(/\]\(([^)\s]+)\)/g)){
   if(url.startsWith('/learn/beginner/')){
    const target=url.split(/[?#]/)[0].replace(/^\/learn\/beginner\//,'').replace(/\/$/,'');
    if(!ids.has(target))errors.push(id+' -> '+url);
   }else if(/^https?:\/\//.test(url)){
    const lessons=external.get(url)||new Set();lessons.add(id);external.set(url,lessons);
   }
  }
 }
 return {errors,external:[...external.entries()].sort(([a],[b])=>a.localeCompare(b)).map(([url,ids])=>({url,lessons:[...ids]}))};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const registry=JSON.parse(readFileSync(new URL('../../../docs/project/curriculum/beginner.json',import.meta.url),'utf8'));
 const sources={};
 for(const m of registry.modules)for(const l of m.lessons){
  if(l.status==='planned')continue;
  sources[l.id]=readFileSync(new URL('../../../docs/learning/beginner/'+m.id+'/'+l.id+'.mdx',import.meta.url),'utf8');
 }
 const report=inspectLinks(registry,sources);
 if(process.argv.includes('--json'))console.log(JSON.stringify(report,null,2));
 else console.log('Checked '+Object.keys(sources).length+' lessons; '+report.external.length+' distinct external URLs inventoried.');
 if(report.errors.length){console.error(report.errors.join('\n'));process.exitCode=1;}
}
