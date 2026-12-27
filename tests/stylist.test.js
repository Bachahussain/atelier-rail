import test from 'node:test';
import assert from 'node:assert/strict';
import {recommend} from '../src/stylist.js';
const fixtures=[{id:'a',name:'Wool coat',categoryId:'winter',gender:'Women',price:140,stock:{M:2}},{id:'b',name:'Coat',categoryId:'winter',gender:'Men',price:100,stock:{M:0}},{id:'c',name:'Luxury coat',categoryId:'winter',gender:'Women',price:240,stock:{M:5}},{id:'d',name:'Tee',categoryId:'shirts',gender:'Women',price:45,stock:{M:4}}];
test('stylist respects query category, audience, price cap, and available size',()=>{assert.deepEqual(recommend(fixtures,{text:"women's winter coat under $200",size:'M'}).map(p=>p.id),['a']);assert.deepEqual(recommend(fixtures,{category:'winter',max:100,size:'M'}),[]);assert.deepEqual(recommend(fixtures,{category:'shirts',gender:'Women'}).map(p=>p.id),['d'])});
