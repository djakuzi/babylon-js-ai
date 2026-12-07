import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {validateCurriculum} from './validate-curriculum.mjs';
export function releaseErrors(registry){
 const errors=validateCurriculum(registry);
 if(errors.length)return errors;
 const lessons=registry.modules.flatMap(m=>m.lessons);
 if(registry.modules.length!==12||lessons.length!==72)errors.push('Beginner release requires 12 modules and 72 lessons');
 for(const lesson of lessons)if(lesson.status!=='ready')errors.push('Not ready: '+lesson.id);
 return errors;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const registry=JSON.parse(readFileSync(new URL('../../../docs/project/curriculum/beginner.json',import.meta.url),'utf8'));
 const errors=releaseErrors(registry);
 if(errors.length){console.error(errors.join('\n'));process.exitCode=1;}
 else console.log('Release gate: all 72 lessons ready.');
}
