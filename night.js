'use strict';
const $=id=>document.getElementById(id);
const sky=$('sky').getContext('2d'), air=$('air').getContext('2d');
const forest=makeForest($('particles'));
const defaults={tone:0,scale:1,xpos:0,ypos:0,spin:1,bright:1,snow:1,density:1};
const opt={...defaults};
const scene={anim:0,turn:0,yaw:0,makeTree:1,lightUp:1,ground:1,star:1,flash:0,zoom:1,t:100,fold:1,quality:forest.gpu?1:.55};
const {sin,cos,pow,PI}=Math;
const rand=rng(374631),rnd=(a,b)=>mix(a,b,rand());
const dust=Array.from({length:1150},()=>[rand(),rand(),rand(),rnd(.01,.04),rnd(0,TAU),rnd(.7,1.4)]);
const snowflakes=[
 [.068,.22,24],[.383,.02,13],[.83,.18,22],[.92,.68,17],[.464,.57,14],[.137,.83,17],[.052,.6,12],[.53,.105,12],[.743,.885,19],[.322,.738,10],[.965,.354,12],[.247,.11,9]
].map(([x,y,r])=>[x,y,r,rnd(0,PI),rnd(.013,.023)]);
const sparkles=Array.from({length:65},()=>[rnd(.12,.95),rand()*TAU,rand(),rand()]);
let blooms=[],pulse=-10,bgKey='',previous=0,frames=[],warm=0,drag=0;
function fadeColor(c,alpha){return c+Math.round(clamp(alpha)*255).toString(16).padStart(2,'0')}
function halo(c,x,y,r,col,level=1){
 const grad=c.createRadialGradient(x,y,0,x,y,r);
 grad.addColorStop(0,fadeColor(col,level));grad.addColorStop(.14,fadeColor(col,level*.57));grad.addColorStop(.42,fadeColor(col,level*.19));grad.addColorStop(1,col+'00');
 c.fillStyle=grad;c.fillRect(x-r,y-r,r*2,r*2)
}
function dot(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
function flare(c,x,y,r,col,alpha,angle=0){
 c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha*=alpha;
 halo(c,0,0,r,col,.58);
 c.fillStyle=col;
 for(let j=0;j<4;j++){
  let len=r*(j%2===0?1.1:.72);
  c.beginPath();c.moveTo(0,-len);c.quadraticCurveTo(r*.024,-r*.038,r*.26,0);
  c.lineTo(-r*.26,0);c.quadraticCurveTo(-r*.024,-r*.038,0,-len);c.fill();c.rotate(PI/2)
 }
 dot(c,0,0,r*.095,'#fffefa');c.restore()
}
function drawSky(s){
 const {w,h,dpr,cx,tip,H,tone}=s;
 let key=[w,h,dpr,tone,opt.scale,opt.xpos,opt.ypos].join('/');
 if(key===bgKey)return;bgKey=key;
 let c=sky,R=rng(394876);
 c.canvas.width=w*dpr;c.canvas.height=h*dpr;c.setTransform(dpr,0,0,dpr,0,0);
 c.fillStyle='#010309';c.fillRect(0,0,w,h);
 let sw=Math.min(w,h);
 halo(c,w*.44,h*.37,Math.max(w,h)*.8,'#111933',.34);
 halo(c,w*.05,h*.92,sw*.69,'#19304a',.23);
 halo(c,w*.99,h*.39,sw*.76,'#233451',.31);
 c.globalCompositeOperation='lighter';
 for(let i=0;i<490;i++){
  let x=R()*w,y=h*(.65-.31*x/w+(R()+R()-1)*.5),r=(.014+.12*R())*sw;
  halo(c,x,y,r,R()<.6?'#4e708c':'#c6ae7e',R()*.018)
 }
 for(let i=0;i<Math.min(w*h*.003,3800);i++){
  let x=R()*w,y=R()*h,u=R(),l=R();
  dot(c,x,y,.22+.84*u**3,fadeColor(R()>.52?'#fff2d4':'#d5e8ff',.12+l*.59))
 }
 for(let i=0;i<97;i++){
  let x=R()*w,y=R()*h,r=(.5+R()**2*3.5);
  halo(c,x,y,r*3.9,R()<.58?'#ffcf7b':'#aebfe7',R()*.33);
  dot(c,x,y,r*.49,fadeColor('#fff8dc',R()*.69+.13));
  if(i%8===0)flare(c,x,y,r*4,'#fff3ca',.7,.38)
 }
 c.save();c.translate(cx,tip+H);c.scale(1,.3);
 halo(c,0,0,1.7*H,palettes[tone][3],.053);c.restore();
 c.globalCompositeOperation='source-over'
}
function crystal(c,x,y,rad,phase,alpha,style){
 c.save();c.translate(x,y);c.rotate(phase);c.globalAlpha*=alpha;
 halo(c,0,0,rad*1.7,'#aacdff',.26);
 c.scale(rad,rad);c.strokeStyle='#e2efff';c.lineWidth=1/rad+.015;c.lineJoin='round';c.lineCap='round';
 for(let j=0;j<6;j++){
  c.beginPath();c.moveTo(0,0);c.lineTo(0,-1);
  for(let side of [1,-1]){
   for(let k=0;k<3;k++){
    let z=.42+.18*k,xx=.32-.07*k;
    c.moveTo(0,-z);c.lineTo(side*xx*.56,-z-xx*.27);c.lineTo(side*xx,-z-xx*.89);
    if(style&&k===0){c.moveTo(side*xx*.56,-z-xx*.27);c.lineTo(side*xx*.59,-z-xx*.6)}
   }
   c.moveTo(0,-.44);c.lineTo(side*.13,-.228);c.lineTo(side*.33,-.195)
  }
  c.stroke();dot(c,0,-1,.049,'#e1efff');c.rotate(TAU/6)
 }
 c.restore()
}
// Sample a five-pointed curve. Only the grains are drawn, never the curve.
function starAt(u){
 const i=Math.floor(u+.5),f=u-i;
 const vertex=k=>{
   const a=k*PI/5,r=k%2?.434:1.072;
   return [r*sin(a),-r*cos(a)]
 };
 const v=vertex(i),p=vertex(i-1),q=vertex(i+1),d=i%2?.145:.189;
 // Round the tip over a short quadratic arc, leaving the sides slender.
 const a=f<=-d?-f:f<d?(d-f)**2/(4*d):0;
 const b=f>=d?f:f>-d?(d+f)**2/(4*d):0;
 return [v[0]*(1-a-b)+p[0]*a+q[0]*b,v[1]*(1-a-b)+p[1]*a+q[1]*b]
}
const starColors=[
 ['#ffb64d','#ffda82','#fff1bc','#fffef7'],
 ['#ff993f','#ffca64','#ffe6a9','#ffffea'],
 ['#639dfc','#a7ddff','#d9f8ff','#fcffff'],
 ['#ff7561','#ffad94','#ffe2c5','#fffaf5']
];
// Keep the fine stardust stable from frame to frame. Supersample the small
// grains once and animate the brighter, individually timed sparks above them.
const starCloud=(()=>{
 const R=rng(951407),bell=()=>R()+R()+R()-1.5;
 const veil=document.createElement('canvas');
 veil.width=veil.height=256;
 const g=veil.getContext('2d');
 let color=-1;
 function texture(tone){
   if(color===tone)return veil;
   color=tone;
   const pick=rng(874120),noise=()=>pick()+pick()+pick()-1.5;
   const ink=starColors[tone];
   g.setTransform(96,0,0,96,128,128);
   g.clearRect(-2,-2,4,4);g.globalCompositeOperation='lighter';
   for(let i=0;i<1870;i++){
     const edge=i<890,spoke=i>=1550;
     const [x,y]=starAt(spoke?2*(i%5):10*pick());
     const z=edge?1:spoke?pick():Math.sqrt(pick());
     const f=edge?.032+.087*pick()**3:spoke?.046+.10*(1-z):.049;
     const X=x*z+noise()*f,Y=y*z+noise()*f;
     const size=.008+.015*pick()**1.65;
     if(i%4===0)halo(g,X,Y,.088,ink[0],edge?.064:.031);
     dot(g,X,Y,size,fadeColor(ink[pick()<.45?1:pick()<.74?2:3],
       (edge?.88:spoke?.62:.69)*(.34+.66*pick())))
   }
   return veil
 }
 const shimmer=Array.from({length:244},(_,i)=>{
   const u=R()*10,[x,y]=starAt(u),z=i<153?1:Math.sqrt(R());
   return {x:x*z+bell()*.052,y:y*z+bell()*.052,u,phase:TAU*R(),
     rate:1.48+R()*3.27,size:.011+.026*R()**2,col:i%4?3:1}
 });
 const drift=Array.from({length:115},(_,i)=>{
   const [x,y]=starAt(2*(i%5)+bell()*.85);
   return {x,y,seed:R(),speed:.24+.28*R(),a:bell(),b:bell(),mag:R()}
 });
 const thread=Array.from({length:147},()=>({
   a:bell(),b:bell(),seed:R(),speed:.27+.39*R(),size:.009+.015*R(),hot:R()<.4
 }));
 return {texture,shimmer,drift,thread}
})();
function topper(c,s){
 const {cx:x,tip,H,anim:t,star,flash,tone}=s;
 const y=tip-H*.043,breath=.5+.5*sin(t*1.67);
 const r=H*.0455*(.99+.02*breath+.021*flash);
 const hit=$('treeStar');
 hit.style.left=x+'px';hit.style.top=y+'px';hit.style.visibility=star>.48?'visible':'hidden';
 if(star<.001)return;
 const [amber,gold,cream,white]=starColors[tone];
 const power=clamp(.75+.25*s.bright,.75,1.15);
 const gather=(1-star)**2;
 // Feed the last turn of the tree's ribbon into the star. As the tree
 // rotates, this little stream of gold follows the tip of the helix.
 c.save();c.translate(x,y);c.scale(r,r);c.globalCompositeOperation='lighter';
 const phase=s.turn-1.5;
 for(const p of starCloud.thread){
   const h=(p.seed+t*p.speed)%1;
   const angle=phase-1.86*h;
   const width=.46*(1-h)*s.canopy;
   const X=cos(angle)*width+p.a*(.09+.14*h);
   const Y=1.36-h*1.05+.128*width*sin(angle)+p.b*.094;
   const light=(.5+.5*sin(p.seed*64+t*3.52))**3;
   c.globalAlpha=clamp(star*power*(.19+.68*light)*sin(h*PI)**.48);
   dot(c,X,Y,Math.max(.38/r,p.size),p.hot?white:gold)
 }
 c.restore();
 c.save();c.translate(x,y+r*.047*sin(t*1.33));c.rotate(-.034+.079*sin(t*.85));c.scale(r,r);
 c.globalCompositeOperation='lighter';
 c.globalAlpha=clamp(star*power);
 halo(c,0,0,3.65,amber,.31+.075*breath+.27*flash);
 halo(c,0,0,1.36,gold,.245+.07*breath);
 c.save();c.scale(1+gather,1+gather);c.rotate(-.72*gather);
 c.globalAlpha=clamp(star**2*power*(.91+.09*breath));
 c.imageSmoothingQuality='high';
 c.drawImage(starCloud.texture(tone),-4/3,-4/3,8/3,8/3);
 c.restore();
 // Successive tips brighten and release motes into the surrounding sky.
 const sweep=t*1.58+.17*sin(t*1.31);
 for(let i=0;i<5;i++){
   const [u,v]=starAt(2*i);
   const k=(.5+.5*cos((sweep-2*i)*PI/5))**16;
   halo(c,u*.82,v*.82,.75,amber,.19+.32*k);
   c.save();c.rotate(TAU*i/5);c.scale(.077,1);
   halo(c,0,-.946,.56+.41*k,gold,.12+.31*k);c.restore();
   halo(c,u*.98,v*.98,.27,cream,.18+.58*k);
   if(k>.12)flare(c,u*.96,v*.96,.13+.33*k,white,k,.19)
 }
 for(const p of starCloud.shimmer){
   const blink=(.5+.5*sin(p.phase+p.rate*t))**5;
   const wave=(.5+.5*cos((sweep-p.u)*PI/5))**10;
   const off=.019+.91*gather;
   const X=p.x*(1+gather)+off*cos(t+p.phase),Y=p.y*(1+gather)+off*sin(1.21*t+p.phase);
   c.globalAlpha=clamp(star*power*(.18+.77*blink+.49*wave));
   dot(c,X,Y,Math.max(.39/r,p.size)*(.84+.48*blink),starColors[tone][p.col]);
   if(blink>.84&&p.size>.023)halo(c,X,Y,.157,cream,.55*blink)
 }
 for(const p of starCloud.drift){
   const h=(p.seed+t*p.speed)%1;
   const tail=h*(.65+1.18*p.mag);
   const X=p.x*(1+.41*tail)+tail*p.a+.086*sin(p.seed*46+t*1.35);
   const Y=p.y*(1+.41*tail)+tail*p.b+.39*h*h;
   const glint=(.5+.5*sin(p.seed*83+t*3.2))**3;
   c.globalAlpha=clamp(star*sin(h*PI)**.7*(.33+.80*glint));
   dot(c,X,Y,Math.max(.39/r,.014+.019*p.mag),glint>.36?white:gold);
   if(glint>.81&&p.mag>.77)halo(c,X,Y,.13,gold,.52)
 }
 // The pin of light in the middle pulses independently of the five tips.
 c.globalAlpha=clamp(star*power);
 halo(c,0,0,.51,cream,.47+.2*breath);
 flare(c,0,0,.31+.16*breath+.46*flash,white,.9,.1);
 c.restore()
}
function makeBurst(x,y,big=false){
 if(big)pulse=scene.anim;
 let n=big?86:45;
 blooms.push({x,y,t:scene.anim,big,parts:Array.from({length:n},()=>[rand()*TAU,rnd(.09,1),rnd(.5,2),rand()])});
 if(blooms.length>6)blooms.shift();
}
function drawAir(s){
 const {w,h,H,tip,cx,dpr,turn,anim:t,tone,makeTree,lightUp,flash}=s,c=air;
 let D=Math.min(1.65,dpr),sw=Math.min(w,h);
 if(c.canvas.width!==Math.floor(w*D)||c.canvas.height!==Math.floor(h*D)){c.canvas.width=w*D;c.canvas.height=h*D}
 c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,w,h);c.globalCompositeOperation='lighter';
 let color=palettes[tone];
 if(!s.kind&&s.t>.04&&s.t<5.25){
  // A single light falls into the dust, sweeps round the branches and becomes the star.
  const seedAt=sec=>{
    const wisp=smooth(.04,1.21,sec),rise=smooth(1.21,5.13,sec);
    const phi=rise*2.65*TAU+1.2;
    const a=H*(1-rise)*.408;
    const x=mix(cx-H*.33,cx+cos(1.2)*H*.408,wisp)+.094*H*sin(wisp*TAU);
    const y=mix(-H*.08,tip+H*1.088,wisp);
    return sec<1.21?[cx+(x-cx)*s.canopy,y]:[cx+s.canopy*a*cos(phi),tip+H*(1-1.043*rise)+a*sin(phi)*.23];
  };
  c.save();
  const elapsed=s.t,shine=smooth(.04,.38,elapsed)*(1-smooth(4.8,5.25,elapsed));
  const [x,y]=seedAt(elapsed);
  for(let k=0;k<133;k++){
   let f=k/133,[sx,sy]=seedAt(elapsed-f*.34);
   c.globalAlpha=shine*(1-f)*(.3+.7*sin(k*172.9)**2);
   dot(c,sx+sin(k*156.1+t)*f*H*.037,sy+cos(k*93.8-t)*f*H*.039,(1-f*.88)*1.72,color[3])
  }
  c.globalAlpha=shine;
  halo(c,x,y,.1*H,color[3],.58);flare(c,x,y,.047*H,color[4],1,t*.59);
  c.restore()
 }
 if(!s.kind&&makeTree>.06){
  c.save();c.globalAlpha=makeTree*(1-smooth(.01,.55,s.fall));
  c.save();c.translate(cx,tip+H*.59);c.scale(.51*s.canopy,1);
  halo(c,0,0,H*.67,color[0],.22*lightUp);
  c.restore();
  for(let [y,a,u,v] of sparkles){
   let p=a+turn, z=sin(p),r=.015+.335*y, q=pow(.5+.5*cos(t*(1+v*2.3)+u*123),6);
   if(z<0||q<.015)continue;
   let x=cx+H*s.canopy*r*cos(p)*(1+z*r*.075),yy=tip+H*(y+z*r*(.128+.139*smooth(.05,1,y)));
   flare(c,x,yy,(.012+.038*v)*H,color[v>.65?4:3],q*lightUp*(.65+.35*z),.1+u*.7)
  }
  c.restore()
 }
 if(!s.kind)topper(c,s);
 else {
   $('treeStar').style.visibility='hidden';
   paintLight(c,s,s.kind,s.makeTree,s.fall,s.fit,s.travel)
 }
 if(s.kind&&s.t>.01&&s.t<5.3)guideLight(c,s);
 fallDust(c,s);
 let f=clamp(sw/790,.58,1.3), intensity=opt.snow;
 let nn=Math.min(dust.length,Math.floor((180+w*h*.00048)*intensity));
 for(let i=0;i<nn;i++){
  let [a,b,u,v,o,l]=dust[i];
  let y=((b+t*(v*.49+.053*u**8)*.91)%1.09-.045)*h;
  let x=a*w+sin(o+t*.53)*18+sin(t*.27+o*15)*12;
  let z=(.44+.76*u+u**8*2.6)*f, al=.53+.31*sin(o*9+t*l);
  c.globalAlpha=al;
  if(i%15===1)flare(c,x,y,z*4,'#ffecbc',.87,o);
  else if(u>.92){
    halo(c,x,y,z*3.6,i%3?'#dfefff':'#ffe3a4',.27);dot(c,x,y,z*.7,i%3?'#e2f3ff6e':'#ffe69b66')
  }else{
   if(i%8===0)halo(c,x,y,z*4,'#ffce73',.44);
   dot(c,x,y,z,i%3?'#e9f2ff':'#ffe8b5')
  }
 }
 c.globalAlpha=1;
 if(intensity>0)for(let i=0;i<snowflakes.length;i++){
  let [a,b,r,o,v]=snowflakes[i], y=((b+t*v)%1.14-.065)*h,x=w*a+19*sin(t*.44+o*6);
  let far=1-.93*Math.exp(-Math.pow((x-w*(w>h?.27:.5))/(w*.24),2)-Math.pow((y-h*(w>h?.48:.23))/(h*.265),2));
  crystal(c,x,y,r*f,o+t*(.12+i*.008),far*Math.min(1,intensity)*(.44+.17*cos(o+t*.69)),i%2)
 }
 c.globalAlpha=1;
 let mt=s.t<60?(s.t<27?s.t-18.45:s.t-38.3):(t+11)%29-25;
 if(mt>0&&mt<2.6){
   let x=w*(.85-.34*mt),y=h*(.06+mt*.18);c.save();c.globalAlpha=Math.sin(mt*PI/2.6);
   let g=c.createLinearGradient(x,y,x+w*.25,y-h*.132);
   g.addColorStop(0,'#fff6df');g.addColorStop(1,'#ffd49900');c.strokeStyle=g;c.lineWidth=1.6;c.beginPath();c.moveTo(x,y);c.lineTo(x+w*.25,y-h*.132);c.stroke();flare(c,x,y,15,'#fff6e5',1,.3);c.restore()
 }
 blooms=blooms.filter(b=>t-b.t<2.4);
 for(let b of blooms){
   let elapsed=t-b.t;
   for(let [a,v,d,u] of b.parts){
    let k=elapsed/(1.05+u*1.32);if(k>1)continue;
    let rad=(1-(1-k)**3)*v*(b.big?H*.61:sw*.185),x=b.x+rad*cos(a),y=b.y+rad*sin(a)+k*k*H*.184;
    c.globalAlpha=1-k;
    if(u>.82)flare(c,x,y,d*6,color[4],1,a);else dot(c,x,y,d,color[3])
   }
 }
 c.globalAlpha=1;
}
function layoutScene(){
 const w=document.body.clientWidth,h=document.body.clientHeight,portrait=w<=h;
 // Large, wide screens have room to grow both the canopy and the base.
 const wide=smooth(1.31,1.77,w/h)*smooth(880,1180,w);
 Object.assign(scene,{w,h,portrait,wide,canopy:1+.20*wide});
 const title=$('titleGroup'),pb=$('play');
 title.style.scale='';title.style.transformOrigin='center';
 title.style.transform='translate(-50%,-50%)';
 let fit=1;
 if(portrait){
   let max=h*.31;fit=clamp(max/title.offsetHeight,.55,1);
   let start=Math.max($('head').getBoundingClientRect().bottom+14,h*.101);
   let H=title.offsetHeight*fit;
   title.style.top=(Math.max(h*.213,start+H*.5))+'px';
   title.style.transform='translate(-50%,-50%) scale('+fit+')';
   let bottom=title.getBoundingClientRect().bottom;
   let end=h*(document.body.classList.contains('cover')?.819:.868);
   let top=Math.max(h*.369,bottom+h*.074);
   scene.h0=Math.min(end-top,w*1.21);
   scene.top0=top+(end-top-scene.h0)*.47;
   title.style.setProperty('--playTop',((h*.887-parseFloat(title.style.top))/fit+title.offsetHeight*.5-pb.offsetHeight/2)+'px');
 } else {
   fit=clamp((h*.736)/title.offsetHeight,.47,1);
   title.style.top='';title.style.transform='translate(-50%,-50%) scale('+fit+')';
   scene.h0=Math.min((.592+.13*wide)*h,.485*w);
   scene.top0=.5*h-scene.h0*.5
 }
 bgKey='';
}
function renderFrame(now){
 requestAnimationFrame(renderFrame);
 if(!scene.w||!scene.h||!(scene.h0>0))return;
 let s=scene;const dt=Math.min(.09,(now-previous)*.001||.016);
 if(previous&&now-previous<14.75){return}
 if(previous&&warm++>15)frames.push(Math.min(now-previous,160));
 if(frames.length>=42){
  const ms=frames.reduce((a,b)=>a+b)/frames.length;frames=[];
  if(ms>37&&s.quality>.54)s.quality-=.16;else if(ms<20&&s.quality<.97&&forest.gpu)s.quality+=.045;
 }
 previous=now;
 const {w,h,portrait}=s;
 s.anim+=dt;
 const speed=(!touch&&!calm.matches?opt.spin:0);
 s.turn+=dt*.102*speed+drag;
 // Let the sleigh linger in profile, then turn a little faster end-on.
 const rate=s.kind===1?-.097:.075+.43*Math.sin(s.yaw-.26)**4;
 s.yaw+=dt*rate*speed+drag;drag=0;
 storyFrame(now,s);
 s.dpr=Math.min(devicePixelRatio||1,Math.max(1,Math.floor(4*Math.sqrt(3600000/(w*h)))/4),2)*(.48+.52*s.quality);
 s.dpr=Math.max(1,Math.round(s.dpr*10)/10);
 s.cx=w*((portrait?.5:.682)+opt.xpos);
 s.H=s.h0*opt.scale*s.zoom;
 s.tip=s.top0+(s.h0-s.H)*.46+opt.ypos*h;
 s.tone=opt.tone;s.density=clamp(s.quality*opt.density,.24,1);
 s.bright=opt.bright;s.flash=0.82*Math.exp(-Math.max(0,s.anim-pulse)*1.9);
 s.fit=stageFit(s);s.travel=getTravel(s);
 const shift=(s.fit.Y+s.fit.U*(s.kind===1?735:772)-s.tip-s.H)/s.H;
 s.baseShift=s.kind?shift*(s.cross<=0?1:(1-smooth(.1,.46,s.cross)+smooth(.46,.96,s.cross))):0;
 drawSky(s);forest.draw(s);drawAir(s);
}
