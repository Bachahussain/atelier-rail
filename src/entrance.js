// The entrance resets on a full page load, not on in-app navigation.
// Reloads of public shopping pages restart the welcome; sensitive flows stay intact.
export function shouldShowEntrance(route,isReload=false){
 if(route==='entrance'||route==='home')return true;
 if(!isReload)return false;
 return /^(collection|rail|product|lookbook|fitting-room|wishlist|recent|footwear-studio|studio|stylist|contact)(\/|$)/.test(route);
}
export const entranceDestination=action=>action==='collection'?'collection':'home';
