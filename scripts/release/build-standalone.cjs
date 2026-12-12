// Standalone examples are built independently and never included in Pages.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {spawnSync}=require('node:child_process');
const {loadProjects}=require('../platform/npm-projects.cjs');
const root=path.resolve(__dirname,'../..');
const sha=process.env.GITHUB_SHA;
const output=process.argv[2]&&path.resolve(process.argv[2]);
assert.match(sha??'',/^[a-f0-9]{40}$/,'Missing checkout SHA');
assert.ok(output&&!fs.existsSync(output),'Expected a new standalone artifact directory');
const projects=loadProjects(root).filter(project=>project.kind==='standalone');
assert.ok(projects.length,'Missing standalone projects');
for(const project of projects){
 const cwd=path.join(root,project.path);
 for(const args of [['ci'],['run','build']]){
  const result=spawnSync('npm',args,{cwd,stdio:'inherit',timeout:300000});
  if(result.error||result.status!==0)throw Error(project.scope+' '+args.join(' ')+' failed: '+(result.error??result.status));
 }
 assert.ok(fs.lstatSync(path.join(cwd,'dist/index.html')).isFile(),project.scope+' missing standalone entry');
}
fs.mkdirSync(output,{recursive:true});
try{
 for(const project of projects)fs.cpSync(path.join(root,project.path,'dist'),path.join(output,project.scope),{recursive:true,errorOnExist:true,force:false});
 fs.writeFileSync(path.join(output,'release-info.json'),JSON.stringify({sha,projects:projects.map(({scope,courseId})=>({scope,courseId}))})+'\n',{flag:'wx'});
}catch(error){fs.rmSync(output,{recursive:true,force:true});throw error;}
console.log('Standalone artifact: '+projects.map(project=>project.scope).join(', '));
