import {useEffect,useRef,useState} from 'react';
import {catalogPreview,optimizedPhotoUrl} from './product-photo';

// Give the browser a real inline image immediately. Only swap after the compact
// full-size file is decoded. The rail never controls the DOM image source.
export default function ProductPhoto({src,loading='lazy',fetchPriority='auto',decoding='async',...props}){
 const preview=catalogPreview(src),source=optimizedPhotoUrl(src);
 const ref=useRef(null),[ready,setReady]=useState(null);
 useEffect(()=>{
  if(!preview||!source)return;
  let active=true,observer,photo;
  const start=()=>{
   observer?.disconnect();
   if(photo)return;
   photo=new window.Image();photo.fetchPriority=fetchPriority;photo.decoding='async';
   photo.onload=async()=>{try{await photo.decode()}catch{}if(active)setReady(source)};
   photo.src=source;
  };
  if(loading==='eager'||!('IntersectionObserver' in window))start();
  else{observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))start()},{rootMargin:'220px'});if(ref.current)observer.observe(ref.current);}
  return()=>{active=false;observer?.disconnect();if(photo)photo.onload=null;};
 },[source,preview,loading,fetchPriority]);
 return <img {...props} ref={ref} src={preview&&ready!==source?preview[2]:source} width={props.width??preview?.[0]} height={props.height??preview?.[1]} loading={preview?'eager':loading} fetchPriority={fetchPriority} decoding={decoding}/>;
}
