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
