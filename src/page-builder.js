import {safeBannerImage,safeRoute} from './storefront-theme.js';
export const sectionTypes=['rail','editorial','featured','collections','story','concierge','banner'];
const labels={rail:'Moving clothing rail',editorial:'Virtual showroom',featured:'Featured products',collections:'Collection navigation',story:'Brand story',concierge:'Personal stylist',banner:'Campaign banner'};
export const sectionLabel=type=>labels[type]||'Section';
export function defaultSections(brand={}){return [{id:'hero',type:brand.home_layout==='editorial'?'editorial':'rail',heading:brand.home_title||'',text:'',category:brand.home_category||'essentials',visible:true}]}
export function normalizeSections(input,brand={}){
 if(!Array.isArray(input))return normalizeSections(defaultSections(brand),brand);
 const ids=new Set();return input.slice(0,12).flatMap((s,i)=>{
 if(!s||!sectionTypes.includes(s.type))return [];
 let id=String(s.id||'section-'+i).replace(/[^a-zA-Z0-9_-]/g,'').slice(0,40);
 if(!id||ids.has(id))id='section-'+i+'-'+ids.size;ids.add(id);
 return [{id,type:s.type,heading:String(s.heading||'').slice(0,100),text:String(s.text||'').slice(0,500),category:/^[a-z0-9-]+$/.test(s.category||'')?s.category:'essentials',visible:s.visible!==false,mobileVisible:s.mobileVisible!==false,mobileOrder:Number.isInteger(s.mobileOrder)&&s.mobileOrder>=0&&s.mobileOrder<12?s.mobileOrder:null,align:['left','center','right'].includes(s.align)?s.align:'center',tone:['natural','light','ink','accent'].includes(s.tone)?s.tone:'natural',image:safeBannerImage(s.image),imageAlt:String(s.imageAlt||'').slice(0,120),ctaLabel:String(s.ctaLabel||'').slice(0,40),ctaRoute:s.ctaRoute?safeRoute(s.ctaRoute):'',imagePosition:['left','right','center'].includes(s.imagePosition)?s.imagePosition:'right'}];
 });
}
export function moveSection(sections,from,to){if(from===to||from<0||to<0||from>=sections.length||to>=sections.length)return sections;const next=[...sections];next.splice(to,0,next.splice(from,1)[0]);return next}
export const templates={
  rail:[{type:'rail',heading:'',text:'',category:'essentials'}],
  boutique:[{type:'editorial',heading:'Step inside.',text:'',category:'winter'},{type:'featured',heading:'The edit',text:'',category:'winter'},{type:'story',heading:'Less noise. More form.',text:'A study in considered streetwear.'}],
  gallery:[{type:'banner',heading:'A new perspective.',text:'Discover the collection.',image:'./garments/studio-boutique.webp',align:'left',tone:'ink'},{type:'featured',heading:'Objects of desire',category:'winter'},{type:'collections',heading:'Shop by collection'}],
  minimal:[{type:'story',heading:'Quiet luxury.',text:'Designed for the everyday.',tone:'light'},{type:'featured',heading:'The essentials',category:'shirts'},{type:'collections',heading:'The wardrobe'}],
  editorial:[{type:'banner',heading:'The new collection.',text:'Objects to wear, made to last.'},{type:'rail',heading:'',category:'essentials'},{type:'collections',heading:'Explore the collections'},{type:'concierge',heading:'Find your signature.'}]
};
