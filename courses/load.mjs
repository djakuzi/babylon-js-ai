// Node adapter. Descriptors may point to transitional source paths until PF05.
import {readFileSync,realpathSync,statSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {relative,isAbsolute,sep,resolve} from 'node:path';
import {createCourseDirectory} from './course-core.mjs';
import {loadCurriculum} from '../packages/learning-core/load.mjs';
import {createPlatformCatalog} from './platform-catalog.mjs';

export const repositoryRoot=new URL('../',import.meta.url);
function inside(root,path){
 const base=realpathSync(fileURLToPath(root));
 const target=realpathSync(resolve(base,path));
 const rel=relative(base,target);
 if(!rel||isAbsolute(rel)||rel==='..'||rel.startsWith('..'+sep))throw Error('Course source escapes repository: '+path);
 return target;
}
function json(root,path){
 return JSON.parse(readFileSync(inside(root,path),'utf8'));
}
export function loadCourseDirectory(root=repositoryRoot){
 const registry=json(root,'courses/registry.json');
 if(registry?.schemaVersion!==1||!Array.isArray(registry.courses)||!registry.courses.length)throw Error('Invalid course registry');
 const seen=new Set(),descriptors=[];
 for(const id of registry.courses){
  if(typeof id!=='string'||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)||/[\r\n]/.test(id)||seen.has(id))throw Error('Invalid or duplicate course ID: '+id);
  seen.add(id);
  const item=json(root,'courses/'+id+'/course.json');
  if(item?.id!==id)throw Error('Course descriptor ID mismatch: '+id);
  descriptors.push(item);
 }
 return createCourseDirectory(registry,descriptors);
}
export function loadRegisteredCourse(id,root=repositoryRoot){
 const descriptor=loadCourseDirectory(root).get(id);
 if(!descriptor||descriptor.status!=='available')throw Error('Course is not available: '+id);
 return loadDescriptor(descriptor,root);
}
function loadDescriptor(descriptor,root){
 const {id}=descriptor;
 const source=inside(root,descriptor.curriculumRoot);
 if(!statSync(source).isDirectory())throw Error('Invalid curriculum directory: '+id);
 const curriculumRoot=pathToFileURL(source+sep);
 const versionSource=descriptor.technology.versionPolicy;
 const policy=json(root,versionSource.path);
 const version=policy?.[versionSource.key];
 if(typeof version!=='string'||!version.trim())throw Error('Missing course technology version: '+id);
 return {descriptor,version,curriculumRoot,curriculum:loadCurriculum(curriculumRoot)};
}

export function loadPlatformCatalog(root=repositoryRoot){
 const directory=loadCourseDirectory(root);
 const loaded=new Map([...directory.values()].filter(course=>course.status==='available').map(course=>[course.id,loadDescriptor(course,root)]));
 // Reject roots that resolve to the same location, even via distinct textual paths.
 const roots=new Set();
 for(const course of loaded.values()){
  const path=course.curriculumRoot.href;
  if(roots.has(path))throw Error('Duplicate resolved curriculum root: '+course.descriptor.id);
  roots.add(path);
 }
 return createPlatformCatalog(directory,loaded);
}
