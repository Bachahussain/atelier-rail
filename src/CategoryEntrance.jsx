import React,{useEffect,useRef} from 'react';
import {motion,useReducedMotion} from 'framer-motion';
import {ArrowRight} from 'lucide-react';
import {useBrand} from './Brand';
import {isConstrainedConnection} from './performance';
import {categoryEntranceDestination} from './category-entrance';

// All words and navigation are HTML, separate from the responsive photography.
export default function CategoryEntrance({category,onEnter}){
 const brand=useBrand(),prefersReduced=useReducedMotion(),reduced=prefersReduced||isConstrainedConnection(navigator.connection),title=useRef(null);
 useEffect(()=>{title.current?.focus({preventScroll:true})},[category.id]);
 const reveal=(delay=0)=>({initial:{opacity:0,y:reduced?0:12},animate:{opacity:1,y:0},transition:{duration:reduced?0:.7,delay:reduced?0:delay,ease:[.22,.68,.23,1]}});
 const enter=action=>onEnter(categoryEntranceDestination(category.id,action));
 return <motion.main className={'entrance category-entrance category-entrance-'+category.id} aria-labelledby="category-entrance-title" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0,pointerEvents:'none'}} transition={{duration:reduced?0:.55,ease:[.22,.68,.23,1]}}>
   <motion.div className="entrance-photo" aria-hidden="true" initial={{scale:1}} animate={{scale:reduced?1:1.045}} transition={{duration:reduced?0:3.6,ease:[.22,.68,.23,1]}}>
     <picture><source media="(max-width: 600px)" srcSet={'./garments/'+category.image+'-mobile.webp'}/><img src={'./garments/'+category.image+'.webp'} width="1672" height="941" alt="" fetchPriority="high" decoding="async"/></picture>
   </motion.div>
   <div className="entrance-shade" aria-hidden="true"/>
   <motion.header className="entrance-header" {...reveal(.08)}>
     <a className="entrance-wordmark" href="#/home" onClick={e=>{e.preventDefault();enter('home')}} aria-label={brand.store_name+' home'}>{brand.store_name}</a>
     <button type="button" className="entrance-skip" onClick={()=>enter('skip')}>Skip intro <ArrowRight aria-hidden="true"/></button>
   </motion.header>
   <div className="entrance-center">
     <motion.p className="entrance-kicker" {...reveal(.22)}>{category.label}</motion.p>
     <motion.h1 ref={title} tabIndex={-1} id="category-entrance-title" {...reveal(.35)}>{category.headline}</motion.h1>
     <motion.button type="button" className="entrance-enter" onClick={()=>enter('explore')} {...reveal(.58)}>{category.button} <ArrowRight aria-hidden="true"/></motion.button>
   </div>
   <motion.button type="button" className="entrance-explore category-back" onClick={()=>enter('home')} {...reveal(.68)}>Back to the store</motion.button>
 </motion.main>
}
