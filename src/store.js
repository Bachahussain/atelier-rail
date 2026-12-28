import {products,collections} from './products';
import {useEffect,useState,useSyncExternalStore} from 'react';
import {authRedirect} from './branding';
import {publishBrand} from './Brand';
import {optimizedPhotoUrl} from './product-photo';

// This config contains only public credentials. Database RLS protects all private data.
export let db=null;
export let storeConfig={onlinePayments:false,currency:'USD'};
export let storeError='';
export const configured=()=>Boolean(db);
export let storeStatus='connecting';
let liveCatalog=false,storeVersion=0;
const listeners=new Set();
const subscribe=fn=>{listeners.add(fn);return()=>listeners.delete(fn)};
const notify=()=>{storeVersion++;listeners.forEach(fn=>fn())};
export const useStoreVersion=()=>useSyncExternalStore(subscribe,()=>storeVersion);
export const catalogReady=()=>Boolean(db)&&liveCatalog&&!storeError;

function timeoutSignal(ms){if(typeof AbortSignal.timeout==='function')return AbortSignal.timeout(ms);const controller=new AbortController();setTimeout(()=>controller.abort(),ms);return controller.signal;}
export async function initializeStore(){
 try{
  const response=await fetch(new URL((import.meta.env.BASE_URL||'./')+'store-config.json',location.href),{cache:'no-store',signal:timeoutSignal(15000)});
  if(!response.ok)return;
  storeConfig={...storeConfig,...await response.json()};
  if(storeConfig.supabaseUrl&&storeConfig.supabasePublishableKey){
   const {createClient}=await import('@supabase/supabase-js');
   db=createClient(storeConfig.supabaseUrl,storeConfig.supabasePublishableKey,{auth:{flowType:'pkce',persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
   notify();
   const signal=timeoutSignal(20000);
   await Promise.all([loadCatalog(signal),loadBrand(signal)]);
  }
 }catch(e){storeError='Live catalog is unavailable. Checkout is paused.';console.error('Store connection:',e.message)}
 finally{storeStatus='ready';notify()}
}
export async function loadBrand(signal){if(!db)return;let query=db.from('store_settings').select('*').eq('id',1).single();if(signal)query=query.abortSignal(signal);const {data,error}=await query;if(!error&&data)publishBrand(data)}
export async function loadCatalog(signal){
 if(!db)return;
 const request=query=>signal?query.abortSignal(signal):query;
 const [{data:p,error:pe},{data:c,error:ce},{data:v,error:ve}]=await Promise.all([
  request(db.from('products').select('*').eq('published',true).order('sort_order').order('id')),
  request(db.from('categories').select('*').eq('active',true).order('sort_order')),
  request(db.from('product_variants').select('product_id,size,stock'))
 ]);
 if(pe||ce||ve)throw pe||ce||ve;
 collections.splice(0,collections.length,...c.map(x=>({id:x.id,label:x.label,title:x.title,eyebrow:x.eyebrow,description:x.description,mode:x.mode})));
 products.splice(0,products.length,...p.map(x=>({...x.details,id:x.id,name:x.name,categoryId:x.category_id,price:x.price_cents/100,originalPrice:x.compare_at_cents?x.compare_at_cents/100:null,description:x.description,front:optimizedPhotoUrl(x.front_url),back:optimizedPhotoUrl(x.back_url),filter:x.details?.filter||'none',stock:Object.fromEntries(v.filter(y=>y.product_id===x.id).map(y=>[y.size,y.stock]))})));
 storeError='';liveCatalog=true;notify();
}
export function useSession(){
 useStoreVersion(); const client=db;
 const [session,setSession]=useState(null),[loading,setLoading]=useState(Boolean(db)),[admin,setAdmin]=useState(false),[owner,setOwner]=useState(false);
 useEffect(()=>{
  if(!client){setLoading(false);return;}
  setLoading(true);
  let active=true,version=0;const update=async(s)=>{if(!active)return;const v=++version;setSession(s);setAdmin(false);setOwner(false);setLoading(Boolean(s));if(s){try{const {data}=await db.rpc('is_store_admin');if(active&&v===version)setAdmin(data===true);if(data===true){const {data:o}=await db.rpc("is_store_owner");if(active&&v===version)setOwner(o===true)}}finally{if(active&&v===version)setLoading(false)}}else setLoading(false)};
  client.auth.getSession().then(({data})=>update(data.session)).catch(()=>{if(active)setLoading(false)});
  const {data:{subscription}}=client.auth.onAuthStateChange((_event,s)=>{setTimeout(()=>update(s),0)});
  return()=>{active=false;subscription.unsubscribe()};
 },[client]);
 return {session,user:session?.user,admin,owner,loading};
}
export {canonicalSize} from './availability';
export function safeError(error){return error?.message||'Unable to complete the request. Please try again.'}
export function redirectUrl(recovery=false){return authRedirect(location.href,recovery)}
