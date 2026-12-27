import {test} from 'node:test';
import assert from 'node:assert/strict';
import {shouldShowEntrance,entranceDestination} from '../src/entrance.js';
test('the homepage shows the entrance on every new load and reload, ignoring old session flags',()=>{
 for(let i=0;i<5;i++){assert.equal(shouldShowEntrance('home'),true);assert.equal(shouldShowEntrance('home',true),true)}
});
test('public shopping routes replay on refresh but direct links remain accessible',()=>{
 for(const route of ['product/01','collection','rail/winter/women','studio','footwear-studio','lookbook','wishlist']){assert.equal(shouldShowEntrance(route,false),false);assert.equal(shouldShowEntrance(route,true),true)}
 assert.equal(shouldShowEntrance('entrance'),true);
});
test('account, checkout, admin and unknown routes are not interrupted even on refresh',()=>{
 for(const route of ['account','checkout','admin','not-found']){assert.equal(shouldShowEntrance(route,false),false);assert.equal(shouldShowEntrance(route,true),false)}
});
test('enter and skip return to the rail and explore opens collections',()=>{assert.equal(entranceDestination('collection'),'collection');assert.equal(entranceDestination('skip'),'home');assert.equal(entranceDestination('https://example.com'),'home')});
test('optimized desktop and mobile background assets exist',async()=>{const {statSync}=await import('node:fs');for(const name of ['entrance-boutique.webp','entrance-mobile.webp']){const f=new URL('../public/garments/'+name,import.meta.url);assert.ok(statSync(f).size>1000);assert.ok(statSync(f).size<700000)}});
