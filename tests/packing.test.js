import test from 'node:test';
import assert from 'node:assert/strict';
import {packingPose,shoeStyle} from '../src/packing3d.js';
test('packing opens the carton, rotates the shoe once, lowers it, then closes',()=>{
 const start=packingPose(0),reveal=packingPose(.35),settle=packingPose(.81),end=packingPose(1);
 assert.equal(start.lid,0);assert.ok(reveal.lid>1.5);assert.ok(reveal.yaw>0&&reveal.yaw<Math.PI*2);
 assert.ok(Math.abs(settle.yaw-Math.PI*2)<.001);assert.ok(Math.abs(settle.height-.12)<.001);assert.ok(settle.lid>1.5);
 assert.ok(Math.abs(end.height-.12)<.001);assert.equal(end.lid,0);
 assert.ok(packingPose(0,'inspect').lid>1);assert.equal(packingPose(0,'packed').lid,0);
});
test('concept mesh adapts to catalog footwear styles and tones',()=>{
 assert.equal(shoeStyle({kind:'Chelsea boot',color:'Dark Chocolate'}).boot,true);
 assert.equal(shoeStyle({kind:'Runner',color:'Midnight Navy'}).runner,true);
 assert.equal(shoeStyle({kind:'Platform sneaker',color:'Burgundy'}).platform,true);
 assert.notDeepEqual(shoeStyle({color:'Black'}).upper,shoeStyle({color:'White'}).upper);
});
