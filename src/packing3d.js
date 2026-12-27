// A solid 3D carton with the exact catalog photograph on a transparent plane.
// A photo is not a 360° scan: never substitute a generic shoe mesh.
const PI=Math.PI, clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
export function packingPose(t,mode='packing'){
 if(mode==='inspect')return {lid:1.68,height:2.02,yaw:0};
 if(mode==='packed')return {lid:0,height:.12,yaw:0};
 return {lid:1.68*ease(t/.17)*(1-ease((t-.81)/.19)),height:2.02-1.9*ease((t-.57)/.24),yaw:0};
}
const norm=v=>{let d=Math.hypot(...v)||1;return v.map(x=>x/d)};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const I=()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
const T=(x,y,z)=>{let m=I();m[12]=x;m[13]=y;m[14]=z;return m};
const Rx=a=>[1,0,0,0,0,Math.cos(a),Math.sin(a),0,0,-Math.sin(a),Math.cos(a),0,0,0,0,1];
const Ry=a=>[Math.cos(a),0,-Math.sin(a),0,0,1,0,0,Math.sin(a),0,Math.cos(a),0,0,0,0,1];
const S=(x,y,z)=>[x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1];
const M=(a,b)=>Array.from({length:16},(_,i)=>{let r=i%4,c=i-r;return a[r]*b[c]+a[r+4]*b[c+1]+a[r+8]*b[c+2]+a[r+12]*b[c+3]});
const dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0);
const look=(eye,target)=>{const z=norm(sub(eye,target)),x=norm(cross([0,1,0],z)),y=cross(z,x);return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1]};
const projection=(a,f)=>{let k=1/Math.tan(f/2),n=.1,far=50;return [k/a,0,0,0,0,k,0,0,0,0,(far+n)/(n-far),-1,0,0,2*far*n/(n-far),0]};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const tint=(c,v)=>c.map(x=>clamp(x*v));
function quad(w,h){let x=w/2,y=h/2,n=[0,0,1],v=(x,y,u,v)=>[x,y,0,...n,u,v];return [...v(-x,-y,0,0),...v(x,-y,1,0),...v(x,y,1,1),...v(-x,-y,0,0),...v(x,y,1,1),...v(-x,y,0,1)]}
export function cuboid(w,h,d){const out=[];for(const [a,b,mat] of [[w,h,T(0,0,d/2)],[w,h,M(T(0,0,-d/2),Ry(PI))],[d,h,M(T(w/2,0,0),Ry(PI/2))],[d,h,M(T(-w/2,0,0),Ry(-PI/2))],[w,d,M(T(0,h/2,0),Rx(-PI/2))],[w,d,M(T(0,-h/2,0),Rx(PI/2))]]){
  const v=quad(a,b);for(let i=0;i<v.length;i+=8){const [x,y,z,nx,ny,nz,u,t]=v.slice(i,i+8);out.push(mat[0]*x+mat[4]*y+mat[8]*z+mat[12],mat[1]*x+mat[5]*y+mat[9]*z+mat[13],mat[2]*x+mat[6]*y+mat[10]*z+mat[14],mat[0]*nx+mat[4]*ny+mat[8]*nz,mat[1]*nx+mat[5]*ny+mat[9]*nz,mat[2]*nx+mat[6]*ny+mat[10]*nz,u,t)}
 }return out}
export function loft(profile,power=1,N=28){
 const verts=[],out=[],p=v=>Math.sign(v)*Math.pow(Math.abs(v),power);
 for(let i=0;i<profile.length;i++){const [x,w,lo,hi]=profile[i];let ring=[];for(let j=0;j<N;j++){let a=j*2*PI/N;const y=(hi+lo)/2+(hi-lo)/2*p(Math.sin(a)),z=w*p(Math.cos(a));const prev=profile[Math.max(0,i-1)],next=profile[Math.min(profile.length-1,i+1)],dx=next[0]-prev[0]||1,dy=(next[3]-prev[3])/dx, dw=(next[1]-prev[1])/dx;let n=norm([-dy*Math.sin(a)-dw*Math.cos(a)**2,Math.sin(a),Math.cos(a)]);ring.push([x,y,z,...n,i/(profile.length-1),j/N])}verts.push(ring)}
 for(let i=0;i<verts.length-1;i++)for(let j=0;j<N;j++){let a=verts[i][j],b=verts[i+1][j],c=verts[i+1][(j+1)%N],d=verts[i][(j+1)%N];out.push(...a,...b,...c,...a,...c,...d)}
 for(let i of [0,verts.length-1]){let [x,w,lo,hi]=profile[i],n=[i===0?-1:1,0,0];for(let j=0;j<N;j++)out.push(x,(lo+hi)/2,0,...n,.5,.5,...verts[i][j],...verts[i][(j+1)%N])}return out
}
export function tube(points,r=.025,N=10){const out=[];for(let k=0;k<points.length-1;k++){let a=points[k],b=points[k+1],axis=norm(sub(b,a)),u=norm(cross(axis,Math.abs(axis[1])>.9?[1,0,0]:[0,1,0])),v=cross(axis,u);let ring=(p,j)=>{let t=j*2*PI/N,n=u.map((x,i)=>x*Math.cos(t)+v[i]*Math.sin(t));return [...p.map((x,i)=>x+r*n[i]),...n,0,0]};for(let j=0;j<N;j++){let x=ring(a,j),y=ring(b,j),z=ring(b,j+1),w=ring(a,j+1);out.push(...x,...y,...z,...x,...z,...w)}}return out}
export function shoeStyle(product){
 const label=(product.color||'').toLowerCase(),kind=(product.kind||product.name||'').toLowerCase();
 const colors=[[/burgundy|wine|plum/,'#743145'],[/navy|midnight|blue/,'#283b56'],[/olive|sage|green|moss/,'#697050'],[/chocolate|brown|umber/,'#594033'],[/tan|camel|taupe|sand|muted/,'#ad9277'],[/black|charcoal|obsidian|ink|graphite/,'#292a2c'],[/white|ivory|cream|ecru|bone|gum/,'#e0d9c8'],[/grey|gray|slate|stone/,'#8b8986']];
 return {upper:rgb(colors.find(([r])=>r.test(label))?.[1]||'#a69a8c'),boot:/boot|chelsea/.test(kind),chelsea:/chelsea/.test(kind),runner:/runner|trail|terrain/.test(kind),platform:/platform/.test(kind),gum:/gum/.test(label)};
}
// Crop transparent margins, preserving the actual product pixels and its catalog color filter.
export async function loadPackingPhoto(product){
 const img=new Image();img.crossOrigin='anonymous';img.src=product.front;await img.decode();
 const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;
 const ctx=c.getContext('2d',{willReadFrequently:true});ctx.filter=product.filter||'none';ctx.drawImage(img,0,0);
 const {data}=ctx.getImageData(0,0,c.width,c.height);
 // Ignore isolated low-alpha mask noise when estimating the crop.
 const rows=Array(c.height).fill(0),cols=Array(c.width).fill(0);
 for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(data[(y*c.width+x)*4+3]>160){rows[y]++;cols[x]++}
 const cutoff=(counts,size)=>{const min=Math.max(2,Math.ceil(size*.015));let lo=counts.findIndex(n=>n>=min),hi=counts.findLastIndex(n=>n>=min);return lo<0?[0,counts.length-1]:[Math.max(0,lo-3),Math.min(counts.length-1,hi+3)]};
 const [x0,x1]=cutoff(cols,c.height),[y0,y1]=cutoff(rows,c.width);
 const photo=document.createElement('canvas');photo.width=x1-x0+1;photo.height=y1-y0+1;
 photo.getContext('2d').drawImage(c,x0,y0,photo.width,photo.height,0,0,photo.width,photo.height);
 return photo;
}
// During the reveal, face the camera exactly. As the shoe settles, the image
// tilts into the box and scales uniformly to fit its physical interior.
export function packingPhotoLayout(pose,eye,aspect){
 const toward=norm(sub(eye,[0,1.33,0])),right=norm(cross([0,1,0],toward)),viewUp=cross(toward,right);
 const settle=ease((2.02-pose.height)/1.9);
 const shallow=norm([-toward[0],.32,-toward[2]]);
 const up=norm(viewUp.map((v,i)=>v*(1-settle)+shallow[i]*settle));
 const ratio=1/aspect;
 const fit=Math.min(2.72,3.22/(Math.abs(right[0])+ratio*Math.abs(up[0])),2.19/(Math.abs(right[2])+ratio*Math.abs(up[2])));
 const reveal=Math.min(2.72,2.14*aspect),width=reveal+(Math.min(reveal,fit)-reveal)*settle,height=width*ratio;
 const center=[0,pose.height+height*up[1]/2-.65*(1-settle),0],normal=norm(cross(right,up));
 return {width,height,center,right,up,normal,model:[...right.map(x=>x*width),0,...up.map(x=>x*height),0,...normal,0,...center,1]};
}
function shader(gl,type,code){let s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
export function createPackingRenderer(canvas,product,photo){
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});if(!gl)throw Error('WebGL unavailable');
 const vs=shader(gl,gl.VERTEX_SHADER,'attribute vec3 aPos,aNormal;attribute vec2 aUV;uniform mat4 uModel,uVP;varying vec3 n,p;varying vec2 uv;void main(){vec4 w=uModel*vec4(aPos,1.);p=w.xyz;n=normalize(mat3(uModel)*aNormal);uv=aUV;gl_Position=uVP*w;}');
 const fs=shader(gl,gl.FRAGMENT_SHADER,'precision mediump float;varying vec3 n,p;varying vec2 uv;uniform vec3 uColor,uEye;uniform sampler2D uTex;uniform float uTexture,uPhoto;void main(){vec4 tex=texture2D(uTex,uv);if(uPhoto>.5){if(tex.a<.02)discard;gl_FragColor=tex;return;}vec3 N=normalize(n),L=normalize(vec3(-.45,.85,.65));float d=max(dot(N,L),0.);float spec=pow(max(dot(N,normalize(L+normalize(uEye-p))),0.),25.);vec3 base=mix(uColor,tex.rgb,uTexture);gl_FragColor=vec4(base*(.48+.52*d)+.075*spec,mix(1.,tex.a,uTexture));}');
 const prog=gl.createProgram();gl.attachShader(prog,vs);gl.attachShader(prog,fs);gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 const attr=Object.fromEntries(['aPos','aNormal','aUV'].map(k=>[k,gl.getAttribLocation(prog,k)])),un=Object.fromEntries(['uModel','uVP','uColor','uEye','uTex','uTexture','uPhoto'].map(k=>[k,gl.getUniformLocation(prog,k)])),buffers=[],textures=[];
 const mesh=data=>{let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);buffers.push(b);return {b,count:data.length/8}};
 const texture=draw=>{let c=document.createElement('canvas');c.width=512;c.height=256;draw(c.getContext('2d'));let t=gl.createTexture();textures.push(t);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t};
 const blank=texture(c=>{c.fillStyle='#fff';c.fillRect(0,0,512,256)});
 const shoeTexture=gl.createTexture();textures.push(shoeTexture);gl.bindTexture(gl.TEXTURE_2D,shoeTexture);
 gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,photo);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 const label=(title,subtitle,details)=>texture(c=>{c.fillStyle='#c5a477';c.fillRect(0,0,512,256);let seed=12;for(let i=0;i<6000;i++){seed=(seed*1664525+1013904223)>>>0;let x=seed%512,y=(seed>>>9)%256;c.fillStyle=i%2?'#ffffff10':'#38230c0b';c.fillRect(x,y,2,1)}c.fillStyle='#3c2b21';c.textAlign='center';c.font='bold 60px sans-serif';c.fillText(title,256,112);c.font='20px sans-serif';c.fillText(subtitle,256,152);if(details){c.font='15px sans-serif';c.fillText(details.slice(0,48),256,195)}});
 const branding=[label('VELMORA','FOOTWEAR / EDITION 01',product.name),label('Hussain','WEB DEVELOPER'),label('VELMORA','OBJECTS TO WEAR')];
 const cardboard=rgb('#c5a477'),inner=rgb('#a78255'),paper=rgb('#e7dfca');
 const box=mesh(cuboid(1,1,1)),panel=mesh(quad(1,1));
 const draw=(geo,model,color,tex,isPhoto=false)=>{gl.bindBuffer(gl.ARRAY_BUFFER,geo.b);for(const [key,size,offset] of [['aPos',3,0],['aNormal',3,12],['aUV',2,24]]){gl.enableVertexAttribArray(attr[key]);gl.vertexAttribPointer(attr[key],size,gl.FLOAT,false,32,offset)}gl.uniformMatrix4fv(un.uModel,false,model);gl.uniform3fv(un.uColor,color);gl.uniform1f(un.uTexture,tex?1:0);gl.uniform1f(un.uPhoto,isPhoto?1:0);gl.bindTexture(gl.TEXTURE_2D,tex||blank);gl.drawArrays(gl.TRIANGLES,0,geo.count)};
 const boxAt=(x,y,z,w,h,d,color,root=I())=>draw(box,M(root,M(T(x,y,z),S(w,h,d))),color);
 function render(pose,angle){
   let w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;let dpr=Math.min(devicePixelRatio||1,2);if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   let aspect=w/h,a=-angle*PI/180,dist=8.2*Math.max(1,1.18/aspect),eye=[Math.sin(a)*dist,4.65+dist*.12,Math.cos(a)*dist],vp=M(projection(aspect,.68),look(eye,[0,1.33,0]));gl.uniformMatrix4fv(un.uVP,false,vp);gl.uniform3fv(un.uEye,eye);
   const W=3.55,D=2.45,H=1.08;
   boxAt(0,.045,0,W,.09,D,cardboard);boxAt(0,H/2,-D/2,W,H,.09,inner);boxAt(-W/2,H/2,0,.09,H,D,cardboard);boxAt(W/2,H/2,0,.09,H,D,cardboard);boxAt(0,H/2,D/2,W,H,.09,cardboard);
   boxAt(0,.11,0,W-.20,.04,D-.17,paper);boxAt(-1.44,.19,0,.29,.13,D-.19,paper);boxAt(1.44,.19,0,.29,.13,D-.19,paper);
   draw(panel,M(T(0,.53,D/2+.047),S(2.92,.91,1)),cardboard,branding[0]);draw(panel,M(M(T(W/2+.047,.55,0),Ry(PI/2)),S(1.65,.88,1)),cardboard,branding[1]);
   
   let hinge=M(T(0,H+.055,-D/2),Rx(-pose.lid));boxAt(0,0,D/2,W+.12,.09,D+.1,cardboard,hinge);boxAt(0,-.13,D+.02,W+.12,.22,.08,cardboard,hinge);boxAt(-W/2-.025,-.13,D/2,.08,.22,D+.1,inner,hinge);boxAt(W/2+.025,-.13,D/2,.08,.22,D+.1,cardboard,hinge);
   draw(panel,M(hinge,M(M(T(0,.048,D/2),Rx(-PI/2)),S(3.05,1.65,1))),cardboard,branding[2]);
   if(pose.lid>0.03)draw(panel,packingPhotoLayout(pose,eye,photo.width/photo.height).model,[1,1,1],shoeTexture,true);
 }
 return {render,dispose(){buffers.forEach(b=>gl.deleteBuffer(b));textures.forEach(t=>gl.deleteTexture(t));gl.deleteProgram(prog);gl.deleteShader(vs);gl.deleteShader(fs)}};
}

// Software fallback projects the same carton geometry and catalog photo.
export function createSoftwarePackingRenderer(canvas,product,photo){
 const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)throw Error('Canvas unavailable');
 const cube=cuboid(1,1,1),cardboard=rgb('#c5a477'),inner=rgb('#a78255'),paper=rgb('#e7dfca'),L=norm([-.45,.85,.65]);
 const labels=[['VELMORA','FOOTWEAR / EDITION 01',product.name],['Hussain','WEB DEVELOPER',''],['VELMORA','OBJECTS TO WEAR','']].map(([title,sub,detail])=>{
  const c=document.createElement('canvas');c.width=512;c.height=256;const a=c.getContext('2d');a.fillStyle='#c5a477';a.fillRect(0,0,512,256);a.fillStyle='#3c2b21';a.textAlign='center';a.font='bold 62px sans-serif';a.fillText(title,256,109);a.font='21px sans-serif';a.fillText(sub,256,151);a.font='16px sans-serif';a.fillText(detail.slice(0,48),256,194);return c
 });
 const point=(m,x,y,z)=>[m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]];
 const normal=(m,x,y,z)=>norm([m[0]*x+m[4]*y+m[8]*z,m[1]*x+m[5]*y+m[9]*z,m[2]*x+m[6]*y+m[10]*z]);
 function render(pose,angle){
  let w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;let dpr=Math.min(devicePixelRatio||1,1.6);if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}w=canvas.width;h=canvas.height;
  ctx.clearRect(0,0,w,h);let aspect=w/h,a=-angle*PI/180,dist=8.2*Math.max(1,1.18/aspect),eye=[Math.sin(a)*dist,4.65+dist*.12,Math.cos(a)*dist],vp=M(projection(aspect,.68),look(eye,[0,1.33,0])),faces=[];
  const project=p=>{let x=p[0],y=p[1],z=p[2],q=vp[3]*x+vp[7]*y+vp[11]*z+vp[15];return [w*(.5+(vp[0]*x+vp[4]*y+vp[8]*z+vp[12])/(2*q)),h*(.5-(vp[1]*x+vp[5]*y+vp[9]*z+vp[13])/(2*q)),q]};
  const drawMesh=(data,m,color)=>{for(let i=0;i<data.length;i+=24){
    const v=[],n=[0,0,0];for(let j=i;j<i+24;j+=8){v.push(point(m,data[j],data[j+1],data[j+2]));n[0]+=data[j+3];n[1]+=data[j+4];n[2]+=data[j+5]}
    let N=normal(m,...n),c=v[0].map((x,k)=>(x+v[1][k]+v[2][k])/3);if(dot(N,sub(eye,c))<-.03)continue;
    let p=v.map(project),depth=(p[0][2]+p[1][2]+p[2][2])/3,light=.47+.53*Math.max(0,dot(N,L)),rgbColor=color.map(x=>Math.round(255*clamp(x*light)));
    faces.push({p,depth,fill:'rgb('+rgbColor.join(',')+')'})
  }};
  const boxAt=(x,y,z,w,h,d,color,root=I())=>drawMesh(cube,M(root,M(T(x,y,z),S(w,h,d))),color);
  const labelAt=(m,w,h,image)=>{let n=normal(m,0,0,1),center=point(m,0,0,0);if(dot(n,sub(eye,center))<=0)return;let p=[[-w/2,h/2,0],[w/2,h/2,0],[-w/2,-h/2,0]].map(v=>project(point(m,...v)));faces.push({p,depth:project(center)[2]-(image===photo?.025:.42),image})};
  const W=3.55,D=2.45,H=1.08;
  // Ground contact shadow adds spatial separation from the backdrop.
  let base=project([0,0,0]);ctx.save();ctx.translate(base[0],base[1]);ctx.scale(1,.32);let radius=w*.26,shadow=ctx.createRadialGradient(0,0,0,0,0,radius);shadow.addColorStop(0,'#442d1c40');shadow.addColorStop(1,'#442d1c00');ctx.fillStyle=shadow;ctx.beginPath();ctx.arc(0,0,radius,0,PI*2);ctx.fill();ctx.restore();
  boxAt(0,.045,0,W,.09,D,cardboard);boxAt(0,H/2,-D/2,W,H,.09,inner);boxAt(-W/2,H/2,0,.09,H,D,cardboard);boxAt(W/2,H/2,0,.09,H,D,cardboard);boxAt(0,H/2,D/2,W,H,.09,cardboard);
  boxAt(0,.11,0,W-.20,.04,D-.17,paper);boxAt(-1.44,.19,0,.29,.13,D-.19,paper);boxAt(1.44,.19,0,.29,.13,D-.19,paper);
  labelAt(T(0,.53,D/2+.049),2.92,.91,labels[0]);labelAt(M(T(W/2+.049,.55,0),Ry(PI/2)),1.65,.88,labels[1]);
  
  let hinge=M(T(0,H+.055,-D/2),Rx(-pose.lid));boxAt(0,0,D/2,W+.12,.09,D+.1,cardboard,hinge);boxAt(0,-.13,D+.02,W+.12,.22,.08,cardboard,hinge);boxAt(-W/2-.025,-.13,D/2,.08,.22,D+.1,inner,hinge);boxAt(W/2+.025,-.13,D/2,.08,.22,D+.1,cardboard,hinge);
  labelAt(M(hinge,M(T(0,.049,D/2),Rx(-PI/2))),3.05,1.65,labels[2]);
  if(pose.lid>0.03){const layout=packingPhotoLayout(pose,eye,photo.width/photo.height);labelAt(layout.model,1,1,photo)}
  faces.sort((a,b)=>b.depth-a.depth);for(const f of faces){let [a,b,c]=f.p;if(f.image){ctx.save();ctx.setTransform((b[0]-a[0])/f.image.width,(b[1]-a[1])/f.image.width,(c[0]-a[0])/f.image.height,(c[1]-a[1])/f.image.height,a[0],a[1]);ctx.drawImage(f.image,0,0);ctx.restore();continue}ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(c[0],c[1]);ctx.closePath();ctx.fillStyle=f.fill;ctx.strokeStyle=f.fill;ctx.lineWidth=.65;ctx.fill();ctx.stroke()}
 }
 return {render,dispose(){}};
}
