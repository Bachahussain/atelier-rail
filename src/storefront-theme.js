// Public presentation configuration. No credentials, HTML or external navigation.
export const navigationLinks=[['home','The Rail'],['collection','Collections'],['collection/all/men','Men'],['rail/winter/women','Women'],['collection/new','New'],['collection/sale','Sale'],['lookbook','Lookbook'],['stylist','Stylist'],['studio','Studio'],['footwear-studio','Footwear']];
export const footerLinks=[['studio','About the studio'],['footwear-studio','Footwear studio'],['contact','Contact'],['lookbook','Lookbook'],['fitting-room','Styling room'],['stylist','Personal stylist'],['recent','Recently viewed'],['wishlist','Wishlist']];
export const destinations=[...new Map([...navigationLinks,...footerLinks,['entrance','Cinematic entrance'],['entrance/men','Men’s entrance'],['entrance/women','Women’s entrance'],['entrance/footwear','Footwear entrance'],...['essentials','winter','shirts','trousers','footwear','accessories'].map(c=>['collection/'+c,c[0].toUpperCase()+c.slice(1)])]).entries()];
const routes=new Set(destinations.map(([r])=>r));
export const safeRoute=(r,fallback='collection')=>routes.has(r)?r:fallback;
export function safeBannerImage(value){
 if(typeof value!=='string'||value.length>500)return '';
 if(/^\.\/garments\/[a-zA-Z0-9_-]+\.(webp|png|jpe?g)$/.test(value))return value;
 try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}
}
const enumValue=(v,options,fallback)=>options.includes(v)?v:fallback;
const color=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)?v:null;
const defaults=links=>links.map(([route,label])=>({route,label}));
function links(input,fallback){
 if(!Array.isArray(input))return defaults(fallback);
 const seen=new Set();return input.slice(0,12).flatMap(x=>{
 if(!x||!routes.has(x.route)||seen.has(x.route))return [];
 seen.add(x.route);return [{route:x.route,label:String(x.label||destinations.find(([r])=>r===x.route)?.[1]||'Explore').trim().slice(0,36)||'Explore'}];
 });
}
const device=v=>({density:enumValue(v?.density,['airy','balanced','compact'],'balanced'),headings:enumValue(v?.headings,['dramatic','standard','subtle'],'standard'),columns:enumValue(Number(v?.columns),[2,3,4,6],0),motion:enumValue(v?.motion,['slow','normal','still'],'normal')});
export function normalizeTheme(value={}){
 const v=value&&typeof value==='object'&&!Array.isArray(value)?value:{};
 return {nav:links(v.nav,navigationLinks),footer:links(v.footer,footerLinks),headerLayout:enumValue(v.headerLayout,['classic','centered'],'classic'),footerLayout:enumValue(v.footerLayout,['inline','editorial'],'inline'),footerOnHome:!!v.footerOnHome,headlineFont:enumValue(v.headlineFont,['inherit','serif','sans'],'inherit'),accent:color(v.accent),background:color(v.background),desktop:device(v.desktop),mobile:device(v.mobile)};
}
export const motionFactor=(value)=>value==='still'?0:value==='slow'?.45:1;
export function sectionsForDevice(sections,mobile=false){
 return sections.filter(s=>s.visible&&(!mobile||s.mobileVisible!==false)).map((s,i)=>({...s,_order:i})).sort((a,b)=>mobile?((a.mobileOrder??a._order)-(b.mobileOrder??b._order)||a._order-b._order):a._order-b._order);
}
export function moveMobileSection(sections,id,delta){
 const order=sectionsForDevice(sections,true);const at=order.findIndex(s=>s.id===id),to=at+delta;
 if(at<0||to<0||to>=order.length)return sections;
 [order[at],order[to]]=[order[to],order[at]];const rank=new Map(order.map((s,i)=>[s.id,i]));return sections.map(s=>rank.has(s.id)?{...s,mobileOrder:rank.get(s.id)}:s);
}
