import React from 'react';
import {motion,useReducedMotion} from 'framer-motion';
import {ArrowRight} from 'lucide-react';
import {useBrand} from './Brand';
import {isConstrainedConnection} from './performance';
import {entranceDestination} from './entrance';

export default function Entrance({onEnter}){
 const brand=useBrand(),prefersReduced=useReducedMotion(),reduced=prefersReduced||isConstrainedConnection(navigator.connection);
 const reveal=(delay=0)=>({initial:{opacity:0,y:reduced?0:12},animate:{opacity:1,y:0},transition:{duration:reduced?0:.7,delay:reduced?0:delay,ease:[.22,.68,.23,1]}});
 const enter=action=>onEnter(entranceDestination(action));
 return <motion.main className="entrance" aria-labelledby="entrance-title" initial={{opacity:1}} animate={{opacity:1}} exit={{opacity:0,pointerEvents:"none"}} transition={{duration:reduced?0:.65,ease:[.22,.68,.23,1]}}>
   <motion.div className="entrance-photo" aria-hidden="true" initial={{scale:reduced?1:1.055}} animate={{scale:1}} exit={{scale:reduced?1:1.08,transition:{duration:reduced?0:.65,ease:[.22,.68,.23,1]}}} transition={{duration:reduced?0:2.2,ease:[.22,.68,.23,1]}}>
    <picture><source media="(max-width: 600px)" srcSet="./garments/entrance-mobile.webp"/><img src="./garments/entrance-boutique.webp" alt="" width="1672" height="941" fetchPriority="high" decoding="async"/></picture>
   </motion.div>
   <div className="entrance-shade" aria-hidden="true"/>
   <motion.header className="entrance-header" {...reveal(.1)}>
     <a className="entrance-wordmark" href="#/home" onClick={e=>{e.preventDefault();enter('home')}} aria-label={brand.store_name+' home'}>{brand.store_name}</a>
     <button type="button" className="entrance-skip" onClick={()=>enter('home')}>Skip intro <ArrowRight aria-hidden="true"/></button>
   </motion.header>
   <div className="entrance-center">
     <motion.p className="entrance-kicker" {...reveal(.22)}>{brand.store_name} / LUXURY AND MODERN FASHION</motion.p>
     <motion.h1 id="entrance-title" {...reveal(.35)}>Step into elegance.</motion.h1>
     <motion.button type="button" className="entrance-enter" onClick={()=>enter('home')} {...reveal(.58)}>Enter the store <ArrowRight aria-hidden="true"/></motion.button>
   </div>
   <motion.button type="button" className="entrance-explore" onClick={()=>enter('collection')} {...reveal(.68)}>Explore the collection<span aria-hidden="true"/></motion.button>
 </motion.main>
}
