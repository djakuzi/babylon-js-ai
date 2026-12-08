import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseInventory} from '../tests/visual-audit.cjs';
const source=readFileSync(new URL('../../../docs/project/workflow/foundation-visual-inventory.md',import.meta.url),'utf8');
test('visual capture inventory has stable unique placement IDs and valid source routes',()=>{
 const entries=parseInventory(source);
 assert.equal(entries.length,74);
 assert.equal(entries.filter(x=>x.kind==='mermaid').length,10);
 assert.equal(entries.filter(x=>x.kind==='inline').length,1);
 assert.equal(entries.filter(x=>x.kind==='component').length,63);
 for(const entry of entries)assert.match(entry.route,/^learn\/beginner\/beginner-[a-z0-9-]+\/$/);
});
test('malformed or missing inventory rows fail instead of silently reducing coverage',()=>{
 assert.throws(()=>parseInventory(source.replace('| BEG-V001 |','| BEG-V001 | invalid |')),/Unrecognized inventory row/);
 assert.throws(()=>parseInventory(source.replace(/^\| BEG-V002 \|.*$/m,'')),/Missing inventory placements/);
});
