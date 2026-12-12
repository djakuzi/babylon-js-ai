import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {validateAcademy} from '../../../packages/learning-core/core.mjs';
import {loadRegisteredCourse} from '../../../courses/load.mjs';
import {assertImplementedCourseScope} from './implemented-course-scope.mjs';
import {checkLearningVersions} from './learning-versions.mjs';

export const releasePolicy=JSON.parse(readFileSync(new URL('../release/manifest.json',import.meta.url),'utf8'));

// Content readiness and publication authorization are independent gates.
export function releaseErrors(manifest,registries,policy=releasePolicy){
 const errors=validateAcademy(manifest,registries);
 if(errors.length)return errors;
 if(policy?.schemaVersion!==1||!Array.isArray(policy.requiredLevels)||!policy.requiredLevels.length)return ['Invalid release policy'];
 const required=new Set();
 for(const requirement of policy.requiredLevels){
  if(typeof requirement?.id!=='string'||required.has(requirement.id)||!Number.isSafeInteger(requirement.modules)||requirement.modules<1||!Number.isSafeInteger(requirement.lessons)||requirement.lessons<1){
   errors.push('Invalid release requirement: '+requirement?.id);continue;
  }
  required.add(requirement.id);
  const registry=registries.find(r=>r.level===requirement.id);
  if(!registry||!manifest.levels.some(l=>l.id===requirement.id&&l.status==='available')){
   errors.push('Required level not available: '+requirement.id);continue;
  }
  const lessons=registry.modules.flatMap(m=>m.lessons);
  if(registry.modules.length!==requirement.modules||lessons.length!==requirement.lessons)errors.push('Release requires '+requirement.modules+' modules and '+requirement.lessons+' lessons: '+requirement.id);
  for(const lesson of lessons)if(lesson.status!=='ready')errors.push('Not ready: '+lesson.id);
 }
 for(const level of manifest.levels)if(level.status==='available'&&!required.has(level.id))errors.push('Available level outside release scope: '+level.id);
 return errors;
}
export function publicationErrors(manifest,registries,policy=releasePolicy){
 const errors=releaseErrors(manifest,registries,policy);
 if(policy?.publicationApproved!==true)errors.push('Publication not approved: '+(policy?.target??'unknown'));
 return errors;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 try{
  assertImplementedCourseScope();
  checkLearningVersions();
  const {curriculum:{manifest,registries}}=loadRegisteredCourse('babylon');
  const errors=publicationErrors(manifest,registries);
  if(errors.length)throw Error(errors.join('\n'));
  console.log('Release gate: '+releasePolicy.target+' approved.');
 }catch(error){console.error(error.message);process.exitCode=1;}
}
