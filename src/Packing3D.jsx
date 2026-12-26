import {useEffect,useRef} from 'react';
import {createPackingRenderer,createSoftwarePackingRenderer,packingPose} from './packing3d.js';

// Keep animation and rendering outside React's frame-by-frame render cycle.
export default function Packing3D({product,mode,run,angle,onDone,onError}){
 const canvas=useRef(null),renderer=useRef(null),latest=useRef({mode,run,angle,onDone,onError});
 latest.current={mode,run,angle,onDone,onError};
 useEffect(()=>{
  const el=canvas.current;let frame,started=performance.now(),previousRun=run,previousMode=mode,done=false,dirty=true,lastAngle;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  try{renderer.current=createPackingRenderer(el,product)}catch(e){try{renderer.current=createSoftwarePackingRenderer(el,product)}catch(error){console.warn('3D packing renderers unavailable:',error);latest.current.onError();return}}
  const lost=e=>{e.preventDefault();cancelAnimationFrame(frame);latest.current.onError()};
  const observer=new ResizeObserver(()=>{dirty=true});observer.observe(el);el.addEventListener('webglcontextlost',lost);
  const tick=now=>{
   const p=latest.current;if(p.run!==previousRun||p.mode!==previousMode){started=now;previousRun=p.run;previousMode=p.mode;done=false;dirty=true}
   const t=reduced?1:Math.min(1,(now-started)/5900);
   if(dirty||p.angle!==lastAngle||(p.mode==='packing'&&!done)){renderer.current.render(packingPose(t,p.mode),p.angle);lastAngle=p.angle;dirty=false}
   if(p.mode==='packing'&&t===1&&!done){done=true;p.onDone()}
   frame=requestAnimationFrame(tick)
  };frame=requestAnimationFrame(tick);
  return()=>{cancelAnimationFrame(frame);observer.disconnect();el.removeEventListener('webglcontextlost',lost);renderer.current?.dispose();renderer.current=null}
 },[product.id]);
 return <canvas className="packing-canvas" ref={canvas} role="img" aria-label={'3D concept model of '+product.name+' rotating above a branded carton and settling inside'}/>;
}
