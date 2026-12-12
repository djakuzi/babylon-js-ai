// Read-only locked dependency audit, including the exact Inspector QA lock.
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const {spawnSync}=require('node:child_process');
const {createHash}=require('node:crypto');
const severities=['info','low','moderate','high','critical'];
// Retain the historical Academy scope name so lock-bound approvals cannot silently migrate.
const canonicalScopes=Object.freeze([['documentation','apps/academy'],['technical-documentation','apps/documentation'],['first-scene','courses/babylon/examples/first-scene'],['lunar-outpost','courses/babylon/examples/lunar-outpost']].map(Object.freeze));
function interpret(payload,status){
 if(!payload||payload.error||payload.auditReportVersion!==2||!payload.metadata||!payload.vulnerabilities||typeof payload.vulnerabilities!=='object'||Array.isArray(payload.vulnerabilities))throw Error('Missing or invalid npm audit v2 report');
 const counts=payload.metadata.vulnerabilities;
 if(!counts||[...severities,'total'].some(k=>!Number.isSafeInteger(counts[k])||counts[k]<0))throw Error('Invalid npm audit vulnerability counts');
 if(severities.reduce((n,k)=>n+counts[k],0)!==counts.total)throw Error('Inconsistent vulnerability total');
 const actual=Object.fromEntries(severities.map(k=>[k,0]));
 for(const [name,v] of Object.entries(payload.vulnerabilities)){
  if(!v||v.name!==name||!severities.includes(v.severity)||!Array.isArray(v.via)||!Array.isArray(v.nodes))throw Error('Invalid vulnerability entry: '+name);
  actual[v.severity]++;
 }
 for(const k of severities)if(actual[k]!==counts[k])throw Error('Inconsistent '+k+' entries');
 if(status!==0&&status!==1)throw Error('npm audit process failed: '+status);
 // npm --audit-level=high reports all findings but exits 1 for high/critical.
 const blocked=counts.high+counts.critical>0;
 if(status!==Number(blocked))throw Error('npm exit status does not agree with high severity threshold');
 return {counts:{...counts},passed:!blocked};
}
function lockedManifest(lock,expected){
 if(lock.lockfileVersion!==3||!lock.packages?.[''])throw Error('Expected npm lockfile v3 with root package');
 const root=lock.packages[''];
 for(const [name,version] of Object.entries({...root.dependencies,...root.devDependencies})){
  if(typeof version!=='string'||!/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(version))throw Error('Direct dependency not pinned: '+name);
  if(lock.packages['node_modules/'+name]?.version!==version)throw Error('Direct version mismatch: '+name);
 }
 if(expected)for(const key of ['dependencies','devDependencies']){
  const normalized=o=>JSON.stringify(Object.entries(o||{}).sort(([a],[b])=>a.localeCompare(b)));
  if(normalized(root[key])!==normalized(expected[key]))throw Error('Manifest/lock mismatch: '+key);
 }
 for(const [name,pkg] of Object.entries(lock.packages)){
  if(!name)continue;
  if(pkg.link||typeof pkg.integrity!=='string'||!pkg.integrity.trim())throw Error('Missing registry integrity: '+name);
 }
 const manifest={name:root.name||lock.name,version:root.version||lock.version,private:true,dependencies:root.dependencies||{},devDependencies:root.devDependencies||{}};
 // npm lock v3 does not retain the root overrides object. Preserve the exact
 // canonical override policy when auditing a copied lock; do not re-resolve it.
 if(expected?.overrides!==undefined){
  if(!expected.overrides||typeof expected.overrides!=='object'||Array.isArray(expected.overrides))throw Error('Invalid manifest overrides');
  manifest.overrides=expected.overrides;
 }
 return manifest;
}
// Maintainer advisory GHSA-p4f5-76q4-ffq7: registry feeds may lag.
function knownViteFindings(lock){
 const findings=[];
 for(const [name,pkg] of Object.entries(lock.packages||{})){
  if(!/(?:^|\/)node_modules\/vite$/.test(name))continue;
  const m=String(pkg.version).match(/^(\d+)\.(\d+)\.(\d+)$/);
  if(!m)throw Error('Unreviewed Vite version: '+pkg.version);
  const [major,minor,patch]=m.slice(1).map(Number);
  const atMost=(mi,pa)=>minor<mi||(minor===mi&&patch<=pa);
  const affected=(major>=4&&major<=5)||(major===6&&atMost(4,5))||(major===7&&atMost(3,7))||(major===8&&((minor<2&&atMost(1,6))||(minor===2&&patch<=4)||(minor===3&&patch<=6)));
  if(affected)findings.push({name,version:pkg.version,severity:'critical',advisory:'GHSA-p4f5-76q4-ffq7'});
 }
 return findings;
}
function auditOne({name,lockPath,manifestPath,inspectorVersion,output}){
 const row={name,passed:false,checks:[]};
 let temp;
 try{
  const bytes=fs.readFileSync(lockPath),lock=JSON.parse(bytes);
  row.lockSha256=createHash('sha256').update(bytes).digest('hex');
  row.entries=Object.keys(lock.packages||{}).length-1;
  row.knownUpstream=knownViteFindings(lock);
  const manifest=lockedManifest(lock,manifestPath?JSON.parse(fs.readFileSync(manifestPath,'utf8')):null);
  if(inspectorVersion&&manifest.dependencies['@babylonjs/inspector']!==inspectorVersion)throw Error('Inspector lock does not match pinned core version');
  temp=fs.mkdtempSync(path.join(os.tmpdir(),'academy-security-'));
  fs.writeFileSync(path.join(temp,'package-lock.json'),bytes);
  fs.writeFileSync(path.join(temp,'package.json'),JSON.stringify(manifest,null,2));
  for(const scope of ['all','production']){
   const args=['audit','--package-lock-only','--ignore-scripts','--json','--audit-level=high',...(scope==='production'?['--omit=dev']:[])];
   const result=spawnSync('npm',args,{cwd:temp,encoding:'utf8',timeout:120000,maxBuffer:32*1024*1024});
   const file=name+'-'+scope+'.json';
   const raw=result.stdout||'';
   fs.writeFileSync(path.join(output,file),raw);
   const check={scope,file,exit:result.status,passed:false};row.checks.push(check);
   try{
    if(result.error||result.signal)throw Error(String(result.error||result.signal));
    Object.assign(check,interpret(JSON.parse(raw),result.status));
   }catch(error){check.error=String(error);check.stderr=(result.stderr||'').slice(-4000);}
  }
  row.passed=row.knownUpstream.length===0&&row.checks.length===2&&row.checks.every(c=>c.passed);
 }catch(error){row.error=String(error);}
 finally{if(temp)fs.rmSync(temp,{recursive:true,force:true});}
 return row;
}
function main(){
 const root=path.resolve(__dirname,'../../..');
 const output=path.resolve(process.env.SECURITY_DIR||path.join(root,'security-evidence'));
 fs.mkdirSync(output,{recursive:true});
 const sha=process.env.GITHUB_SHA||spawnSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).stdout?.trim()||null;
 const scopes=canonicalScopes.map(([name,dir])=>({name,lockPath:path.join(root,dir,'package-lock.json'),manifestPath:path.join(root,dir,'package.json'),output}));
 const qa=process.env.INSPECTOR_QA_DIR;
 // Require exact provenance, not a freshly resolved substitute dependency tree.
 const inspector={name:'inspector',passed:false,checks:[]};
 try{
  if(!qa)throw Error('Missing Inspector QA artifact directory');
  const identity=JSON.parse(fs.readFileSync(path.join(qa,'inspector.json'),'utf8'));
  if(!sha||identity.sha!==sha)throw Error('Inspector report SHA mismatch');
  const lockPath=path.join(qa,'inspector-package-lock.json');
  const digest=createHash('sha256').update(fs.readFileSync(lockPath)).digest('hex');
  if(identity.lockSha256!==digest)throw Error('Inspector lock hash mismatch');
  const core=JSON.parse(fs.readFileSync(scopes.find(scope=>scope.name==='first-scene').manifestPath,'utf8')).dependencies['@babylonjs/core'];
  Object.assign(inspector,auditOne({name:'inspector',lockPath,inspectorVersion:core,output}));
 }catch(error){inspector.error=String(error);}
 const rows=[...scopes.map(auditOne),inspector];
 const report={sha,node:process.version,npm:spawnSync('npm',['--version'],{encoding:'utf8'}).stdout?.trim(),threshold:'high',rows,passed:!!sha&&rows.every(r=>r.passed)};
 fs.writeFileSync(path.join(output,'security.json'),JSON.stringify(report,null,2));
 console.log(JSON.stringify(report,null,2));
 if(!report.passed)process.exitCode=1;
}
if(require.main===module)main();
module.exports={interpret,lockedManifest,knownViteFindings,canonicalScopes};
