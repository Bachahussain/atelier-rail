// Public brand fields; payment currency and checkout settings are separate.
export const defaultBrand={store_name:'VELMORA',tagline:'Objects to wear',logo_url:'',brand_accent:'#a34f6b',brand_background:'#fff4f6',public_contact:''};
export const normalizeBrand=(row={})=>{
 const clean={...defaultBrand};
 for(const key of Object.keys(clean))if(typeof row[key]==='string')clean[key]=row[key];
 clean.store_name=clean.store_name.trim().slice(0,40)||defaultBrand.store_name;
 clean.tagline=clean.tagline.slice(0,100);clean.public_contact=clean.public_contact.slice(0,120);
 clean.logo_url=/^https:\/\//i.test(clean.logo_url)?clean.logo_url.slice(0,500):'';
 for(const k of ['brand_accent','brand_background'])if(!/^#[0-9a-f]{6}$/i.test(clean[k]))clean[k]=defaultBrand[k];
 return clean;
};
export const brandInitial=(name='VELMORA')=>Array.from(name.trim())[0]?.toUpperCase()||'V';
export const productionUrl='https://bachahussain.github.io/atelier-rail/';
export function authRedirect(href, recovery=false){
 const url=new URL(href);const base=url.hostname==='bachahussain.github.io'?productionUrl:url.origin+url.pathname;
 return base+(recovery?'?recovery=1':'');
}
