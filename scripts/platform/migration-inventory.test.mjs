import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {inventory,reviewArea,scanText} from './migration-inventory.mjs';

test('inventory records exact line numbers and distinct kinds',()=>{
  const r=scanText('config.ts',[
    "const baseUrl='/babylon-js-ai/';",
    "const old='babylon-academy:progress:v1';",
    "const saved=localStorage.getItem(old);",
    "const url='/learn/beginner/lesson/';",
    "import {Engine} from '@babylonjs/core';",
    "navigator.serviceWorker.register('academy-sw.js');",
    "const title='Babylon.js AI';",
  ].join('\n'));
  assert.deepEqual(r.matches,{legacyRepository:[1],deployment:[1],legacyBrand:[2,7],storage:[3],courseRoute:[4],engineDependency:[5],pwa:[6]});
  assert.equal(r.area,'active-review');
});
test('review categories never suppress matches',()=>{
  assert.equal(reviewArea('docs/project/workflow/release-history.md'),'historical-review');
  assert.equal(reviewArea('apps/academy/scripts/route-manifest.test.mjs'),'test-or-lock-review');
  assert.equal(reviewArea('plans/platform-foundation.md'),'migration-plan');
  assert.equal(reviewArea('scripts/platform/migration-inventory.mjs'),'audit-tool');
  assert.deepEqual(scanText('CHANGELOG.md','babylon-js-ai').matches.legacyRepository,[1]);
});
test('inventory includes tracked hidden files, ignores untracked and records binary files',()=>{
  const dir=mkdtempSync(join(tmpdir(),'platform-inventory-'));
  const git=(...args)=>execFileSync('git',args,{cwd:dir,stdio:'pipe',encoding:'utf8'});
  try{
    git('init','-q');
    writeFileSync(join(dir,'.config'),"baseUrl='/babylon-js-ai/'");
    writeFileSync(join(dir,'binary.bin'),Buffer.from([0,255]));
    writeFileSync(join(dir,'plain.md'),'neutral text');
    writeFileSync(join(dir,'untracked.md'),'babylon-js-ai');
    git('add','.config','binary.bin','plain.md');
    git('-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit','-qm','fixture');
    const r=inventory(dir);
    assert.equal(r.sha,git('rev-parse','HEAD').trim());
    assert.equal(r.tracked,3);
    assert.equal(r.scanned,2);
    assert.deepEqual(r.skipped,[{path:'binary.bin',reason:'binary'}]);
    assert.deepEqual(r.files.map(f=>f.path),['.config']);
    assert.equal(r.byRule.legacyRepository,1);
    assert.deepEqual(inventory(dir),r);
  }finally{rmSync(dir,{recursive:true,force:true});}
});
