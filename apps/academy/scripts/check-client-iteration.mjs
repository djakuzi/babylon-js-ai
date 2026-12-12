import {readdirSync,readFileSync} from 'node:fs';
import {join} from 'node:path';

// Docusaurus' client loose spread transform emitted [].concat(x.levels.values())
// for [...x.levels.values()]. It passes Node source tests but creates an array
// containing one iterator, not the level descriptors. Scan actual emitted assets
// for that specific signature, not unrelated vendor concat operations.
const unsafeLevelIteration=/\[\s*\]\s*\.concat\(\s*(?:[\w$]+\s*\.\s*)*levels\s*\.\s*values\(\s*\)\s*\)/;

export function assertSafeCourseIteration(buildRoot){
 const assets=join(buildRoot,'assets','js');
 let checked=0;
 function visit(dir){
  for(const entry of readdirSync(dir,{withFileTypes:true})){
   const file=join(dir,entry.name);
   if(entry.isDirectory())visit(file);
   else if(entry.isFile()&&entry.name.endsWith('.js')){
    checked++;
    if(unsafeLevelIteration.test(readFileSync(file,'utf8')))throw Error('Unsafe compiled course-level iterator spread: '+file);
   }
  }
 }
 visit(assets);
 if(!checked)throw Error('No emitted client scripts for course iteration audit');
 return checked;
}
