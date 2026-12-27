import {test} from 'node:test';
import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {categoryEntrances,categoryEntrance,categoryEntranceRoute,categoryEntranceDestination,categoryNavigation} from '../src/category-entrance.js';
test('three explicit cinematic routes are valid and ordinary product or administrative routes are untouched',()=>{
 for(const id of ['men','women','footwear'])assert.equal(categoryEntrance('entrance/'+id).id,id);
 for(const r of ['entrance','entrance/unknown','collection/all/men','footwear-studio','admin','account','checkout','product/01'])assert.equal(categoryEntrance(r),null);
});
test('header category links enter the correct introduction without redirect loops',()=>{
 for(const [route,id] of [['collection/all/men','men'],['rail/winter/women','women'],['footwear-studio','footwear']]){
  assert.equal(categoryEntranceRoute(route),'entrance/'+id);
  for(const action of ['skip','explore'])assert.equal(categoryEntranceDestination(id,action),route);
  assert.equal(categoryEntranceDestination(id,'home'),'home');
 }
 assert.equal(categoryEntranceRoute('collection/new'),'collection/new');
 assert.equal(categoryEntranceDestination('unknown','explore'),'home');
});
test('older merchant navigation gains Men without altering existing labels or order',()=>{
 const nav=[{route:'home',label:'Home'},{route:'rail/winter/women',label:'Ladies'},{route:'footwear-studio',label:'Shoes'}];
 assert.deepEqual(categoryNavigation(nav).map(x=>x.label),['Home','Men','Ladies','Shoes']);
 assert.equal(nav.length,3);
 assert.equal(categoryNavigation([{route:'home',label:'Home'}]).length,1);
 assert.equal(categoryNavigation(categoryNavigation(nav)).length,4);
});
test('each category includes optimized desktop and mobile artwork',()=>{
 for(const {image} of Object.values(categoryEntrances))for(const suffix of ['.webp','-mobile.webp']){
  const size=statSync(new URL('../public/garments/'+image+suffix,import.meta.url)).size;
  assert.ok(size>1000&&size<400000);
 }
});
