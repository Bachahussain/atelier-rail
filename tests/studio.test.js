import test from 'node:test';
import assert from 'node:assert/strict';
import {products} from '../src/products.js';
import {studioEdits,studioPosition} from '../src/studio-motion.js';
test('studio racks contain unique existing coats and shirts',()=>{
 for(const [kind,ids] of Object.entries(studioEdits)){
  assert.equal(new Set(ids).size,ids.length);
  assert(ids.every(id=>products.some(p=>p.id===id&&p.categoryId===(kind==='coats'?'winter':'shirts'))));
 }
});
test('studio rail motion loops continuously with bounded angles, opacity and scale',()=>{
 for(let i=0;i<8;i++)for(let phase=-130;phase<260;phase+=13){
  const p=studioPosition(i,8,phase);assert(p.x>=-12&&p.x<112);assert(p.opacity>=0&&p.opacity<=1);assert(Math.abs(p.angle)<=35);assert(p.scaleX>=.6&&p.scaleX<=1);
  const next=studioPosition(i,8,phase+124);assert(Math.abs(next.x-p.x)<1e-8);
 }
});
import {existsSync} from 'node:fs';
test('the boutique room artwork is included in the storefront build',()=>{
 assert(existsSync(new URL('../public/garments/studio-boutique.webp',import.meta.url)));
});
