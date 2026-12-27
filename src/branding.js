import {normalizeSections} from './page-builder.js';
import {normalizeTheme} from './storefront-theme.js';
// Public brand fields; payment currency and checkout settings are separate.
export const defaultBrand={store_name:'VELMORA',tagline:'Objects to wear',logo_url:'',brand_accent:'#a34f6b',brand_background:'#fff4f6',public_contact:'',font_style:'inter',announcement:'',home_title:'',home_category:'essentials',home_layout:'rail',social_instagram:'',social_facebook:'',seo_description:'',home_sections:null,storefront_theme:null};
export const normalizeBrand=(row={})=>{
 const clean={...defaultBrand};
 for(const key of Object.keys(clean))if(typeof row[key]==='string')clean[key]=row[key];
 clean.store_name=clean.store_name.trim().slice(0,40)||defaultBrand.store_name;
 clean.tagline=clean.tagline.slice(0,100);clean.public_contact=clean.public_contact.slice(0,120);
 clean.logo_url=/^https:\/\//i.test(clean.logo_url)?clean.logo_url.slice(0,500):'';
 for(const k of ['brand_accent','brand_background'])if(!/^#[0-9a-f]{6}$/i.test(clean[k]))clean[k]=defaultBrand[k];
 clean.font_style=['inter','serif','system'].includes(clean.font_style)?clean.font_style:'inter';
 clean.home_layout=['rail','editorial'].includes(clean.home_layout)?clean.home_layout:'rail';
 clean.home_category=/^[a-z0-9-]+$/.test(clean.home_category)?clean.home_category:'essentials';
 clean.announcement=clean.announcement.slice(0,140);clean.home_title=clean.home_title.slice(0,100);clean.seo_description=clean.seo_description.slice(0,160);
 for(const [k,host] of [['social_instagram','instagram.com'],['social_facebook','facebook.com']]){try{const u=new URL(clean[k]);if(u.protocol!=='https:'||![host,'www.'+host].includes(u.hostname)||u.username||u.password)clean[k]=''}catch{clean[k]=''}}
 clean.home_sections=Array.isArray(row.home_sections)?normalizeSections(row.home_sections,clean):null;
 clean.storefront_theme=row.storefront_theme?normalizeTheme(row.storefront_theme):null;
 return clean;
};
export const brandInitial=(name='VELMORA')=>Array.from(name.trim())[0]?.toUpperCase()||'V';
export const productionUrl='https://bachahussain.github.io/atelier-rail/';
export function authRedirect(href, recovery=false){
 const url=new URL(href);const base=url.hostname==='bachahussain.github.io'?productionUrl:url.origin+url.pathname;
 return base+(recovery?'?recovery=1':'');
}
