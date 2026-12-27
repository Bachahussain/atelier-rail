// Photo-derived volumetric shells. These are actual closed triangle meshes,
// not billboards; unseen surfaces are inferred, not measured/scan-verified.
const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(max,n));
const norm=v=>{const d=Math.hypot(...v)||1;return v.map(n=>n/d)};
const canvas=(w,h)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c};
function largestIsland(mask,w,h){
 const seen=new Uint8Array(mask.length);let best=[];
 for(let i=0;i<mask.length;i++)if(mask[i]&&!seen[i]){
  const q=[i];seen[i]=1;
  for(let j=0;j<q.length;j++){let k=q[j],x=k%w,y=Math.floor(k/w);for(const n of [x>0?k-1:-1,x<w-1?k+1:-1,y>0?k-w:-1,y<h-1?k+w:-1])if(n>=0&&mask[n]&&!seen[n]){seen[n]=1;q.push(n)}}
  if(q.length>best.length)best=q;
 }
 const output=new Uint8Array(mask.length);for(const i of best)output[i]=1;return output;
}
export async function photoSource(url,filter,cell){
 const img=new Image();img.crossOrigin='anonymous';img.src=url;await img.decode();
 const sx=cell==null?0:Math.floor((cell%4)*img.naturalWidth/4),sy=cell==null?0:Math.floor(Math.floor(cell/4)*img.naturalHeight/2);
 const sw=cell==null?img.naturalWidth:Math.floor((cell%4+1)*img.naturalWidth/4)-sx,sh=cell==null?img.naturalHeight:Math.floor((Math.floor(cell/4)+1)*img.naturalHeight/2)-sy;
 const c=canvas(sw,sh),ctx=c.getContext('2d',{willReadFrequently:true});ctx.filter=filter||'none';ctx.drawImage(img,sx,sy,sw,sh,0,0,sw,sh);
 const im=ctx.getImageData(0,0,sw,sh),data=im.data,raw=new Uint8Array(sw*sh);
 const bg=[data[0],data[1],data[2]];
 for(let i=0;i<raw.length;i++){
  const j=i*4,r=data[j],g=data[j+1],b=data[j+2];
  // The sandal sheet is on pale blush. Keep material chroma and dark edges,
  // not the background or faint ground shadow.
  raw[i]=cell==null?+(data[j+3]>165):+(Math.hypot(r-bg[0],g-bg[1],b-bg[2])>21&&(r+g+b<bg.reduce((a,b)=>a+b)-24||Math.abs(r-g)>20||g-b>bg[1]-bg[2]+6));
 }
 const mask=largestIsland(raw,sw,sh);let x0=sw,y0=sh,x1=0,y1=0;
 for(let i=0;i<mask.length;i++)if(mask[i]){let x=i%sw,y=Math.floor(i/sw);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
 if(x1-x0<10||y1-y0<10)throw Error('No usable footwear silhouette');
 // Keep all catalog detail pixels; remove only isolated background regions.
 for(let i=0;i<mask.length;i++){
  const x=i%sw,y=Math.floor(i/sw),j=i*4;
  if(mask[i]){data[j+3]=cell==null?data[j+3]:255;continue}
  // Retain a one-pixel antialiased rim on a photographic cutout.
  const near=(x>0&&mask[i-1])||(x<sw-1&&mask[i+1])||(y>0&&mask[i-sw])||(y<sh-1&&mask[i+sw]);
  if(!near){data[j+3]=0;continue}
  if(cell!=null){const d=Math.hypot(data[j]-bg[0],data[j+1]-bg[1],data[j+2]-bg[2]);data[j+3]=Math.round(255*clamp((d-7)/26))}
 }
 ctx.putImageData(im,0,0);
 const out=canvas(x1-x0+3,y1-y0+3);out.getContext('2d').drawImage(c,x0,y0,x1-x0+1,y1-y0+1,1,1,x1-x0+1,y1-y0+1);
 return out;
}
function spans(image){
 const ctx=image.getContext('2d',{willReadFrequently:true}),{data}=ctx.getImageData(0,0,image.width,image.height);
 return Array.from({length:image.height},(_,y)=>{let lo=image.width,hi=-1;for(let x=0;x<image.width;x++)if(data[(y*image.width+x)*4+3]>100){lo=Math.min(lo,x);hi=x}return [lo,hi]});
}
// Fit the real reverse photograph to the inverse silhouette row by row.
// For single-view concepts the hidden surface is mirrored/inferred.
function reverseTexture(front,back){
 const out=canvas(front.width,front.height),ctx=out.getContext('2d');
 if(!back){ctx.translate(out.width,0);ctx.scale(-1,1);ctx.drawImage(front,0,0);return out}
 const a=spans(front),b=spans(back);
 for(let y=0;y<out.height;y++){let [l,r]=a[y],by=Math.min(back.height-1,Math.round(y*(back.height-1)/(out.height-1))),[bl,br]=b[by];
  if(r>=l&&br>=bl)ctx.drawImage(back,bl,by,br-bl+1,1,out.width-1-r,y,r-l+1,1);
 }
 return out;
}
export function buildFootwearMesh(mask,w,h,detail='shoe'){
 // Sample a silhouette on a regular grid, then form a rounded solid shell
 // from the distance to its boundary. Both surfaces and boundary walls exist.
 const nx=w,ny=h,stride=nx+1,inside=(x,y)=>x>=0&&y>=0&&x<nx&&y<ny&&mask[y*nx+x];
 const occ=new Uint8Array(stride*(ny+1));
 for(let y=0;y<=ny;y++)for(let x=0;x<=nx;x++)occ[y*stride+x]=inside(x,y)||inside(x-1,y)||inside(x,y-1)||inside(x-1,y-1)?1:0;
 const dist=new Float32Array(occ.length);dist.fill(1e3);
 for(let y=0;y<=ny;y++)for(let x=0;x<=nx;x++){let n=y*stride+x;if(!occ[n]||x===0||x===nx||y===0||y===ny||!inside(x,y)||!inside(x-1,y)||!inside(x,y-1)||!inside(x-1,y-1))dist[n]=0;}
 for(let y=0;y<=ny;y++)for(let x=0;x<=nx;x++){let k=y*stride+x;if(x)dist[k]=Math.min(dist[k],dist[k-1]+1);if(y)dist[k]=Math.min(dist[k],dist[k-stride]+1);if(x&&y)dist[k]=Math.min(dist[k],dist[k-stride-1]+1.414)}
 for(let y=ny;y>=0;y--)for(let x=nx;x>=0;x--){let k=y*stride+x;if(x<nx)dist[k]=Math.min(dist[k],dist[k+1]+1);if(y<ny)dist[k]=Math.min(dist[k],dist[k+stride]+1);if(x<nx&&y<ny)dist[k]=Math.min(dist[k],dist[k+stride+1]+1.414)}
 const aspect=nx/ny,width=Math.min(2.76,2.14*aspect),height=width/aspect;
 const maxDepth=detail==='strappy'?.44:detail==='flat'?.52:detail==='mule'||detail==='pump'?.62:.83;
 const thick=(x,y)=>{let n=dist[clamp(y,0,ny)*stride+clamp(x,0,nx)];return .016+maxDepth*.5*Math.sqrt(clamp(n/(nx*.16)))};
 const vertex=(x,y,side)=>{const z=side*thick(x,y),dx=(thick(x+1,y)-thick(x-1,y))/(2*width/nx),dy=(thick(x,y-1)-thick(x,y+1))/(2*height/ny);
  const n=norm([-dx,-dy,side]);return [(x/nx-.5)*width,(.5-y/ny)*height,z,...n,side>0?x/nx:1-x/nx,1-y/ny]};
 const front=[],rear=[],edges=[];
 const tri=(target,vs)=>target.push(...vs.flat());
 for(let y=0;y<ny;y++)for(let x=0;x<nx;x++)if(inside(x,y)){
  const a=[x,y],b=[x+1,y],c=[x+1,y+1],d=[x,y+1];
  for(const side of [1,-1]){const v=[a,b,c,d].map(([x,y])=>vertex(x,y,side));const target=side>0?front:rear;tri(target,side>0?[v[0],v[2],v[1]]:[v[0],v[1],v[2]]);tri(target,side>0?[v[0],v[3],v[2]]:[v[0],v[2],v[3]])}
  for(const [p,q,neighbor,normal] of [[a,b,[x,y-1],[0,1,0]],[b,c,[x+1,y],[1,0,0]],[c,d,[x,y+1],[0,-1,0]],[d,a,[x-1,y],[-1,0,0]]])if(!inside(...neighbor)){
   const v=(p,side)=>{let k=vertex(...p,side);k.splice(3,3,...normal);k[6]=p[0]/nx;k[7]=1-p[1]/ny;return k};
   let va=v(p,1),vb=v(q,1),vc=v(q,-1),vd=v(p,-1);tri(edges,[va,vb,vc]);tri(edges,[va,vc,vd]);
  }
 }
 const parts=[{data:front,texture:0},{data:rear,texture:1},{data:edges,texture:0}];
 return {parts,width,height,depth:maxDepth};
}
export async function loadFootwearModel(product){
 const front=await photoSource(product.front,product.filter,product.photoCell);
 const back=product.back?await photoSource(product.back,product.filter).catch(()=>null):null;
 const rear=reverseTexture(front,back),long=product.photoCell==null?42:52,aspect=front.width/front.height;
 const w=Math.max(12,Math.round(long*Math.min(1,aspect))),h=Math.max(12,Math.round(long*Math.min(1,1/aspect)));
 const c=canvas(w,h),ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(front,0,0,w,h);const data=ctx.getImageData(0,0,w,h).data;
 const mask=new Uint8Array(w*h);for(let i=0;i<mask.length;i++)mask[i]=+(data[i*4+3]>65);
 const mesh=buildFootwearMesh(mask,w,h,product.style||'shoe');
 if(!mesh.parts[0].data.length)throw Error('Empty footwear mesh');
 return {...mesh,textures:[front,rear],sourceViews:back?2:1};
}
