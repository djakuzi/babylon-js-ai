import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {bounds,inspectPlan,overlap,doorBounds} from '../tests/fixtures/independent-outpost-plan.mjs';
const plan=JSON.parse(readFileSync(new URL('../tests/fixtures/independent-outpost-plan.json',import.meta.url),'utf8'));
const e=plan.epsilon,close=(a,b)=>assert.ok(Math.abs(a-b)<e,a+' != '+b);
const vector=(a,b)=>{assert.equal(a.length,b.length);a.forEach((v,i)=>close(v,b[i]));};
const part=name=>{const p=plan.parts.find(x=>x.name===name);assert.ok(p,name);return p;};
const audit=inspectPlan(plan),b=audit.bounds;
test('independent brief: 23 named parts, full planned footprints and explicit intersections',()=>{
 assert.equal(plan.parts.length,23);assert.equal(new Set(plan.parts.map(p=>p.name)).size,23);
 assert.ok(plan.parts.every(p=>p.center.length===3&&p.center.every(Number.isFinite)&&p.size.length===3&&p.size.every(v=>Number.isFinite(v)&&v>0)&&Object.hasOwn(plan.materials,p.material)));
 vector(b.platform.min,[-9,0,-6]);vector(b.platform.max,[9,.4,6]);
 assert.deepEqual(audit.outside,[]);assert.deepEqual(audit.unexpected,[]);
 assert.deepEqual(audit.intersections.slice().sort(),plan.allowedOverlap.map(p=>p.slice().sort().join('|')).sort());
});
test('independent brief: module envelopes, connector and roof contacts',()=>{
 const habitat=plan.parts.filter(p=>p.group==='habitat'&&p.name!=='habitat-roof').map(bounds);
 vector([0,1,2].map(i=>Math.min(...habitat.map(p=>p.min[i]))),[-5,.4,-1.5]);
 vector([0,1,2].map(i=>Math.max(...habitat.map(p=>p.max[i]))),[-1,3,1.5]);
 vector(b.lab.min,[0,.4,-1.5]);vector(b.lab.max,[4,3,1.5]);close(b.lab.min[0]-b["habitat-right"].max[0],1);
 close(b.connection.min[0],-1);close(b.connection.max[0],0);close(b.connection.min[1],.4);
 for(const name of ['habitat-roof','lab-roof'])close(b[name].min[1],3);
});
test('independent brief: actual aperture and planned outward hinge sweep',()=>{
 const opening=plan.door.opening;
 close(b['facade-left'].max[0],opening.x[0]);close(b['facade-right'].min[0],opening.x[1]);close(b['facade-lintel'].min[1],opening.y[1]);
 close(opening.x[1]-opening.x[0],.9);close(opening.y[1]-opening.y[0],1.8);
 const aperture={min:[opening.x[0],opening.y[0],opening.z[0]],max:[opening.x[1],opening.y[1],opening.z[1]]};
 for(const p of plan.parts.filter(p=>p.group==='habitat'))assert.equal(overlap(aperture,b[p.name],e),false,p.name);
 vector(b.door.min,[-3.45,.4,-1.62]);vector(b.door.max,[-2.55,2.2,-1.5]);
 for(const state of audit.doorStates)vector(state.hinge,[-3.45,1.3,-1.56]);
 vector(audit.doorStates[2].min,[-3.51,.4,-2.46]);vector(audit.doorStates[2].max,[-3.39,2.2,-1.56]);
 assert.deepEqual(audit.sweepObstacles,[]);assert.ok(audit.sweep.min[2]-b['solar-panel'].max[2]>.2);
 // Sample intermediate poses as a supplement to the conservative analytic sweep bound.
 for(let angle=0;angle<=90;angle++){const state=doorBounds(part('door'),plan.door.localPivot,angle);for(const p of plan.parts.filter(p=>p.name!=='door'))assert.equal(overlap(state,b[p.name],e),false,p.name+' at '+angle);}
});
test('independent brief: mast, solar support and rotated wheel AABB contacts',()=>{
 vector(part('mast').center,[6,2.4,3]);vector(part('mast').size,[.6,4,.6]);close(b.mast.min[1],.4);close(b.mast.max[1],4.4);close(b.beacon.min[1],4.4);
 vector(part('solar-panel').center,[-5,1.7,-3.7]);vector(part('solar-panel').size,[4,.2,2]);close(b['solar-support'].min[1],.4);close(b['solar-support'].max[1],b['solar-panel'].min[1]);
 const wheels=plan.parts.filter(p=>p.name.startsWith('wheel-'));assert.equal(wheels.length,4);
 for(const wheel of wheels){vector(wheel.size,[.65,.65,.24]);close(wheel.center[1],.725);close(b[wheel.name].min[1],.4);}
});
test('independent brief: interaction contract and intentionally independent materials',()=>{
 for(const preset of Object.values(plan.camera.presets)){assert.ok(preset.radius>=plan.camera.limits.radius[0]&&preset.radius<=plan.camera.limits.radius[1]);assert.ok(preset.beta>=plan.camera.limits.beta[0]&&preset.beta<=plan.camera.limits.beta[1]);}
 assert.equal(Object.keys(plan.camera.presets).length,3);
 assert.ok(plan.lighting.day.key>plan.lighting.night.key);assert.ok(plan.lighting.night.spot>plan.lighting.day.spot);
 assert.deepEqual(plan.lighting.spot.target,[-3,1.2,-1.5]);assert.ok(plan.lighting.spot.position[2]<plan.lighting.spot.target[2]);
 assert.ok(plan.materials.window.alpha>0&&plan.materials.window.alpha<1);assert.ok(plan.materials.beacon.emissive);
 for(const key of ['beacon','window','door'])assert.ok(!plan.wireframeMaterials.includes(key));
});
test('independent brief: negative controls reject misplaced rover and blocked opening',()=>{
 const bad=structuredClone(plan);bad.parts.find(p=>p.name==='rover-body').center[0]=8.8;
 assert.ok(inspectPlan(bad).outside.includes('rover-body'));
 const blocked=structuredClone(plan);blocked.parts.push({name:'wrong-wall',center:[-3,1.3,-1.7],size:[.9,1.8,.3],material:'shell',group:'habitat'});
 assert.ok(inspectPlan(blocked).sweepObstacles.includes('wrong-wall'));
});
