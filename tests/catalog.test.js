import {test} from 'node:test';
import assert from 'node:assert/strict';
import {products,collections,byCollection,productSizes,colorVariants} from '../src/products.js';
import {existsSync} from 'node:fs';
test('all 140 product IDs are stable and unique',()=>{
 assert.equal(products.length,140);
 assert.equal(new Set(products.map(p=>p.id)).size,products.length);
 assert.equal(products[0].id,'01');
});
test('every collection supports all gender selectors and is populated',()=>{
 for (const c of collections) for(const g of ['All','Men','Women']) assert.ok(byCollection(c.id,g).length>0);
});
test('women have winter coats, shirts and footwear',()=>{
 for(const id of ['winter','shirts','footwear']) assert.ok(byCollection(id,'Women').some(p=>p.gender==='Women'));
});
test('floating modes omit hangers, shoes offer mapped EU US UK sizes',()=>{
 assert.equal(collections.find(c=>c.id==='footwear').mode,'floating');
 const shoe=products.find(p=>p.categoryId==='footwear'&&p.gender==='Women');
 assert.deepEqual(productSizes(shoe,'EU'),['36','37','38','39','40','41']);
 assert.equal(productSizes(shoe,'US').length,productSizes(shoe,'UK').length);
});
test('every product has distinct front and back assets, and model color options',()=>{
 for(const p of products){
   assert.notEqual(p.front,p.back);
   for(const path of [p.front,p.back]) assert.ok(existsSync('public/'+path.split('?')[0].replace(/^\.\//,'')),path);
   assert.ok(colorVariants(p).length>=2);
 }
});

test('all product concepts include detailed descriptions, fit and care',()=>{
 for(const p of products){assert.ok(p.description.length>85,p.id);assert.ok(p.material.length>20,p.id);assert.ok(p.fit.length>15,p.id);assert.ok(p.care.length>15,p.id);assert.equal(p.detailsVerified,false)}
});

test('VIP expansion adds 32 independently photographed styles and 64 entries',()=>{const v=products.filter(p=>p.id.startsWith('vip-'));assert.equal(v.length,64);assert.equal(new Set(v.map(p=>p.model)).size,32);assert.equal(new Set(v.map(p=>p.front)).size,32);assert.equal(v.filter(p=>p.conceptFinish).length,32);for(const id of ['essentials','winter','shirts','footwear'])assert.equal(new Set(v.filter(p=>p.categoryId===id).map(p=>p.model)).size,8)});
