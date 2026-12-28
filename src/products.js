const asset = n => (import.meta.env?.BASE_URL ?? './') + 'garments/' + n + '.webp?photo=2';
const entries = [
 ['01','Transit Hoodie','Washed charcoal',199,0,'Hoodies','none'],
 ['02','Still Crew','Oatmeal',159,1,'Sweatshirts','none'],
 ['03','Field Zip','Forest',219,2,'Hoodies','none'],
 ['04','Drift Crew','Slate',179,3,'Sweatshirts','none'],
 ['05','Night Shift','Ink black',199,0,'Hoodies','brightness(.64)'],
 ['06','Dune Crew','Sand',159,1,'Sweatshirts','sepia(.24) saturate(1.12)'],
 ['07','Moss Zip','Moss',219,2,'Hoodies','hue-rotate(-32deg) saturate(.65)'],
 ['08','Archive Crew','Storm',179,3,'Sweatshirts','brightness(.78) saturate(.55)'],
 ['09','Ash Hoodie','Graphite',199,0,'Hoodies','brightness(1.42) saturate(.2)'],
 ['10','Bone Crew','Bone',159,1,'Sweatshirts','brightness(1.13) saturate(.4)'],
 ['11','Harbor Zip','Midnight',219,2,'Hoodies','hue-rotate(74deg) brightness(.72) saturate(.6)'],
 ['12','Clay Crew','Clay',179,3,'Sweatshirts','hue-rotate(152deg) saturate(.72)'],
 ['13','Smoke Hoodie','Smoke',199,0,'Hoodies','brightness(1.75) saturate(.1)'],
 ['14','Umber Crew','Umber',159,1,'Sweatshirts','brightness(.7) sepia(.36)'],
 ['15','North Zip','Pine',219,2,'Hoodies','brightness(.76) saturate(.7)']
];
export const products=entries.map(([id,name,color,price,type,category,filter])=>({id,name,color,price,type,category,filter,front:asset(`front-${type}`),back:asset(`back-${type}`)}));
export const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n);

// A collection is both a product taxonomy and a visual presentation mode.
export const collections=[
 {id:'essentials',label:'Hoodies',title:'Objects to wear',eyebrow:'THE EVERYDAY UNIFORM',description:'Heavyweight fleece. Relaxed proportions. Made to be lived in.',mode:'hanging'},
 {id:'winter',label:'Winter coats',title:'Beyond the cold',eyebrow:'THE OUTERWEAR EDIT',description:'Layer with intention. Structured warmth, soft textures and generous silhouettes.',mode:'hanging'},
 {id:'shirts',label:'Shirts & tees',title:'The lighter layers',eyebrow:'THE SHIRT EDIT',description:'Clean lines and considered cuts. Everyday pieces, elevated.',mode:'hanging'},
 {id:'trousers',label:'Trousers',title:'Form in motion',eyebrow:'THE TROUSER EDIT',description:'Utility and ease. Relaxed silhouettes designed to move with you.',mode:'hanging'},
 {id:'footwear',label:'Footwear',title:'Move differently',eyebrow:'THE FOOTWEAR EDIT',description:'Every step considered. Sculptural soles, refined materials and quiet details.',mode:'floating'},
 {id:'accessories',label:'Accessories',title:'The finishing touches',eyebrow:'THE OBJECT EDIT',description:'Small details, thoughtful function. Complete the everyday uniform.',mode:'floating'}
];
export const categoryById=id=>collections.find(c=>c.id===id)||collections[0]||{id:'essentials',label:'Collection',title:'Objects to wear',eyebrow:'VELMORA',description:'',mode:'hanging'};
const tones=['none','brightness(.72) saturate(.7)','brightness(1.28) saturate(.65)','sepia(.18) hue-rotate(-14deg) saturate(.75)'];
const bases=[
 ['winter','winter-0','Alpine Puffer','Obsidian',289,'Men','Water-resistant concept shell with quilted insulation.','Puffer coat'],
 ['winter','winter-1','Expedition Parka','Olive',329,'Men','A protective longline shape, generous hood and utility pockets.','Parka'],
 ['winter','winter-2','Muse Wool Coat','Camel',349,'Women','An elegant belted wool-blend concept coat with a long silhouette.','Wool coat'],
 ['winter','winter-3','Cloud Crop Jacket','Ivory',249,'Women','Light-looking volume and a cropped quilted silhouette.','Puffer jacket'],
 ['shirts','shirts-0','Essential Heavy Tee','Ink',79,'Men','A boxy heavyweight jersey silhouette with a clean neckline.','T-shirt'],
 ['shirts','shirts-1','Everyday Tee','Ecru',69,'Unisex','An easy crew-neck T-shirt, designed for relaxed layering.','T-shirt'],
 ['shirts','shirts-2','Studio Poplin Shirt','White',129,'Women','A relaxed button-down shape with a refined collar.','Button-down shirt'],
 ['shirts','shirts-3','Muse Cropped Shirt','Plum',109,'Women','A softly structured cropped shirt with long sleeves.','Cropped shirt'],
 ['footwear','footwear-0','Court One','White',169,'Unisex','A clean low-top leather sneaker with understated construction.','Sneaker'],
 ['footwear','footwear-1','Terrain Runner','Black',189,'Men','A sculptural athletic sneaker with a substantial sole.','Runner'],
 ['footwear','footwear-2','Avenue Ankle Boot','Taupe',229,'Women','A refined ankle boot with a low block heel and soft suede texture.','Boot'],
 ['footwear','footwear-3','Form Retro Runner','Cream/Burgundy',179,'Women','Retro running lines meet a contemporary streetwear palette.','Sneaker'],
 ['trousers','extras-0','Utility Cargo','Olive',139,'Unisex','A relaxed utility trouser with functional pockets.','Cargo trouser'],
 ['trousers','extras-1','Archive Denim','Indigo',149,'Unisex','Straight-leg denim with a relaxed, timeless profile.','Denim'],
 ['accessories','extras-2','Field Cap','Charcoal',49,'Unisex','A minimal structured cap for the everyday.','Cap'],
 ['accessories','extras-3','Studio Crossbody','Tan',119,'Unisex','A compact crossbody concept bag with adjustable strap.','Bag']
];
const labels=['Original','Deep','Soft','Muted'];
const collectionCounts={winter:15,shirts:15,footwear:15,trousers:8,accessories:8};
const expanded=[];
for(const cat of Object.keys(collectionCounts)){
 const models=bases.filter(b=>b[0]===cat);
 for(let i=0;i<collectionCounts[cat];i++){
  const b=models[i%models.length], variant=Math.floor(i/models.length), [categoryId,model,name,color,price,gender,description,kind]=b;
  const isSale=i%5===4, originalPrice=price+(variant?10:0);
  expanded.push({id:categoryId.slice(0,2)+'-'+String(i+1).padStart(2,'0'),name:variant?name+' — '+labels[variant]:name,color:variant?color+' / '+labels[variant]:color,price:isSale?Math.round(originalPrice*.8):originalPrice,originalPrice:isSale?originalPrice:null,category:categoryById(categoryId).label,categoryId,model,gender,description,kind,filter:tones[variant],front:asset(model+'-front'),back:asset(model+'-back'),isNew:i<4,isSale,mode:categoryById(categoryId).mode});
 }
}
products.forEach((p,i)=>Object.assign(p,{categoryId:'essentials',model:'essentials-'+p.type,gender:'Unisex',description:'Heavyweight fleece with a generous silhouette, dropped shoulders and a substantial brushed handfeel.',kind:p.category==='Hoodies'?'Hoodie':'Sweatshirt',mode:'hanging',isNew:i<4,isSale:false}));
products.push(...expanded);
export const byCollection=(id,gender='All')=>products.filter(p=>p.categoryId===id&&(gender==='All'||p.gender===gender||p.gender==='Unisex')).sort((a,b)=>Number(b.id.startsWith('vip-'))-Number(a.id.startsWith('vip-'))||Number(Boolean(a.conceptFinish))-Number(Boolean(b.conceptFinish)));
export const productSizes=(p,system='EU')=>p.categoryId==='footwear'?(system==='US'?(p.gender==='Women'?['5','6','7','8','9','10']:['7','8','9','10','11','12']):system==='UK'?(p.gender==='Women'?['3','4','5','6','7','8']:['6','7','8','9','10','11']):(p.gender==='Women'?['36','37','38','39','40','41']:['40','41','42','43','44','45'])):p.categoryId==='trousers'?['28','30','32','34','36','38']:p.categoryId==='accessories'?['One size']:['XS','S','M','L','XL','XXL'];
export const colorVariants=p=>products.filter(i=>i.model===p.model);

// Establish the same product detail structure for the demo and database seed.
import {enrichProduct} from './product-details.js';
import {vipModels} from './vip-catalog.js';
const vipEntries=[];
for(const [i,b] of vipModels.entries()){
 const [categoryId,model,name,color,price,gender,kind,description,material,fit,altColor,altFilter]=b;
 for(const [j,finish,filter] of [[0,color,'none'],[1,altColor,altFilter]]){
  vipEntries.push({id:'vip-'+String(i+1).padStart(2,'0')+(j?'b':'a'),name:j?name+' — '+finish:name,color:finish,price,originalPrice:null,category:categoryById(categoryId).label,categoryId,model,gender,kind,descriptionDetailed:description+' Presented in '+finish.toLowerCase()+'.',description,material,fit,filter,front:asset(model+'-front'),back:asset(model+'-back'),isNew:true,isSale:false,mode:categoryById(categoryId).mode,conceptFinish:!!j});
 }
}
// Preserve all established IDs and put unique original designs before alternate finishes.
products.push(...vipEntries.sort((a,b)=>Number(a.conceptFinish)-Number(b.conceptFinish)));
products.forEach((p,i)=>products[i]=enrichProduct(p));
