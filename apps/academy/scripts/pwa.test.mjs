import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import plugin from '../plugins/academy-pwa.cjs';
test('PWA inventory, manifest and PNG icons are scoped and deterministic',async t=>{
  const outDir=mkdtempSync(join(tmpdir(),'academy-pwa-'));t.after(()=>rmSync(outDir,{recursive:true,force:true}));
  mkdirSync(join(outDir,'learn'));mkdirSync(join(outDir,'docs'));
  writeFileSync(join(outDir,'index.html'),'home');writeFileSync(join(outDir,'learn/index.html'),'lesson');
  writeFileSync(join(outDir,'docs/index.html'),'technical');writeFileSync(join(outDir,'release-info.json'),'{}');
  assert.deepEqual(plugin.inventory(outDir).map(e=>e.route),['','learn/']);
  assert.equal(plugin.manifest().display,'standalone');
  assert.equal(new URL(plugin.manifest().scope,'https://example.test/course/pwa/manifest.webmanifest').pathname,'/course/');
  for(const size of [192,512]){const png=plugin.icon(size);assert.equal(png.readUInt32BE(16),size);assert.equal(png.readUInt32BE(20),size);assert.deepEqual(png,plugin.icon(size));}
  await plugin({baseUrl:'/course/'}).postBuild({outDir});
  assert.ok(plugin.inventory(outDir).some(e=>e.route==='pwa/icon-512.png'));
  assert.ok(!plugin.inventory(outDir).some(e=>e.route==='academy-sw.js'));
});
