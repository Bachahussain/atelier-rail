// A welcome is shown once per browser tab/session, never in front of deep links.
export const entranceKey='velmora-entrance-v1';
export function shouldShowEntrance(route,storage){
 if(route==='entrance')return true;
 if(route!=='home')return false;
 try{return storage?.getItem(entranceKey)!=='seen'}catch{return true}
}
export function rememberEntrance(storage){try{storage?.setItem(entranceKey,'seen')}catch{/* Storage can be disabled; in-memory dismissal still works. */}}
export const entranceDestination=action=>action==='collection'?'collection':'home';
