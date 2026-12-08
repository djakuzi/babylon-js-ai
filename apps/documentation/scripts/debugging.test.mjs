import test from 'node:test';
import assert from 'node:assert/strict';
import {baseline,broken,cases,matches,frameMs,validFps,verticesForBoxes} from '../../../labs/debugging/debugModel.ts';
test('each fault differs in exactly one property',()=>{for(const c of cases)assert.equal(Object.keys(baseline).filter(k=>baseline[k]!==broken(c.id)[k]).length,1);});
test('all broken scenarios fail the contract',()=>{for(const c of cases)assert.equal(matches(broken(c.id)),false);});
test('restoring baseline passes',()=>assert.equal(matches({...baseline}),true));
test('rounding tolerance accepts small angle error',()=>assert.equal(matches({...baseline,angle:Math.PI/2+1e-8}),true));
test('frame interval is inverse FPS, invalid values absent',()=>{assert.equal(frameMs(50),20);assert.equal(frameMs(0),null);assert.equal(frameMs(Infinity),null);});
test('standard box count model',()=>assert.equal(verticesForBoxes(20),480));

test('FPS and frame time reject invalid startup values together',()=>{for(const fps of [0,-1,Infinity,-Infinity,NaN,Number.MIN_VALUE]){assert.equal(validFps(fps),null);assert.equal(frameMs(fps),null);}assert.equal(validFps(60),60);assert.ok(Math.abs(frameMs(60)-16.666666666666668)<1e-10);});
