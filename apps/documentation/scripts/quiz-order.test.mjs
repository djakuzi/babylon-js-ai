import test from 'node:test';
import assert from 'node:assert/strict';
import {optionOrder} from '../src/curriculum/quizOrder.ts';
test('SSR-safe deterministic order',()=>assert.deepEqual(optionOrder('Вопрос',4,0),optionOrder('Вопрос',4,0)));
test('option identity is preserved for every attempt',()=>{for(let n=0;n<20;n++)for(const count of [2,3,4,5])assert.deepEqual(optionOrder('Вопрос',count,n).sort((a,b)=>a-b),Array.from({length:count},(_,i)=>i));});
test('correct source index appears in multiple positions',()=>{const positions=new Set(Array.from({length:20},(_,i)=>optionOrder('Вопрос '+i,3).indexOf(0)));assert.ok(positions.size>1);});
