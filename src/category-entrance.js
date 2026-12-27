// Explicit cinematic routes keep intro navigation separate from shopping URLs.
// Refreshing the original storefront continues to replay the main entrance.
export const categoryEntrances=Object.freeze({
 men:{label:"The men’s edit",headline:"Quiet confidence.",button:"Explore men",destination:"collection/all/men",image:"entrance-men"},
 women:{label:"The women’s edit",headline:"Grace in motion.",button:"Explore women",destination:"rail/winter/women",image:"entrance-women"},
 footwear:{label:"The footwear edit",headline:"Every step considered.",button:"Explore footwear",destination:"footwear-studio",image:"entrance-footwear"}
});
export function categoryEntrance(route){
 const match=/^entrance\/(men|women|footwear)$/.exec(route);
 return match?{id:match[1],...categoryEntrances[match[1]]}:null;
}
export const categoryEntranceRoute=route=>({
 'collection/all/men':'entrance/men',
 'rail/winter/women':'entrance/women',
 'footwear-studio':'entrance/footwear'
})[route]||route;
export const categoryEntranceDestination=(id,action)=>action==='home'?'home':Object.hasOwn(categoryEntrances,id)?categoryEntrances[id].destination:'home';
// Existing merchant settings retain their labels and ordering. An older default
// navigation which already includes Women also gains a matching Men's entry.
export function categoryNavigation(nav){
 const items=[...nav];
 const women=items.findIndex(x=>x.route==='rail/winter/women'||x.route==='entrance/women');
 if(women>=0&&!items.some(x=>x.route==='collection/all/men'||x.route==='entrance/men')){
   items.splice(women,0,{route:'collection/all/men',label:'Men'});
 }
 return items;
}
