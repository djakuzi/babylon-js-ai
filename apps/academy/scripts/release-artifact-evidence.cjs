// Release evidence must be outside the public directory.
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const isJS=file=>/\.m?js$/.test(file);
const banned=/(?:^|[\\/])node_modules[\\/](css-what|css-select|cheerio-select|cheerio|svgo|renderkid)(?=[\\/]|$)/;
function safeRelative(file){
 assert.ok(typeof file==='string'&&file.length&& !file.includes('\\')&&!path.posix.isAbsolute(file)&&file.split('/').every(p=>p&&p!=='.'&&p!=='..'),'Unsafe artifact path');
 return file;
}
function inventory(root){
 const out=[];
 function walk(dir,prefix=''){
  for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
   const relative=safeRelative(prefix+entry.name),full=path.join(dir,entry.name);
   if(entry.isDirectory())walk(full,relative+'/');
   else{
    assert.ok(entry.isFile(),'Unexpected non-regular artifact: '+relative);
    out.push({file:relative,sha256:hash(fs.readFileSync(full))});
   }
  }
 }
 walk(root);
 return out.sort((a,b)=>a.file.localeCompare(b.file,'en'));
}
function verifyGraph(graph,files,sha,generated=[]){
 assert.ok(/^[a-f0-9]{40}$/.test(sha||'')&&graph.sha===sha,'Client graph SHA mismatch');
 assert.ok(Array.isArray(graph.chunks)&&graph.chunks.length>0&&graph.chunkCount===graph.chunks.length,'Missing client chunks');
 assert.deepEqual(graph.matched,[],'Selector dependencies present in client graph');
 const observed=new Set();
 for(const chunk of graph.chunks){
  assert.ok(Array.isArray(chunk.files)&&Array.isArray(chunk.moduleIdentifiers)&&chunk.moduleIdentifiers.length>0,'Missing chunk evidence');
  assert.deepEqual(chunk.selectorPackages,[],'Selector dependency in chunk');
  for(const id of chunk.moduleIdentifiers)assert.ok(typeof id==='string'&&id.length&&!banned.test(id),'Forbidden or invalid client module: '+id);
  for(const file of chunk.files.filter(isJS)){safeRelative(file);observed.add(file);}
 }
 const expected=files.filter(f=>isJS(f.file)&&!generated.includes(f.file));
 assert.ok(expected.length,'No artifact JS');
 assert.deepEqual([...observed].sort(),expected.map(f=>f.file).sort(),'Client graph does not cover exact artifact JS');
 assert.deepEqual(graph.assetHashes,expected,'Emitted client JS hashes differ');
}
function capture(root,graph,sha){
 const files=inventory(root);
 assert.equal(JSON.parse(fs.readFileSync(path.join(root,'release-info.json'),'utf8')).sha,sha,'Artifact SHA mismatch');
 // The native service worker is deliberately emitted outside Webpack. Verify its
 // exact bytes from the checked-in template and all other production files first.
 const generated=[];
 const workerPath=path.join(root,'academy-sw.js');
 if(fs.existsSync(workerPath)){
  const {metadata,worker}=require('../plugins/academy-pwa.cjs').buildWorker(root);
  assert.equal(fs.readFileSync(workerPath,'utf8'),worker,'Generated service worker differs from verified release inventory');
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(root,'pwa/inventory.json'),'utf8')),metadata,'Generated PWA metadata mismatch');
  generated.push('academy-sw.js');
 }
 verifyGraph(graph,files,sha,generated);
 return {schemaVersion:1,sha,graphSha256:hash(JSON.stringify(graph)),files};
}
function verify(root,graph,evidence,sha){
 assert.deepEqual(capture(root,graph,sha),evidence,'Artifact integrity evidence mismatch');
}
function main(){
 const [mode,root,dir]=process.argv.slice(2),sha=process.env.GITHUB_SHA;
 assert.ok(['capture','verify'].includes(mode)&&root&&dir,'Expected capture|verify artifact-dir evidence-dir');
 const graph=JSON.parse(fs.readFileSync(path.join(dir,'client-modules.json'),'utf8'));
 const target=path.join(dir,'preview-integrity.json');
 if(mode==='capture'){
  const result=capture(root,graph,sha);
  fs.writeFileSync(target,JSON.stringify(result,null,2)+'\n');
  console.log('Release evidence: '+result.files.length+' files; '+graph.chunkCount+' JS chunks; no selector modules');
 }else{
  verify(root,graph,JSON.parse(fs.readFileSync(target,'utf8')),sha);
  console.log('Release artifact identity and client graph verified');
 }
}
if(require.main===module)main();
module.exports={hash,inventory,verifyGraph,capture,verify,safeRelative};
