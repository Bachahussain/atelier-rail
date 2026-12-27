import test from 'node:test';
import assert from 'node:assert/strict';
import {packingPose,packingMeshMatrix,shoeStyle} from '../src/packing3d.js';
import {buildFootwearMesh} from '../src/footwear-model.js';
test('packing opens, completes one full 360 degree turn, settles, then closes',()=>{
 const start=packingPose(0),reveal=packingPose(.35),settle=packingPose(.83),end=packingPose(1);
 assert.equal(start.lid,0);assert.ok(reveal.lid>1.5);assert.ok(reveal.yaw>0&&reveal.yaw<Math.PI*2);
 assert.ok(Math.abs(settle.yaw-Math.PI*2)<1e-6);assert.equal(settle.settle,1);
 assert.ok(Math.abs(end.height-.56)<.001);assert.equal(end.lid,0);
 assert.ok(packingPose(0,'inspect').lid>1);assert.equal(packingPose(0,'packed').lid,0);
});
test('photo-derived model has front, rear and side geometry, distinct texture coordinates and finite vertices',()=>{
 const w=32,h=24,mask=new Uint8Array(w*h);
 for(let y=3;y<h-3;y++)for(let x=2;x<w-2;x++)if(!(x>10&&x<16&&y>7&&y<13))mask[y*w+x]=1;
 const model=buildFootwearMesh(mask,w,h,'strappy');
 assert.equal(model.parts.length,3);
 for(const part of model.parts){assert.ok(part.data.length>0);assert.equal(part.data.length%24,0);assert.ok(part.data.every(Number.isFinite))}
 assert.equal(model.parts[0].texture,0);assert.equal(model.parts[1].texture,1);
 assert.ok(model.parts[0].data.some((v,i)=>i%8===2&&v>.10));
 assert.ok(model.parts[1].data.some((v,i)=>i%8===2&&v<-.10));
 assert.ok(model.width<=2.76&&model.height<=2.14);
 // Rigid transform preserves the scale and shape between all poses.
 for(const t of [0,.2,.4,.6,.8,1]){const matrix=packingMeshMatrix(packingPose(t),model);for(let i of [0,4,8])assert.ok(Math.abs(Math.hypot(...matrix.slice(i,i+3))-1)<1e-8)}
 const packed=packingMeshMatrix(packingPose(1),model);
 assert.ok(Math.abs(packed[5])<1e-6); // photo plane rests horizontally in the carton.
});
test('sandal silhouette holes remain open in the mesh',()=>{
 const w=20,h=20,solid=new Uint8Array(w*h).fill(1),cut=solid.slice();for(let y=5;y<15;y++)for(let x=5;x<15;x++)cut[y*w+x]=0;
 const full=buildFootwearMesh(solid,w,h),open=buildFootwearMesh(cut,w,h,'strappy');assert.ok(open.parts[0].data.length<full.parts[0].data.length);assert.ok(open.parts[2].data.length>full.parts[2].data.length);
});
test('concept style data remains compatible with standalone footwear model',()=>{
 assert.equal(shoeStyle({kind:'Chelsea boot',color:'Dark Chocolate'}).boot,true);
 assert.equal(shoeStyle({kind:'Runner',color:'Midnight Navy'}).runner,true);
 assert.equal(shoeStyle({kind:'Platform sneaker',color:'Burgundy'}).platform,true);
 assert.notDeepEqual(shoeStyle({color:'Black'}).upper,shoeStyle({color:'White'}).upper);
});
