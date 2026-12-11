import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=name=>readFileSync(new URL('../src/styles/'+name,import.meta.url),'utf8');
test('academy shared styles consume only declared semantic tokens',()=>{
 const tokens=read('tokens.css'),shared=read('custom.css'),labs=read('laboratory.css');
 assert.ok(shared.startsWith("@import './tokens.css';\n@import './laboratory.css';"));
 const declarations=new Set(Array.from(tokens.matchAll(/(--academy-[a-z0-9-]+)\s*:/g),m=>m[1]));
 assert.ok(declarations.size>=24);
 for(const css of [shared,labs])for(const match of css.matchAll(/var\((--academy-[a-z0-9-]+)/g))assert.ok(declarations.has(match[1]),'Undefined '+match[1]);
 assert.ok(!/--ifm-color-primary\s*:/.test(shared+labs));
 assert.match(tokens,/--academy-touch-target:\s*44px/);
 assert.match(tokens,/\[data-theme='dark'\]/);
});
test('lab viewport and axis palette are independent of reading theme',()=>{
 const tokens=read('tokens.css'),labs=read('laboratory.css');
 for(const name of ['viewport','viewport-text','viewport-overlay','axis-x','axis-y','axis-z']){
  assert.equal(Array.from(tokens.matchAll(new RegExp('--academy-'+name+'\\s*:','g'))).length,1);
  assert.ok(labs.includes('var(--academy-'+name+')'));
 }
});

test('bordered focus is inset and borderless focus remains visible',()=>{
 const css=read('custom.css'),tokens=read('tokens.css');
 assert.match(tokens,/--academy-focus-color:\s*var\(--academy-accent\)/);
 assert.match(css,/:focus-visible\s*\{\s*outline:var\(--academy-focus-width\) solid var\(--academy-focus-color\);\s*outline-offset:0;/);
 assert.match(css,/\):focus-visible\s*\{\s*border-color:var\(--academy-focus-color\);\s*outline:none;\s*box-shadow:inset/);
 assert.match(css,/@media \(forced-colors:active\)/);
 assert.match(css,/\.lab-canvas:focus-visible\s*\{\s*outline-color:var\(--academy-focus-on-viewport\)/);
 assert.doesNotMatch(css,/outline-offset:\s*3px/);
});
