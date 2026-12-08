import test from 'node:test';
import assert from 'node:assert/strict';
import {reference,defaults,geometry,criteria,code} from '../../../labs/practice/practiceModel.ts';
test('reference satisfies each mode',()=>{for(const m of ['composition','architecture','presentation','reproduce'])assert.ok(criteria(m,reference).every(c=>c.pass));});
test('all starting exercises require a correction',()=>{for(const m of ['composition','architecture','presentation','reproduce'])assert.ok(criteria(m,defaults(m)).some(c=>!c.pass));});
test('tower rests on platform and beacon on tower',()=>{const p=reference,g=geometry(p);assert.ok(Math.abs(g.towerY-p.towerHeight/2-g.baseTop)<1e-9);assert.ok(Math.abs(g.beaconY-.2-g.towerTop)<1e-9);});
test('overhang and collision are detected independently',()=>{assert.equal(criteria('composition',{...reference,towerX:3}).find(c=>c.id==='support').pass,false);assert.equal(criteria('composition',{...reference,towerX:0}).find(c=>c.id==='separation').pass,false);});
test('reproduction distinguishes left and right even if spacing passes',()=>{const p={...reference,towerX:-reference.towerX};assert.ok(criteria('composition',p).every(c=>c.pass));assert.equal(criteria('reproduce',p).find(c=>c.id==='side').pass,false);});
test('roof contact is checked with numeric tolerance',()=>assert.equal(criteria('architecture',reference).find(c=>c.id==='roof-contact').pass,true));
test('generated code expresses exact camera and mast settings',()=>{assert.match(code(reference),/camera.alpha = -60/);assert.match(code(reference),/tower.position.set\(1.75, 1.65, 0\)/);});

test('roof clearance is stricter than body clearance in architecture',()=>{const p={...reference,towerX:1.7};assert.ok(criteria('composition',p).every(c=>c.pass));assert.equal(criteria('architecture',p).find(c=>c.id==='roof-clearance').pass,false);assert.equal(criteria('architecture',reference).find(c=>c.id==='roof-clearance').pass,true);});
test('square roof changes both horizontal scale axes',()=>assert.match(code(reference),/roof.scaling.x = roof.scaling.z = 2.8 \/ 2.8/));

import {relayDimensions,relayFootprints} from '../../../labs/practice/practiceModel.ts';
test('plan and clearance derive from the same footprint dimensions',()=>{
 for(const x of [-3,-1.75,0,1.75,3])for(const baseWidth of [4,6,8]){
  const p={...reference,towerX:x,baseWidth};
  const [base,body,roof,tower]=relayFootprints(p),g=geometry(p);
  assert.equal(base.width,baseWidth);assert.equal(tower.x,x);
  assert.ok(Math.abs(g.edgeClearance-(base.width/2-Math.abs(tower.x)-tower.width/2))<1e-10);
  assert.ok(Math.abs(g.towerClearance-(Math.abs(tower.x)-body.width/2-tower.width/2))<1e-10);
  assert.ok(Math.abs(g.roofClearance-(Math.abs(tower.x)-roof.width/2-tower.width/2))<1e-10);
 }
 assert.equal(relayDimensions.tower.diameter,.6);
});
