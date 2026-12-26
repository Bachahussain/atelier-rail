import {test} from 'node:test';
import assert from 'node:assert/strict';
import {canonicalSize,selectionState,cartLineState} from '../src/availability.js';
test('concept products remain selectable for preview even when live database stock is zero',()=>{
 const p={categoryId:'essentials',detailsVerified:false,stock:{M:0}};
 assert.equal(selectionState(p,'M',true),'preview');
 assert.equal(cartLineState(p,'M',1,true),'preview');
});
test('verified product requires actual inventory in selected size',()=>{
 const p={categoryId:'essentials',detailsVerified:true,stock:{S:0,M:2}};
 assert.equal(selectionState(p,'M',true),'available');
 assert.equal(selectionState(p,'S',true),'unavailable');
 assert.equal(selectionState(p,'M',false),'preview');
 assert.equal(cartLineState(p,'M',3,true),'unavailable');
 assert.equal(cartLineState(null,'M',1,true),'unavailable');
});
test('footwear sizes resolve to verified EU stock for all display systems',()=>{
 const p={categoryId:'footwear',gender:'Women',detailsVerified:true,stock:{38:1}};
 assert.equal(canonicalSize(p,'US 7'),'38');
 assert.equal(canonicalSize(p,'UK 5'),'38');
 assert.equal(selectionState(p,'US 7',true),'available');
 assert.equal(selectionState(p,'US 8',true),'unavailable');
});
