import test from 'node:test';
import assert from 'node:assert/strict';
import {extractRenderedSections,extractSourceDocument} from './project-search-index.mjs';
import {searchProject,highlightParts,parseProjectIndex,queryTerms} from '../src/components/documentation/projectSearch.ts';
const route={url:'docs/example/'};
test('index uses actual rendered anchors and excludes page chrome',()=>{
 const html='<nav>SECRET NAV</nav><div class="theme-doc-markdown"><h1>Документ</h1><p>Введение</p><h2 id="точный-id">Рёбра<a class="hash-link">#</a></h2><p>Вектор <code>Vector3</code></p><h3 id="dup-1">Код</h3><pre>let x = 1;</pre></div><footer>SECRET FOOTER</footer>';
 const entries=extractRenderedSections(html,route);
 assert.equal(entries.length,3);assert.equal(entries[1].anchor,'точный-id');
 assert.equal(entries[1].heading,'Рёбра');assert.match(entries[2].text,/let x = 1/);
 assert.ok(entries.every(e=>!e.text.includes('SECRET')));
 assert.throws(()=>extractRenderedSections('<div class="theme-doc-markdown"><h1>A</h1><h2>B</h2></div>',route),/Missing section anchor/);
});
test('dev source does not invent anchors',()=>{
 const e=extractSourceDocument('---\nslug: /example\n---\n# Документ\n## Тема\nLocalStorage',route);
 assert.equal(e.anchor,'');assert.match(e.text,/LocalStorage/);
});
test('search normalizes Russian and English, requires all terms, ranks section matches',()=>{
 const base={...route,title:'Правила',heading:'',anchor:'',text:'Рёбра Vector3'};
 const section={...base,heading:'Рёбра Vector3',anchor:'section'};
 assert.equal(searchProject([base,section],'ребра VECTOR3')[0].anchor,'section');
 assert.deepEqual(searchProject([base],'ребра absent'),[]);
 assert.deepEqual(searchProject([base],' '),[]);
 assert.deepEqual(queryTerms('Ё ё VECTOR3'),['е','vector3']);
});
test('highlight merges overlaps without changing the displayed text',()=>{
 const parts=highlightParts('Рёбра Vector3',['ребра','vector','vector3']);
 assert.equal(parts.map(p=>p.text).join(''),'Рёбра Vector3');
 assert.deepEqual(parts.filter(p=>p.match).map(p=>p.text),['Рёбра','Vector3']);
});
test('invalid index and non-project routes are rejected',()=>{
 const entry={...route,title:'Doc',heading:'',anchor:'',text:'body'};
 assert.equal(parseProjectIndex({version:1,mode:'build',entries:[entry]}).entries.length,1);
 assert.throws(()=>parseProjectIndex({version:1,mode:'build',entries:[{...entry,url:'learn/example/'}]}));
});

test('syntax-highlighted inline tokens remain searchable as a complete expression',()=>{
 const html='<div class="theme-doc-markdown"><h1>API</h1><p>Use <code><span>mesh</span><span>.</span><span>position</span></code>.</p><pre><span class="token-line"><span>Vector3</span><span>.</span><span>Zero</span><span>()</span></span><span class="token-line">next()</span></pre></div>';
 const entries=extractRenderedSections(html,route);
 assert.match(entries[0].text,/mesh\.position/);
 assert.match(entries[0].text,/Vector3\.Zero\(\) next\(\)/);
 assert.equal(searchProject(entries,'Vector3.Zero()').length,1);
});
