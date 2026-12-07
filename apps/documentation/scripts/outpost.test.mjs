import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,layout,lighting,views,restingCenter,gap,code,rubric,evaluate,decodeRubricDraft,reportFor} from '../src/generated/reference/lunar-outpost/outpostModel.ts';
test('modules are separated by one unit',()=>assert.equal(gap(layout.habitat.x,layout.habitat.width,layout.lab.x,layout.lab.width),1));
test('resting centers preserve contacts',()=>assert.ok(Math.abs(restingCenter(.4,2.6)-1.3-.4)<1e-9));
test('day and night use different primary and entrance light',()=>{assert.ok(lighting.day.key>lighting.night.key);assert.ok(lighting.night.entrance>lighting.day.entrance);});
test('all views fit orbit limits',()=>{for(const v of Object.values(views))assert.ok(v.beta>0&&v.beta<90&&v.radius>=12&&v.radius<=45);});
test('rubric weights total 100',()=>assert.equal(rubric.reduce((n,c)=>n+c.points,0),100));
test('empty rubric does not pass',()=>assert.equal(evaluate({}).pass,false));
test('all full ratings pass',()=>assert.deepEqual(evaluate(Object.fromEntries(rubric.map(c=>[c.id,2]))),{score:100,missing:[],pass:true}));
test('critical gap cannot be offset by other points',()=>{const r=Object.fromEntries(rubric.map(c=>[c.id,2]));r.transforms=1;assert.ok(evaluate(r).score>=80);assert.equal(evaluate(r).pass,false);});
test('preset code includes door, night and wireframe',()=>{const c=code({...defaults(),lighting:'night',doorOpen:true,wireframe:true});assert.match(c,/entrance.intensity = 2/);assert.match(c,/door.rotation.y = Math.PI \/ 2/);assert.match(c,/material.wireframe = true/);});

test('rubric drafts round-trip and reject invalid ratings',()=>{const draft={ratings:{geometry:2,camera:1,material:99,unknown:2},evidence:'build log'};assert.deepEqual(decodeRubricDraft(JSON.stringify(draft)),{ratings:{geometry:2,camera:1},evidence:'build log'});assert.deepEqual(decodeRubricDraft('{bad'),{ratings:{},evidence:''});});
test('rubric report records evidence and numerical score',()=>{const report=reportFor({ratings:{geometry:2},evidence:'proof'});assert.match(report,/Баллы: 20\/100/);assert.match(report,/Доказательства: proof/);});
test('solar panel lies on platform and is separated from habitat footprint',()=>{assert.ok(Math.abs(layout.solar.x)+layout.solar.width/2<=layout.platform.width/2);assert.ok(Math.abs(layout.solar.z)+layout.solar.depth/2<=layout.platform.depth/2);assert.ok(gap(layout.solar.z,layout.solar.depth,layout.habitat.z,layout.habitat.depth)>0);});
