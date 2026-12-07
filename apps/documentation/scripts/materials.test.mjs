import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,channels,blend,code} from '../src/demonstrations/materials/materialModel.ts';
test('hex channels normalized',()=>assert.deepEqual(channels('#ff8000'),[1,128/255,0]));
test('opaque and transparent limits',()=>{assert.equal(blend(240,40,1),240);assert.equal(blend(240,40,0),40);});
test('half blend interpolates channels',()=>assert.equal(blend(240,40,.5),140));
test('alpha mode and wireframe presets',()=>{assert.equal(defaults('alpha').alpha,.5);assert.equal(defaults('wireframe').wireframe,true);});
test('shared assignment is represented in code',()=>assert.match(code({...defaults(),shared:true}),/box.material = material;/));
test('emissive preset disables light and keeps emission',()=>{const p=defaults('emissive');assert.equal(p.light,false);assert.notEqual(p.emissive,'#000000');assert.match(code(p),/light.setEnabled\(false\)/);});
