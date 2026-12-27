import {test} from 'node:test';
import assert from 'node:assert/strict';
import {dashboardMetrics,matchesOrder,matchesProduct,stockByProduct} from '../src/admin-metrics.js';
const date=new Date(2026,11,27,12),recent=new Date(2026,11,26,12).toISOString(),older=new Date(2026,9,1,12).toISOString();
const order=(id,status,payment_status,created_at=recent)=>({id,user_id:id,created_at,status,payment_status,total_cents:1000,order_items:[{product_id:'a',name:'Coat',quantity:2}]});
const data={orders:[order('1','delivered','paid'),order('2','pending','unpaid'),order('3','cancelled','paid'),order('4','delivered','paid',older),order('5','delivered','refunded')],categories:[{id:'winter',active:true},{id:'hidden',active:false}],products:[{id:'a',name:'Coat',published:true,category_id:'winter'},{id:'b',name:'Shirt',published:false,category_id:'winter'},{id:'c',name:'Shoe',published:true,category_id:'hidden'},{id:'d',name:'Bag',published:true,category_id:'winter'}],product_variants:[{product_id:'a',stock:1},{product_id:'a',stock:2},{product_id:'d',stock:20}]};
test('merchant reporting excludes cancelled/refunded revenue and uses period and real stock',()=>{
 const m=dashboardMetrics(data,7,date);
 assert.equal(m.paidRevenue,1000);assert.equal(m.orders.length,4);assert.equal(m.customers,4);assert.equal(m.open,1);assert.equal(m.outstanding,1000);assert.equal(m.published,2);assert.deepEqual(m.low.map(p=>[p.id,p.stock]),[['a',3]]);assert.equal(m.buckets.reduce((s,b)=>s+b.paid,0),1000);assert.equal(m.top[0].quantity,6);
 assert.equal(dashboardMetrics(data,90,date).paidRevenue,2000);assert.equal(stockByProduct(data.product_variants).a,3);
});
test('merchant search matches product properties and order references',()=>{
 assert.equal(matchesProduct({id:'sku-17',name:'Coat',details:{color:'Burgundy'}},' burgundy '),true);
 assert.equal(matchesOrder({id:'abc-123',email:'buyer@test.local'},'#ABC'),true);
 assert.equal(matchesOrder({id:'abc'},'missing'),false);
});
