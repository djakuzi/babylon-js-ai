import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync,symlinkSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import {capture,compose,verifyComposition} from './compose-pages.mjs';
const sha='a'.repeat(40);
function fixture(t){
 const root=mkdtempSync(join(tmpdir(),'pages-compose-'));
 t.after(()=>rmSync(root,{recursive:true,force:true}));
 const academyRoot=join(root,'academy'),documentationRoot=join(root,'documentation'),destination=join(root,'pages');
 const put=(base,file,value)=>{const p=join(base,file);mkdirSync(dirname(p),{recursive:true});writeFileSync(p,value);};
 for(const base of [academyRoot,documentationRoot]){
  put(base,'index.html',base);
  put(base,'assets/js/main.js','client '+base);
  put(base,'release-info.json',JSON.stringify({sha}));
 }
 put(academyRoot,'search-index.json','{}');put(academyRoot,'learn/a/index.html','lesson');
 put(documentationRoot,'project-search.json','{}');put(documentationRoot,'search/index.html','search');
 const academyEvidence=capture(academyRoot,'academy',sha),documentationEvidence=capture(documentationRoot,'documentation',sha);
 return {root,put,options:{academyRoot,documentationRoot,destination,academyEvidence,documentationEvidence,sha}};
}
test('independent verified builds compose without changing their bytes',t=>{
 const {options:o}=fixture(t),result=compose(o);
 assert.equal(result.files.length,o.academyEvidence.files.length+o.documentationEvidence.files.length);
 assert.equal(readFileSync(join(o.destination,'docs/assets/js/main.js'),'utf8'),'client '+o.documentationRoot);
 assert.equal(readFileSync(join(o.destination,'assets/js/main.js'),'utf8'),'client '+o.academyRoot);
 verifyComposition(o.destination,result,sha);
});
test('tampered source and wrong SHA fail before writing output',t=>{
 const {options:o,put}=fixture(t);
 put(o.academyRoot,'index.html','tampered');
 assert.throws(()=>compose(o),/integrity mismatch/);
 assert.equal(existsSync(o.destination),false);
 assert.throws(()=>capture(o.documentationRoot,'documentation','b'.repeat(40)),/SHA mismatch/);
});
test('collisions and learner leakage rejected',t=>{
 const {options:o,put}=fixture(t);
 put(o.academyRoot,'docs/index.html','collision');
 assert.throws(()=>capture(o.academyRoot,'academy',sha),/namespace collision/);
 put(o.documentationRoot,'learn/index.html','leak');
 assert.throws(()=>capture(o.documentationRoot,'documentation',sha),/namespace/);
});
test('symlink, overlapping inputs and existing output rejected',t=>{
 const {options:o}=fixture(t);
 symlinkSync(join(o.academyRoot,'index.html'),join(o.documentationRoot,'link'));
 assert.throws(()=>capture(o.documentationRoot,'documentation',sha),/symlink/);
 assert.throws(()=>compose({...o,documentationRoot:o.academyRoot}),/overlap/);
 mkdirSync(o.destination);
 assert.throws(()=>compose(o),/must not exist/);
});
test('final artifact tampering and extra files detected',t=>{
 const {options:o,put}=fixture(t),result=compose(o);
 put(o.destination,'docs/extra.html','unexpected');
 assert.throws(()=>verifyComposition(o.destination,result,sha),/changed/);
});
