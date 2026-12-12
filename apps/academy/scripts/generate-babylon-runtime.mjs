// Explicit build projection. Babylon dependencies resolve from Academy's locked install.
// Canonical source lives outside the application; generated files are never committed.
import {mkdirSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve,relative,isAbsolute,sep} from 'node:path';
import {fileURLToPath} from 'node:url';

const runtimeRoot=new URL('../../../courses/babylon/runtime/',import.meta.url);
const sharedRoot=new URL('../../../packages/laboratory-core/',import.meta.url);
const outputRoot=new URL('../src/generated/babylon-runtime/',import.meta.url);
const imports=['renderGate','cleanupScope'];
const inside=(parent,child)=>{
 const r=relative(parent,child);
 return r===''||(!isAbsolute(r)&&r!=='..'&&!r.startsWith('..'+sep));
};
export function projectBabylonCanvas(source){
 for(const name of imports){
  const from="'../../../packages/laboratory-core/"+name+"'";
  if(source.split(from).length!==2)throw Error('Expected one canonical shared import: '+name);
  source=source.replace(from,"'./shared/"+name+"'");
 }
 return source;
}
export function generateBabylonRuntime({runtime=runtimeRoot,shared=sharedRoot,output=outputRoot}={}){
 const destination=resolve(fileURLToPath(output));
 for(const source of [runtime,shared]){
  const dir=resolve(fileURLToPath(source));
  if(inside(dir,destination)||inside(destination,dir))throw Error('Generated runtime overlaps canonical sources');
 }
 // Read and validate all inputs before replacing old generated files.
 const files=[
  ['SceneCanvas.tsx',projectBabylonCanvas(readFileSync(new URL('SceneCanvas.tsx',runtime),'utf8'))],
  ['sceneContract.ts',readFileSync(new URL('sceneContract.ts',runtime))],
  ...imports.map(name=>['shared/'+name+'.ts',readFileSync(new URL(name+'.ts',shared))]),
 ];
 rmSync(output,{recursive:true,force:true});
 for(const [path,content] of files){
  const target=new URL(path,output);
  mkdirSync(new URL('./',target),{recursive:true});
  writeFileSync(target,content);
 }
 return files.map(([path])=>path);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 console.log('Generated '+generateBabylonRuntime().length+' Babylon runtime files.');
}
