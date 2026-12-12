import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import { lessonSource } from '../../../packages/learning-core/core.mjs';
import { loadCompatibilityCourse } from './babylon-compatibility.mjs';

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
export async function buildSearchIndex({course=loadCompatibilityCourse(),output=new URL('../static/',import.meta.url)}={}){
 const {curriculumRoot,curriculum:{registries}}=course;
 const index={};
 for(const registry of registries)for(const m of registry.modules)for(const l of m.lessons){
  if(l.status==='planned')continue;
  const source=await readFile(new URL(lessonSource(l),curriculumRoot),'utf8');
  index[l.id]=extractLessonText(source);
 }
 await mkdir(output,{recursive:true});
 const result={version:1,lessons:index};
 await writeFile(new URL('search-index.json',output),JSON.stringify(result)+'\n');
 console.log('Search index: '+Object.keys(index).length+' lessons.');
 return result;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)await buildSearchIndex();
