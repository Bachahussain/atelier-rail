// A curated boutique: original catalog products, deliberately mixed by color and fit.
export const studioEdits = {
 coats:['wi-03','vip-09a','vip-14a','vip-13a','wi-04','vip-10a','vip-15a','vip-16a'],
 shirts:['sh-02','vip-17a','vip-18a','sh-03','vip-21a','vip-19a','vip-24a','vip-22a']
};
export function studioPosition(index,count,phase){
 const wrap=(n,m)=>((n%m)+m)%m;
 // The outer 12% of each end is a gentle entry/exit zone.
 const x=wrap(index*124/count+phase+112/count+12,124)-12;
 const d=Math.min(1,Math.abs(x-50)/50);
 return {x,angle:Math.sign(x-50)*Math.min(1,d)*35,scaleX:1-.30*d,opacity:Math.max(0,Math.min(1,(x+6)/10,(106-x)/10))};
}

// Offset each photo's transparent margin so its hanger hook contacts the metal rod.
export const hookTop = { 'wi-03':5,'vip-09a':7,'vip-14a':3,'vip-13a':0,'wi-04':24,'vip-10a':11,'vip-15a':0,'vip-16a':5,'sh-02':11,'vip-17a':10,'vip-18a':9,'sh-03':9,'vip-21a':9,'vip-19a':7,'vip-24a':10,'vip-22a':8 };
