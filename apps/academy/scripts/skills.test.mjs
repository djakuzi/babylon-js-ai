import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../../../',import.meta.url));
const json=p=>JSON.parse(readFileSync(resolve(root,p),'utf8'));
const expected=["assessment-design","babylonjs-development","computer-graphics","curriculum-architect","curriculum-review","documentation-development","educational-visualization","github-pages-deployment","interactive-demo","lesson-author","technical-review","ui-ux-design"];
const ownership=json('.ai-core/skill-ownership.json');

test('every canonical skill has exactly one valid platform or registered course owner',()=>{
 assert.equal(ownership.schemaVersion,1);
 assert.deepEqual(Object.keys(ownership.skills).sort(),expected);
 const courses=json('courses/registry.json').courses;
 assert.equal(new Set(courses).size,courses.length);
 const scoped=[];
 for(const [name,owner] of Object.entries(ownership.skills)){
  assert.ok(owner&&typeof owner==='object'&&!Array.isArray(owner),name+' invalid owner');
  if(owner.scope==='platform'){
   assert.deepEqual(Object.keys(owner),['scope'],name+' platform owner must not select a course');
  }else{
   assert.equal(owner.scope,'course',name+' unsupported scope');
   assert.deepEqual(Object.keys(owner).sort(),['courseId','scope']);
   assert.ok(courses.includes(owner.courseId),name+' unknown course');
   assert.equal(json('courses/'+owner.courseId+'/course.json').id,owner.courseId);
   const instructions='courses/'+owner.courseId+'/AGENTS.md';
   assert.ok(existsSync(resolve(root,instructions)),name+' missing course instructions');
   const skill=readFileSync(resolve(root,'.ai-core/academy/skills',name,'SKILL.md'),'utf8');
   assert.ok(skill.includes(instructions),name+' must read its course instructions');
   scoped.push(name);
  }
 }
 assert.deepEqual(scoped,['babylonjs-development']);
 for(const id of courses)assert.ok(existsSync(resolve(root,'courses',id,'AGENTS.md')),id+' missing root instructions');
 const instructions=readFileSync(resolve(root,'AGENTS.md'),'utf8');
 assert.ok(instructions.includes('.ai-core/skill-ownership.json'));
 assert.ok(instructions.includes('courses/<courseId>/AGENTS.md'));
});
test('all canonical skills have unique matching names and existing documentation references',()=>{
 const dir=resolve(root,'.ai-core/academy/skills');
 assert.deepEqual(readdirSync(dir,{withFileTypes:true}).filter(x=>x.isDirectory()).map(x=>x.name).sort(),expected);
 for(const name of expected){
  const source=readFileSync(resolve(dir,name,'SKILL.md'),'utf8');
  assert.match(source,new RegExp('^---\\r?\\nname: '+name+'\\r?\\ndescription: [^\\r\\n]+\\r?\\n---'));
  assert.ok(source.includes('AGENTS.md'));
  const refs=[...source.matchAll(/\x60(docs\/[^\x60]+\.md)\x60/g)].map(m=>m[1]);
  assert.ok(refs.length>0,name+' has no canonical references');
  for(const p of refs)assert.ok(existsSync(resolve(root,p)),name+' missing '+p);
 }
});
test('local Codex manifest resolves to the canonical plugin and skills',()=>{
 const market=json('.agents/plugins/marketplace.json');
 const plugin=market.plugins.find(p=>p.name==='babylon-academy');
 assert.equal(plugin.source.source,'local');
 const directory=resolve(root,plugin.source.path);
 const manifest=JSON.parse(readFileSync(resolve(directory,'.codex-plugin/plugin.json'),'utf8'));
 assert.equal(manifest.name,plugin.name);
 assert.equal(resolve(directory,manifest.skills),resolve(root,'.ai-core/academy/skills'));
});
test('Claude marketplace and project settings reference the same plugin',()=>{
 const settings=json('.claude/settings.json');
 const marketplace=settings.extraKnownMarketplaces['babylon-academy-local'].source;
 const folder=resolve(root,marketplace.path);
 const manifestPath=resolve(folder,'.claude-plugin/marketplace.json');
 const market=JSON.parse(readFileSync(manifestPath,'utf8'));
 const plugin=market.plugins.find(p=>p.name==='babylon-academy');
 const pluginDirectory=resolve(dirname(dirname(manifestPath)),plugin.source);
 const manifest=JSON.parse(readFileSync(resolve(pluginDirectory,'.claude-plugin/plugin.json'),'utf8'));
 assert.equal(manifest.name,plugin.name);
 assert.equal(settings.enabledPlugins[plugin.name+'@'+market.name],true);
 assert.equal(resolve(pluginDirectory,'skills'),resolve(root,'.ai-core/academy/skills'));
});
