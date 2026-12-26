import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {products} from '../src/products.js';
import {shoeRoomDisplays,fixedShowroomCatalog,sandalPhotoPosition,isSandalConcept} from '../src/footwear-showroom.js';

test('fixed photograph showroom has four properly mapped displays and product groups',()=>{
 const c=fixedShowroomCatalog(products);
 assert.deepEqual(shoeRoomDisplays.map(z=>z.id),['wood','round','wall','table']);
 for(const z of shoeRoomDisplays){assert.ok(c[z.id].length);assert.ok(z.x>5&&z.x<95&&z.y>5&&z.y<97);}
 assert.equal(c.wood.length,products.filter(p=>p.categoryId==='footwear').length);
 assert.ok(c.round.every(p=>p.categoryId==='footwear'));
 assert.equal(c.table.length,8);assert.ok(c.wall.every(p=>isSandalConcept(p)));
 assert.equal(new Set(c.table.map(p=>sandalPhotoPosition(p.id))).size,8);
 assert.ok(existsSync('public/garments/footwear-boutique.webp'));
 assert.ok(existsSync('public/garments/sandal-studio.webp'));
});
test('fixed room view has no camera, pan or autoplay controls',()=>{
 const source=readFileSync('src/FootwearStudio.jsx','utf8');
 for(const old of ['createRoomRenderer','onPointerMove','changeYaw','Start automatic tour','Rotate showroom left'])assert.ok(!source.includes(old));
 assert.ok(source.includes('fixed-footroom-image'));
});
