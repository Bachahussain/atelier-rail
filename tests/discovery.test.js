import test from 'node:test';
import assert from 'node:assert/strict';
import {products,productSizes} from '../src/products.js';
import {findProducts,outfitFor,sizeChart,recommendSize} from '../src/discovery.js';
test('search matches plural synonyms, ranked product names and filters',()=>{
 const result=findProducts(products,'hoodies',{max:200,color:'burgundy',size:'M',sizes:productSizes});
 assert(result.length);assert(result.every(p=>p.price<=200&&p.color.toLowerCase().includes('burgundy')&&productSizes(p).includes('M')));
 assert(findProducts(products,'shoes').every(p=>p.categoryId==='footwear'));
 assert.equal(findProducts(products,'notarealproduct123').length,0);
});
test('outfit has complementary categories and respects audience',()=>{
 const p=products.find(x=>x.id==='vip-01a');const items=outfitFor(p,products);
 assert.equal(items.length,3);assert.deepEqual(items.map(x=>x.categoryId),['trousers','footwear','accessories']);
 assert(items.every(x=>x.id!==p.id));
});
test('size recommendation respects fit preference and chart bounds',()=>{
 const p=products.find(x=>x.id==='vip-01a'),chart=sizeChart(p);
 assert.equal(recommendSize(chart,98,'close'),'S');assert.equal(recommendSize(chart,98,'relaxed'),'L');
 assert.equal(recommendSize(chart,500),null);
 const shoe=products.find(x=>x.categoryId==='footwear');assert.deepEqual(sizeChart(shoe).rows.map(r=>r[0]),productSizes(shoe));
});
