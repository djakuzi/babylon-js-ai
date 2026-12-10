import test from 'node:test';
import assert from 'node:assert/strict';
import {loadCurriculum} from '../../../curriculum/load.mjs';
import {buildRouteManifest,availableSearchIds} from './route-manifest.mjs';
const load=()=>loadCurriculum();
test('all 79 existing routes, including Transform Studio, are represented',()=>{
 const {manifest,registries}=load();const routes=buildRouteManifest(manifest,registries);
 assert.equal(routes.length,79);assert.equal(new Set(routes.map(r=>r.url)).size,78);
 for(const url of ['', 'beginner/','roadmap/','versions/','learn/','labs/transform/','docs/search/'])assert.ok(routes.some(r=>r.url===url));
 assert.equal(availableSearchIds(routes).length,72);
 for(const r of registries)for(const m of r.modules)for(const l of m.lessons){
  assert.deepEqual(routes.find(route=>route.id===l.id),{id:l.id,url:'learn/beginner/'+l.id+'/',source:'beginner/'+m.id+'/'+l.id+'.mdx'});
 }
});
test('new available level adds catalog and available lessons only',()=>{
 const {manifest,registries}=load();manifest.levels[1].status='available';
 const make=(suffix,status)=>({id:'junior-fixture-'+suffix,level:'junior',module:'fixture',title:'Fixture',outcomes:['Test'],prerequisites:[],status});
 registries.push({schemaVersion:1,level:'junior',modules:[{id:'fixture',title:'Fixture',lessons:[make('a','ready'),make('b','review'),make('c','planned')]}]});
 const routes=buildRouteManifest(manifest,registries);
 assert.equal(routes.length,82);
 assert.ok(routes.some(r=>r.url==='junior/'));
 assert.ok(routes.some(r=>r.url==='learn/junior/junior-fixture-b/'));
 assert.ok(!routes.some(r=>r.id==='junior-fixture-c'||r.url==='middle/'));
 assert.equal(availableSearchIds(routes).length,74);
});

test('combined route manifest includes project docs without polluting lesson search',async()=>{
 const {listProjectDocs}=await import('./project-doc-routes.mjs');
 const {manifest,registries}=load();
 const docs=listProjectDocs();
 const routes=buildRouteManifest(manifest,registries,docs);
 assert.ok(docs.length>=16);
 assert.equal(routes.length,79+docs.length);
 assert.ok(routes.some(r=>r.url==='docs/'&&r.scope==='project'));
 assert.ok(routes.some(r=>r.url==='docs/project/architecture/'&&r.source==='project/architecture/index.md'));
 assert.equal(availableSearchIds(routes).length,72);
});
