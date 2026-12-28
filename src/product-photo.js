import {productPreviews} from './product-previews.js';

// Resolve only our own catalog paths. Never rewrite merchant-uploaded remote images.
export function catalogPreview(source,base=typeof location==='undefined'?'https://local.test/atelier-rail/':location.href){
 try{
  const url=new URL(source,base),root=new URL('./garments/',base);
  if(url.origin!==root.origin||!url.pathname.startsWith(root.pathname))return null;
  return productPreviews[url.pathname.slice(root.pathname.length)]||null;
 }catch{return null}
}
export function optimizedPhotoUrl(source,base){
 if(!catalogPreview(source,base))return source;
 const url=new URL(source,base??(typeof location==='undefined'?'https://local.test/atelier-rail/':location.href));
 url.searchParams.set('photo','2');
 return url.href;
}
