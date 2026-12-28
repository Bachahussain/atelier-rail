import ProductPhoto from './ProductPhoto';
import {BrandName,useMotionFactor} from './Brand';
import React,{useEffect,useRef,useState} from 'react';
import {motion} from 'framer-motion';
import {ArrowUpRight,Pause,Play} from 'lucide-react';
import {money} from './products';
import {studioEdits,studioPosition,hookTop} from './studio-motion';
import {railFrameInterval,isConstrainedConnection} from './performance';

const sceneSource=(import.meta.env?.BASE_URL??'./')+'garments/studio-boutique.webp';
function BoutiqueRack({items,kind,paused,onProduct,onActive,selected}){
 const rack=useRef(null),nodes=useRef([]),phase=useRef(0),hover=useRef(false),focus=useRef(false),stop=useRef(false),offset=useRef(0);
 const [active,setActive]=useState(null);const rate=useMotionFactor(),rateRef=useRef(rate);useEffect(()=>{rateRef.current=rate},[rate]);
 useEffect(()=>{stop.current=paused||Boolean(selected)},[paused,selected]);
 useEffect(()=>{
  const el=rack.current;if(!el||!items.length)return;
  let width=el.clientWidth,frame,last=0,elapsed=0,inView=true;const interval=railFrameInterval(navigator.connection,navigator.hardwareConcurrency);const view=new IntersectionObserver(([e])=>{inView=e.isIntersecting},{rootMargin:'150px'});view.observe(el);const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const resize=new ResizeObserver(()=>{width=el.clientWidth});resize.observe(el);
  const tick=now=>{
   if(!inView||document.hidden||interval&&now-last<interval-2){if(!inView||document.hidden)last=now;frame=requestAnimationFrame(tick);return;}
   const dt=Math.min(40,last?now-last:16);last=now;
   if(!stop.current&&!hover.current&&!focus.current&&!reduced){phase.current=(phase.current+dt*.0019*rateRef.current)%124;elapsed+=dt*rateRef.current;}
   nodes.current.forEach((node,i)=>{
    if(!node)return;const f=studioPosition(i,items.length,phase.current+offset.current);
    const swing=reduced?0:Math.sin(elapsed/1700+i*.8)*1.4*rateRef.current;
    node.style.transform=`translate3d(${f.x*width/100}px,0,0) translateX(-50%) rotateZ(${swing}deg) rotateY(${f.angle}deg) scaleX(${f.scaleX})`;
    node.style.opacity=f.opacity;node.style.zIndex=String(Math.round(100-Math.abs(f.x-50)));
    node.style.visibility=f.opacity<.04?'hidden':'visible';
   });
   frame=requestAnimationFrame(tick);
  };frame=requestAnimationFrame(tick);return()=>{cancelAnimationFrame(frame);resize.disconnect();view.disconnect()};
 },[items.length]);
 const move=direction=>{offset.current+=direction*124/items.length};
 return <div className={'boutique-rack boutique-rack-'+kind} ref={rack} onMouseEnter={()=>hover.current=true} onMouseLeave={()=>{hover.current=false;setActive(null)}} onFocusCapture={()=>focus.current=true} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget)){focus.current=false;setActive(null)}}} onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?1:-1)}}} role="group" aria-label={kind==='coats'?'Moving outerwear rack':'Moving shirt rack'}>
  {items.map((p,i)=><button key={p.id} ref={n=>nodes.current[i]=n} className={'boutique-garment '+(active===p.id?'studio-garment-active':'')} style={{top:-(hookTop[p.id]||0)*(kind==='coats'?.155:.14)+'%'}} aria-label={'View '+p.name+', '+money(p.price)} onMouseEnter={()=>{setActive(p.id);onActive(p)}} onFocus={()=>{setActive(p.id);onActive(p)}} onClick={()=>{onActive(p);onProduct(p)}}><ProductPhoto src={p.front} alt={p.name} style={{filter:p.filter}} draggable="false" loading="eager"/></button>)}
 </div>
}

export default function Studio({products,onProduct,selected,homeTitle,customText}){
 const [paused,setPaused]=useState(()=>isConstrainedConnection(navigator.connection)),[bay,setBay]=useState('coats'),[active,setActive]=useState(null);
 const get=kind=>studioEdits[kind].map(id=>products.find(p=>p.id===id)).filter(Boolean);
 return <main className="boutique-page">
  <header className="boutique-heading"><div><p className="eyebrow"><BrandName/> / THE STUDIO</p><h1>{homeTitle||"Step inside."}</h1></div><div className="boutique-intro"><p>{customText||"Discover the collection in our virtual boutique. Explore moving rails, and select any piece to view it up close."}</p><a href="#/footwear-studio" className="boutique-pause">Footwear studio <ArrowUpRight size={15}/></a><button className="boutique-pause" onClick={()=>setPaused(p=>!p)} aria-pressed={paused}>{paused?<Play size={15}/>:<Pause size={15}/>} {paused?'Play showroom':'Pause showroom'}</button></div></header>
  <div className="boutique-mobile-tabs" aria-label="Choose showroom rack"><button aria-pressed={bay==='coats'} onClick={()=>setBay('coats')}>Winter coats</button><button aria-pressed={bay==='shirts'} onClick={()=>setBay('shirts')}>Shirts</button></div>
  <motion.section className={'boutique-viewport view-'+bay} aria-label="Interactive virtual fashion boutique" initial={{opacity:0}} animate={{opacity:1}} transition={{duration:.6}}>
   <div className="boutique-scene">
    <img className="boutique-interior" src={sceneSource} alt="Warm cream fashion boutique with polished metal rails, spotlights, display shelves, bags, shoes, plants and natural wood furnishings" width="1536" height="1024" draggable="false" fetchPriority="high" decoding="async"/>
    <BoutiqueRack items={get('coats')} kind="coats" paused={paused} selected={selected} onProduct={onProduct} onActive={setActive}/>
    <BoutiqueRack items={get('shirts')} kind="shirts" paused={paused} selected={selected} onProduct={onProduct} onActive={setActive}/>
   </div>
  </motion.section>
  <div className="boutique-underbar"><div className="boutique-selected" aria-live="polite">{active?<><span className="eyebrow">CURRENTLY EXPLORING</span><strong>{active.name} <span>{money(active.price)}</span></strong></>:<><span className="eyebrow">THE VIRTUAL BOUTIQUE</span><strong>Select a garment to explore</strong></>}</div><div className="boutique-links"><a className="underlink" href="#/rail/winter">Shop coats <ArrowUpRight size={15}/></a><a className="underlink" href="#/rail/shirts">Shop shirts <ArrowUpRight size={15}/></a></div></div>
  <section className="boutique-story"><p className="eyebrow">THE <BrandName/> PHILOSOPHY</p><h2>Less noise.<br/>More form.</h2><p>Considered streetwear, familiar silhouettes and quiet tonal colors. Discover the pieces that make up your everyday uniform.</p><a href="#/collection" className="underlink">Discover the collection <ArrowUpRight size={17}/></a></section>
 </main>
}
