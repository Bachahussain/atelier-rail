import {test} from 'node:test';
import assert from 'node:assert/strict';
import {normalizeSections,moveSection,defaultSections} from '../src/page-builder.js';
import {commerceMetrics} from '../src/phase4-metrics.js';
test('builder validates and reorders sections, default preserves rail',()=>{assert.equal(defaultSections()[0].type,'rail');const s=normalizeSections([{type:'rail',id:'a'},{type:'featured',id:'b'},{type:'bad'}]);assert.equal(s.length,2);assert.equal(moveSection(s,0,1)[0].id,'b');assert.equal(s[0].id,'a');});
test('analytics only counts actual paid, noncancelled orders and computes repeat buyers',()=>{const now=Date.parse('2026-12-27T00:00:00Z');const row={user_id:'a',payment_status:'paid',status:'delivered',total_cents:100,order_items:[{product_id:'p',quantity:1,unit_price_cents:90}]};const m=commerceMetrics([{...row,created_at:'2026-12-26'},{...row,created_at:'2026-10-01'},{...row,status:'cancelled',created_at:'2026-12-26'}],[{id:'p',category_id:'winter'}],7,now);assert.equal(m.paidTotal,100);assert.equal(m.repeatRate,100);assert.deepEqual(m.categories,[['winter',90]]);});
