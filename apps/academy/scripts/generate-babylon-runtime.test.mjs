import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,writeFileSync,existsSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,sep} from 'node:path';
import {pathToFileURL} from 'node:url';
import {generateBabylonRuntime,projectBabylonCanvas} from './generate-babylon-runtime.mjs';

const runtime=new URL('../../../courses/babylon/runtime/',import.meta.url);
const shared=new URL('../../../packages/laboratory-core/',import.meta.url);
test('runtime generation changes only declared shared import paths and preserves source bytes otherwise',t=>{
 const dir=mkdtempSync(join(tmpdir(),'babylon-runtime-'));
 t.after(()=>rmSync(dir,{recursive:true,force:true}));
 const output=pathToFileURL(dir+sep);
 writeFileSync(new URL('stale.ts',output),'old');
 const expected=['SceneCanvas.tsx','sceneContract.ts','shared/renderGate.ts','shared/cleanupScope.ts'];
 assert.deepEqual(generateBabylonRuntime({output}),expected);
 assert.equal(existsSync(new URL('stale.ts',output)),false);
 const canvas=readFileSync(new URL('SceneCanvas.tsx',runtime),'utf8');
 const generated=readFileSync(new URL('SceneCanvas.tsx',output),'utf8');
 assert.equal(generated.replaceAll("'./shared/","'../../../packages/laboratory-core/"),canvas);
 assert.equal(generated,projectBabylonCanvas(canvas));
 assert.deepEqual(readFileSync(new URL('sceneContract.ts',output)),readFileSync(new URL('sceneContract.ts',runtime)));
 for(const name of ['renderGate','cleanupScope'])assert.deepEqual(readFileSync(new URL('shared/'+name+'.ts',output)),readFileSync(new URL(name+'.ts',shared)));
 assert.throws(()=>generateBabylonRuntime({output:runtime}),/overlaps canonical sources/);
 assert.throws(()=>generateBabylonRuntime({output:shared}),/overlaps canonical sources/);
 assert.throws(()=>projectBabylonCanvas(canvas.replace('../../../packages/laboratory-core/renderGate','./unknown')),/Expected one canonical shared import/);
 assert.throws(()=>projectBabylonCanvas(canvas+canvas),/Expected one canonical shared import/);
});
