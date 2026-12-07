import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';

// Index lesson prose and code, not MDX imports, quiz answers embedded in JSX, or source URLs.
export function extractLessonText(source){
 return source.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/,'')
   .replace(/^import\s+.*$/gm,'')
   .replace(/<KnowledgeCheck\b[\s\S]*?\/>/g,' ')
   .replace(/<[^>]*>/g,' ')
   .replace(/\]\([^)]*\)/g,']')
   .replace(/https?:\/\/[^\s)]+/g,' ')
   .replace(/[`#*\[\]]+/g,' ')
   .replace(/\s+/g,' ').trim();
}
export async function buildSearchIndex(){
 const registry=JSON.parse(await readFile(new URL('../../../docs/project/curriculum/beginner.json',import.meta.url),'utf8'));
 const index={};
 for(const m of registry.modules)for(const l of m.lessons){
  if(l.status==='planned')continue;
  const source=await readFile(new URL('../../../docs/learning/beginner/'+m.id+'/'+l.id+'.mdx',import.meta.url),'utf8');
  index[l.id]=extractLessonText(source);
 }
 const dir=new URL('../static/',import.meta.url);await mkdir(dir,{recursive:true});
 await writeFile(new URL('search-index.json',dir),JSON.stringify({version:1,lessons:index})+'\n');
 console.log('Search index: '+Object.keys(index).length+' lessons.');
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)await buildSearchIndex();
