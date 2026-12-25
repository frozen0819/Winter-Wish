'use strict';
// A point cloud in tree-height units. Each row carries a position, spectral family,
// light output, diameter and two independent animation seeds.
const TAU=Math.PI*2, mix=(a,b,t)=>a+(b-a)*t, clamp=(v,l=0,h=1)=>Math.min(h,Math.max(l,v));
function smooth(a,b,x){let t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
function rng(n){return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)}
const palettes=[
 ['#439b62','#8fd68a','#baf3a4','#ffcf72','#fff5d0','#ffaf53','#ffb4a6','#dafff7'],
 ['#aa713b','#f5bd69','#ffe9ac','#ffd372','#fff6d9','#ff9648','#ffbd9e','#fffcf1'],
 ['#49769a','#9fcedb','#d5f4ff','#abdaff','#ecfaff','#9eaaf0','#d6baff','#ffffff'],
 ['#a54d61','#df999f','#ffe5d5','#ffbb83','#ffefd9','#ff8e7d','#ff96b8','#fff4ff']
];
function cloudData(){
 let rand=rng(24394),g=()=>rand()+rand()+rand()-1.5;
 let a=[];
 function point(x,y,z,k,c,l,s,u=rand(),p=rand()){a.push(x,y,z,k,c,l,s,u,p)}
 function polar(r,h,t,...rest){point(r*Math.cos(t),h,r*Math.sin(t),...rest)}
 const radius=y=>.014+.327*Math.pow(y,.92);
 // Swept branches in staggered whorls; paired needle clusters along each bough.
 for(let level=0;level<15;level++){
  let h=.044+level*.066, n=10+Math.floor(h*36);
  for(let k=0;k<n;k++){
   let t0=k*TAU/n+level*1.45+rand()*.12, rr=radius(h)*(.75+rand()*.26), bend=g()*.29, py=h+g()*.038;
   for(let j=0;j<106;j++){
    let u=Math.sqrt(rand()), y=py-(1-u)*(.065+h*.087)+.011*Math.sin(u*6), t=t0+u*bend, r=rr*u;
    let b=rand()**1.6, f=(rand()<.5?-1:1)*b;
    let x=r*Math.cos(t),z=r*Math.sin(t);
    let side=f*(.011+rr*.135)*(1.1-u*.6);
    x+=side*Math.sin(t);z-=side*Math.cos(t);
    let light=.09+.35*u*u*rand(), c=rand()>.9?2:rand()>.74?1:0;
    let dx=g()*.006,hy=y-b*.033+g()*.021,dz=g()*.006;
    if(hy<.008)continue;
    point(x+dx,hy,z+dz,1,c,light,.72+rand()*1.48);
   }
  }
 }
 for(let i=0;i<18400;i++){
   let y=.014+rand()**.77*.959,r=radius(y)*(.65+.35*rand()),t=rand()*TAU;
   polar(r,y,t,1,rand()>.86?4:rand()>.58?2:1,.18+rand()**2*.74,.65+rand()**2*1.65)
 }
 // A helix of pale green stardust with a clean golden filament on its leading edge.
 for(let i=0;i<39000;i++){
   let p=rand()**.8, t=p*TAU*4.42-1.5, y=.018+.925*p**1.18;
   let r=radius(y)*1.056, dust=i<32000?1:.18;
   let width=.008+y*.024, fuzz=g()*width*dust;
   let c=dust<1?(rand()<.54?3:4):rand()<.56?(rand()<.36?1:2):(rand()<.52?3:4);
   let h=y+fuzz+(dust<1?-.012*Math.cos(3*t)*(.25+y)-width*.41:0);
   polar(r+.73*fuzz+width*g()*.47*dust,h,t+g()*.038*dust,2,c,(.2+rand()*.61)*(.54+y*.59)*(dust<1?1.36:1),.6+rand()**2*1.68,rand(),p);
 }
 for(let i=0;i<1200;i++){
   let y=.052+.901*Math.sqrt(rand()), r=radius(y)*(.86+rand()*.21),t=rand()*TAU;
   let c=[3,5,4,4,3,4,7,6][Math.floor(rand()*8)],s=rand()**3;
   let seed=rand(), phase=rand();
   polar(r,y,t,3,c,1.22,1.9+s*4.4,seed,phase);
   polar(r,y,t,4,c,.47,8+s*22,seed,phase);
   if(s>.65)polar(r,y,t,4,c,.075,30+s*24,seed,phase);
 }
 // Swirls of glitter wrap around the foot of the tree.
 for(let i=0;i<82900;i++){
  let t=rand()*TAU, band=rand(),r;
  if(band<.4)r=.31+rand()**1.6*1.22;
  else if(band<.62)r=.09+rand()**.65*.58;
  else r=[.392,.52,.715,.97,1.3][Math.floor(rand()*5)]+g()*(.043+rand()**2*.14)+.064*Math.sin(t*2+band*8);
  r+=.035*Math.cos(t*3+r*4);
  let y=1+.049*g()+Math.sin(r*15+t*2.1)*.018;
  let size=.68+rand()**3*1.6, c=rand()<.24?2:rand()<.48?3:rand()<.84?4:5;
  let b=(.18+rand()**2*.87)*(.38+.62*Math.exp(-Math.abs(r-.45)*1.55));
  polar(r,y,t,5,c,b,size);
  if(i%68===0)polar(r,y,t,6,c,b*.33,rand()*15+5)
 }
 for(let i=0;i<9200;i++){
  let y=rand()**.44, r=radius(y)+.025+rand()**1.67*(.27+y*.46),t=rand()*TAU;
  polar(r,y,t,7,rand()<.5?3:4,.04+rand()**3*.52,.58+rand()**2*1.47);
 }
 // Shuffle for uniform subsampling at lower detail.
 for(let i=a.length/9-1;i>0;i--){
   const b=Math.floor(rand()*(i+1))*9;
   for(let j=0;j<9;j++){let tmp=a[b+j];a[b+j]=a[i*9+j];a[i*9+j]=tmp}
 }
 return new Float32Array(a);
}
const vertex=`
attribute vec3 spec;
attribute vec3 extra;
uniform vec2 screen, tip;
uniform float H, canopy, dpr, anim, turn, makeTree, lightUp, ground, bright, flash, density,fall,showTree,baseShift;
uniform vec3 palette[8];
varying vec3 tint;
varying float soft;
void main(){
 float k=spec.x, y=position.y;
 float u=extra.y, p=extra.z, radius=length(position.xz);
 bool floorPart=k>4.5 && k<6.5;
 bool air=k>6.5, bulb=k>2.5&&k<4.5, strand=k>1.5&&k<2.5;
 float unit=H/500.;
 float join=floorPart?ground:smoothstep(0.,.32,makeTree*1.36-(1.-y)*.95-u*.08);
 float a=floorPart?turn*.27+anim*.017/(.6+radius)+(1.-ground)*3.4:turn+(1.-join)*4.+float(air)*anim*.036;
 float z=position.x*sin(a)+position.z*cos(a);
 float x=position.x*cos(a)-position.z*sin(a);
 float sc=1.+z*.075;
 float yy=y+z*mix(.128,.267,smoothstep(.05,1.,y));
 if(floorPart){x*=.22+.78*ground; yy+=.008*sin(anim+u*62.);}
 else{
   float sp=1.+(1.-join)*(1.3+u);
   x*=sp;
   yy=mix(1.+z*.27+.06*cos(44.*p),yy,join);
 }
 if(air){yy+=.022*sin(anim*.43+p*72.);x+=.019*sin(anim*.57+u*63.);}
 if(floorPart){
   yy=1.+baseShift+(yy-1.)*(1.-1.25*(canopy-1.));
 }else{x*=canopy;}
 vec2 px=tip+H*vec2(x*sc,yy);
 float loss=floorPart?0.:smoothstep(0.,.86,fall*1.44-.39*(1.-y)-.14*u);
 if(!floorPart&&showTree<.5){ gl_Position=vec4(2.,2.,0.,1.);gl_PointSize=1.;tint=vec3(0.);soft=0.;return; }
 px+=H*loss*vec2((u-.5)*1.03+.16*sin(23.*p+6.*loss),.132+loss*(.57+p*.61));
 gl_Position=vec4(2.*px.x/screen.x-1.,1.-2.*px.y/screen.y,0.,1.);
 float front=smoothstep(-.81,.44,z/(radius+.001));
 float wave=anim*(1.35+u*3.3)+u*91.+p*43.;
 float blink=.5+.5*sin(wave);
 float candle=.5+.5*sin(anim*1.75+u*12.);
 float lit=floorPart?ground:ground*(.065+.935*join);
 float v=spec.z;
 soft=float((k>3.5&&k<4.5)||(k>5.5&&k<6.5));
 if(floorPart){
  v*=mix(.10,1.,smoothstep(.08,.38,radius)+.0)*mix(.18,1.,smoothstep(-.37,.33,z));
  v*=.45+blink*.58+1.05*pow(blink,12.);
  v*=1.-smoothstep(1.12,1.65,radius);
  v*=.58+.42*smoothstep(.32,.67,radius);
 }else if(air){v*=.18+1.9*pow(blink,5.);}
 else{
  v*=mix(strand?.035:.095,1.,front);
  float rise=smoothstep(0.,.27,lightUp*1.32-(1.-y));
  if(bulb){v*=rise*(.34+.46*candle+1.12*pow(blink,6.));}
  else if(strand){
   float flow=.5+.5*cos(p*14.+anim*1.75);
   v*=rise*(.5+.43*blink+.69*pow(flow,5.));
  }else{v*=.43+.54*blink+1.28*pow(blink,9.);}
 }
 float localFlash=flash*(.4+.6*blink);
 float size=extra.x*sc*(.93+.19*blink);
 float diam=size*unit*dpr;
 gl_PointSize=max(1.,diam);
 v*=min(1.,max(.51,diam))*(1.+localFlash)*bright*lit;
 v*=mix(pow(1./density,.52),1.,float(bulb));
 vec3 col=palette[int(spec.y)];
 if(soft>.5)col*=col;
 if(strand){
   v*=.77+.21*y;
   if(spec.y<2.5)col*=vec3(.91,1.,.90);
 }
 if(k<1.5){v*=1.38;}
 if(floorPart){col*=vec3(1.,.945,.86);v*=1.24;}
 if(bulb){v*=.86;}
 tint=mix(col,vec3(1.,.74,.36),loss*.84)*v*(1.-smoothstep(.25,1.,loss));
}`;
const fragment=`
varying vec3 tint;
varying float soft;
void main(){
 float r=length(gl_PointCoord-.5)*2.;
 if(r>1.)discard;
 float light=soft>.5 ? (exp(-4.4*r)-.012) : (1.-smoothstep(.25,1.,r));
 gl_FragColor=vec4(tint*light,1.);
}`;
// All three scenes use the same attribute path, using only exports present
// in this card's bundled Three.js build.
function pointGeometry(data,keys){
 const geo=new THREE.BufferGeometry(),stride=keys.length*3,count=data.length/stride;
 for(let j=0;j<keys.length;j++){
  const v=new Float32Array(count*3);
  for(let i=0;i<count;i++)for(let k=0;k<3;k++)v[i*3+k]=data[i*stride+j*3+k];
  geo.setAttribute(keys[j],new THREE.Float32BufferAttribute(v,3))
 }
 return geo
}
function makeForest(canvas){
 const data=cloudData();
 // Keep a warm replacement path for lost contexts and driver errors.
 let current,failed=false;
 function degrade(error){
   if(failed)return;
   failed=true;
   if(error)console.warn('Switching to canvas particles.',error);
   const next=canvas.cloneNode(false);canvas.replaceWith(next);
   current=fallback(next,data);
 }
 try{
   const gl=window.THREE&&canvas.getContext("webgl2",{alpha:false,antialias:false,depth:false,powerPreference:"high-performance"});
   if(!gl)return fallback(canvas,data);
   current=gpuForest(canvas,data,gl);
   canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();degrade()},{once:true});
 }catch(error){degrade(error)}
 return {get gpu(){return !failed},draw(s){
    try{current.draw(s)}catch(error){
      if(failed)throw error;
      degrade(error);current.draw(s)
    }
 }}
}
function gpuForest(canvas,data,gl){
 const renderer=new THREE.WebGLRenderer({canvas,context:gl,alpha:false,antialias:false});
 if(renderer.debug)renderer.debug.onShaderError=(gl,pg,vs,fs)=>{
   throw Error(gl.getShaderInfoLog(vs)+' '+gl.getShaderInfoLog(fs))
 };
 const scene=new THREE.Scene(), camera=new THREE.OrthographicCamera(-1,1,1,-1,0,5);
 // Draw just the snowy ground beneath the other models, without
 // processing the hidden tree's branches and bulbs on every frame.
 const groundData=new Float32Array(data.length);
 let offset=0;
 for(let i=0;i<data.length;i+=9)if(data[i+3]===5||data[i+3]===6){
   for(let k=0;k<9;k++)groundData[offset++]=data[i+k];
 }
 const snow=pointGeometry(groundData.subarray(0,offset),['position','spec','extra']);
 const geo=pointGeometry(data,['position','spec','extra']),count=data.length/9;
 const colors=palettes.map(p=>p.map(hex=>new THREE.Vector3(...hex.match(/\w\w/g).map(q=>parseInt(q,16)/255))));
 const accents=[0,1,2,3].map(t=>festivePalette(t).map(hex=>new THREE.Vector3(...hex.match(/\w\w/g).map(q=>parseInt(q,16)/255))));
 const uniforms={screen:{value:new THREE.Vector2()},tip:{value:new THREE.Vector2()},palette:{value:colors[0]}};
 for(let k of ['H','canopy','dpr','anim','turn','makeTree','ground','lightUp','bright','flash','density','fall','showTree','baseShift'])uniforms[k]={value:1};
 const material=new THREE.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,uniforms,depthWrite:false,depthTest:false,transparent:true,blending:THREE.AdditiveBlending});
 const pts=new THREE.Points(geo,material);pts.frustumCulled=false;scene.add(pts);
 const others=new Map();
 const controls={screen:uniforms.screen,dpr:uniforms.dpr,anim:uniforms.anim,bright:uniforms.bright,
    flash:uniforms.flash,fall:uniforms.fall,density:uniforms.density,unit:{value:1},assembly:{value:1},
    anchor:{value:new THREE.Vector2()},orbit:{value:new THREE.Vector2()},bob:{value:0},palette:{value:accents[0]},lightUp:uniforms.lightUp};
 function addCloud(kind){
   const g=pointGeometry(constellation(kind).data,['position','spec','extra','facingDir']);
   const mat=new THREE.ShaderMaterial({vertexShader:plateVertex,fragmentShader:fragment,uniforms:controls,depthWrite:false,depthTest:false,transparent:true,blending:THREE.AdditiveBlending});
   const cloud=new THREE.Points(g,mat);
   cloud.frustumCulled=false;cloud.renderOrder=1;
   scene.add(cloud);others.set(kind,cloud);
 }
 return {gpu:true,draw(s){
  let {w,h,dpr,cx,tip,H,anim,turn,makeTree,ground,lightUp,bright,flash,density,tone}=s;
  if(canvas.width!==Math.floor(w*dpr)||canvas.height!==Math.floor(h*dpr))renderer.setSize(w*dpr,h*dpr,false);
  pts.geometry=s.kind?snow:geo;
  pts.geometry.setDrawRange(0,Math.floor((s.kind?offset/9:count)*density));
  const obj={H,baseShift:s.baseShift,canopy:s.canopy,showTree:s.kind===0?1:0,fall:s.fall,dpr,anim,turn,makeTree,ground,lightUp,bright,flash,density};
  for(let k in obj)uniforms[k].value=obj[k];
  uniforms.screen.value.set(w,h);uniforms.tip.value.set(cx,tip);
  uniforms.palette.value=colors[tone];
  if(s.kind&&!others.has(s.kind))addCloud(s.kind);
  for(const [key,o] of others){
    o.visible=key===s.kind;
    if(!o.visible)continue;
    const {X,Y,U}=s.fit;
    controls.unit.value=U; controls.anchor.value.set(X,Y);controls.orbit.value.set(s.travel.c,s.travel.b);
    controls.palette.value=accents[tone];controls.bob.value=s.travel.dy;controls.assembly.value=s.makeTree;
    o.geometry.setDrawRange(0,Math.floor(o.geometry.attributes.position.count*density))
  }
  renderer.render(scene,camera)
 }};
}
// Same depth, color and projection on browsers without a working WebGL 2 context.
function fallback(canvas,data){
 let ctx=canvas.getContext('2d'), last=-1,cache,pc=-1;
 function atlas(tone){
  cache=[];
  for(let c of palettes[tone]){
   let a=document.createElement('canvas');a.width=a.height=48;
   let b=a.getContext('2d');let g=b.createRadialGradient(24,24,0,24,24,24);
   g.addColorStop(0,c);g.addColorStop(.3,c+'b0');g.addColorStop(1,c+'00');b.fillStyle=g;b.fillRect(0,0,48,48);cache.push(a)
  }
 }
 return {gpu:false,draw(s){
  const {w,h,dpr,cx,tip,H,anim,turn,makeTree,ground,lightUp,bright,flash,density,tone}=s;
  if(anim-last<.055&&anim>last&&canvas.width===Math.floor(w*dpr)&&canvas.height===Math.floor(h*dpr))return;
  last=anim;
  if(pc!==tone){atlas(tone);pc=tone}
  if(canvas.width!==Math.floor(w*dpr)||canvas.height!==Math.floor(h*dpr)){canvas.width=w*dpr;canvas.height=h*dpr}
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation='lighter';
  let lim=Math.min(.29,density*.56),run=data.length*lim;
  for(let i=0;i<run;i+=9){
   let x=data[i],y=data[i+1],z=data[i+2],k=data[i+3],c=data[i+4],v=data[i+5],d=data[i+6],u=data[i+7],p=data[i+8];
   let r=Math.sqrt(x*x+z*z),f=k===5||k===6;
   if(!f&&s.kind)continue;
   let j=f?ground:smooth(0,.32,makeTree*1.36-(1-y)*.95-u*.08);
   let a=f?turn*.27+anim*.017/(.6+r)+(1-ground)*3.4:turn+(1-j)*4+(k===7?anim*.036:0);
   let zz=x*Math.sin(a)+z*Math.cos(a),xx=x*Math.cos(a)-z*Math.sin(a);
   let xx1=cx+H*(f?1:s.canopy)*xx*(1+zz*.075)*(f?.22+.78*ground:1+(1-j)*(1.3+u));
   let yy=tip+H*mix(1+zz*.27,y+zz*(.128+.139*smooth(.05,1,y)),j);
   if(f)yy=tip+H+s.baseShift*H+(yy-tip-H)*(1-1.25*(s.canopy-1));
   if(yy>h||xx1<0||xx1>w)continue;
   if(!f&&s.fall>0){
     let k=smooth(0,.86,s.fall*1.44-.39*(1-y)-.14*u);
     xx1+=H*k*((u-.5)*1.03+.16*Math.sin(23*p+6*k));yy+=H*k*(.132+k*(.57+p*.61));v*=1-smooth(.25,1,k);
   }
   let q=.5+.5*Math.sin(anim*(1.35+u*3.3)+u*91+p*43),soft=k===4||k===6;
   if(f)v*=mix(.1,1,smooth(.08,.38,r))*mix(.1,1,smooth(-.3,.4,zz))*(.4+1.4*q**4)*(1-smooth(1.12,1.65,r));
   else v*=(.15+.85*smooth(-.81,.44,zz/(r+.001)))*(.38+.6*q+q**8)*(k>1&&k<5?lightUp:1);
   v*=ground*(.17+.83*j)*bright*(1+flash)*1.53*(soft?.65:1);
   if(v<.03)continue;
   let size=Math.max(1.15,d*H/410);
   ctx.globalAlpha=Math.min(1,v);
   if(d<2){ctx.fillStyle=palettes[tone][c];ctx.fillRect(xx1,yy,size*.8,size*.8)}
   else ctx.drawImage(cache[c],xx1-size/2,yy-size/2,size,size);
  }
  if(s.kind)paintFallback(ctx,s)
 }};
}
