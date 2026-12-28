import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {isConstrainedConnection,railFrameInterval} from '../src/performance.js';
test('data saver and low-speed links reduce nonessential rendering',()=>{
 assert.equal(isConstrainedConnection({saveData:true,effectiveType:'4g'}),true);
 for(const effectiveType of ['slow-2g','2g','3g']) assert.equal(isConstrainedConnection({effectiveType}),true);
 assert.equal(isConstrainedConnection({effectiveType:'4g'}),false);
 assert.equal(isConstrainedConnection(undefined),false);
 assert.equal(railFrameInterval({},8),0);
 assert.equal(railFrameInterval({},4),1000/30);
 assert.equal(railFrameInterval({effectiveType:'2g'},8),1000/30);
});
test('welcome and mobile imagery meet network budgets',()=>{
 for(const name of ['entrance-mobile','entrance-men-mobile','entrance-women-mobile','entrance-footwear-mobile'])
  assert.ok(statSync(new URL('../public/garments/'+name+'.webp',import.meta.url)).size<45000,name);
 for(const name of ['entrance-boutique','entrance-men','entrance-women','entrance-footwear'])
  assert.ok(statSync(new URL('../public/garments/'+name+'.webp',import.meta.url)).size<100000,name);
 assert.ok(statSync(new URL('../public/garments/footwear-boutique.webp',import.meta.url)).size<140000);
});
test('public storefront does not await backend initialization',()=>{
 const source=readFileSync(new URL('../src/main.jsx',import.meta.url),'utf8');
 assert.match(source,/else\{\s*mount\(\);/);
 assert.match(source,/lazy\(\(\)=>import\('\.\/Admin'\)\)/);
 assert.match(source,/lazy\(\(\)=>import\('\.\/ShoePacking'\)\)/);
});
test('all catalog front and back photos have compact transparent inline previews',async()=>{
 const {productPreviews}=await import('../src/product-previews.js');
 const {catalogPreview,optimizedPhotoUrl}=await import('../src/product-photo.js');
 assert.equal(Object.keys(productPreviews).length,104);
 for(const [name,[width,height,uri]] of Object.entries(productPreviews)){
  assert.ok(statSync(new URL('../public/garments/'+name,import.meta.url)).size<=14000,name);
  assert.ok(width>0&&height>0&&uri.startsWith('data:image/webp;base64,'));
  assert.ok(Buffer.from(uri.split(',')[1],'base64').length<2500,name);
  assert.equal(catalogPreview('./garments/'+name),productPreviews[name]);
  assert.match(optimizedPhotoUrl('./garments/'+name),/photo=2$/);
 }
 assert.equal(catalogPreview('https://merchant.example/garments/front-0.webp'),null);
});
test('rail photos are not gated by animation frames and have eager preview loading',()=>{
 const source=readFileSync(new URL('../src/Rail.jsx',import.meta.url),'utf8');
 assert.match(source,/<ProductPhoto src=\{p.front\}[^>]+loading="eager"/);
 assert.doesNotMatch(source,/data-src|img\.src=/);
});
