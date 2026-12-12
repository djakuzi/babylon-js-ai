import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import registry from '../../../scripts/platform/npm-projects.cjs';
import security from './security-audit.cjs';
const {loadProjects,validateProjects,discoverProjects}=registry;
const existing=()=>({schemaVersion:1,projects:structuredClone(loadProjects())});
test('all canonical locked projects are covered by one registry and all security scopes',()=>{
 const projects=loadProjects();
 assert.deepEqual(security.canonicalScopes,projects.map(p=>[p.scope,p.path]));
 assert.deepEqual(projects.filter(p=>p.kind==='standalone').map(p=>p.courseId),['babylon','babylon']);
});
test('new course projects cannot be silently omitted from the build/security registry',()=>{
 const data=existing(),paths=data.projects.map(p=>p.path);
 const next={scope:'engine-first-scene',path:'courses/engine/examples/first-scene',kind:'standalone',courseId:'engine'};
 assert.throws(()=>validateProjects(data,['babylon','engine'],[...paths,next.path]),/Unregistered or missing/);
 data.projects.push(next);
 assert.equal(validateProjects(data,['babylon','engine'],[...paths,next.path]).at(-1).scope,next.scope);
 assert.throws(()=>validateProjects(data,['babylon'],[...paths,next.path]),/Unknown standalone course/);
 for(const mutation of [
  p=>p.scope='first-scene',p=>p.scope='inspector',p=>p.path='courses/babylon/examples/escape',
  p=>p.path='courses/engine/examples/../escape',p=>p.kind='unknown',
 ]){
  const bad=structuredClone(data);mutation(bad.projects.at(-1));assert.throws(()=>validateProjects(bad,['babylon','engine'],[...paths,next.path]));
 }
 const renamed=existing();renamed.projects[0].scope='academy';
 assert.throws(()=>validateProjects(renamed,['babylon'],paths),/Historic application audit scope/);
});
test('discovery ignores generated dependency trees and rejects missing locks',t=>{
 const dir=mkdtempSync(join(tmpdir(),'npm-project-registry-'));t.after(()=>rmSync(dir,{recursive:true,force:true}));
 for(const name of ['apps/academy','apps/documentation','courses','packages','apps/academy/node_modules/fixture','apps/academy/build'])mkdirSync(join(dir,name),{recursive:true});
 for(const name of ['apps/academy','apps/documentation','apps/academy/node_modules/fixture','apps/academy/build']){
  writeFileSync(join(dir,name,'package.json'),'{}');
  writeFileSync(join(dir,name,'package-lock.json'),'{}');
 }
 assert.deepEqual(discoverProjects(dir),['apps/academy','apps/documentation']);
 mkdirSync(join(dir,'courses/engine/examples/first-scene'),{recursive:true});
 writeFileSync(join(dir,'courses/engine/examples/first-scene/package.json'),'{}');
 assert.throws(()=>discoverProjects(dir),/Missing regular manifest or lock/);
});
