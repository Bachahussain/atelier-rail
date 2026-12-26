import {useEffect,useRef,useState} from 'react';
import {Box,RotateCcw,X,ChevronLeft,ChevronRight} from 'lucide-react';
import Packing3D from './Packing3D';

// WebGL is the primary packing scene. The previous CSS preview is a compatibility fallback.
export default function ShoePacking({product,onClose}){
 const dialog=useRef(null),[run,setRun]=useState(1),[mode,setMode]=useState('packing'),[angle,setAngle]=useState(-25);
 const drag=useRef(null),[step,setStep]=useState(0),[fallback,setFallback]=useState(false);
 useEffect(()=>{if(mode!=='packing')return;setStep(0);const a=setTimeout(()=>setStep(1),2450),b=setTimeout(()=>setStep(2),5000);return()=>{clearTimeout(a);clearTimeout(b)}},[run,mode]);
 const rotate=delta=>setAngle(a=>Math.max(-65,Math.min(45,a+delta)));
 useEffect(()=>{const el=dialog.current;const prior=document.activeElement;el.showModal();return()=>{if(el.open)el.close();prior?.focus?.()}},[]);
 const replay=()=>{setMode('packing');setRun(r=>r+1)};
 const inspect=()=>{setMode('inspect');setRun(r=>r+1)};
 return <dialog ref={dialog} className="packing-dialog" aria-labelledby="packing-title" onKeyDown={e=>{if(e.key==='Tab'||e.key==='Escape')e.stopPropagation()}} onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===dialog.current)onClose()}}>
   <div className="packing-content">
    <button className="close packing-close" aria-label="Close packing preview" onClick={onClose}><X size={19}/></button>
    <div className="packing-copy">
      <p className="eyebrow">VELMORA / FOOTWEAR</p><h2 id="packing-title">From shelf<br/> to box.</h2><p className="packing-name">{product.name}</p><p className="muted">{product.color} · signature packaging</p>
      <p className="packing-story">A kraft cardboard carton with a fitted lid, tissue lining and signature printing. Watch the footwear settle into the box.</p>
      <div className="packing-actions"><button className="primary" onClick={replay}><RotateCcw size={16}/> Replay packing</button><button className="secondary-btn" onClick={inspect}><Box size={17}/> Inspect open box</button></div>
      <p className="packing-note">{fallback?'Compatibility preview · flat product imagery (3D unavailable on this device)':'Interactive 3D concept model · shape and color are illustrative'}</p><span className="sr-only" role="status">{mode==='packed'?'Shoe packed.':mode==='inspect'?'Box open.':'Packing animation playing.'}</span>
    </div>
    <div className="packing-scene" aria-label="Animated 3D kraft cardboard shoebox, branded VELMORA and Hussain. Drag or use arrow keys to rotate the box." tabIndex={0} onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();rotate(e.key==='ArrowLeft'?-12:12)}}} onPointerDown={e=>{if(e.button!==0||e.target.closest('button'))return;drag.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId)}} onPointerMove={e=>{if(drag.current===null)return;rotate((e.clientX-drag.current)*.24);drag.current=e.clientX}} onPointerUp={()=>drag.current=null} onPointerCancel={()=>drag.current=null}>
      <div className="packing-floor"/>
      {!fallback?<Packing3D product={product} mode={mode} run={run} angle={angle} onDone={()=>setMode('packed')} onError={()=>setFallback(true)}/>:<div className={'packing-world '+mode} key={run} style={{'--box-yaw':angle+'deg'}} onAnimationEnd={e=>{if(e.animationName==='pack-lid')setMode('packed')}}>
        <div className="box-shadow"/>
        <div className="carton-floor carton-face"/>
        <div className="carton-back carton-face"/>
        <div className="carton-left carton-face"><span className="carton-handling">VELMORA<br/>KEEP DRY</span></div>
        <div className="carton-right carton-face"><div className="developer-stamp"><strong>Hussain</strong><small>WEB DEVELOPER</small></div></div>
        <div className="carton-tissue" aria-hidden="true"><i/><i/></div><div className="carton-shoe"><div className="packing-shoe-view"><img src={product.front} alt={product.name} style={{filter:product.filter}}/><img className="shoe-rear" src={product.back} alt="" style={{filter:product.filter}}/></div></div>
        <div className="carton-front carton-face"><span className="carton-front-wordmark">VELMORA</span><i>FOOTWEAR / EDITION 01</i><div className="carton-label"><b>{product.name}</b><small>{product.color}</small><em aria-hidden="true"/></div></div>
        <div className="carton-lid"><div className="lid-top"><span>VELMORA</span><small>OBJECTS TO WEAR</small></div><div className="lid-inner"><span>VELMORA</span><small>Made to be worn.</small></div><div className="lid-lip"/><div className="lid-side lid-side-left"/><div className="lid-side lid-side-right"/></div>
      </div>}
      <div className="packing-view-controls"><button aria-label="Rotate box left" onClick={()=>rotate(-15)}><ChevronLeft size={16}/></button><span>DRAG TO ROTATE</span><button aria-label="Rotate box right" onClick={()=>rotate(15)}><ChevronRight size={16}/></button></div><div className="packing-steps" aria-label="Packing sequence">{['Reveal','Settle','Close'].map((label,i)=><span key={label} className={(mode==='packed'?2:mode==='inspect'?0:step)===i?'current-step':''}><i>{i+1}</i>{label}</span>)}</div>
    </div>
  </div>
 </dialog>
}
