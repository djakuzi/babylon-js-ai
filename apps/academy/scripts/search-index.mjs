import {readFile,mkdir,writeFile,rm,rename,mkdtemp} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {lessonSource} from '../../../packages/learning-core/core.mjs';
import {loadCourseDirectory,loadRegisteredCourse,repositoryRoot} from '../../../courses/load.mjs';
import {extractLessonText,courseSearchPath,readCourseSearchIndex} from '../../../packages/learning-core/search.mjs';

export async function collectLessonText(course){
 const {curriculumRoot,curriculum:{registries}}=course;
 const index=Object.create(null);
 for(const registry of registries)for(const m of registry.modules)for(const l of m.lessons){
  if(l.status==='planned')continue;
  if(Object.hasOwn(index,l.id))throw Error('Duplicate search lesson: '+l.id);
  const source=await readFile(new URL(lessonSource(l),curriculumRoot),'utf8');
  index[l.id]=extractLessonText(source);
 }
 return {...index};
}

// Explicit courses allow isolated tests and future course consumers. Production
// generation uses only the available registered course set, never planned ones.
export async function buildSearchIndexes({root=repositoryRoot,courses,output=new URL('../static/',import.meta.url)}={}){
 const selected=courses??[...loadCourseDirectory(root).values()].filter(c=>c.status==='available').map(c=>loadRegisteredCourse(c.id,root));
 const indexes=new Map();
 for(const course of selected){
  const courseId=course.descriptor.id;
  courseSearchPath(courseId);
  if(course.descriptor.status!=='available'||indexes.has(courseId))throw Error('Invalid or duplicate search course: '+courseId);
  const result={version:2,courseId,lessons:await collectLessonText(course)};
  readCourseSearchIndex(result,courseId);
  indexes.set(courseId,result);
 }
 // Collect and validate before replacing the owned generated subtree.
 await mkdir(output,{recursive:true});
 const searchRoot=new URL('search/',output);
 await mkdir(searchRoot,{recursive:true});
 const staged=pathToFileURL((await mkdtemp(new URL('.courses-',searchRoot)))+'/');
 try{
  for(const [id,index] of indexes){
   const relative=courseSearchPath(id).slice('/search/courses/'.length);
   const target=new URL(relative,staged);
   await mkdir(new URL('./',target),{recursive:true});
   await writeFile(target,JSON.stringify(index)+'\n');
  }
  await rm(new URL('courses/',searchRoot),{recursive:true,force:true});
  await rename(staged,new URL('courses/',searchRoot));
 }finally{await rm(staged,{recursive:true,force:true});}
 // The historically published unscoped file remains a derived Babylon-only
 // compatibility artifact. No other course may populate it.
 const legacy=new URL('search-index.json',output);
 if(indexes.has('babylon'))await writeFile(legacy,JSON.stringify({version:1,lessons:indexes.get('babylon').lessons})+'\n');
 else await rm(legacy,{force:true});
 console.log('Search indexes: '+[...indexes].map(([id,index])=>id+'='+Object.keys(index.lessons).length).join(', '));
 return indexes;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)await buildSearchIndexes();
