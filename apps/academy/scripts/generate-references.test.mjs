import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,writeFileSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {generateReferences,referenceFiles} from './generate-references.mjs';

test('site reference copies exactly match canonical example sources',t=>{
  const dir=mkdtempSync(join(tmpdir(),'academy-reference-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const output=pathToFileURL(dir+'/');
  const root=new URL('../../../examples/',import.meta.url);
  assert.equal(generateReferences({output}),3);
  for(const [source,target] of referenceFiles){
    assert.deepEqual(readFileSync(new URL(target,output)),readFileSync(new URL(source,root)));
  }
});

test('generation replaces a stale source and fails if a canonical file is missing',t=>{
  const dir=mkdtempSync(join(tmpdir(),'academy-reference-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const root=pathToFileURL(dir+'/');
  const output=new URL('generated/',root);
  for(const [source] of referenceFiles){
    const file=new URL(source,root);
    mkdirSync(new URL('./',file),{recursive:true});writeFileSync(file,'initial');
  }
  generateReferences({root,output});
  const [source,target]=referenceFiles[0];
  writeFileSync(new URL(source,root),'updated');
  generateReferences({root,output});
  assert.equal(readFileSync(new URL(target,output),'utf8'),'updated');
  rmSync(new URL(source,root));
  assert.throws(()=>generateReferences({root,output}),/ENOENT/);
});
