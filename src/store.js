import {createClient} from '@supabase/supabase-js';
import {products,collections} from './products';
import {useEffect,useState} from 'react';
import {authRedirect} from './branding';
import {publishBrand} from './Brand';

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
   await Promise.race([Promise.all([loadCatalog(),loadBrand()]),new Promise((_,reject)=>setTimeout(()=>reject(Error('Catalog request timed out')),8000))]);
  }
 }catch(e){storeError='Live catalog is unavailable. Checkout is paused.';console.error('Store connection:',e.message)}
}
export async function loadBrand(){if(!db)return;const {data,error}=await db.from('store_settings').select('*').eq('id',1).single();if(!error&&data)publishBrand(data)}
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
 const [session,setSession]=useState(null),[loading,setLoading]=useState(Boolean(db)),[admin,setAdmin]=useState(false),[owner,setOwner]=useState(false);
 useEffect(()=>{
  if(!db)return;
  let active=true,version=0;const update=async(s)=>{if(!active)return;const v=++version;setSession(s);setAdmin(false);setOwner(false);setLoading(Boolean(s));if(s){try{const {data}=await db.rpc('is_store_admin');if(active&&v===version)setAdmin(data===true);if(data===true){const {data:o}=await db.rpc("is_store_owner");if(active&&v===version)setOwner(o===true)}}finally{if(active&&v===version)setLoading(false)}}else setLoading(false)};
  db.auth.getSession().then(({data})=>update(data.session));
  const {data:{subscription}}=db.auth.onAuthStateChange((_event,s)=>{setTimeout(()=>update(s),0)});
  return()=>{active=false;subscription.unsubscribe()};
 },[]);
 return {session,user:session?.user,admin,owner,loading};
}
export {canonicalSize} from './availability';
export function safeError(error){return error?.message||'Unable to complete the request. Please try again.'}
export function redirectUrl(recovery=false){return authRedirect(location.href,recovery)}
