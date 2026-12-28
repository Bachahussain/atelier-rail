import ProductPhoto from './ProductPhoto';
import React,{useRef,useState,useEffect} from 'react';
import {createPortal} from 'react-dom';
import {X,ZoomIn,ZoomOut,RotateCcw} from 'lucide-react';
export default function ZoomGallery({p,back,detail=false,onClose}){
 const [view,setView]=useState(back),[scale,setScale]=useState(detail?2.7:1),[position,setPosition]=useState({x:0,y:0});
 const points=useRef(new Map()),pinch=useRef(null),ref=useRef(null),close=useRef(null);
 const limit=(v)=>Math.max(1,Math.min(4,v));
 const change=v=>{setScale(s=>limit(s+v));if(scale+v<=1)setPosition({x:0,y:0})};
 useEffect(()=>{close.current?.focus();const key=e=>{if(e.key==='Escape'){e.stopPropagation();onClose()}};window.addEventListener('keydown',key,true);return()=>window.removeEventListener('keydown',key,true)},[]);
 const down=e=>{e.currentTarget.setPointerCapture(e.pointerId);points.current.set(e.pointerId,{x:e.clientX,y:e.clientY});if(points.current.size===2){const [a,b]=[...points.current.values()];pinch.current={d:Math.hypot(a.x-b.x,a.y-b.y),scale}}};
 const move=e=>{const old=points.current.get(e.pointerId);if(!old)return;points.current.set(e.pointerId,{x:e.clientX,y:e.clientY});if(points.current.size===2&&pinch.current){const[a,b]=[...points.current.values()];setScale(limit(pinch.current.scale*Math.hypot(a.x-b.x,a.y-b.y)/Math.max(1,pinch.current.d)))}else if(scale>1){setPosition(v=>({x:Math.max(-400,Math.min(400,v.x+e.clientX-old.x)),y:Math.max(-400,Math.min(400,v.y+e.clientY-old.y))}))}};
 const end=e=>{points.current.delete(e.pointerId);pinch.current=null};
 return createPortal(<div className="zoom-gallery" role="dialog" aria-modal="true" aria-label={'Zoom '+p.name} onKeyDown={e=>{if(e.key==='Tab'){const buttons=[...e.currentTarget.querySelectorAll('button')];if(e.shiftKey&&document.activeElement===buttons[0]){e.preventDefault();buttons.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===buttons.at(-1)){e.preventDefault();buttons[0].focus()}}}}>
 <div className="zoom-top"><div><strong>{p.name}</strong><p>{detail?'IMAGE DETAIL CROP':'IMAGE GALLERY'} · {Math.round(scale*100)}%</p></div><button ref={close} onClick={onClose} aria-label="Close zoom gallery"><X/></button></div>
 <div ref={ref} className="zoom-stage" onPointerDown={down} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onDoubleClick={()=>change(scale===1?1:-scale+1)}><ProductPhoto src={view?p.back:p.front} alt={p.name+(view?' reverse view':' front view')} draggable="false" style={{filter:p.filter,transform:'translate('+position.x+'px,'+position.y+'px) scale('+scale+')'}}/></div>
 <div className="zoom-toolbar"><button onClick={()=>change(-.5)} aria-label="Decrease zoom" disabled={scale===1}><ZoomOut/></button><button onClick={()=>{setScale(1);setPosition({x:0,y:0})}} aria-label="Reset zoom"><RotateCcw/></button><button onClick={()=>change(.5)} aria-label="Increase zoom" disabled={scale===4}><ZoomIn/></button><button onClick={()=>{setView(v=>!v);setScale(1);setPosition({x:0,y:0})}}>{view?'Front / side':'Back / reverse'}</button></div><p className="zoom-help">{detail?'Magnified crop of the concept product photograph, not a separate fabric macro. ':''}Double tap or use + / − to zoom. Drag or pinch on touch screens.</p></div>,document.body)
}
