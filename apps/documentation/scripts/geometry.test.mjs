import test from 'node:test';
import assert from 'node:assert/strict';
import { defaults,creationCode,positions,quadIndices,triangleCount } from '../../../labs/geometry/geometryModel.ts';
test('quad has four position records',()=>assert.equal(positions.length/3,4));
test('quad indices reuse vertices',()=>assert.deepEqual(quadIndices(true,false),[0,1,2,0,2,3]));
test('reverse winding swaps two indices per face',()=>assert.deepEqual(quadIndices(true,true),[0,2,1,0,3,2]));
test('triangle count reflects index triples',()=>{assert.equal(triangleCount(quadIndices(false,false)),1);assert.equal(triangleCount(quadIndices(true,false)),2);});
test('sphere and cylinder use distinct detail options',()=>{assert.match(creationCode(defaults()),/segments: 8/);assert.match(creationCode({...defaults(),shape:'cylinder'}),/tessellation: 8/);});
test('box does not include unrelated detail option',()=>assert.doesNotMatch(creationCode({...defaults(),shape:'box'}),/segments|tessellation/));

import {windingArrows} from '../../../labs/geometry/geometryModel.ts';
test('winding rejects out of range and incomplete triangle indices',()=>{assert.throws(()=>windingArrows([0,1,99]),/Invalid triangle indices/);assert.throws(()=>windingArrows([0,1]),/Invalid triangle indices/);});
