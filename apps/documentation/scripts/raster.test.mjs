import test from 'node:test';
import assert from 'node:assert/strict';
import { inside, coverage, triangleAt } from '../src/demonstrations/introduction/rasterMath.ts';
test('point coverage handles both windings',()=>{const t=[[0,0],[1,0],[0,1]];assert.equal(inside(t,[.2,.2]),true);assert.equal(inside([...t].reverse(),[.2,.2]),true);assert.equal(inside(t,[.9,.9]),false);});
test('resolution determines sample count',()=>{assert.equal(coverage(triangleAt(0),12).length,144);assert.equal(coverage(triangleAt(0),24).length,576);});
test('translation changes raster pattern',()=>assert.notDeepEqual(coverage(triangleAt(0),12),coverage(triangleAt(.1),12)));
