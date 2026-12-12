import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {listProjectDocs} from './project-doc-routes.mjs';
import sidebars from '../sidebars.cjs';

test('explicit slugs decouple document paths from public routes',t=>{
 const dir=mkdtempSync(join(tmpdir(),'academy-docs-'));t.after(()=>rmSync(dir,{recursive:true,force:true}));
 const root=pathToFileURL(dir+'/');
 mkdirSync(new URL('renamed/',root));
 writeFileSync(new URL('index.md',root),'---\nslug: /\n---\n# Home');
 writeFileSync(new URL('renamed/file.md',root),'---\nslug: /stable\n---\n# Doc');
 writeFileSync(new URL('AGENTS.md',root),'Private instructions');
 mkdirSync(new URL('project/workflow/',root),{recursive:true});
 writeFileSync(new URL('project/workflow/product-finalization.md',root),'---\nslug: /project/workflow/product-finalization\n---\n# Temporary plan');
 assert.deepEqual(listProjectDocs(root).map(r=>r.url),['docs/','docs/stable/']);
 writeFileSync(new URL('renamed/duplicate.md',root),'---\nslug: /stable\n---\n# Duplicate');
 assert.throws(()=>listProjectDocs(root),/Duplicate project documentation slug/);
 rmSync(new URL('renamed/duplicate.md',root));
 writeFileSync(new URL('no-slug.md',root),'# Missing');
 assert.throws(()=>listProjectDocs(root),/Missing explicit project doc slug/);
});

test('technical sidebar covers every permanent document exactly once and separates course ownership',()=>{
 const ids=[];
 function collect(items){
  for(const item of items){
   if(typeof item==='string')ids.push(item);
   else if(item.type==='doc')ids.push(item.id);
   else if(item.type==='category')collect(item.items);
   else assert.equal(item.type,'link','Expected explicit document membership, not automatic directory inclusion');
  }
 }
 collect(sidebars.project);
 const expected=listProjectDocs().map(route=>route.source.slice(0,-3)).sort();
 assert.equal(new Set(ids).size,ids.length,'Duplicate sidebar documents');
 assert.deepEqual(ids.sort(),expected,'Every permanent technical document must have an explicit owner in the sidebar');
 const course=sidebars.project.find(item=>item.label==='Курс Babylon.js');
 assert.ok(course);
 assert.deepEqual(course.items.map(item=>typeof item==='string'?item:item.id),[
  'project/curriculum/advanced-roadmap','apps/documentation/sections/runtime','apps/documentation/sections/laboratories','examples/index',
 ]);
});
