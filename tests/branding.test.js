import {test} from 'node:test';
import assert from 'node:assert/strict';
import {normalizeBrand,brandInitial,authRedirect,defaultBrand,productionUrl} from '../src/branding.js';
test('branding accepts public safe fields and restores invalid values',()=>{
 const b=normalizeBrand({store_name:'  BRIO ',brand_accent:'bad',logo_url:'javascript:alert(1)',other:'private',brand_background:'#ffffff'});
 assert.equal(b.store_name,'BRIO');assert.equal(b.brand_accent,defaultBrand.brand_accent);assert.equal(b.logo_url,'');assert.equal(b.other,undefined);assert.equal(b.brand_background,'#ffffff');assert.equal(brandInitial(b.store_name),'B');
});
test('production auth redirects stay at canonical Pages address without fragments or cache-busting query',()=>{
 assert.equal(authRedirect(productionUrl+'?v=abc#/admin'),productionUrl);
 assert.equal(authRedirect(productionUrl+'#/account',true),productionUrl+'?recovery=1');
 assert.equal(authRedirect('https://example.org/shop/#/account'),'https://example.org/shop/');
});
