import {createClient} from '@supabase/supabase-js';
import {products,collections} from './products';
import {useEffect,useState} from 'react';

// This config contains only public credentials. Database RLS protects all private data.
export let db=null;
export let storeConfig={onlinePayments:false,currency:'USD'};
export let storeError='';
export const configured=()=>Boolean(db);
export async function initializeStore(){
 try{
  const response=await fetch(new URL((import.meta.env.BASE_URL||'./')+'store-config.json',location.href),{cache:'no-store',signal:AbortSignal.timeout(5000)});
  if(!response.ok)return;
  storeConfig={...storeConfig,...await response.json()};
  if(storeConfig.supabaseUrl&&storeConfig.supabasePublishableKey){
   db=createClient(storeConfig.supabaseUrl,storeConfig.supabasePublishableKey,{auth:{flowType:'pkce',persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
   await Promise.race([loadCatalog(),new Promise((_,reject)=>setTimeout(()=>reject(Error('Catalog request timed out')),8000))]);
  }
 }catch(e){storeError='Live catalog is unavailable. Checkout is paused.';console.error('Store connection:',e.message)}
}
export async function loadCatalog(){
 if(!db)return;
 const [{data:p,error:pe},{data:c,error:ce},{data:v,error:ve}]=await Promise.all([
  db.from('products').select('*').eq('published',true).order('sort_order').order('id'),
  db.from('categories').select('*').eq('active',true).order('sort_order'),
  db.from('product_variants').select('product_id,size,stock')
 ]);
 if(pe||ce||ve)throw pe||ce||ve;
 collections.splice(0,collections.length,...c.map(x=>({id:x.id,label:x.label,title:x.title,eyebrow:x.eyebrow,description:x.description,mode:x.mode})));
 products.splice(0,products.length,...p.map(x=>({...x.details,id:x.id,name:x.name,categoryId:x.category_id,price:x.price_cents/100,originalPrice:x.compare_at_cents?x.compare_at_cents/100:null,description:x.description,front:x.front_url,back:x.back_url,filter:x.details?.filter||'none',stock:Object.fromEntries(v.filter(y=>y.product_id===x.id).map(y=>[y.size,y.stock]))})));
 storeError='';
}
export function useSession(){
 const [session,setSession]=useState(null),[loading,setLoading]=useState(Boolean(db)),[admin,setAdmin]=useState(false);
 useEffect(()=>{
  if(!db)return;
  let active=true;const update=async(s)=>{if(!active)return;setSession(s);setAdmin(false);setLoading(false);if(s){const {data}=await db.rpc('is_store_admin');if(active)setAdmin(data===true)}};
  db.auth.getSession().then(({data})=>update(data.session));
  const {data:{subscription}}=db.auth.onAuthStateChange((_event,s)=>{setTimeout(()=>update(s),0)});
  return()=>{active=false;subscription.unsubscribe()};
 },[]);
 return {session,user:session?.user,admin,loading};
}
export function canonicalSize(p,size){
 if(p.categoryId!=='footwear')return size;
 const [system,value]=size.split(' ');
 const n=Number(value);return String(system==='EU'?n:system==='US'?n+(p.gender==='Women'?31:33):system==='UK'?n+(p.gender==='Women'?33:34):n);
}
export function safeError(error){return error?.message||'Unable to complete the request. Please try again.'}
export function redirectUrl(){return location.origin+location.pathname}
