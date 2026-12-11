import test from 'node:test';
import assert from 'node:assert/strict';
import triage from './selector-dependency-triage.cjs';

const mod=(id,extra={})=>({identifier:()=>id,...extra});
const graph=entries=>({chunks:entries.map(([chunk])=>chunk),chunkGraph:{getChunkModulesIterable:chunk=>entries.find(([c])=>c===chunk)[1]}});

test('selector triage detects nested and concatenated package modules in emitted JS',()=>{
 const leaf=mod('/app/node_modules/css-what/lib/index.js');
 const nested=mod('concatenated',{modules:new Set([leaf,mod('/app/node_modules/css-select/lib/index.js')]),rootModule:leaf});
 const chunk={id:1,files:new Set(['assets/js/a.js'])};
 const [result]=triage.collectClientChunks(graph([[chunk,[nested,mod('/app/node_modules/css-what-extra/index.js')]]]));
 assert.deepEqual(result.selectorPackages,['css-select','css-what']);
 assert.ok(result.moduleIdentifiers.includes(leaf.identifier()));
});
test('selector triage excludes non-JS chunks and rejects missing graph evidence',()=>{
 const js={id:1,files:new Set(['a.js'])},css={id:2,files:new Set(['a.css'])};
 const chunks=triage.collectClientChunks(graph([[js,[mod('/app/src/index.ts')]], [css,[mod('/app/node_modules/svgo/index.js')]]]));
 assert.equal(chunks.length,1);
 assert.deepEqual(chunks[0].selectorPackages,[]);
 assert.throws(()=>triage.collectClientChunks(graph([[css,[]]])),/No emitted client/);
 assert.throws(()=>triage.collectClientChunks(graph([[js,[]]])),/Missing module identifiers/);
});
