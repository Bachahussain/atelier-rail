import test from 'node:test';
import assert from 'node:assert/strict';
import {packingPose,packingPhotoLayout,shoeStyle} from '../src/packing3d.js';
test('packing opens the carton, preserves the product angle, lowers it, then closes',()=>{
 const start=packingPose(0),reveal=packingPose(.35),settle=packingPose(.81),end=packingPose(1);
 assert.equal(start.lid,0);assert.ok(reveal.lid>1.5);assert.equal(reveal.yaw,0);
 assert.ok(Math.abs(settle.height-.12)<.001);assert.ok(settle.lid>1.5);
 assert.ok(Math.abs(end.height-.12)<.001);assert.equal(end.lid,0);
 assert.ok(packingPose(0,'inspect').lid>1);assert.equal(packingPose(0,'packed').lid,0);
});
test('packing photo preserves its aspect ratio and fits within the carton when lowered',()=>{
 for(const eye of [[3.5,5.6,7.4],[5.8,5.6,5.8],[-4.5,5.6,6.7]])for(const aspect of [1.5,1,.8]){
  let open=packingPhotoLayout(packingPose(0,'inspect'),eye,aspect),settled=packingPhotoLayout(packingPose(.81),eye,aspect);
  assert.ok(Math.abs(open.width/open.height-aspect)<1e-7);
  assert.ok(Math.abs(settled.width/settled.height-aspect)<1e-7);
  assert.ok(settled.width*Math.abs(settled.right[0])+settled.height*Math.abs(settled.up[0])<=3.22001);
  assert.ok(settled.width*Math.abs(settled.right[2])+settled.height*Math.abs(settled.up[2])<=2.19001);
  assert.ok(settled.center[1]<open.center[1]);
 }
});
test('concept style data remains compatible with standalone footwear model',()=>{
 assert.equal(shoeStyle({kind:'Chelsea boot',color:'Dark Chocolate'}).boot,true);
 assert.equal(shoeStyle({kind:'Runner',color:'Midnight Navy'}).runner,true);
 assert.equal(shoeStyle({kind:'Platform sneaker',color:'Burgundy'}).platform,true);
 assert.notDeepEqual(shoeStyle({color:'Black'}).upper,shoeStyle({color:'White'}).upper);
});
test('customer-facing packing uses original photographs, not the approximate rotating mesh',async()=>{
 const {readFileSync}=await import('node:fs');
 const view=readFileSync('src/Packing3D.jsx','utf8'),dialog=readFileSync('src/ShoePacking.jsx','utf8');
 assert.ok(view.includes('loadPackingPhoto(product)'));
 assert.ok(view.includes('photoSource(product.front'));
 assert.ok(!view.includes('loadFootwearModel'));
 assert.ok(dialog.includes("view==='reverse'&&product.back?product.back:product.front"));
 assert.ok(dialog.includes('Rotate carton left'));
 assert.ok(!dialog.includes('360° SHOE ROTATION'));
});
