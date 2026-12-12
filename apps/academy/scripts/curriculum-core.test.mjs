import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createCatalog, validateAcademy, lessonSlug, lessonRoute, lessonSource } from '../../../packages/learning-core/core.mjs';
import {loadRegisteredCourse} from '../../../courses/load.mjs';

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const manifest = () => read('../../../courses/babylon/curriculum/levels.json');
const beginner = () => read('../../../courses/babylon/curriculum/beginner/registry.json');
function fixture() {
  const m = manifest(), b = beginner();
  m.levels[1].status = 'available';
  const l = {id:'junior-fixture-a',level:'junior',module:'fixture',title:'Fixture',status:'ready',outcomes:['Test'],prerequisites:[b.modules[0].lessons[0].id]};
  const j = {schemaVersion:1,level:'junior',modules:[{id:'fixture',title:'Fixture',lessons:[l]}]};
  return {m,b,j,l};
}
test('real academy loads all original topics and six descriptors',()=>{
  const {manifest:m,registries}=loadRegisteredCourse('babylon').curriculum;
  const c=createCatalog(m,registries);
  assert.equal(c.levels.size,6);
  assert.equal(c.lessons.length,72);
  assert.equal(c.readyIds.size,72);
});
test('second level resolves cross-level prerequisites independently of input registry order',()=>{
  const {m,b,j,l}=fixture();
  const c=createCatalog(m,[j,b]);
  assert.equal(c.lessons.length,73);
  assert.equal(c.levels.get('beginner').lessons.length,72);
  assert.equal(c.levels.get('junior').lessons.length,1);
  assert.equal(c.byId.get(l.id),l);
  assert.ok(c.readyIds.has(l.id));
  assert.equal(lessonSlug(l),'/junior/junior-fixture-a');
  assert.equal(lessonRoute(l),'/learn/junior/junior-fixture-a/');
  assert.equal(lessonSource(l),'junior/fixture/junior-fixture-a.mdx');
});
test('existing URLs and source paths are preserved for every original topic',()=>{
  const b=beginner();
  for(const module of b.modules)for(const l of module.lessons){
    assert.equal(lessonRoute(l),'/learn/beginner/'+l.id+'/');
    assert.equal(lessonSource(l),'beginner/'+module.id+'/'+l.id+'.mdx');
  }
});
test('dependency on future level and cross-level cycle are rejected',()=>{
  const {m,b,j,l}=fixture();
  b.modules[0].lessons[0].prerequisites=[l.id];
  assert.match(validateAcademy(m,[b,j]).join('\n'),/prerequisite/);
});
test('ready lesson cannot depend on a review lesson',()=>{
  const {m,b,j}=fixture();
  b.modules[0].lessons[0].status='review';
  assert.match(validateAcademy(m,[b,j]).join('\n'),/Unavailable prerequisite/);
});
test('planned level cannot expose ready lessons',()=>{
  const {b,j}=fixture();
  assert.match(validateAcademy(manifest(),[b,j]).join('\n'),/Invalid status/);
});
test('duplicate registry and missing available registry are rejected',()=>{
  const {m,b}=fixture();
  assert.match(validateAcademy(m,[b,b]).join('\n'),/duplicate registry/);
  assert.match(validateAcademy(m,[b]).join('\n'),/Missing registry: junior/);
});
test('malformed data returns errors instead of dereferencing null',()=>{
  const {m,b}=fixture();
  b.modules[0].lessons[0]=null;
  assert.ok(validateAcademy(m,[b]).length);
  assert.ok(validateAcademy(null,null).length);
});
