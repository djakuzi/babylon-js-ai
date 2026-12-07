import {mkdir,copyFile} from 'node:fs/promises';
const source=new URL('../../../src/demonstrations/final-project/',import.meta.url);
const target=new URL('../src/generated/',import.meta.url);
await mkdir(target,{recursive:true});
for(const file of ['outpostModel.ts','outpostWorld.ts'])await copyFile(new URL(file,source),new URL(file,target));
