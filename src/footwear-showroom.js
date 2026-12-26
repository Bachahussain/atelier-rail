// Fixed photographic showroom. Display links point to real catalog groups,
// not to individual illustrative shoes baked into the architectural image.
import {sandalConcepts} from './footwear-room.js';
export const shoeRoomDisplays=[
 {id:'wood',name:'Wooden shoe rack',type:'The sneaker wall',desc:'Natural timber shelving with premium sneakers, boots and everyday footwear.',x:20,y:90},
 {id:'round',name:'Circular display',type:'The signature tower',desc:'Sculptural tiered shelving with a curated selection of streetwear footwear.',x:46,y:93},
 {id:'wall',name:'Women’s heel shelves',type:'Illuminated niche',desc:'Warmly lit champagne-trimmed shelving for elegant pumps and heels.',x:83,y:16},
 {id:'table',name:'Sandal salon',type:'Decorative pedestal tables',desc:'Refined strappy sandals, slides and heels on sculptural display tables.',x:80,y:91}
];
export function fixedShowroomCatalog(products){
 const footwear=products.filter(p=>p.categoryId==='footwear');
 const unique=[...new Map(footwear.filter(p=>!p.conceptFinish).map(p=>[p.model||p.id,p])).values()];
 return {wood:footwear,round:unique.slice(0,10),wall:sandalConcepts.filter(p=>p.style==='pump'||p.style==='strappy'),table:sandalConcepts};
}
export const isSandalConcept=p=>sandalConcepts.some(c=>c.id===p.id);
export function sandalPhotoPosition(id){
 const idx=Math.max(0,sandalConcepts.findIndex(p=>p.id===id));
 return `${(idx%4)*100/3}% ${idx<4?0:100}%`;
}
