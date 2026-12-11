// Release-only tooling. Neither application imports this module.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {lstatSync,readdirSync,readFileSync,writeFileSync,mkdirSync,copyFileSync,existsSync,realpathSync,rmSync} from 'node:fs';
import {resolve,dirname,join,relative,isAbsolute,sep} from 'node:path';
import {pathToFileURL} from 'node:url';

const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const validSha=sha=>assert.match(sha??'',/^[a-f0-9]{40}$/,'Missing or invalid release SHA');
const inside=(base,file)=>{const r=relative(base,file);return r===''||(!isAbsolute(r)&&r!=='..'&&!r.startsWith('..'+sep));};
function safePath(file){
 assert.ok(typeof file==='string'&&file.length&&!file.includes('\\')&&!file.includes('\0')&&!isAbsolute(file)&&!file.split('/').some(s=>!s||s==='.'||s==='..'),'Unsafe artifact path: '+file);
 return file;
}
function rootDirectory(root){
 const absolute=resolve(root);
 assert.ok(lstatSync(absolute).isDirectory(),'Artifact root must be a real directory');
 return realpathSync(absolute);
}
export function inventory(root){
 root=rootDirectory(root);
 const files=[];
 function walk(dir,prefix=''){
  for(const name of readdirSync(dir).sort()){
   const file=safePath(prefix+name),full=join(dir,name),stat=lstatSync(full);
   if(stat.isDirectory())walk(full,file+'/');
   else{
    assert.ok(stat.isFile(),'Artifact contains symlink or special file: '+file);
    files.push({file,sha256:hash(readFileSync(full))});
   }
  }
 }
 walk(root);
 return files.sort((a,b)=>a.file<b.file?-1:a.file>b.file?1:0);
}
function marker(root,sha){
 validSha(sha);
 const path=join(root,'release-info.json');
 assert.ok(lstatSync(path).isFile(),'Invalid release marker');
 assert.equal(JSON.parse(readFileSync(path,'utf8')).sha,sha,'Artifact SHA mismatch');
}
function validateSource(root,files,kind){
 const names=new Set(files.map(x=>x.file));
 assert.ok(names.has('index.html')&&names.has('release-info.json'),'Missing application home or release marker');
 assert.ok(files.some(x=>/\.m?js$/.test(x.file)),'Missing client JS');
 if(kind==='academy'){
  for(const name of ['docs','project-sources','project-search.json'])assert.ok(!existsSync(join(root,name)),'Project namespace collision in Academy: '+name);
  assert.ok(names.has('search-index.json'),'Missing learner search index');
 }else{
  assert.ok(names.has('project-search.json')&&names.has('search/index.html'),'Missing documentation search');
  for(const name of ['learn','beginner','search-index.json','docs'])assert.ok(!existsSync(join(root,name)),'Learner or nested docs namespace in Documentation: '+name);
 }
}
export function capture(root,kind,sha){
 assert.ok(['academy','documentation'].includes(kind),'Unknown application');
 const files=inventory(root);
 marker(root,sha);
 validateSource(root,files,kind);
 return {schemaVersion:1,kind,sha,files};
}
export function verify(root,evidence,kind,sha){
 assert.deepEqual(capture(root,kind,sha),evidence,'Source artifact integrity mismatch: '+kind);
}
function destinationOutside(root,destination){
 const parent=realpathSync(dirname(destination));
 const target=join(parent,relative(dirname(destination),destination));
 assert.ok(!inside(root,target)&&!inside(target,root),'Overlapping artifact paths');
}
function expectedFiles(academy,documentation){
 const all=[...academy.files,...documentation.files.map(f=>({...f,file:'docs/'+safePath(f.file)}))];
 assert.equal(new Set(all.map(f=>f.file)).size,all.length,'Artifact file collision');
 return all.sort((a,b)=>a.file<b.file?-1:a.file>b.file?1:0);
}
export function compose({academyRoot,documentationRoot,academyEvidence,documentationEvidence,destination,sha}){
 const a=rootDirectory(academyRoot),d=rootDirectory(documentationRoot),out=resolve(destination);
 assert.ok(!inside(a,d)&&!inside(d,a),'Source artifacts overlap');
 assert.ok(!existsSync(out),'Destination must not exist');
 destinationOutside(a,out);destinationOutside(d,out);
 verify(a,academyEvidence,'academy',sha);verify(d,documentationEvidence,'documentation',sha);
 const files=expectedFiles(academyEvidence,documentationEvidence);
 mkdirSync(out);
 try{
  for(const {file} of files){
   safePath(file);
   const target=join(out,file);
   mkdirSync(dirname(target),{recursive:true});
   const from=file.startsWith('docs/')?join(d,file.slice(5)):join(a,file);
   copyFileSync(from,target);
  }
  assert.deepEqual(inventory(out),files,'Composed artifact inventory mismatch');
  marker(out,sha);marker(join(out,'docs'),sha);
  return {schemaVersion:1,sha,files};
 }catch(error){rmSync(out,{recursive:true,force:true});throw error;}
}
export function verifyComposition(root,evidence,sha){
 validSha(sha);
 assert.equal(evidence.schemaVersion,1);
 assert.equal(evidence.sha,sha);
 marker(root,sha);marker(join(root,'docs'),sha);
 assert.deepEqual(inventory(root),evidence.files,'Composed artifact changed');
}
function main(){
 const [mode,...args]=process.argv.slice(2),sha=process.env.GITHUB_SHA;
 if(mode==='capture'){
  const [kind,root,target]=args;
  assert.ok(args.length===3&&target);
  const a=rootDirectory(root),file=resolve(target);
  destinationOutside(a,file);
  writeFileSync(file,JSON.stringify(capture(root,kind,sha),null,2)+'\n',{flag:'wx'});
 }else if(mode==='compose'){
  const [academyRoot,documentationRoot,ae,de,destination,target]=args;
  assert.ok(args.length===6&&target);
  const read=p=>JSON.parse(readFileSync(p,'utf8'));
  const out=resolve(destination),file=resolve(target);
  assert.ok(!inside(out,file),'Composition evidence must stay outside public directory');
  destinationOutside(rootDirectory(academyRoot),file);destinationOutside(rootDirectory(documentationRoot),file);
  const result=compose({academyRoot,documentationRoot,academyEvidence:read(ae),documentationEvidence:read(de),destination,sha});
  writeFileSync(file,JSON.stringify(result,null,2)+'\n',{flag:'wx'});
  console.log('Composed Pages: '+result.files.length+' verified files');
 }else if(mode==='verify'){
  const [root,file]=args;assert.equal(args.length,2);
  verifyComposition(root,JSON.parse(readFileSync(file,'utf8')),sha);
 }else throw Error('Expected capture|compose|verify');
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)main();
