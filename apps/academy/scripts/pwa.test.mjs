import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import plugin from '../plugins/academy-pwa.cjs';
import evidence from './release-artifact-evidence.cjs';
test('PWA inventory, manifest and PNG icons are scoped and deterministic',async t=>{
  const outDir=mkdtempSync(join(tmpdir(),'academy-pwa-'));t.after(()=>rmSync(outDir,{recursive:true,force:true}));
  mkdirSync(join(outDir,'learn'));mkdirSync(join(outDir,'docs'));
  writeFileSync(join(outDir,'index.html'),'home');writeFileSync(join(outDir,'learn/index.html'),'lesson');
  writeFileSync(join(outDir,'docs/index.html'),'technical');writeFileSync(join(outDir,'release-info.json'),'{}');
  assert.deepEqual(plugin.inventory(outDir).map(e=>e.route),['','learn/']);
  assert.equal(plugin.manifest('/course/').display,'standalone');
  assert.equal(plugin.manifest('/course/').id,'/course/');
  assert.equal(new URL(plugin.manifest().scope,'https://example.test/course/pwa/manifest.webmanifest').pathname,'/course/');
  for(const size of [192,512]){const png=plugin.icon(size);assert.equal(png.readUInt32BE(16),size);assert.equal(png.readUInt32BE(20),size);assert.deepEqual(png,plugin.icon(size));}
  await plugin({baseUrl:'/course/'}).postBuild({outDir});
  assert.ok(plugin.inventory(outDir).some(e=>e.route==='pwa/icon-512.png'));
  assert.ok(!plugin.inventory(outDir).some(e=>e.route==='academy-sw.js'));
  assert.equal(readFileSync(join(outDir,'academy-sw.js'),'utf8'),plugin.buildWorker(outDir).worker);
});

test('release evidence verifies generated worker separately without exempting arbitrary JS',async t=>{
  const outDir=mkdtempSync(join(tmpdir(),'academy-pwa-evidence-'));t.after(()=>rmSync(outDir,{recursive:true,force:true}));
  const sha='a'.repeat(40);
  writeFileSync(join(outDir,'index.html'),'home');
  writeFileSync(join(outDir,'main.js'),'client');
  writeFileSync(join(outDir,'release-info.json'),JSON.stringify({sha}));
  await plugin({baseUrl:'/course/'}).postBuild({outDir});
  const graph={sha,chunkCount:1,matched:[],chunks:[{files:['main.js'],moduleIdentifiers:['source'],selectorPackages:[]}],assetHashes:[{file:'main.js',sha256:evidence.hash(Buffer.from('client'))}]};
  assert.ok(evidence.capture(outDir,graph,sha).files.some(f=>f.file==='academy-sw.js'));
  writeFileSync(join(outDir,'academy-sw.js'),'tampered');
  assert.throws(()=>evidence.capture(outDir,graph,sha),/service worker differs/);
  await plugin({baseUrl:'/course/'}).postBuild({outDir});
  writeFileSync(join(outDir,'unexpected.js'),'not in graph');
  await plugin({baseUrl:'/course/'}).postBuild({outDir});
  assert.throws(()=>evidence.capture(outDir,graph,sha),/graph does not cover/);
});
