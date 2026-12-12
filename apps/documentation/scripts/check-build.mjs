import assert from 'node:assert/strict';
import {readdirSync,readFileSync,existsSync} from 'node:fs';
import {join,relative} from 'node:path';
import {fileURLToPath} from 'node:url';
import {listProjectDocs} from './project-doc-routes.mjs';
import {load} from 'cheerio';
import {deployment} from '../../../scripts/platform/deployment.cjs';

const root=fileURLToPath(new URL('../build/',import.meta.url));
const expected=new Set([...listProjectDocs().map(r=>r.url.slice(5)), 'search/']);
const found=new Set();
function walk(dir){
 for(const e of readdirSync(dir,{withFileTypes:true})){
  const p=join(dir,e.name);
  if(e.isDirectory())walk(p);
  else if(e.name==='index.html'){
   const parent=relative(root,dir).replaceAll('\\','/');
   if(parent!=='404')found.add(parent?parent+'/':'');
  }
 }
}
walk(root);
assert.deepEqual([...found].sort(),[...expected].sort(),'Documentation route manifest mismatch');
const publicBase=new URL(deployment.previewDocumentationBasePath,deployment.origin);
for(const route of found){
 const $=load(readFileSync(join(root,route,'index.html'),'utf8'));
 const heading=$('h1'),title=$('head > title'),description=$('head > meta[name="description"]'),canonical=$('head > link[rel="canonical"]');
 assert.equal(heading.length,1,route+' must have exactly one H1');
 assert.ok(heading.text().trim(),route+' empty H1');
 assert.equal(title.length,1,route+' must have exactly one title');
 assert.ok(title.text().trim(),route+' empty title');
 assert.equal(description.length,1,route+' must have exactly one meta description');
 assert.ok(description.attr('content')?.trim(),route+' empty meta description');
 assert.equal(canonical.length,1,route+' must have exactly one canonical URL');
 assert.equal(canonical.attr('href'),new URL(route,publicBase).href,route+' incorrect canonical URL');
}
console.log('Documentation metadata: '+found.size+' routes verified.');
assert.ok(!existsSync(join(root,'learn'))&&!existsSync(join(root,'beginner'))&&!existsSync(join(root,'search-index.json')),'Learner routes/assets leaked into Documentation');
const index=JSON.parse(readFileSync(join(root,'project-search.json'),'utf8'));
assert.equal(index.mode,'build');
assert.deepEqual([...new Set(index.entries.map(e=>e.url))].sort(),listProjectDocs().map(r=>r.url).sort());
console.log('Documentation: '+found.size+' independent routes and project search verified.');
