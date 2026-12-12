import test from 'node:test';
import assert from 'node:assert/strict';
import {createProgressStore} from '../src/curriculum/progressStore.ts';
import {createCatalog} from '../../../packages/learning-core/core.mjs';
import {loadRegisteredCourse} from '../../../courses/load.mjs';
import {STORAGE_KEY} from '../src/curriculum/progress.ts';
const ids=new Set(['a','b']);
function storage(initial=null){let raw=initial;return {getItem:()=>raw,setItem:(_,v)=>{raw=v;}};}
test('merge latest persisted progress before writing',()=>{const s=storage('{"a":"studied"}');const p=createProgressStore(ids,()=>s);p.read();s.setItem('', '{"a":"applied"}');assert.deepEqual(p.update('b','practiced').progress,{a:'applied',b:'practiced'});});
test('failed write retains new state across read and later edits',()=>{const s=storage('{"a":"studied"}');s.setItem=()=>{throw Error('quota');};const p=createProgressStore(ids,()=>s);assert.equal(p.update('a','applied').storageAvailable,false);assert.deepEqual(p.read().progress,{a:'applied'});assert.deepEqual(p.update('b','practiced').progress,{a:'applied',b:'practiced'});});
test('blocked storage retains in-memory deletions',()=>{const p=createProgressStore(ids,()=>{throw Error('blocked');});p.update('a','studied');p.update('a',null);assert.deepEqual(p.read(),{progress:{},storageAvailable:false});});
test('unknown lesson cannot be written',()=>{const p=createProgressStore(ids,()=>storage());assert.deepEqual(p.update('x','mastered').progress,{});});

test('legacy Beginner progress survives edits and resets in another level',()=>{
 const {manifest,registries}=loadRegisteredCourse('babylon').curriculum;manifest.levels[1].status='available';
 const old=registries[0].modules[0].lessons[0].id;
 const junior='junior-fixture-a';
 registries.push({schemaVersion:1,level:'junior',modules:[{id:'fixture',title:'Fixture',lessons:[{id:junior,level:'junior',module:'fixture',title:'Fixture',status:'ready',outcomes:['Test'],prerequisites:[old]}]}]});
 const catalog=createCatalog(manifest,registries);
 const saved=new Map([[STORAGE_KEY,JSON.stringify({[old]:'mastered'})],['babylon-academy:capstone:v1','unchanged']]);
 const storage={getItem:key=>saved.get(key)??null,setItem:(key,value)=>saved.set(key,value)};
 const store=createProgressStore(catalog.readyIds,()=>storage);
 assert.deepEqual(store.read().progress,{[old]:'mastered'});
 assert.deepEqual(store.update(junior,'practiced').progress,{[old]:'mastered',[junior]:'practiced'});
 const reloaded=createProgressStore(catalog.readyIds,()=>storage);
 assert.deepEqual(reloaded.update(old,'applied').progress,{[old]:'applied',[junior]:'practiced'});
 assert.deepEqual(reloaded.update(junior,null).progress,{[old]:'applied'});
 assert.equal(saved.get('babylon-academy:capstone:v1'),'unchanged');
});
