import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {looks,canStyle} from '../src/editorial.js';
import {products} from '../src/products.js';
test('editorial hotspots link to valid products and stay within photo bounds',()=>{
 for(const look of looks){
  assert(existsSync(new URL('../public/garments/editorial-'+look.id+'.webp',import.meta.url)));
  assert(new Set(look.hotspots.map(h=>h.id)).size===look.hotspots.length);
  for(const h of look.hotspots){assert(products.some(p=>p.id===h.id));assert(h.x>0&&h.x<100&&h.y>0&&h.y<100);}
 }
});
test('styling room only accepts upper-body garment categories',()=>{
 assert(canStyle(products.find(p=>p.id==='01')));
 assert(canStyle(products.find(p=>p.id==='vip-13a')));
 assert(!canStyle(products.find(p=>p.id==='vip-25a')));
 assert(!canStyle(products.find(p=>p.id==='ac-02')));
 assert(!canStyle(null));
});
import {modelFor,initialPlacement,clampPlacement} from '../src/editorial.js';
test('women and men garments automatically select matching reference models',()=>{
 assert.equal(modelFor(products.find(p=>p.id==='vip-13a'),'men'),'women');
 assert.equal(modelFor(products.find(p=>p.id==='vip-09a'),'women'),'men');
 assert.equal(modelFor(products.find(p=>p.id==='01'),'women'),'women');
 assert.equal(modelFor(products.find(p=>p.id==='01'),'men'),'men');
});
test('manual garment placement is bounded and resettable',()=>{
 const p=products.find(p=>p.id==='vip-13a');
 assert.deepEqual(initialPlacement(p,'women'),{x:50,y:12,width:72});
 assert.deepEqual(clampPlacement({x:-8,y:100,width:300}),{x:10,y:85,width:120});
 assert.deepEqual(clampPlacement({x:50,y:40,width:60}),{x:50,y:40,width:60});
});
test('reference models are included in the storefront assets',()=>{
 for(const model of ['women','men'])assert(existsSync(new URL('../public/garments/fit-model-'+model+'.webp',import.meta.url)));
});
