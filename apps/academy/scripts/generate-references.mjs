import {mkdirSync,copyFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

const examplesRoot = new URL('../../../courses/babylon/examples/', import.meta.url);
const outputRoot = new URL('../src/generated/reference/', import.meta.url);
export const referenceFiles = [
  ['first-scene/src/world.ts', 'first-scene/world.ts'],
  ['lunar-outpost/src/outpostModel.ts', 'lunar-outpost/outpostModel.ts'],
  ['lunar-outpost/src/outpostWorld.ts', 'lunar-outpost/outpostWorld.ts'],
];

export function generateReferences({root=examplesRoot,output=outputRoot}={}) {
  for(const [source,target] of referenceFiles){
    const destination=new URL(target,output);
    mkdirSync(new URL('./',destination),{recursive:true});
    copyFileSync(new URL(source,root),destination);
  }
  return referenceFiles.length;
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  console.log('Generated '+generateReferences()+' reference scene files.');
}
