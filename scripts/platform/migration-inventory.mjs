// Read-only migration inventory. No network or application dependencies.
import {execFileSync} from 'node:child_process';
import {readFileSync,lstatSync,writeFileSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolve} from 'node:path';

const root=fileURLToPath(new URL('../../',import.meta.url));
const rules={
  legacyRepository:/babylon-js-ai/i,
  legacyBrand:/Babylon\.js AI|Babylon\.js Academy|Babylon Academy|babylon-academy/i,
  storage:/\b(?:localStorage|sessionStorage|STORAGE_KEY|rubricStorageKey|indexedDB)\b/,
  pwa:/\b(?:serviceWorker|ServiceWorker|cacheName|webmanifest|academy-sw\.js|beforeinstallprompt|appinstalled)\b/,
  deployment:/\b(?:baseUrl|projectName|PUBLIC_URL|GITHUB_REPOSITORY|BASE_URL|SITE_BASE)\b|djakuzi\.github\.io/,
  courseRoute:/\/(?:learn|beginner|junior|middle|senior|expert|boss|labs|roadmap|versions)(?:\/|\\\/)/,
  engineDependency:/@babylonjs\/|(?:from\s+|import\s*\()['"]three(?:\/|['"])/,
};
export function reviewArea(path){
  if(path.startsWith('scripts/platform/'))return 'audit-tool';
  if(path.startsWith('plans/'))return 'migration-plan';
  if(path==='CHANGELOG.md'||path==='docs/project/workflow/release-history.md')return 'historical-review';
  if(/(?:^|\/)(?:tests?|fixtures)(?:\/|$)|\.test\.[^.]+$|package-lock\.json$/.test(path))return 'test-or-lock-review';
  return 'active-review';
}
export function scanText(path,source){
  const matches={};
  source.split(/\r?\n/).forEach((line,index)=>{
    for(const [kind,pattern] of Object.entries(rules)){
      if(pattern.test(line))(matches[kind]??=[]).push(index+1);
    }
  });
  return {path,area:reviewArea(path),matches};
}
export function inventory(cwd=root){
  const git=(...args)=>execFileSync('git',args,{cwd,encoding:'utf8',maxBuffer:32*1024*1024});
  const paths=git('ls-files','-z').split('\0').filter(Boolean).sort();
  const sha=git('rev-parse','HEAD').trim();
  const files=[],skipped=[],byRule=Object.fromEntries(Object.keys(rules).map(k=>[k,0]));
  const decoder=new TextDecoder('utf-8',{fatal:true});
  for(const path of paths){
    const target=resolve(cwd,path);
    if(!lstatSync(target).isFile()){skipped.push({path,reason:'non-regular'});continue;}
    const bytes=readFileSync(target);
    if(bytes.includes(0)){skipped.push({path,reason:'binary'});continue;}
    let source;
    try{source=decoder.decode(bytes);}catch{skipped.push({path,reason:'non-utf8'});continue;}
    const result=scanText(path,source);
    for(const key of Object.keys(result.matches))byRule[key]++;
    if(Object.keys(result.matches).length)files.push(result);
  }
  return {schemaVersion:1,sha,tracked:paths.length,scanned:paths.length-skipped.length,skipped,byRule,files};
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
  const report=inventory();
  const result=JSON.stringify(report,null,2)+'\n';
  if(process.argv[2])writeFileSync(process.argv[2],result);
  else process.stdout.write(result);
  if(process.argv[2])console.log(JSON.stringify({sha:report.sha,tracked:report.tracked,scanned:report.scanned,matchedFiles:report.files.length,byRule:report.byRule,skipped:report.skipped}));
}
