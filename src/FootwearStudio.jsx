import ProductPhoto from './ProductPhoto';
import {BrandName} from './Brand';
import {useEffect,useMemo,useRef,useState,lazy,Suspense} from 'react';
import {ArrowUpRight,Maximize,X,Plus,Box} from 'lucide-react';
import {money} from './products';
const ShoePacking=lazy(()=>import('./ShoePacking'));
import {sandalConcepts} from './footwear-room';
import {shoeRoomDisplays,fixedShowroomCatalog,isSandalConcept,sandalPhotoPosition} from './footwear-showroom';
const asset=name=>(import.meta.env?.BASE_URL??'./')+'garments/'+name;
const roomImage=asset('footwear-boutique.webp'),sandalPhoto=asset('sandal-studio.webp');

function SandalPhoto({concept,large=false}){
 return <div className={'sandal-photo '+(large?'large':'')}><div className="sandal-photo-crop" role="img" aria-label={concept.name+' — '+concept.color+' concept photograph'} style={{backgroundImage:`url("${sandalPhoto}")`,backgroundPosition:sandalPhotoPosition(concept.id)}}/></div>
}
function ConceptDialog({concept,onClose}){
 const dialog=useRef(null),[packing,setPacking]=useState(false);
 useEffect(()=>{const el=dialog.current,old=document.activeElement;el.showModal();return()=>{if(el.open)el.close();old?.focus?.()}},[]);
 return <dialog ref={dialog} className="sandal-dialog" aria-labelledby="sandal-heading" onCancel={e=>{if(e.target!==dialog.current)return;e.preventDefault();onClose()}} onClick={e=>{if(e.target===dialog.current)onClose()}}><div className="sandal-dialog-inner"><button className="sandal-close" aria-label="Close sandal preview" onClick={onClose}><X size={20}/></button><SandalPhoto concept={concept} large/><div className="sandal-copy"><p className="eyebrow"><BrandName/> / SANDAL SALON</p><h2 id="sandal-heading">{concept.name}</h2><p className="sandal-tone">{concept.kind} · {concept.color}</p><p>{concept.description}</p><button className="secondary-btn" onClick={()=>setPacking(true)}><Box size={16}/> Preview 3D packing</button><p className="sandal-concept-note">Design concept — not yet stocked. The product photograph is illustrative; the carton preview uses the selected image.</p><button className="primary" onClick={onClose}>Back to showroom</button></div></div>{packing&&<Suspense fallback={<div className="feature-loading" role="status"><p>Preparing packing preview…</p><button className="secondary-btn" onClick={()=>setPacking(false)}>Cancel</button></div>}><ShoePacking product={{...concept,front:sandalPhoto,photoCell:sandalConcepts.findIndex(p=>p.id===concept.id),filter:'none'}} onClose={()=>setPacking(false)}/></Suspense>}</dialog>
}
export default function FootwearStudio({products,onProduct}){
 const catalog=useMemo(()=>fixedShowroomCatalog(products),[products.length]),[zone,setZone]=useState('all'),[concept,setConcept]=useState(null),[full,setFull]=useState(false);
 const list=useRef(null),fullDialog=useRef(null),expandButton=useRef(null);
 useEffect(()=>{if(!full)return;const el=fullDialog.current;el.showModal();return()=>{if(el.open)el.close();expandButton.current?.focus?.()}},[full]);
 const choose=(id,goToList=false)=>{setFull(false);setZone(id);if(goToList)requestAnimationFrame(()=>list.current?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'}))};
 const open=p=>isSandalConcept(p)?setConcept(p):onProduct(p);
 const selectedDisplay=shoeRoomDisplays.find(z=>z.id===zone),items=zone==='all'?[]:catalog[zone]||[];
 const image=<img src={roomImage} className="fixed-footroom-image" alt="Realistic luxury footwear boutique: a wooden rack with sneakers, a circular display tower, golden illuminated women's heel shelves and decorative sandal tables." width="1536" height="1024" draggable="false" fetchPriority="high"/>;
 return <main className="footroom-page fixed-footroom">
  <header className="footroom-heading"><div><p className="eyebrow"><BrandName/> / FOOTWEAR ATELIER</p><h1>Walk into the atelier<span>.</span></h1></div><div className="footroom-intro"><p>Considered footwear, sculptural displays and quiet luxury. Discover sneakers, refined heels and sandals inside our boutique.</p><a href="#/studio" className="underlink">Clothing studio <ArrowUpRight size={15}/></a></div></header>
  <nav className="footroom-zones" aria-label="Showroom displays"><button className={zone==='all'?'active':''} aria-pressed={zone==='all'} onClick={()=>choose('all')}>Entire room</button>{shoeRoomDisplays.map(z=><button key={z.id} className={z.id===zone?'active':''} aria-pressed={z.id===zone} onClick={()=>choose(z.id)}>{z.name}</button>)}</nav>
  <section className="fixed-footroom-stage" aria-label="Fixed luxury footwear showroom">
   {image}
   <button ref={expandButton} className="fixed-room-expand" onClick={()=>setFull(true)} aria-label="View full-screen showroom"><Maximize size={19}/></button>
   {shoeRoomDisplays.map(z=><button key={z.id} className={'fixed-room-hotspot '+(zone===z.id?'active':'')} style={{left:z.x+'%',top:z.y+'%'}} onClick={()=>choose(z.id,true)} aria-label={'Explore '+z.name}><Plus size={15}/><span>{z.name}</span></button>)}
  </section>
  <div className="fixed-room-underbar"><span>THE FOOTWEAR BOUTIQUE</span><p>Explore a display to browse its collection. Showroom photography is illustrative.</p><a className="underlink" href="#/rail/footwear">Shop footwear <ArrowUpRight size={15}/></a></div>
  <section className="footroom-displays" ref={list}><div className="footroom-section-heading"><div><p className="eyebrow">EXPLORE THE ATELIER</p><h2>{zone==='all'?'Discover the displays.':selectedDisplay?.name+'.'}</h2></div>{zone!=='all'&&<button className="underlink" onClick={()=>choose('all')}>All displays <ArrowUpRight size={15}/></button>}</div>
   {zone==='all'?<div className="footroom-display-list">{shoeRoomDisplays.map(z=><button key={z.id} onClick={()=>choose(z.id,true)} className="footroom-display"><div className="footroom-display-visual">{['table','wall'].includes(z.id)?<SandalPhoto concept={catalog[z.id][0]}/>:catalog[z.id]?.[0]&&<ProductPhoto src={catalog[z.id][0].front} alt="" style={{filter:catalog[z.id][0].filter}}/>}</div><div><p className="eyebrow">{z.type}</p><h3>{z.name}</h3><p>{z.desc}</p><span>Explore display <ArrowUpRight size={14}/></span></div></button>)}</div>:<><p className="footroom-zone-description">{selectedDisplay?.desc} {['table','wall'].includes(zone)?'These sandal and heel designs are illustrative concepts, not yet available to order.':''}</p><div className="footroom-products">{items.map(p=><button key={p.id} className="footroom-product" onClick={()=>open(p)}>{isSandalConcept(p)?<SandalPhoto concept={p}/>:<div className="footroom-product-image"><ProductPhoto src={p.front} alt={p.name} loading="lazy" style={{filter:p.filter}}/></div>}<div><h3>{p.name}</h3><p>{p.color} {isSandalConcept(p)?'· Concept':'· '+money(p.price)}</p></div><ArrowUpRight size={17}/></button>)}</div></>}
  </section>
  {full&&<dialog ref={fullDialog} className="fixed-room-dialog" aria-label="Full-screen fixed footwear showroom" onCancel={e=>{e.preventDefault();setFull(false)}} onClick={e=>{if(e.target===fullDialog.current)setFull(false)}}><img src={roomImage} alt="Full view of the luxury footwear boutique" draggable="false"/><button className="fixed-room-expand" aria-label="Close full-screen showroom" onClick={()=>setFull(false)}><X size={24}/></button></dialog>}
  {concept&&<ConceptDialog concept={concept} onClose={()=>setConcept(null)}/>}
 </main>
}
