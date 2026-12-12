// Build and security registry. Historic scope names are part of approval identity.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'../..');
const slug=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ignored=new Set(['node_modules','build','dist','.docusaurus','.cache','coverage','generated','test-results','playwright-report']);
function discoverProjects(base=root){
 const found=[];
 function walk(dir,relative){
  const entries=fs.readdirSync(dir,{withFileTypes:true});
  const manifest=entries.find(x=>x.name==='package.json'),lock=entries.find(x=>x.name==='package-lock.json');
  if(manifest||lock){
   assert.ok(manifest?.isFile()&&lock?.isFile(),'Missing regular manifest or lock: '+relative);
   found.push(relative);
  }
  for(const entry of entries){
   if(ignored.has(entry.name)||entry.name.startsWith('.'))continue;
   assert.ok(!entry.isSymbolicLink(),'Unexpected symlink in project inventory: '+relative+'/'+entry.name);
   if(entry.isDirectory())walk(path.join(dir,entry.name),relative+'/'+entry.name);
  }
 }
 for(const name of ['apps','courses','packages'])walk(path.join(base,name),name);
 return found.sort();
}
function validateProjects(data,courseIds,discovered){
 assert.equal(data?.schemaVersion,1,'Unknown npm project registry schema');
 assert.ok(Array.isArray(data.projects)&&data.projects.length,'Empty npm project registry');
 assert.ok(Array.isArray(courseIds)&&new Set(courseIds).size===courseIds.length&&courseIds.every(id=>typeof id==='string'&&slug.test(id)),'Invalid course registry IDs');
 const scopes=new Set(),paths=new Set();
 for(const project of data.projects){
  assert.ok(project&&typeof project==='object'&&!Array.isArray(project),'Invalid project record');
  const {scope,path:dir,kind,courseId}=project;
  assert.ok(typeof scope==='string'&&slug.test(scope)&&scope!=='inspector'&&!scopes.has(scope),'Invalid or duplicate audit scope: '+scope);
  assert.ok(typeof dir==='string'&&!paths.has(dir),'Invalid or duplicate project path: '+dir);
  if(kind==='academy'||kind==='documentation'){
   assert.deepEqual(Object.keys(project).sort(),['kind','path','scope']);
   assert.equal(dir,'apps/'+kind,'Application path mismatch');
   assert.equal(scope,kind==='academy'?'documentation':'technical-documentation','Historic application audit scope must remain stable');
  }else if(kind==='standalone'){
   assert.deepEqual(Object.keys(project).sort(),['courseId','kind','path','scope']);
   assert.ok(courseIds.includes(courseId),'Unknown standalone course: '+courseId);
   assert.ok(dir.startsWith('courses/'+courseId+'/examples/')&&slug.test(dir.slice(('courses/'+courseId+'/examples/').length)),'Standalone path escapes course ownership: '+dir);
  }else assert.fail('Unsupported project kind: '+kind);
  scopes.add(scope);paths.add(dir);
 }
 for(const name of ['apps/academy','apps/documentation'])assert.ok(paths.has(name),'Missing application: '+name);
 assert.deepEqual(Array.from(paths).sort(),[...discovered].sort(),'Unregistered or missing locked npm project');
 return Object.freeze(data.projects.map(project=>Object.freeze({...project})));
}
function loadProjects(base=root){
 const read=name=>JSON.parse(fs.readFileSync(path.join(base,name),'utf8'));
 const courses=read('courses/registry.json');
 assert.equal(courses.schemaVersion,1);
 return validateProjects(read('config/npm-projects.json'),courses.courses,discoverProjects(base));
}
module.exports={loadProjects,validateProjects,discoverProjects};
