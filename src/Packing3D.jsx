import {useEffect,useRef} from 'react';
import {createPackingRenderer,createSoftwarePackingRenderer,packingPose} from './packing3d.js';
import {loadFootwearModel} from './footwear-model.js';

// Wait for the selected product image before the first animation frame.
export default function Packing3D({product,mode,run,angle,onDone,onError}){
 const canvas=useRef(null),latest=useRef({mode,run,angle,onDone,onError});
 latest.current={mode,run,angle,onDone,onError};
 useEffect(()=>{
  const el=canvas.current;let frame,renderer,observer,cancelled=false,dirty=true,lastAngle,started,previousRun,previousMode,done=false;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lost=e=>{e.preventDefault();cancelAnimationFrame(frame);latest.current.onError()};
  const tick=now=>{
   const p=latest.current;if(p.run!==previousRun||p.mode!==previousMode){started=now;previousRun=p.run;previousMode=p.mode;done=false;dirty=true}
   const t=reduced?1:Math.min(1,(now-started)/7600);
   if(dirty||p.angle!==lastAngle||(p.mode==='packing'&&!done)){renderer.render({...packingPose(t,p.mode),yaw:packingPose(t,p.mode).yaw+(p.mode==='inspect'?p.angle*Math.PI/180+.436:0)},p.mode==='inspect'?-25:p.angle);lastAngle=p.angle;dirty=false}
   if(p.mode==='packing'&&t===1&&!done){done=true;p.onDone()}
   frame=requestAnimationFrame(tick);
  };
  loadFootwearModel(product).then(model=>{
   if(cancelled)return;
   // A separate canvas is not required when WebGL is unsupported; software
   // rendering is attempted on the same canvas, then CSS as a last resort.
   try{renderer=createPackingRenderer(el,product,model)}catch(e){renderer=createSoftwarePackingRenderer(el,product,model)}
   observer=new ResizeObserver(()=>{dirty=true});observer.observe(el);el.addEventListener('webglcontextlost',lost);
   frame=requestAnimationFrame(tick);
  }).catch(error=>{if(!cancelled){console.warn('Packing preview unavailable:',error);latest.current.onError()}});
  return()=>{cancelled=true;cancelAnimationFrame(frame);observer?.disconnect();el.removeEventListener('webglcontextlost',lost);renderer?.dispose()}
 },[product.id,product.front,product.back,product.filter,product.photoCell]);
 return <canvas className="packing-canvas" ref={canvas} role="img" aria-label={product.name+' photo-derived 360 degree mesh lowering into a branded 3D carton'}/>;
}
