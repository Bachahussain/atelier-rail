const asset = n => import.meta.env.BASE_URL + 'garments/' + n + '.webp';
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
