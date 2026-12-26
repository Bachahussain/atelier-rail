// Shared 3D geometry for an interactive boutique. Objects are rendered with
// perspective, lighting and depth; there are no flat room photographs.
import {loft,tube,cuboid,shoeStyle} from './packing3d.js';
const PI=Math.PI, clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
const shade=(c,t)=>c.map(v=>clamp(v*t,0,1));
const I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
const T=(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1];
const S=(x,y,z)=>[x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1];
const R=a=>[Math.cos(a),0,-Math.sin(a),0,0,1,0,0,Math.sin(a),0,Math.cos(a),0,0,0,0,1];
const M=(a,b)=>Array.from({length:16},(_,i)=>{let r=i%4,c=i-r;return a[r]*b[c]+a[r+4]*b[c+1]+a[r+8]*b[c+2]+a[r+12]*b[c+3]});
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const sub=(a,b)=>a.map((v,i)=>v-b[i]), norm=v=>{let n=Math.hypot(...v)||1;return v.map(x=>x/n)};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const pos=(m,x,y,z)=>[m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]];
const normal=(m,x,y,z)=>norm([m[0]*x+m[4]*y+m[8]*z,m[1]*x+m[5]*y+m[9]*z,m[2]*x+m[6]*y+m[10]*z]);
const box=cuboid(1,1,1);
function disk(r,h,n=36){
 const out=[];const vertex=(ang,y,norm)=>[r*Math.cos(ang),y,r*Math.sin(ang),...norm,0,0];for(let i=0;i<n;i++){let a=i/n*2*PI,b=(i+1)/n*2*PI,lo=-h/2,hi=h/2,na=[Math.cos(a),0,Math.sin(a)],nb=[Math.cos(b),0,Math.sin(b)];const p=vertex(a,lo,na),q=vertex(b,lo,nb),s=vertex(a,hi,na),t=vertex(b,hi,nb);out.push(...p,...q,...t,...p,...t,...s);for(const [y,ny] of [[lo,-1],[hi,1]])out.push(0,y,0,0,ny,0,.5,.5,...vertex(a,y,[0,ny,0]),...vertex(b,y,[0,ny,0]));}return out
}
const cylinder=disk(1,1,28),flute=disk(1,1,8);
const palette={wall:rgb('#f7ece0'),side:rgb('#ead8c6'),floor:rgb('#e9d7c3'),white:rgb('#fff8ed'),wood:rgb('#b58d64'),gold:rgb('#b79a73'),dark:rgb('#69615b'),light:rgb('#f6e6bc'),rose:rgb('#e5c8ba'),plant:rgb('#677758')};
export const sandalConcepts=[
 {id:'studio-sandal-01',name:'Luna Strappy',color:'Champagne',kind:'Strappy sandal',style:'strappy',hex:'#d0b096',description:'Fine crossover straps, a curved footbed and a slim sculptural heel.'},
 {id:'studio-sandal-02',name:'Mira Mule',color:'Ivory',kind:'Block-heel sandal',style:'mule',hex:'#efe6d8',description:'A softly squared toe, a wide upper strap and a sculptural block heel.'},
 {id:'studio-sandal-03',name:'Noir Evening',color:'Ink black',kind:'Heeled sandal',style:'strappy',hex:'#332c30',description:'Delicate evening straps with a dark finish and poised slender heel.'},
 {id:'studio-sandal-04',name:'Soleil Slide',color:'Cognac',kind:'Flat sandal',style:'flat',hex:'#ae7451',description:'A low-profile slide with two softly arched straps and a rounded footbed.'},
 {id:'studio-sandal-05',name:'Rose Atelier',color:'Dusty rose',kind:'Court heel',style:'pump',hex:'#b98583',description:'A pointed silhouette with a refined low-cut vamp and slim heel.'},
 {id:'studio-sandal-06',name:'Pearl Court',color:'Pearl',kind:'Court heel',style:'pump',hex:'#eee3d3',description:'An elegant pointed-toe court shape in a soft pearl finish.'},
 {id:'studio-sandal-07',name:'Aurelia',color:'Warm gold',kind:'Heeled sandal',style:'strappy',hex:'#b89a65',description:'A metallic-look sandal with fine crossover straps and a tapered heel.'},
 {id:'studio-sandal-08',name:'Sienna',color:'Cocoa',kind:'Block-heel sandal',style:'mule',hex:'#785442',description:'An earthy sculptural mule with a broad strap and stable block heel.'},
];
export const roomZones=[{id:'round',name:'Circular atelier',type:'Rotating circular display',desc:'A tiered ivory tower for refined footwear.'},{id:'tree',name:'Sneaker gallery',type:'Sculptural steel stand',desc:'A floating display of selected sneakers and runners.'},{id:'table',name:'The sandal salon',type:'Decorative pedestal tables',desc:'An elegant arrangement of women’s sandals and heels.'},{id:'wall',name:'The wall edit',type:'Illuminated wall shelving',desc:'Champagne-trimmed shelves with a curated footwear edit.'}];
export const roomView=(zone)=>({round:{yaw:-8,zoom:1.65,x:-3.8},tree:{yaw:0,zoom:1.55,x:-.5},table:{yaw:9,zoom:1.65,x:3.8},wall:{yaw:0,zoom:1.2,x:0},all:{yaw:-5,zoom:1,x:0}}[zone]||{yaw:0,zoom:1,x:0});
const modelCache=new Map();
function sneaker(p){
 const st=shoeStyle(p),c=st.upper,high=st.boot?.99:.65,sole=st.runner?.19:.13,base=[[-1.28,.13],[-1.14,.34],[-.65,.36],[0,.35],[.55,.44],[1.04,.4],[1.27,.10]],parts=[];
 const add=(data,color)=>parts.push({data,color});
 add(loft(base.map(([x,w])=>[x,w,.0,sole]),.48,12),st.gum?rgb('#a77b51'):shade(c,.65));
 add(loft(base.map(([x,w])=>[x,w*.96,sole*.65,sole+.065]),.5,12),c[0]<.25?shade(c,.75):rgb('#e1d8c9'));
 add(loft([[-1.2,.13,sole,high*.55],[-1.03,.31,sole,high],[-.71,.31,sole,high*.94],[-.33,.34,sole,.62],[.05,.37,sole,.49],[.57,.42,sole,.40],[1.01,.35,sole,.31],[1.23,.08,sole,.23]],.78,14),c);
 add(loft([[-1.02,.04,high-.03,high+.015],[-.87,.19,high-.03,high+.02],[-.66,.2,high-.03,high+.015],[-.49,.04,high-.03,high]],.7,10),shade(c,.42));
 if(!st.chelsea)for(let j=0;j<4;j++){let x=-.31+j*.16,y=.63-j*.062;add(tube([[x,y-.07,-.18],[x+.04,y,.0],[x+.08,y-.07,.18]],.023,5),shade(c,c[0]<.3?1.8:1.05))}
 if(st.runner)for(let j=0;j<2;j++)for(const sign of [-1,1])add(tube([[-.37+j*.25,.43,.35*sign],[-.17+j*.25,.28,.40*sign]],.035,5),shade(c,1.25));
 return {parts};
}
function sandal(p){
 const c=rgb(p.hex),sole=rgb('#94795d'),heel=p.style==='flat'?.06:p.style==='mule'?.43:.64,parts=[],add=(data,color)=>parts.push({data,color});
 // Contoured footbed curves down from the heel to the toe.
 const profile=[[-1.12,.14,heel,heel+.07],[-1,.28,heel,heel+.09],[-.64,.30,heel*.79,heel*.79+.08],[-.16,.31,heel*.43,heel*.43+.09],[.34,.43,.055,.14],[.76,.42,.04,.13],[1.10,p.style==='pump'?.12:.29,.04,.12],[1.18,.04,.05,.11]];
 add(loft(profile,.50,18),shade(c,.9));
 if(p.style!=='flat'){let block=p.style==='mule';add(loft([[-1.08,block?.21:.055,.015,heel+.06],[-.94,block?.23:.08,.015,heel+.06],[-.76,block?.22:.06,.015,heel*.86]],.48,12),shade(c,.65))}
 if(p.style==='pump'){
  add(loft([[.05,.22,.11,.31],[.38,.39,.10,.43],[.75,.37,.10,.33],[1.1,.10,.10,.16]],.76,16),c);
  add(tube([[-1.06,heel+.11,-.16],[-1.08,heel+.32,0],[-1.06,heel+.11,.16]],.10,10),c);
 }else{
  const bands=p.style==='mule'?[.38,.48,.58]:p.style==='flat'?[.17,.54]:[.25,.66];
  for(const x of bands)add(tube([[x,.12,-.38],[x+.04,.28,-.29],[x+.05,.40,0],[x+.04,.28,.29],[x,.12,.38]],p.style==='mule'?.09:.048,8),c);
  if(p.style==='strappy'){add(tube([[-.83,heel+.13,-.23],[-.82,heel+.40,-.14],[-.72,heel+.48,0],[-.67,heel+.40,.14],[-.71,heel+.13,.23]],.038,8),c);add(tube([[-.76,heel+.09,-.25],[-.37,heel*.65+.24,0],[.19,.28,.34]],.034,8),c);add(tube([[-.76,heel+.09,.25],[-.37,heel*.65+.24,0],[.19,.28,-.34]],.034,8),c)}
 }
 return {parts};
}
const model=p=>{if(!modelCache.has(p.id))modelCache.set(p.id,p.style?sandal(p):sneaker(p));return modelCache.get(p.id)};
const inOrder=(arr,count)=>Array.from({length:count},(_,i)=>arr[i%arr.length]).filter(Boolean);
export function studioCatalog(products){
 const shoes=products.filter(p=>p.categoryId==='footwear'), originals=shoes.filter(p=>!p.conceptFinish&&p.id.startsWith('vip-')),all=originals.length?originals:shoes;
 return {round:inOrder([...all.filter(p=>p.gender==='Women'),...all.filter(p=>p.gender!=='Women')],6),tree:inOrder(all.filter(p=>/sneaker|runner/i.test(p.kind)),6),wall:inOrder([...all,...shoes.filter(p=>p.conceptFinish)],8),table:sandalConcepts};
}
function scene(catalog,rotation){
 const geometry=[],marks=[],shadows=[],tokens=[];
 const add=(data,m,color,background=false)=>geometry.push({data,m,color,background});
 const cube=(x,y,z,w,h,d,c,b=false)=>add(box,M(T(x,y,z),S(w,h,d)),c,b);
 const cyl=(x,y,z,r,h,c)=>add(cylinder,M(T(x,y,z),S(r,h,r)),c);
 const shadow=(x,y,z,rx,rz)=>shadows.push({x,y,z,rx,rz});
 const pair=(p,x,y,z,a,scale,zone,paired=false)=>{
  if(!p)return;const root=M(T(x,y,z),R(a));
  for(const offset of paired?[-.27,.27]:[0]){const m=M(root,M(T(0,0,offset*scale),S(scale,scale,scale)));for(const part of model(p).parts)add(part.data,m,part.color)}
  tokens.push({p,zone,world:[x,y+scale*.55,z]})
 };
 // Architecture: blush plaster, wood floor, recessed framed wall shelving,
 // perimeter champagne trim and a softly illuminated back wall.
 cube(0,-.08,3.0,18,.16,15,palette.floor,true);
 cube(0,3.6,-4.5,18,7.2,.16,palette.wall,true);
 cube(-9,3.6,3.0,.16,7.2,15,palette.side,true);
 cube(9,3.6,3.0,.16,7.2,15,palette.side,true);
 cube(0,7.16,3.0,18,.12,15,palette.white,true);
 cube(0,.07,-4.35,14.8,.14,.13,palette.wood);
 for(let x=-6;x<=6;x+=3)cube(x,2.6,-4.36,.04,5.1,.07,palette.gold);
 // Fine floor seams, cast shadows and brass-framed wall cabinetry.
 for(let x=-8;x<9;x+=1.8)cube(x,.007,3.1,.012,.012,14.9,shade(palette.floor,.93),true);
 for(let z=-3;z<11;z+=1.55)cube(0,.008,z,17.9,.011,.012,shade(palette.floor,.94),true);
 cube(0,5.35,-4.15,14.9,.11,.48,palette.white);
 for(let x=-5.6;x<7;x+=2.8){cube(x,5.19,-4.04,.40,.11,.30,palette.gold);cube(x,5.13,-4.03,.31,.05,.24,palette.light)}
 marks.push({text:'VELMORA',sub:'F O O T W E A R   A T E L I E R',x:0,y:4.98,z:-4.24,w:4.6,h:.55});
 // Back wall rack: brass frame, inset cream panels, continuous illuminated shelves.
 const wallX=.5,wallZ=-3.82;
 cube(wallX,2.30,wallZ,10.25,4.25,.20,palette.white);
 for(let x of [-4.65,-1.25,2.25,5.65])cube(x,2.32,wallZ+.48,.075,4.31,.10,palette.gold);
 for(let i=0;i<4;i++){
  let y=.45+i*.99;cube(wallX,y,wallZ+.48,10.25,.11,.95,palette.white);cube(wallX,y-.045,wallZ+.99,10.25,.055,.045,palette.gold);cube(wallX,y-.071,wallZ+.82,10.10,.026,.065,palette.light);
  for(let j=0;j<3;j++){let p=catalog.wall[(i*3+j)%catalog.wall.length];pair(p,-3.1+j*3.1,y+.06,wallZ+.61,-.37,.48,'wall',true)}
 }
 cube(wallX,4.34,wallZ+.48,10.25,.12,.95,palette.gold);
 // Flanking brass arches, reminiscent of a warm physical boutique.
 for(const ax of [-6.15,6.8]){let p=[[ax-.82,.24,-4.3],[ax-.82,3.72,-4.3]];for(let i=0;i<=16;i++){let a=PI-i*PI/16;p.push([ax+.82*Math.cos(a),3.72+.88*Math.sin(a),-4.3])}p.push([ax+.82,.24,-4.3]);add(tube(p,.045,8),I,palette.gold)}

 // 1. Round tower with central column and raised ivory shelves.
 const rx=-4.75,rz=.20;
 shadow(rx,.01,rz,1.5,1.1);cyl(rx,.085,rz,1.29,.15,palette.gold);cyl(rx,.17,rz,1.25,.13,palette.white);cyl(rx,1.95,rz,.11,3.6,palette.gold);
 for(let i=0;i<5;i++){let y=.46+i*.72;cyl(rx,y,rz,1.1,.10,palette.white);cyl(rx,y-.044,rz,1.09,.032,palette.gold);for(let j=0;j<2;j++){let a=rotation+j*PI+i*.5;pair(catalog.round[(i*2+j)%catalog.round.length],rx+Math.cos(a)*.57,y+.05,rz+Math.sin(a)*.55,a+PI/2,.39,'round',false)}}
 cyl(rx,4.03,rz,1.13,.10,palette.white);cyl(rx,4.10,rz,.44,.06,palette.gold);
 // 2. Branching sculptural white steel sneaker stand, three vertical rows.
 const tx=-.83,tz=.65;
 shadow(tx,.01,tz,1.72,.83);cube(tx,.12,tz,3.03,.22,1.38,palette.white);cube(tx,.04,tz,3.1,.06,1.45,palette.gold);
 for(let j=0;j<3;j++){let x=tx+(j-1)*.94;cube(x,1.90,tz,.07,3.60,.07,palette.white);for(let i=0;i<4;i++){let y=.58+i*.81+(j===1?.2:0),z=tz+.24;cube(x,y,z,.9,.08,.87,palette.white);cube(x,y-.04,z+.42,.91,.035,.035,palette.gold);pair(catalog.tree[(j*4+i)%catalog.tree.length],x,y+.045,z,-.34,.37,'tree')}}
 cube(tx,3.77,tz,2.0,.08,.10,palette.white);
 // 3. Women's decorative salon: staggered circular travertine-look
 // pedestals with curved brass detailing and a hand-arranged heel edit.
 const stands=[[3.05,1.47,1.05,1.45],[4.55,.97,2.03,1.02],[5.17,1.82,.25,.91]];
 for(let i=0;i<stands.length;i++){const [x,y,z,r]=stands[i];shadow(x,.01,z,r*1.2,r);cyl(x,y/2,z,r*.71,y,palette.rose);for(let j=0;j<22;j++){let a=j*2*PI/22;add(flute,M(T(x+Math.cos(a)*r*.70,y/2,z+Math.sin(a)*r*.70),S(.035,y*.94,.035)),shade(palette.rose,.91))}cyl(x,y+.03,z,r,.12,palette.white);cyl(x,y-.025,z,r*.98,.040,palette.gold);
  for(let j=0;j<2;j++){let a=-.25+(i+j)*.6,px=x+(j-.5)*r*.87;pair(catalog.table[i*2+j],px,y+.105,z+.09,a,.46,'table')}
 }
 // A smaller gold riser for the two alternate sandal concepts.
 cube(3.92,2.17,.05,1.38,.08,.77,palette.gold);cube(3.92,1.78,.05,.12,.73,.12,palette.gold);
 pair(catalog.table[6],3.57,2.22,.05,-.45,.38,'table');pair(catalog.table[7],4.27,2.22,.05,-.35,.38,'table');
 // Decorative planters in each end of the room.
 for(const [x,z] of [[-6.55,-1.37],[6.45,-1.7]]){shadow(x,.01,z,.60,.48);cyl(x,.35,z,.38,.70,palette.rose);cyl(x,.69,z,.33,.03,palette.dark);for(let i=0;i<8;i++){let a=i*2.4;const tip=[x+Math.cos(a)*.48,1.28+(i%3)*.21,z+Math.sin(a)*.4];add(tube([[x,.68,z],tip],.025,5),I,palette.plant);for(let j=0;j<3;j++){let xx=tip[0]+Math.cos(a)*j*.09,zz=tip[2]+Math.sin(a)*j*.09;add(loft([[-.16,.01,-.025,.025],[0,.085,-.025,.038],[.19,.015,-.014,.02]],1,7),M(T(xx,tip[1]-.1*j,zz),R(a)),shade(palette.plant,.92+j*.1))}}}
 return {geometry,marks,shadows,tokens};
}
export function createRoomRenderer(canvas,catalog){
 const ctx=canvas.getContext('2d',{alpha:false});if(!ctx)throw Error('Canvas is not supported');
 let prepared,previousRotation,worldFaces;
 const L=norm([-.45,.95,.65]);
 const render=({yaw=-8,zoom=1,x=0,rotation=.5}={})=>{
  let w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return [];
  const dpr=Math.min(devicePixelRatio||1,1.35);if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}w=canvas.width;h=canvas.height;
  const a=yaw*PI/180,aspect=w/h,dist=16.6*Math.max(1,1.65/aspect)/zoom,target=[x,2.65,-.30],eye=[x+Math.sin(a)*dist,5.25+Math.max(0,1.2/aspect-1)*.65,Math.cos(a)*dist],ez=norm(sub(eye,target)),ex=norm(cross([0,1,0],ez)),ey=cross(ez,ex),f=h/(2*Math.tan(.35));
  const project=p=>{let v=sub(p,eye),depth=-dot(v,ez);return [w/2+dot(v,ex)*f/depth,h/2-dot(v,ey)*f/depth,depth]};
  if(!prepared||previousRotation!==rotation){
   prepared=scene(catalog,rotation);previousRotation=rotation;
   worldFaces=[[],[]];
   for(const {data,m,color,background} of prepared.geometry){
    for(let i=0;i<data.length;i+=24){
     const v=[],n=[0,0,0];for(let j=i;j<i+24;j+=8){v.push(pos(m,data[j],data[j+1],data[j+2]));n[0]+=data[j+3];n[1]+=data[j+4];n[2]+=data[j+5]}
     const N=normal(m,...n),c=v[0].map((x,k)=>(x+v[1][k]+v[2][k])/3),light=(background?.84:.73)+(background?.16:.27)*Math.max(0,dot(N,L)),fill='rgb('+color.map(x=>Math.round(255*clamp(x*light,0,1))).join(',')+')';
     worldFaces[background?1:0].push({v,N,c,fill});
    }
   }
  }
  const bg=ctx.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#f6eee9');bg.addColorStop(1,'#d3bcaa');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  const poly=(p,color)=>{ctx.beginPath();ctx.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)ctx.lineTo(p[i][0],p[i][1]);ctx.closePath();ctx.fillStyle=color;ctx.strokeStyle=color;ctx.lineWidth=.55;ctx.fill();ctx.stroke()};
  const depthOf=p=>-dot(sub(p,eye),ez);
  const nearClip=vertices=>{if(vertices.every(p=>depthOf(p)>.2))return vertices;const clipped=[];for(let i=0;i<vertices.length;i++){const a=vertices[i],b=vertices[(i+1)%vertices.length],da=depthOf(a),db=depthOf(b);if(da>.2)clipped.push(a);if((da>.2)!==(db>.2)){let t=(.2-da)/(db-da);clipped.push(a.map((x,j)=>x+(b[j]-x)*t))}}return clipped};
  const list=(background)=>{let faces=[];for(const {v,N,c,fill} of worldFaces[background?1:0]){
    if(dot(N,sub(eye,c))<-.02)continue;const clipped=nearClip(v);if(clipped.length<3)continue;const p=clipped.map(project);if(p.every(q=>q[0]<0)||p.every(q=>q[0]>w)||p.every(q=>q[1]<0)||p.every(q=>q[1]>h))continue;
    const depth=p.reduce((sum,q)=>sum+q[2],0)/p.length;faces.push({p,depth,fill})
  }return faces.sort((a,b)=>b.depth-a.depth)};
  for(const f of list(true))poly(f.p,f.fill);
  for(const s of prepared.shadows){const p=project([s.x,s.y,s.z]),edge=project([s.x+s.rx,s.y,s.z]),r=Math.max(4,Math.abs(edge[0]-p[0]));ctx.save();ctx.translate(p[0],p[1]);ctx.scale(1,.35);const g=ctx.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,'#64503e36');g.addColorStop(1,'#64503e00');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,PI*2);ctx.fill();ctx.restore()}
  for(const face of list(false))poly(face.p,face.fill);
  for(const mark of prepared.marks){const p=project([mark.x,mark.y,mark.z]),q=project([mark.x+mark.w/2,mark.y,mark.z]),size=Math.max(12,Math.abs(q[0]-p[0])*.29);ctx.fillStyle='#665449';ctx.textAlign='center';ctx.font='600 '+size+'px sans-serif';ctx.fillText(mark.text,p[0],p[1]);ctx.font='500 '+Math.max(5,size*.27)+'px sans-serif';ctx.fillText(mark.sub,p[0],p[1]+size*.49)}
  return prepared.tokens.map(t=>{let q=project(t.world);return {...t,x:q[0]/w*100,y:q[1]/h*100,depth:q[2]}}).filter(t=>t.x>0&&t.x<100&&t.y>0&&t.y<100).sort((a,b)=>a.depth-b.depth);
 };
 return {render};
}
export function createSandalRenderer(canvas,concept){
 const ctx=canvas.getContext('2d');const parts=model(concept).parts,L=norm([-.45,.95,.65]);
 return {render(angle=0){const w=canvas.width=canvas.clientWidth*1.5,h=canvas.height=canvas.clientHeight*1.5;if(!w||!h)return;ctx.clearRect(0,0,w,h);const m=R(angle),eye=[3,2.4,4.4],z=norm(eye),x=norm(cross([0,1,0],z)),y=cross(z,x),scale=Math.min(w/3.8,h/2.4),project=p=>[w/2+dot(p,x)*scale,h*.60-dot(p,y)*scale,dot(p,z)];let faces=[];for(const {data,color} of parts)for(let i=0;i<data.length;i+=24){const vertices=[],n=[0,0,0];for(let j=i;j<i+24;j+=8){vertices.push(pos(m,data[j],data[j+1],data[j+2]));n[0]+=data[j+3];n[1]+=data[j+4];n[2]+=data[j+5]}let N=normal(m,...n);if(dot(N,z)<0)continue;const p=vertices.map(project),light=.55+.45*Math.max(0,dot(N,L));faces.push({p,d:p.reduce((s,v)=>s+v[2],0)/3,c:'rgb('+color.map(v=>Math.round(255*clamp(v*light,0,1))).join(',')+')'})}faces.sort((a,b)=>a.d-b.d);for(const f of faces){ctx.beginPath();ctx.moveTo(f.p[0][0],f.p[0][1]);ctx.lineTo(f.p[1][0],f.p[1][1]);ctx.lineTo(f.p[2][0],f.p[2][1]);ctx.closePath();ctx.fillStyle=ctx.strokeStyle=f.c;ctx.lineWidth=.7;ctx.fill();ctx.stroke()}}};
}
