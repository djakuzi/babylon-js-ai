// Technical Documentation client graph; no dependency on Academy or its toolchain.
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const isJS=file=>/\.m?js$/.test(file);
const banned=/(?:^|[\\/])node_modules[\\/](css-what|css-select|cheerio-select|cheerio|svgo|renderkid|@babylonjs[\\/][^\\/]+)(?=[\\/]|$)/;
const sorted=files=>files.sort((a,b)=>a.localeCompare(b,'en'));
function safeRelative(file){
 assert.ok(typeof file==='string'&&file.length&&!file.includes('\\')&&!file.includes('\0')&&!path.posix.isAbsolute(file)&&file.split('/').every(p=>p&&p!=='.'&&p!=='..'),'Unsafe graph asset path');
 return file;
}
function collectClientChunks(compilation){
 const chunks=[];
 for(const chunk of compilation.chunks){
  const files=sorted([...chunk.files]);
  if(!files.some(isJS))continue;
  const seen=new Set(),ids=new Set();
  function visit(mod){
   if(!mod||seen.has(mod))return;
   seen.add(mod);
   for(const value of [mod.identifier(),mod.resource])if(typeof value==='string'&&value.length)ids.add(value);
   if(mod.modules&&typeof mod.modules[Symbol.iterator]==='function')for(const nested of mod.modules)visit(nested);
   if(mod.rootModule)visit(mod.rootModule);
  }
  for(const mod of compilation.chunkGraph.getChunkModulesIterable(chunk))visit(mod);
  assert.ok(ids.size,'Missing client module identifiers');
  chunks.push({id:chunk.id,files,moduleIdentifiers:sorted([...ids])});
 }
 assert.ok(chunks.length,'No emitted client JS chunks');
 return chunks;
}
function graphAssets(root,chunks){
 const files=sorted([...new Set(chunks.flatMap(c=>c.files.filter(isJS)))]);
 return files.map(file=>({file:safeRelative(file),sha256:hash(fs.readFileSync(path.join(root,file)))}));
}
function actualAssets(root){
 const files=[];
 function walk(dir,prefix=''){
  for(const e of fs.readdirSync(dir,{withFileTypes:true})){
   const file=safeRelative(prefix+e.name),full=path.join(dir,e.name);
   if(e.isDirectory())walk(full,file+'/');
   else{
    assert.ok(e.isFile(),'Non-regular build asset: '+file);
    if(isJS(file))files.push(file);
   }
  }
 }
 walk(root);
 return sorted(files).map(file=>({file,sha256:hash(fs.readFileSync(path.join(root,file)))}));
}
function verifyGraph(root,graph,sha){
 assert.match(sha??'',/^[a-f0-9]{40}$/);
 assert.equal(graph.sha,sha,'Documentation graph SHA mismatch');
 assert.ok(Array.isArray(graph.chunks)&&graph.chunks.length&&graph.chunkCount===graph.chunks.length,'Incomplete client graph');
 for(const chunk of graph.chunks){
  assert.ok(Array.isArray(chunk.files)&&chunk.files.some(isJS)&&Array.isArray(chunk.moduleIdentifiers)&&chunk.moduleIdentifiers.length,'Incomplete chunk evidence');
  for(const file of chunk.files)safeRelative(file);
  for(const id of chunk.moduleIdentifiers)assert.ok(typeof id==='string'&&id.length&&!banned.test(id),'Forbidden or invalid client module: '+id);
 }
 const expected=actualAssets(root);
 assert.ok(expected.length,'No client JS');
 assert.deepEqual(graphAssets(root,graph.chunks),expected,'Graph does not cover exact Documentation JS');
 assert.deepEqual(graph.assetHashes,expected,'Documentation JS bytes differ');
 return {chunkCount:graph.chunkCount,assetCount:expected.length};
}
module.exports=function clientGraph(){
 const output=process.env.DOCS_GRAPH_DIR;
 assert.ok(output,'Missing DOCS_GRAPH_DIR');
 return {
  name:'technical-documentation-client-graph',
  configureWebpack(_config,isServer){
   if(isServer)return {};
   return {plugins:[{apply(compiler){
    compiler.hooks.done.tap('TechnicalDocumentationClientGraph',stats=>{
     assert.ok(!stats.hasErrors(),'Client compilation failed');
     const chunks=collectClientChunks(stats.compilation);
     const graph={sha:process.env.GITHUB_SHA,chunkCount:chunks.length,chunks,assetHashes:graphAssets(stats.compilation.outputOptions.path,chunks)};
     fs.mkdirSync(output,{recursive:true});
     fs.writeFileSync(path.join(output,'client-modules.json'),JSON.stringify(graph,null,2)+'\n');
    });
   }}]};
  }
 };
};
module.exports.collectClientChunks=collectClientChunks;
module.exports.verifyGraph=verifyGraph;
module.exports.graphAssets=graphAssets;
if(require.main===module){
 const [root,file]=process.argv.slice(2);
 assert.ok(root&&file,'Expected build-dir graph-file');
 assert.equal(JSON.parse(fs.readFileSync(path.join(root,'release-info.json'),'utf8')).sha,process.env.GITHUB_SHA,'Documentation build SHA mismatch');
 const result=verifyGraph(root,JSON.parse(fs.readFileSync(file,'utf8')),process.env.GITHUB_SHA);
 console.log('Documentation client graph: '+result.chunkCount+' chunks, '+result.assetCount+' JS assets; no selector or Babylon modules');
}
