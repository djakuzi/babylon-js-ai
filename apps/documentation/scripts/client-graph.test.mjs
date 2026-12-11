import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import graph from './client-graph.cjs';
const {collectClientChunks,verifyGraph,graphAssets}=graph;
const sha='a'.repeat(40);
function fixture(t){
 const root=mkdtempSync(join(tmpdir(),'docs-graph-'));
 t.after(()=>rmSync(root,{recursive:true,force:true}));
 mkdirSync(join(root,'assets'));
 writeFileSync(join(root,'assets/main.js'),'original');
 const chunks=[{id:1,files:['assets/main.js'],moduleIdentifiers:['/app/node_modules/react/index.js']}];
 return {root,evidence:{sha,chunkCount:1,chunks,assetHashes:graphAssets(root,chunks)}};
}
test('exact emitted JS is covered by independently captured module graph',t=>{
 const {root,evidence}=fixture(t);
 assert.deepEqual(verifyGraph(root,evidence,sha),{chunkCount:1,assetCount:1});
 assert.throws(()=>verifyGraph(root,evidence,'b'.repeat(40)),/SHA mismatch/);
 writeFileSync(join(root,'assets/main.js'),'tampered');
 assert.throws(()=>verifyGraph(root,evidence,sha),/bytes differ/);
});
test('selector and Babylon modules are forbidden in technical client chunks',t=>{
 const {root,evidence}=fixture(t);
 for(const id of ['/app/node_modules/css-what/lib/index.js','C:\\app\\node_modules\\css-select\\index.js','/app/node_modules/@babylonjs/core/index.js']){
  const copy=structuredClone(evidence);copy.chunks[0].moduleIdentifiers.push(id);
  assert.throws(()=>verifyGraph(root,copy,sha),/Forbidden/);
 }
});
test('extra JS and invalid graph paths fail closed',t=>{
 const {root,evidence}=fixture(t);
 const copy=structuredClone(evidence);copy.chunks[0].files.push('../evil.js');
 assert.throws(()=>verifyGraph(root,copy,sha),/Unsafe/);
 writeFileSync(join(root,'assets/extra.js'),'extra');
 assert.throws(()=>verifyGraph(root,evidence,sha),/cover exact/);
});
test('concatenated and root modules are not omitted',()=>{
 const nested={identifier:()=>'/app/node_modules/css-what/index.js'};
 const parent={identifier:()=>'/app/src/main.ts',modules:[nested],rootModule:nested};
 const compilation={chunks:[{id:1,files:new Set(['main.js'])}],chunkGraph:{getChunkModulesIterable:()=>[parent]}};
 assert.deepEqual(collectClientChunks(compilation)[0].moduleIdentifiers,['/app/node_modules/css-what/index.js','/app/src/main.ts']);
});
