import test from 'node:test';
import assert from 'node:assert/strict';
import {products} from '../src/products.js';
import {studioCatalog,sandalConcepts,roomZones,roomView,createRoomRenderer,createSandalRenderer} from '../src/footwear-room.js';

test('footwear room contains all four distinct display areas and eight women’s concepts',()=>{
 const catalog=studioCatalog(products);
 assert.deepEqual(roomZones.map(z=>z.id),['round','tree','table','wall']);
 assert.equal(sandalConcepts.length,8);
 assert.equal(new Set(sandalConcepts.map(p=>p.id)).size,8);
 for(const key of ['round','tree','wall'])assert.ok(catalog[key].every(p=>p.categoryId==='footwear'));
 assert.notEqual(roomView('round').x,roomView('table').x);
});
test('3D room and sandal meshes project finite coordinates on desktop and narrow screens',()=>{
 globalThis.devicePixelRatio=1;
 const point=(...v)=>assert.ok(v.every(Number.isFinite));
 const gradient={addColorStop(){}};
 const ctx={beginPath(){},closePath(){},fill(){},stroke(){},fillRect:point,clearRect:point,moveTo:point,lineTo:point,save(){},restore(){},translate:point,scale:point,arc:point,createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,fillText:(_,x,y)=>point(x,y)};
 const canvas={clientWidth:1100,clientHeight:600,width:0,height:0,getContext:()=>ctx};
 const room=createRoomRenderer(canvas,studioCatalog(products));
 const all=room.render(roomView('all'));assert.ok(all.length>25);
 assert.ok(all.every(t=>Number.isFinite(t.x)&&Number.isFinite(t.y)));
 canvas.clientWidth=390;canvas.clientHeight=440;
 assert.ok(room.render(roomView('table')).some(t=>t.zone==='table'));
 const sandal=createSandalRenderer(canvas,sandalConcepts[0]);sandal.render(.6);
});
