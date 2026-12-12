import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { generateCurriculum } from './generate-curriculum.mjs';
import { createCatalog } from '../../../packages/learning-core/core.mjs';
import curriculumRoutes from '../plugins/curriculum-routes.cjs';

function fixture(t) {
  const temp=mkdtempSync(join(tmpdir(),'academy-snapshot-'));
  t.after(()=>rmSync(temp,{recursive:true,force:true}));
  const root=pathToFileURL(temp+'/');
  const output=new URL('generated/',root);
  const manifest=JSON.parse(readFileSync(new URL('../../../courses/babylon/curriculum/levels.json',import.meta.url),'utf8'));
  const beginner=JSON.parse(readFileSync(new URL('../../../courses/babylon/curriculum/beginner/registry.json',import.meta.url),'utf8'));
  const junior={schemaVersion:1,level:'junior',modules:[{id:'fixture',title:'Fixture',lessons:[{
    id:'junior-fixture-a',module:'fixture',level:'junior',title:'Fixture',status:'ready',outcomes:['Fixture'],prerequisites:[beginner.modules[0].lessons[0].id]
  }]}]};
  function write(path,data) {writeFileSync(new URL(path,root),JSON.stringify(data));}
  mkdirSync(new URL('beginner/',root));
  write('levels.json',manifest);write('beginner/registry.json',beginner);
  return {root,output,manifest,junior,write};
}

test('snapshot discovers an added registry and removes stale generated entries',t=>{
  const {root,output,manifest,junior,write}=fixture(t);
  const first=generateCurriculum({root,output});
  assert.equal(first.registries.length,1);
  manifest.levels[1].status='available';
  mkdirSync(new URL('junior/',root));
  write('levels.json',manifest);write('junior/registry.json',junior);
  const second=generateCurriculum({root,output});
  assert.equal(second.registries.length,2);
  const persisted=JSON.parse(readFileSync(new URL('academy.json',output),'utf8'));
  assert.deepEqual(persisted,second);
  const catalog=createCatalog(persisted.manifest,persisted.registries);
  assert.equal(catalog.levels.get('beginner').lessons.length,72);
  assert.equal(catalog.levels.get('junior').lessons.length,1);
  rmSync(new URL('junior/',root),{recursive:true});
  manifest.levels[1].status='planned';write('levels.json',manifest);
  generateCurriculum({root,output});
  assert.equal(JSON.parse(readFileSync(new URL('academy.json',output),'utf8')).registries.length,1);
});

test('missing available registry blocks generation',t=>{
  const {root,output,manifest,write}=fixture(t);
  manifest.levels[1].status='available';write('levels.json',manifest);
  assert.throws(()=>generateCurriculum({root,output}),/Missing registry: junior/);
});

test('route plugin registers canonical catalogs and only historically published legacy stubs',async()=>{
  const plugin=curriculumRoutes({siteDir:'unused',baseUrl:'/fixture/'});
  const manifest=JSON.parse(readFileSync(new URL('../../../courses/babylon/curriculum/levels.json',import.meta.url),'utf8'));
  const routes=[], data=new Map();
  const actions={createData:async(name,value)=>{data.set(name,JSON.parse(value));return name;},addRoute:route=>routes.push(route)};
  const content={manifest,courseId:'babylon'};
  await plugin.contentLoaded({content,actions});
  assert.deepEqual(routes.map(r=>r.path),['/fixture/courses/babylon/beginner/','/fixture/beginner/']);
  assert.equal(data.get(routes[0].modules.levelId),'beginner');
  assert.equal(data.get(routes[0].modules.courseId),'babylon');
  assert.equal(data.get(routes[1].modules.to),'/courses/babylon/beginner/');
  manifest.levels[1].status='available';
  routes.length=0;data.clear();
  await plugin.contentLoaded({content,actions});
  assert.deepEqual(routes.map(r=>r.path),['/fixture/courses/babylon/beginner/','/fixture/beginner/','/fixture/courses/babylon/junior/']);
  assert.ok(routes.every(r=>r.exact));
  assert.deepEqual(routes.map(r=>r.component),[
    '@site/src/components/education/LevelCatalogPage.tsx',
    '@site/src/components/platform/LegacyRedirect.tsx',
    '@site/src/components/education/LevelCatalogPage.tsx',
  ]);
  assert.equal(data.get(routes[2].modules.levelId),'junior');
  assert.equal(data.has('babylon-junior-redirect.json'),false);
  routes.length=0;data.clear();
  await plugin.contentLoaded({content:{manifest,courseId:'fixture'},actions});
  assert.deepEqual(routes.map(r=>r.path),['/fixture/courses/fixture/beginner/','/fixture/courses/fixture/junior/']);
  assert.ok(routes.every(r=>data.get(r.modules.courseId)==='fixture'));
  assert.equal(data.has('fixture-beginner-redirect.json'),false);
});
