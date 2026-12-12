import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {assertSafeCourseIteration} from './check-client-iteration.mjs';

test('postbuild rejects observed loose spread compilation in actual client assets',t=>{
 const root=mkdtempSync(join(tmpdir(),'academy-client-iterator-'));
 t.after(()=>rmSync(root,{recursive:true,force:true}));
 const assets=join(root,'assets','js');
 mkdirSync(assets,{recursive:true});
 assert.throws(()=>assertSafeCourseIteration(root),/No emitted client scripts/);
 const file=join(assets,'compiled.js');
 writeFileSync(file,'var summary=new Map([].concat(e.catalog.levels.values()).map(f));');
 assert.throws(()=>assertSafeCourseIteration(root),/Unsafe compiled course-level iterator spread/);
 writeFileSync(file,'var paths=new Set([].concat(w.levels.values()).filter(f));');
 assert.throws(()=>assertSafeCourseIteration(root),/Unsafe compiled course-level iterator spread/);
 writeFileSync(file,'var summary=new Map(Array.from(e.catalog.levels.values()).map(f));var paths=new Set(Array.from(w.levels.values()).filter(f));var vendor=[].concat(other.values());');
 assert.equal(assertSafeCourseIteration(root),1);
});
