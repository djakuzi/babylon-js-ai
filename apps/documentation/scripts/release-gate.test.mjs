import test from 'node:test';
import assert from 'node:assert/strict';
import {loadCurriculum} from '../../../curriculum/load.mjs';
import {releaseErrors,publicationErrors,releasePolicy} from './release-gate.mjs';
const {manifest,registries}=loadCurriculum();
const fixture=()=>structuredClone({manifest,registries,policy:releasePolicy});
test('complete current registry satisfies content gate',()=>assert.deepEqual(releaseErrors(manifest,registries),[]));
test('review material blocks content gate',()=>{const f=fixture();f.registries[0].modules.at(-1).lessons.at(-1).status='review';assert.match(releaseErrors(f.manifest,f.registries,f.policy).join('\n'),/Not ready:/);});
test('incomplete registry blocks content gate',()=>{const f=fixture();f.registries[0].modules.at(-1).lessons.pop();assert.match(releaseErrors(f.manifest,f.registries,f.policy).join('\n'),/Release requires/);});
test('Foundation cannot publish until separately approved',()=>{
 assert.match(publicationErrors(manifest,registries).join('\n'),/Publication not approved/);
 assert.deepEqual(publicationErrors(manifest,registries,{...releasePolicy,publicationApproved:true}),[]);
});
test('second level requires explicit release scope, not Beginner counts',()=>{
 const f=fixture();f.manifest.levels[1].status='available';
 f.registries.push({schemaVersion:1,level:'junior',modules:[{id:'fixture',title:'Fixture',lessons:[{id:'junior-fixture-a',module:'fixture',level:'junior',title:'Fixture',status:'ready',outcomes:['Test'],prerequisites:[f.registries[0].modules[0].lessons[0].id]}]}]});
 assert.match(releaseErrors(f.manifest,f.registries,f.policy).join('\n'),/outside release scope/);
 f.policy.requiredLevels.push({id:'junior',modules:1,lessons:1});
 assert.deepEqual(releaseErrors(f.manifest,f.registries,f.policy),[]);
});
test('missing and duplicate release scope are rejected',()=>{
 const f=fixture();f.policy.requiredLevels.push({...f.policy.requiredLevels[0]});
 assert.match(releaseErrors(f.manifest,f.registries,f.policy).join('\n'),/Invalid release requirement/);
 f.policy.requiredLevels=[{id:'junior',modules:1,lessons:1}];
 assert.match(releaseErrors(f.manifest,f.registries,f.policy).join('\n'),/Required level not available/);
});
