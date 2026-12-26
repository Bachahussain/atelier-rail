// Coordinates are percentages of each original editorial photograph.
const asset = name => (import.meta.env?.BASE_URL ?? './') + 'garments/editorial-' + name + '.webp';
export const looks = [
 {id:'winter',title:'The quiet statement',subtitle:'Winter / 01',description:'A rich burgundy silhouette, understated accessories and an easy everyday finish.',image:asset('winter'),alt:'Woman wearing a burgundy trench coat, tan crossbody bag and cream sneakers',hotspots:[{id:'vip-13a',x:59,y:30,label:'Burgundy trench coat'},{id:'ac-02',x:39,y:41,label:'Tan crossbody bag'},{id:'vip-25a',x:44,y:88,label:'Cream sneakers'}]},
 {id:'street',title:'Off-duty architecture',subtitle:'Street / 02',description:'Washed charcoal, utility details and soft neutrals. An effortless uniform for the city.',image:asset('street'),alt:'Man wearing a charcoal hoodie and cap, olive cargo trousers and cream sneakers',hotspots:[{id:'ac-01',x:51,y:12,label:'Charcoal cap'},{id:'01',x:62,y:34,label:'Charcoal hoodie'},{id:'tr-01',x:43,y:60,label:'Olive cargo trousers'},{id:'vip-25a',x:55,y:85,label:'Cream sneakers'}]}
];
export const canStyle = p => ['essentials','winter','shirts'].includes(p?.categoryId);
