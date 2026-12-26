// Modular positions let the same fifteen DOM elements wrap around indefinitely.
export const wrap = (v, span) => ((v % span) + span) % span;
export const lerp = (a,b,t=.08) => a+(b-a)*t;
export function railTransform(x,width,velocity=0,hover=false){
 const distance=Math.max(-1,Math.min(1,(x-width/2)/(width/2)));
 const edge=Math.abs(distance);
 return {angle:distance*75,scale:lerp(1.15,.85,edge),scaleX:lerp(1,.35,edge),opacity:lerp(1,.9,edge),y:edge*12-(hover?14:0),swing:Math.max(-7,Math.min(7,velocity*.22))};
}
