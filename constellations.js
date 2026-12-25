'use strict';
const scenes=['tree','cabin','sleigh'],sceneNames=['Christmas tree','Snowy cabin','Reindeer sleigh'];
const plates=new Map();
// Keep the original tree colors intact. Accents stay recognizable through
// all four color themes, with a restrained range of evergreen and winter blue.
function festivePalette(tone){
 const shades=palettes[tone].slice();
 const extra=[
   ['#a7293d','#f9536b','#30c68c','#77c9ff','#ac805b'],
   ['#ac303e','#ff686b','#76b876','#8ebdd6','#c28d5b'],
   ['#9e3655','#ed7b97','#49bbac','#70c5ff','#997e8e'],
   ['#a53250','#ff698c','#49b89f','#a0c6ff','#bc847a']
 ];
 return shades.concat(extra[tone]);
}
// Positions and surface normals in a shared miniature world. Local +z faces
// the viewer. Colors index the same tree palette plus the festive accents.
function constellation(which){
 if(plates.has(which))return plates.get(which);
 const R=rng(2963+which*145),noise=()=>R()+R()+R()-1.5;
 const sin=Math.sin,cos=Math.cos,pi=Math.PI;
 const dark=0,green=1,mint=2,gold=3,cream=4,amber=5,rose=6,ice=7,berry=8,ruby=9,jade=10,blue=11,wood=12;
 const lights=[];
 let rows=new Float32Array(276000*12),end=0,flying=0;
 const paint=c=>Array.isArray(c)?c[Math.floor(R()*c.length)]:c;
 function point(x,y,z,col,power,size=1.47+R()**2*2.68,style=0,normal=null,u=R(),p=R()){
   if(end>=rows.length){const next=new Float32Array(rows.length*2);next.set(rows);rows=next}
   rows[end++]=x;rows[end++]=y;rows[end++]=z;
   rows[end++]=style+8*flying;rows[end++]=paint(col);rows[end++]=power;
   rows[end++]=size;rows[end++]=u;rows[end++]=p;
   rows[end++]=normal?normal[0]:0;rows[end++]=normal?normal[1]:0;rows[end++]=normal?normal[2]:0;
 }
 const lerp=(a,b,f)=>[mix(a[0],b[0],f),mix(a[1],b[1],f),mix(a[2],b[2],f)];
 const len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
 const wire=[cream,cream,gold,gold,mint],fir=[dark,dark,green,jade,jade,green],frost=[ice,blue,blue,cream,ice];
 function lamp(p,r=1,col=cream,n=null,star=false){
   const u=R(),v=R();
   point(...p,col,1.32,r*7,2,n,u,v);
   point(...p,col,.49,32*r,3,n,u,v);
   if(r>1)point(...p,col,.12,70*r,3,n,u,v);
   if(star)lights.push({p,r,col,n,v,flying});
 }
 function thread(a,b,col=wire,spread=3,gain=.76,rate=1,n=null,style=1){
   let count=Math.ceil(len(a,b)*rate);
   for(let i=0;i<count;i++){
     const f=R(),d=spread*(R()<.07?3.3:1);
     point(mix(a[0],b[0],f)+noise()*d,mix(a[1],b[1],f)+noise()*d,mix(a[2],b[2],f)+noise()*d,col,gain*(.36+.77*R()),undefined,style,n,R(),f);
   }
 }
 function chain(points,...args){for(let i=1;i<points.length;i++)thread(points[i-1],points[i],...args)}
 function arc(fn,steps,...args){
   let a=fn(0);
   for(let i=1;i<=steps;i++){const b=fn(i/steps);thread(a,b,...args);a=b}
 }
 function lightString(fn,count,n=null,colors=[cream,gold,ruby,cream,jade,blue,gold]){
   arc(fn,24,wire,2,.76,1,n);
   for(let i=0;i<=count;i++){
     lamp(fn(i/count),.64+R()*.65,colors[i%colors.length],n,i%5===1)
   }
 }
 function surface(count,fn,col,intensity,n=null,spread=3){
   for(let i=0;i<count;i++){
     const u=R(),v=R(),p=fn(u,v);
     if(!p)continue;
     const d=spread*(R()<.056?5:1);
     point(p[0]+noise()*d,p[1]+noise()*d,p[2]+noise()*d,col,intensity*(.32+.8*R()),undefined,0,n)
   }
 }
 function sphere(p,rx,ry,rz,col,intensity,count,angle=0,fn=null){
   const a=cos(angle),b=sin(angle);
   for(let i=0;i<count;i++){
     let t=R()*TAU,v=2*R()-1,d=Math.sqrt(1-v*v),x=d*cos(t),z=d*sin(t),f=.985+noise()*.047;
     const n=[x*a-v*b,x*b+v*a,z];
     point(p[0]+(rx*x*a-ry*v*b)*f,p[1]+(rx*x*b+ry*v*a)*f,p[2]+rz*z*f,fn?fn(x,v,z):col,intensity*(.43+.7*R()),undefined,0,n)
   }
 }
 function pine(x,y,z,h,r){
   for(let j=0;j<12;j++){
     const f=(j+1)/12,hj=y-h*(1-.93*f),rad=r*f**.86;
     for(let i=0;i<14;i++){
       const a=TAU*(i+R())/14,rr=rad*(.72+.31*R()),d=noise()*h*.03;
       for(let k=0;k<12+24*f;k++){
         const t=Math.sqrt(R()),l=rr*t,p=a+noise()*.32;
         const yy=hj+d-(1-t)*(h*.099+rad*.33)+noise()*14;
         point(x+l*cos(p),yy,z+l*sin(p),R()<.12?frost:fir,.09+.40*R()*t)
       }
       if(i%4===0)lamp([x+rr*cos(a),hj+d,z+rr*sin(a)],.57+.45*R(),[ruby,gold,jade,cream,blue,gold][(j+i)%6],null,j%5===2&&i===4)
     }
   }
   arc(t=>[x+r*t*cos(20*t),y-h+(h*.92)*t,z+r*t*sin(20*t)],90,wire,5,.6,.8);
 }
 function house(){
   const logs=[wood,wood,wood,amber,dark], trim=[gold,cream,jade,cream];
   const peak=189,floor=722,lip=462,front=177,width=211;
   pine(-339,728,34,438,87);pine(299,736,28,310,78);
   pine(-178,729,-286,262,70);pine(287,725,226,227,60);
   // Each wall has its own local coordinates, including the glazing and trim.
   for(let j=0;j<4;j++){
     const a=j*pi*.5,side=j%2,n=[sin(a),0,cos(a)],w=side?front:width;
     const P=(x,y,off=0)=>[(side?width+off:front+off)*n[0]+x*n[2],y,(side?width+off:front+off)*n[2]-x*n[0]];
     function line(x,y,X,Y,col=trim,d=3,l=.8,rate=1){thread(P(x,y),P(X,Y),col,d,l,rate,n)}
     for(let i=0;i<26;i++){
        const y=floor-21.3*i;
        const e=y>=lip?w:side?0:w*(y-peak)/(lip-peak);
        if(e<4)continue;
        line(-e,y,e,y,logs,11,.28,1.8);
        line(-e,y-5,e,y-5,logs,2,.42,.99);
     }
     line(-w,lip,-w,floor,[jade,green,wood],4,.71,1.4);line(-w,floor,w,floor,frost,7,.86,1.6);
     const win=(x,y,size,h)=>{
       surface(size*h*.29,(u,v)=>Math.abs(u-.5)<.046||Math.abs(v-.52)<.04?null:P(x+(u-.5)*size,y+(v-.5)*h,7),[amber,gold,gold,cream],.90,n,2);
       const u=x-size/2,v=y-h/2;
       chain([P(u,v),P(u+size,v),P(u+size,v+h),P(u,v+h),P(u,v)],[gold,cream,wood],3,.91,1.5,n);
       // Evergreen shutters and snowy window boxes frame the amber light.
       for(const side of [-1,1]){
         const cx=x+side*(size*.5+13);
         surface(720,(u,v)=>P(cx+(u-.5)*19,y+(v-.5)*h*.9,8),[dark,dark,jade],.37,n,2);
         line(cx-11,y-h*.44,cx-11,y+h*.44,[dark,jade],3,.68,1);
         line(cx+11,y-h*.44,cx+11,y+h*.44,[dark,jade],3,.68,1);
       }
       line(u,v+h+13,u+size,v+h+13,[jade,jade,green],10,.76,2);
       for(let f=0;f<4;f++)lamp(P(u+size*(f+.5)/4,v+h+13,16),.62,f%3===0?ruby:gold,n,false);
       line(u-6,v+h+5,u+size+6,v+h+5,frost,5,1,1.6);
       for(let k=0;k<3;k++)point(...P(x,y,9),gold,.42,152,3,n);
       lamp(P(x+size*.24,y+h*.2,9),1.6,cream,n,true)
     };
     for(const sign of [-1,1])win(sign*(side?82:127),604,side?78:76,99);
     if(!side){
       surface(3000,(u,v)=>P(89*(u-.5),570+151*v,4),[wood,wood,wood],.34,n);
       line(-45,floor,-45,566,[wood,gold],4,.71);line(45,floor,45,566,[wood,gold],4,.71);
       arc(t=>P(-45*cos(t*pi),566-43*sin(t*pi)),24,[wood,gold],4,.80,1.6,n);
       arc(t=>P(27*cos(t*TAU),593+27*sin(t*TAU),8),32,[green,jade,jade,mint],12,.93,4,n);
       for(let k=0;k<9;k++){
         const t=k*TAU/9;
         sphere(P(27*cos(t),593+27*sin(t),12),5,5,5,[berry,ruby],.86,75)
       }
       // A soft velvet bow made of crimson particles across the wreath.
       for(const side of [-1,1])arc(t=>P(side*23*sin(t*pi),568-9*sin(TAU*t),13),18,[berry,ruby],7,.96,3,n);
       lamp(P(2,567,15),1.15,ruby,n,true);lamp(P(28,657,6),1.08,gold,n);
       const round=t=>P(47*cos(t*TAU),373+47*sin(t*TAU),6);
       arc(round,44,trim,3,1.12,1.8,n);
       surface(1900,(u,v)=>{let x=(u-.5)*86,y=(v-.5)*86;return x*x+y*y>1760||Math.abs(x)<4||Math.abs(y)<4?null:P(x,373+y,7)},[gold,gold,cream],.82,n);
       point(...P(0,373,8),amber,.68,185,3,n);
       lamp(P(0,373,8),1.5,cream,n,true);
       for(let k=0;k<3;k++){
          thread(P(-61-k*13,711+7*k,20*k),P(61+k*13,711+7*k,20*k),frost,6,.88,1.45,n)
       }
     }
     const garland=t=>P((2*t-1)*w,466+33*Math.abs(sin(t*pi*2)),13);
     arc(garland,38,[dark,jade,green,jade],9,.54,3.2,n);
     lightString(garland,17,n,[cream,ruby,gold,jade,cream,gold,blue]);
     for(let k=0;k<5;k++){
       const pos=garland((k+.5)/5);
       sphere(pos,7.8,7.8,7.8,k%2?[ruby,berry,rose]:[jade,gold,cream],.86,138)
     }
   }
   // Two roof planes carry snowy ridges with gaps where dark pine shows through.
   for(const sign of [-1,1]){
     const N=[.78*sign,-.626,0];
     const roof=(u,v)=>[sign*254*u,peak+303*u,446*(v-.5)];
     surface(15600,(u,v)=>roof(u,v),[dark,blue,blue,ice],.30,N,6);
     surface(16000,(u,v)=>u<.12+.13*v+.054*sin(16*v)||u>.86+.046*sin(34*v)||v<.048||v>.948?roof(u,v):null,frost,.98,N,9);
     for(let j=0;j<=11;j++)thread(roof(j/11,0),roof(j/11,1),j===0||j===11?frost:[blue,dark,ice],5,j===0||j===11?.86:.37,1.36,N);
     for(let j=0;j<=1;j++){
       const n=[0,0,j?1:-1];
       thread(roof(0,j),roof(1,j),frost,10,1.06,3.7,n);
       lightString(t=>[sign*254*t,peak+21+303*t,446*(j-.5)],16,n);
     }
     lightString(t=>[sign*254,507+10*sin(t*pi),446*(t-.5)],21,N);
   }
   for(let j=0;j<4;j++){
     const a=j*pi/2,n=[sin(a),0,cos(a)];
     const P=(t,y)=>[120+34*n[0]+(t-.5)*68*n[2],y,-91+34*n[2]-(t-.5)*68*n[0]];
     surface(1700,(u,v)=>P(u,126+v*181),[wood,wood,wood,ice],.36,n);
     thread(P(0,129),P(1,129),frost,10,1.12,3,n);
     thread(P(0,129),P(0,287),wire,3,.68,1,n);
     for(let k=0;k<8;k++)thread(P(0,145+19*k),P(1,145+19*k),[wood,wood,ice],2,.36,.61,n);
   }
   for(let i=0;i<1450;i++)point(120+noise()*39,124,-91+noise()*34,i%3?ice:gold,.48,1+R()*2.9,5);
   for(let i=0;i<3200;i++){
     const r=R(),a=R()*TAU;
     point((269+r*94)*cos(a),722+noise()*19,(208+r*88)*sin(a),frost,.12+.56*R())
   }
 }
 // Wrapped boxes. The ribbons and loops follow the local orientation of each lid.
 function box(x,y,z,w,h,yaw,shade,depth=.81,wrap=0){
   const c=cos(yaw),d=sin(yaw);
   const P=(a,b,k)=>[x+w*(c*a-d*k*depth),y+h*b,z+w*(c*k*depth+d*a)];
   const trim=shade===gold?[dark,jade,green]:shade===blue?[cream,ice]:[cream,cream,gold];
   const paper=shade===gold?[gold,amber,wood]:shade===jade?[jade,green,jade]:shade===blue?[blue,blue,ice]:[shade,shade,ruby];
   for(let j=0;j<4;j++){
     const a=j*pi*.5,dx=sin(a),dz=cos(a);
     const side=(t,v)=>P(dx*.5+t*dz,-v,dz*.5-t*dx);
     const n=[dx*c-dz*d,0,dz*c+dx*d];
     surface(w*h*.17,(u,v)=>side(u-.5,v),paper,.62,n,3);
     // The lid overlaps the package, with clean metallic corners and ribbon.
     surface(w*5,(u,v)=>side(u-.5,.84+.16*v),paper,.77,n,2);
     for(const v of [0,.84,1])thread(side(-.5,v),side(.5,v),trim,1.8,.78,.69,n);
     thread(side(-.5,0),side(-.5,1),trim,2,.82,.83,n);
     thread(side(0,0),side(0,1),trim,w*.13,1.04,2.32,n);
     // A few parcels have tiny repeating stars printed across the paper.
     if(wrap===1){
       for(let k=0;k<3;k++)for(let l=0;l<3;l++){
         const u=(k-1)*.29+(l%2)*.05,v=.18+.265*l;
         const r=.032*Math.min(w,h),pt=side(u,v);
         thread([pt[0]-r*dz*c,pt[1],pt[2]-r*dz*d],[pt[0]+r*dz*c,pt[1],pt[2]+r*dz*d],trim,1,.75,.74,n);
         thread([pt[0],pt[1]-r,pt[2]],[pt[0],pt[1]+r,pt[2]],trim,1,.75,.74,n)
       }
     }
   }
   surface(w*w*depth*.20,(u,v)=>P(u-.5,-1,v-.5),paper,.57,[0,-1,0],2);
   for(const sign of [-1,1]){
     arc(t=>P(sign*.41*sin(pi*t),-1-.24*sin(pi*t)+.051*sin(TAU*t),.13*sin(TAU*t)),24,trim,3,.99,1.3);
     thread(P(0,-1,0),P(sign*.5,-1,0),trim,7,.89,1.2,[0,-1,0]);
     thread(P(0,-1,0),P(0,-1,sign*.5),trim,7,.89,1.2,[0,-1,0])
   }
   lamp(P(0,-1.06,0),.78+.27*R(),trim[0],null,R()<.29)
 }
 function reindeer(){
   const hide=[gold,cream,cream,wood,mint],brass=[gold,cream,gold],fur=[gold,gold,wood,cream,amber];
   // Tapering tubes along a jointed centreline, with a circular cross section.
   function limb(path,col,power=.94,rate=.36){
     for(let j=1;j<path.length;j++){
       const a=path[j-1],b=path[j],delta=len(a,b),nx=-(b[1]-a[1])/delta,ny=(b[0]-a[0])/delta;
       const count=delta*(1.26+(a[3]+b[3])*rate*1.68);
       for(let i=0;i<count;i++){
         const t=R(),r=mix(a[3],b[3],t)+noise()*2.6,angle=R()*TAU;
         const x=r*cos(angle),z=r*sin(angle);
         point(mix(a[0],b[0],t)+nx*x,mix(a[1],b[1],t)+ny*x,mix(a[2],b[2],t)+z,col,(.38+.75*R())*power,undefined,0,[nx*cos(angle),ny*cos(angle),sin(angle)])
       }
     }
   }
   sphere([132,358,0],130,57,56,fur,.66,15800,-.106,(x,y)=>y>.56?frost:fur);
   sphere([223,314,0],102,44,44,fur,.72,9400,-.92,(x,y)=>y>.53?frost:fur);
   sphere([245,323,0],27,59,31,cream,.48,1900,.58);
   sphere([27,343,0],42,14,14,cream,.72,1380,.58);
   for(const side of [-1,1]){
     const k=side===1;
     const hip=[54,365,side*32,28],knee=k?[3,426,37,14]:[55,448,-38,15],ankle=k?[-46,451,48,9]:[44,487,-45,10],toe=k?[-112,405,49,6]:[-9,548,-47,6];
     sphere(hip,52,53,28,fur,.63,3150);
     limb([hip,knee,ankle,toe],fur);
     chain([knee,ankle,toe],wire,3,1.16,2.2);
     limb([toe,[toe[0]-17,toe[1]+(k?-10:12),toe[2],11]],cream,.87);
     const arm=k?[[214,348,32,22],[272,358,39,14],[363,327,46,11],[408,371,50,7]]:[[205,357,-33,24],[263,392,-36,13],[317,403,-48,10],[358,463,-48,6]];
     limb(arm,hide);chain(arm.slice(1),wire,3.5,1.12,2);
     const hoof=arm[3];limb([hoof,[hoof[0]+14,hoof[1]+16,hoof[2],10]],cream,.98);
     // swept ear
     sphere([263,188,side*25],39,12,12,hide,.61,880,.51);
   }
   sphere([308,207,0],53,44,37,fur,.72,6230,-.15);
   sphere([358,224,0],48,22,26,hide,.68,3100,-.065,(x,y)=>y>.35?cream:hide);
   sphere([401,218,0],12,12,14,ruby,1,501);
   lamp([403,217,0],1.53,ruby,null,true);
   for(const sign of [-1,1]){
     const n=[.2,0,sign*.98];
     lamp([326,199,sign*36],1.05,ice,n,true);
     // Two asymmetric antler racks, opening out from the brow in depth.
     const A=(x,y,d,r)=>[x+sign*(y-170)*.26,y,sign*d,r];
     const rack=[
       [A(290,182,17,7),A(279,151,38,6),A(250,131,59,5),A(199,108,89,4),A(172,84,106,3),A(157,48,110,1)],
       [A(200,108,88,4),A(165,103,95,3),A(133,84,112,1)],
       [A(214,115,80,4),A(207,88,91,3),A(209,56,84,1)],
       [A(251,132,60,4),A(240,92,61,2),A(245,71,68,1)],
       [A(278,151,38,5),A(298,119,55,4),A(296,91,63,3),A(312,51,79,1)],
       [A(299,119,54,4),A(332,100,57,3),A(351,70,53,1)],
       [A(296,95,61,3),A(273,62,71,1)]
     ];
     for(const path of rack){limb(path,wire,1,.64);lamp(path[path.length-1].slice(0,3),.93,gold,null,R()<.33)}
   }
   const collar=t=>[246+36*sin(t*TAU),275+32*sin(t*TAU),46*cos(t*TAU)];
   arc(collar,66,[ruby,berry,berry],12,1.02,4.7);
   lightString(collar,13,null,[ruby,gold,cream,ruby,gold]);
   sphere([286,318,0],10,13,12,gold,.96,615);lamp([287,321,0],1.6,gold,null,true);
   // The traces dip below the belly. Twisting light follows the sleigh runners.
   for(const sign of [-1,1]){
     const lead=t=>[-133+379*t,455-180*t+125*sin(pi*t),sign*(81-34*t)];
     lightString(lead,15);arc(lead,32,wire,3,1.02,1.3);
     arc(t=>[lead(t)[0],lead(t)[1]+20*sin(t*pi),lead(t)[2]],32,wire,2,.78,1.2)
   }
   // Sleigh with flared sides, raised gold scrollwork and turned runners.
   for(const sign of [-1,1]){
     const z=sign*80,n=[0,0,sign];
     const rail=t=>[-435+301*t,409+75*t+57*sin(t*pi),z];
     const keel=t=>[-389+219*t,563+11*sin(t*pi),z*.8];
     surface(8600,(u,v)=>lerp(rail(u),keel(u),v),[dark,dark,jade,jade],.57,n,4);
     arc(rail,42,brass,8,1.24,4.2);lightString(rail,17,n,[cream,gold,jade,cream]);
     arc(keel,28,wire,5,.91,2);
     arc(t=>lerp(rail(t),keel(t),.51),38,[gold,gold,cream],3,1.08,1.7,n);
     // Fine gilded scrolls on the evergreen side panels.
     for(const center of [.33,.67]){
       arc(t=>lerp(rail(center+.12*sin(t*TAU)),keel(center+.12*sin(t*TAU)),.52+.22*cos(t*TAU)),36,[gold,cream],2.1,.88,1.5,n);
     }
     chain([rail(0),keel(0),keel(1),rail(1)],brass,5,.84,2);
     chain([[-429,608,z],[-402,617,z],[-177,617,z],[-129,607,z],[-93,577,z]],wire,4,1.13,3.6);
     arc(t=>[-112+22*(1-.73*t)*cos(-t*TAU),577+26*(1-.73*t)*sin(-t*TAU),z],40,wire,4,.92,2);
     for(const x of [-345,-214])chain([[x-11,563,z*.8],[x+9,597,z],[x-7,617,z]],wire,5,.85,2);
     lamp([-93,577,z],1.35,gold,null,true);
     thread(rail(0),[-435,409,0],wire,5,.95,2);thread(rail(1),[-134,484,0],wire,5,.95,2)
   }
   // Taller parcels at the back of the sleigh, small packages tucked in front.
   box(-346,482,-30,115,153,-.16,blue,.86,1);
   box(-258,492,-14,115,92,.12,jade,.88,0);
   box(-381,470,52,69,64,-.26,blue,.83,0);
   box(-212,499,36,76,74,.24,gold,.72,1);
   box(-343,329,-30,63,58,.14,gold,.93,0);
   box(-281,398,7,51,50,-.22,ruby,.84,0);
   flying=0;
   // A small collection of layered groups across the snow. Deliberate
   // size differences, asymmetry, and a mixture of low and vertical parcels.
   const groups=[
     {a:.04,r:335,parts:[[0,0,126,156,berry,.77,1],[82,18,53,45,blue,.82,0],[-73,33,69,55,jade,.87,0],[10,0,65,49,gold,.82,0,156]]},
     {a:1.29,r:322,parts:[[0,0,118,79,jade,.83,1],[-86,9,66,94,ruby,.76,0],[67,32,45,46,gold,.88,0],[12,-5,69,61,blue,.84,0,79]]},
     {a:2.48,r:331,parts:[[0,0,128,128,blue,.88,0],[88,27,70,53,berry,.82,0],[-70,17,51,56,gold,.78,0],[0,-5,57,39,jade,.87,1,128]]},
     {a:3.84,r:302,parts:[[0,0,118,90,gold,.9,0],[-69,20,53,57,jade,.92,1],[72,39,78,106,gold,.73,1]]},
     {a:5.00,r:273,parts:[[0,0,96,118,jade,.82,0],[74,15,53,41,gold,.86,0],[-58,18,55,73,blue,.87,0]]}
   ];
   for(const g of groups){
     const tx=g.r*cos(g.a),tz=g.r*.70*sin(g.a);
     const a=g.a+pi*.5;
     for(const [dx,dz,w,h,col,depth,pattern,stack=0] of g.parts){
       const x=tx+dx*sin(g.a)+dz*cos(g.a);
       const z=tz-dx*cos(g.a)+dz*sin(g.a);
       box(x,779-stack+noise()*5,z,w,h,a+noise()*.37,col,depth,pattern)
     }
   }
   // Several small, widely spaced gifts keep the snow between groups visible.
   for(const [x,z,w,h,color] of [[-135,108,48,39,ruby],[40,-105,59,67,blue],[151,90,77,48,gold],[-87,-68,44,36,jade]])
     box(x,774,z,w,h,R()*TAU,color,.8,1)

 }
 if(which===1)house();
 else{flying=1;reindeer()}
 // A loose aura of individual floating embers instead of a solid wash.
 // Distinct star points standing out from the denser particles.
 const raw=end;
 for(let i=0;i<1500;i++){
   let j=(R()*(raw/12)|0)*12;
   if(rows[j+3]%8>1)continue;
   flying=rows[j+3]>=8?1:0;
   lamp([rows[j],rows[j+1],rows[j+2]],.46+.74*R()**2,rows[j+4]>=8&&R()<.82?rows[j+4]:paint([cream,cream,gold,gold,mint,amber,ice,rose]),[rows[j+9],rows[j+10],rows[j+11]],i%31===1)
 }
 flying=0;
 if(which===2){
   // Raise the back of the sleigh away from the ground parcels.
   const lift=x=>smooth(136,-258,x)*62;
   for(let j=0;j<end;j+=12)if(rows[j+3]>=8)rows[j+1]-=lift(rows[j]);
   for(let g of lights)if(g.flying)g.p=[g.p[0],g.p[1]-lift(g.p[0]),g.p[2]]
 }
 for(let i=0;i<11500;i++){
   const h=R()**.66,t=R()*TAU,r=105+h*228+noise()*221;
   point(cos(t)*r,61+692*h,sin(t)*r,[gold,cream,mint],.09+.66*R()**3,.96+2.2*R()**2,4)
 }
 for(let j=end-12;j>0;j-=12){
   const k=12*Math.floor((j/12+1)*R());
   for(let i=0;i<12;i++){const a=rows[j+i];rows[j+i]=rows[k+i];rows[k+i]=a}
 }
 const out={data:rows.slice(0,Math.min(end,12*140000)),lights};plates.set(which,out);return out
}
function stageFit(s){
 const span=Math.min(s.H*1.24,(s.portrait?.998:.568)*s.w*opt.scale);
 return {X:s.cx,Y:s.tip+s.H*.525-span*.414,U:span/1000}
}
function getTravel(s){
 const yaw=s.kind===1?s.yaw+.56:s.yaw-.26;
 return {c:Math.cos(yaw),b:Math.sin(yaw),dy:9*Math.sin(s.anim*1.37)+3*Math.sin(s.anim*2.69)}
}
function projectPoint(p,d,fly=0){
 const z=p[0]*d.b+p[2]*d.c;
 return [(p[0]*d.c-p[2]*d.b)*(1+z*.00019),p[1]+z*.19+fly*d.dy,z]
}
function facing(n,d){
 return n?.some(x=>x!==0)?(.036+.964*smooth(-.09,.39,n[0]*d.b+n[2]*d.c-.19*n[1])):1
}
const plateVertex=`
attribute vec3 spec;
attribute vec3 extra;
attribute vec3 facingDir;
uniform vec2 screen,anchor,orbit;
uniform vec3 palette[13];
uniform float unit,dpr,anim,assembly,bright,flash,density,fall,bob,lightUp;
varying vec3 tint;
varying float soft;
void main(){
 float u=extra.y,p=extra.z;
 float k=mod(spec.x,8.);
 bool bulb=k>1.5&&k<3.5;
 float ph=anim*(1.35+u*3.3)+u*91.+p*43.;
 float blink=.5+.5*sin(ph);
 float y=position.y/880.;
 float form=smoothstep(.0,.38,assembly*1.42-(1.-y)*.86-u*.16);
 float melt=smoothstep(.0,.83,fall*1.42-.46*(1.-y)-p*.11);
 float weight=1.-form;
 vec3 xyz=position;
 if(k>4.5){
   float f=fract(u+anim*.144);
   xyz.y-=145.*f;
   xyz.x+=f*(39.+34.*sin(8.*f+.83*anim)+55.*(p-.5));
   xyz.z+=f*21.*cos(f*5.+p*32.);
 }else if(k>3.5){
   xyz.y+=19.*sin(.42*anim+p*61.);
   xyz.x+=19.*sin(.56*anim+u*58.);
 }
 float sn=orbit.y,cs=orbit.x;
 float z=xyz.x*sn+xyz.z*cs;
 vec2 xy=vec2((xyz.x*cs-xyz.z*sn)*(1.+z*.00019),xyz.y+z*.19+bob*step(7.,spec.x));
 xy+=vec2(260.*cos(p*32.+6.*form)+180.*(u-.5),820.-xy.y+90.*sin(28.*u))*weight;
 xy+=vec2((u-.5)*890.+130.*sin(p*23.+5.*melt),112.+850.*melt*(.46+p))*melt;
 xy+=vec2(sin(ph*.68),cos(ph*.72))*(.68+3.*pow(u,11.));
 vec2 px=anchor+xy*unit;
 gl_Position=vec4(2.*px.x/screen.x-1.,1.-2.*px.y/screen.y,0.,1.);
 float size=unit*dpr*extra.x*(.91+.17*blink);
 gl_PointSize=max(size,1.);
 float facing=dot(facingDir,vec3(sn,-.19,cs));
 float front=dot(facingDir,facingDir)<.01?1.:.036+.964*smoothstep(-.09,.39,facing);
 float glint=.39+.49*blink+1.91*pow(blink,9.);
 if(k>.5&&k<1.5)glint*=.81+.36*pow(.5+.5*cos(.021*xyz.y+anim*1.75),5.);
 if(bulb)glint=(.34+.46*(.5+.5*sin(anim*1.75+u*12.))+1.12*pow(blink,6.))*lightUp;
 if(k>4.5)glint*=1.-fract(u+anim*.144);
 if(k>3.5&&k<4.5)glint=.18+1.9*pow(blink,5.);
 vec3 col=palette[int(spec.y)];
 soft=float(k>2.5&&k<3.5);
 if(soft>.5)col*=col;
 float strength=(1.-smoothstep(.16,1.,melt))*smoothstep(0.,.72,form);
 strength*=min(1.,max(size*size,.4))*bright*pow(1./density,.57);
 float lit=front*(.61+.39*smoothstep(-280.,186.,z));
 if(!bulb)lit*=k<.5?1.31:1.57;
 tint=mix(col,vec3(1.,.76,.36),.6*melt+.4*weight)*spec.z*lit*strength*glint*(1.+melt*.7+.53*flash);
}`;
// The crescent is a delicate stardust silhouette. A soft, densely sampled
// rim meets a sparse translucent interior, much like the five-point tree star.
const moonCloud=(()=>{
 let texture=null,shimmer=null,drift=null,tips=null;
 const inner={x:.59,y:-.41,r:1.035};
 const innerDistance=(x,y)=>Math.hypot(x-inner.x,y-inner.y)-inner.r;
 function init(){
   if(texture)return;
   const R=rng(510234),bell=()=>R()+R()+R()-1.5;
   texture=document.createElement('canvas');texture.width=texture.height=288;
   const g=texture.getContext('2d');g.setTransform(105,0,0,105,144,144);
   g.globalCompositeOperation='lighter';
   const colors=['#d3e8ff','#f7dfab','#fff4cc','#ffc66a','#fffff5'];
   function sample(){
     for(let j=0;j<120;j++){
       const a=TAU*R(),r=Math.sqrt(R());
       const x=r*Math.cos(a),y=r*Math.sin(a),e=innerDistance(x,y);
       if(e<0)continue;
       const edge=Math.min(1-r,e);
       return {x,y,edge}
     }
     return {x:-.75,y:.05,edge:.2}
   }
   for(let i=0;i<3100;i++){
     let p=sample();
     if(i<1720&&p.edge>.037+.052*R()){
       i--;continue
     }
     const rim=1-smooth(.018,.17,p.edge);
     let q=bell()*(.024+.012*rim);
     const x=p.x+q,y=p.y+bell()*.028;
     const size=.008+.013*R()**1.65;
     const col=colors[(i%7===0?0:R()<.17?3:R()<.49?1:R()<.66?2:4)];
     if(i%6===0)halo(g,x,y,.07,col,(.040+.052*rim));
     dot(g,x,y,size,fadeColor(col,(.37+.63*R())*(.52+.48*rim)));
   }
   shimmer=Array.from({length:173},(_,i)=>{
     const p=sample();
     return {...p,phase:R()*TAU,speed:1.04+3.04*R(),size:.006+.014*R()**2,col:colors[i%5],r:R()}
   });
   drift=Array.from({length:102},(_,i)=>{
     const p=sample();return {...p,a:bell(),b:bell(),f:R(),v:.1+.29*R(),size:.005+.012*R()**2}
   });
   const d=Math.hypot(inner.x,inner.y),a=(1-inner.r**2+d*d)/(2*d),b=Math.sqrt(1-a*a);
   tips=[[(a*inner.x-b*inner.y)/d,(a*inner.y+b*inner.x)/d],[(a*inner.x+b*inner.y)/d,(a*inner.y-b*inner.x)/d]]
 }
 function draw(c,x,y,r,t,alpha){
   init();
   const breath=.5+.5*Math.sin(t*1.28);
   c.save();c.translate(x,y+.021*r*Math.sin(t*1.2));c.rotate(.038*Math.sin(t*.82));c.scale(r,r);c.globalCompositeOperation='lighter';
   c.globalAlpha=clamp(alpha);
   halo(c,-.26,.18,2.85,'#f6c677',.28+.05*breath);
   for(let k=0;k<9;k++){
     const a=PI*.72+k*.183*PI;
     const X=.83*cos(a),Y=.83*sin(a);
     if(innerDistance(X,Y)<.03)continue;
     halo(c,X,Y,.53,'#ffdb8c',.075+.075*(.5+.5*sin(t*1.8+k))**2);
   }
   halo(c,-.37,.25,1.22,'#a9cfff',.11);
   c.drawImage(texture,-288/210,-288/210,288/105,288/105);
   for(const p of shimmer){
     const shine=(.5+.5*Math.sin(p.phase+p.speed*t))**5;
     c.globalAlpha=clamp(alpha*(.25+.74*shine));
     const X=p.x+.015*Math.sin(t+p.phase),Y=p.y+.015*Math.cos(1.7*t+p.phase);
     dot(c,X,Y,Math.max(.36/r,p.size)*(1+.45*shine),p.col);
     if(shine>.88&&p.r>.82)halo(c,X,Y,.10,p.col,.46*shine)
   }
   for(let i=0;i<drift.length;i++){
     const p=drift[i],h=(p.f+t*p.v)%1,f=.19+h*.64;
     c.globalAlpha=alpha*Math.sin(h*PI)**.8*(.22+.48*(.5+.5*Math.sin(i*41+t*2.1))**3);
     dot(c,p.x*(1+.21*h)+p.a*f,p.y+(p.b+.31*h)*f,Math.max(.34/r,p.size),i%3?'#fff3c8':'#cbe6ff')
   }
   for(let i=0;i<tips.length;i++){
     const [X,Y]=tips[i],k=(.5+.5*Math.sin(t*1.6+i*2.7))**5;
     c.globalAlpha=alpha;
     halo(c,X,Y,.48,'#ffda8f',.31+.30*k);
     flare(c,X,Y,.23+.29*k,'#fff6de',.35+.49*k,.25);
   }
   c.restore()
 }
 return {draw}
})();

// Project the decorative glints into the same space as their light sources.
function paintLight(c,s,kind,form,fall,fit,d){
 const {X,Y,U}=fit,t=s.anim;
 const light=smooth(.55,.98,form)*(1-smooth(.01,.52,fall));
 if(light<.005)return;
 c.save();c.translate(X,Y);c.scale(U,U);c.globalCompositeOperation='lighter';
 const a=clamp(light*(.45+.55*s.bright)),pal=festivePalette(s.tone);
 c.globalAlpha=a;
 if(kind===1){
   halo(c,0,475,380,pal[0],.20);
   for(let j=0;j<4;j++){
     const angle=j*PI*.5,n=[sin(angle),0,cos(angle)],side=j%2;
     const az=side?218:184;
     for(const sideX of [-1,0,1]){
       if(side&&sideX===0)continue;
       const h=sideX===0?373:604,lx=sideX*(side?82:127);
       const [x,y,z]=projectPoint([az*n[0]+lx*n[2],h,az*n[2]-lx*n[0]],d);
       c.globalAlpha=a*facing(n,d)*smooth(-55,119,z);
       halo(c,x,y,119,pal[5],.33+.054*sin(y*.043+t*1.8));
       halo(c,x,y,67,pal[3],.26+.10*cos(j+t*1.49))
     }
   }
   c.globalAlpha=a;
   moonCloud.draw(c,-318,94,48,t,a);

 }else{
   halo(c,19,406,396,pal[1],.093);
   const [sx,sy]=projectPoint([-283,440,0],d,1);
   halo(c,sx,sy,196,pal[3],.104);
   for(let j=0;j<520;j++){
     const h=(j/520+t*.114)%1;
     const [x,y]=projectPoint([-95-340*h,538+h*152+32*h*sin(16*h+t*.62)+16*sin(73*j),74+42*h*cos(j*13)],d,1-h);
     c.globalAlpha=a*sin(PI*h)*(.47+.41*cos(31*j+t*1.67));
     dot(c,x,y,1.14+1.22*cos(j*3)**6,pal[j%3===1?3:4])
   }
 }
 for(const g of constellation(kind).lights){
   const [x,y,z]=projectPoint(g.p,d,g.flying);
   const blink=.5+.5*sin(g.v*71+t*(1.35+2.91*g.v));
   c.globalAlpha=a*facing(g.n,d)*(.28+.72*smooth(-178,130,z));
   const r=g.r;
   halo(c,x,y,35*r,pal[g.col],.23+.62*blink);
   const accent=g.col>=8&&g.col<=11;
   const shimmer=accent?pal[g.col]:pal[4];
   dot(c,x,y,2.35*r,shimmer);flare(c,x,y,r*(8+17*blink),shimmer,.12+.77*blink**5,g.v)
 }
 c.restore()
}
// CPU projection uses the same points, orbit, normal shading, and palette.
function drawPoints(c,kind,d,tone,limit,t,form,fall,b,unit,alpha,mini=false){
 const a=constellation(kind).data,pal=festivePalette(tone);
 const end=Math.min(limit*12,a.length);
 const factor=.95;
 for(let i=0;i<end;i+=12){
   let x=a[i],y=a[i+1],z=a[i+2],fly=a[i+3]>=8,k=a[i+3]%8,u=a[i+7],p=a[i+8];
   let f=smooth(0,.38,form*1.42-(1-y/880)*.86-u*.16),l=smooth(0,.83,fall*1.42-.46*(1-y/880)-p*.11);
   if(!f||l===1)continue;
   let power=a[i+5];
   if(k===5){let h=(u+t*.144)%1;y-=145*h;x+=h*(39+34*sin(8*h+.83*t)+55*(p-.5));power*=1-h}
   else if(k===4){y+=19*sin(.42*t+p*61);x+=19*sin(.56*t+u*58)}
   const zz=x*d.b+z*d.c,xx=(x*d.c-z*d.b)*(1+zz*.00019);
   y+=zz*.19+(fly?d.dy:0);
   const vx=a[i+9],vy=a[i+10],vz=a[i+11];
   if(vx||vy||vz)power*=.036+.964*smooth(-.09,.39,vx*d.b+vz*d.c-.19*vy);
   power*=.44+.56*smooth(-280,186,zz);
   if(power<.025)continue;
   const blink=.5+.5*sin(t*(1.35+u*3.3)+u*91+p*43);
   const px=xx+l*((u-.5)*890+130*sin(23*p+5*l))+(1-f)*(260*cos(p*32+6*f)+180*(u-.5));
   const py=y+l*(112+850*l*(.46+p))+(1-f)*(820-y+90*sin(28*u));
   const radius=Math.max(mini?4.45:1.06/unit,a[i+6]*factor);
   c.globalAlpha=clamp((.45+.55*blink+1.69*blink**9)*b*f*(1-l)*power*alpha);
   if(k===3)halo(c,px,py,radius*.8,pal[a[i+4]],.95);
   else{c.fillStyle=pal[a[i+4]];c.fillRect(px-radius*.5,py-radius*.5,radius,radius)}
 }
}
function paintFallback(c,s){
 const {X,Y,U}=s.fit;
 c.save();c.translate(X,Y);c.scale(U,U);
 drawPoints(c,s.kind,s.travel,s.tone,Math.floor(73000*s.density),s.anim,s.makeTree,s.fall,s.bright*(1+s.flash),U,1.32);
 c.restore()
}
// A curtain of embers falls through the changeover, then gathers on the snow.
function fallDust(c,s){
 const {anim:t,H,cx,tip}=s,q=s.cross;
 if(q<=0||q>=1)return;
 const amp=Math.sin(q*PI);
 c.save();c.globalCompositeOperation='lighter';
 c.translate(cx,tip+H*.975);
 c.save();c.scale(1,.165);halo(c,0,0,H*1.25,'#ffbe5c',.28*amp);c.restore();
 const seed=rng(9852);
 for(let i=0;i<1550;i++){
   const u=seed(),v=seed(),a=seed(),k=seed();
   const p=clamp((q-a*.14)*1.22),radius=.17+.59*v;
   const phase=TAU*(u+p*(.72+.3*k));
   const y=(p<.53?(1-p/.53)**1.65*(v-1): -((p-.53)**1.8)*3*k);
   const x=H*(Math.cos(phase)*radius*(.38+.68*amp)+.075*Math.sin(17*a+q*4));
   const yy=H*(y+.13*radius*Math.sin(phase)-amp*(.07+.12*v)*a);
   c.globalAlpha=amp**1.2*(.4+.59*Math.cos(i*71+t*2.25)**4);
   dot(c,x,yy,H*(.00063+.00215*k**4),i%3?'#ffd477':'#fffae3');
   if(i%79===0)flare(c,x,yy,H*(.009+.012*k),'#fff2c5',.8,phase)
 }
 c.restore()
}
// Thumbnail swatches are rendered from the very same points as each scene.
let swatches=-1;
function thumbnails(){
 if(swatches===opt.tone)return;
 swatches=opt.tone;
 for(let k=0;k<3;k++){
   const c=$('mini'+k).getContext('2d'),R=rng(8236);
   c.globalCompositeOperation='source-over';c.globalAlpha=1;c.fillStyle='#060c18';c.fillRect(0,0,260,162);c.globalCompositeOperation='lighter';
   for(let i=0;i<158;i++)dot(c,R()*260,R()*162,.15+R()*.96,fadeColor('#fff6e7',.22+.6*R()));
   halo(c,130,87,130,palettes[opt.tone][0],.14);
   for(let i=0;i<1300;i++){
     const x=(R()+R()-1)*139,y=137+17*(R()+R()-1);
     dot(c,133+x,y,R()*.84,'#ffe3ad99')
   }
   if(k===0){
     for(let i=0;i<5000;i++){
       const p=R()**.79,q=R(),a=i%2?R()*TAU:p*TAU*4.6;
       const x=129+(3+p*47)*Math.cos(a),y=24+p*107+Math.sin(a)*11*p+q*4;
       dot(c,x,y,R()**3*.85+.19,fadeColor(palettes[opt.tone][i%2?1:4],i%2?.48:.66));
       if(i%73===0)halo(c,x,y,6,'#ffde84',.75)
     }
     for(let i=0;i<200;i++){
       const [x,y]=starAt(R()*10);dot(c,129+x*11,17+y*11,.67,'#ffebad')
     }
     halo(c,129,17,23,'#ffbd59',.7)
   }else{
     c.save();c.translate(130,5);c.scale(.174,.174);
     drawPoints(c,k,getTravel({kind:k,yaw:0,anim:0}),opt.tone,38000,1,1,0,1,.174,.91,true);
     if(k===1)moonCloud.draw(c,-318,94,48,2,1);
     c.restore()
   }
 }
}
// Two independent paths lead the eye through the new opening sequences.
const ribbons=[
 null,
 [[157,53],[133,100],[180,141],[214,123],[249,310],[149,606],[199,747],[410,790],[710,612],[852,444],[601,515],[375,194],[180,490],[292,620],[494,632],[381,398]],
 [[38,688],[220,800],[718,785],[942,705],[779,579],[410,562],[89,552],[74,342],[211,217],[373,387],[455,515],[685,403],[784,309],[782,77],[906,216],[785,318]]
];
function guideLight(c,s){
 const path=ribbons[s.kind],{X,Y,U}=s.fit;
 const t=s.t,weight=smooth(.03,.46,t)*(1-smooth(4.97,5.30,t));
 const [fx,fy]=projectPoint(s.kind===1?[0,373,184]:[287,321,0],s.travel,s.kind===2?1:0);
 function where(sec){
   const f=clamp(sec/5.04)*(path.length-1),i=Math.floor(f),h=f-i;
   const at=(j,k)=>path[clamp(i+j,0,path.length-1)][k];
   const v=k=>{
     const a=at(-1,k),b=at(0,k),d=at(1,k),e=at(2,k);
     return b+.5*h*((d-a)+h*(2*a-5*b+4*d-e+h*(3*b-3*d-a+e)))
   };
   return [mix(v(0),500+fx,smooth(4.32,5.03,sec)),mix(v(1),fy,smooth(4.32,5.03,sec))]
 }
 c.save();c.translate(X-500*U,Y);c.scale(U,U);c.globalCompositeOperation='lighter';
 for(let i=0;i<235;i++){
   const p=i/235,[x,y]=where(t-.48*p);
   c.globalAlpha=weight*(1-p)*(.38+.62*Math.cos(i*18.6)**2);
   dot(c,x+Math.sin(i*61+t)*23*p,y+Math.cos(i*44-t)*35*p,2.9-1.85*p,i%2?'#ffe5a7':'#fffdeb')
 }
 const [x,y]=where(t);c.globalAlpha=weight;
 halo(c,x,y,87,'#ffb749',.72);flare(c,x,y,33,'#fff6d5',1,s.anim*.46);
 c.restore()
}
// Prepare the two larger clouds off the animation thread. The synchronous
// builder remains available when workers are disabled or a card opens directly.
function prepareScenes(){
 const pending=[1,2].filter(id=>!plates.has(id));
 if(!pending.length)return;
 let job;
 function onIdle(){
   if(job)job.terminate();
   const next=()=>{if(pending.length){const id=pending.shift();if(!plates.has(id))constellation(id);schedule()}};
   const schedule=()=>window.requestIdleCallback?window.requestIdleCallback(next,{timeout:2000}):setTimeout(next,140);
   schedule()
 }
 if(location.protocol==='file:'||typeof Worker==='undefined'){onIdle();return}
 try{
   job=new Worker('constellations.js?v=8');
   job.onerror=onIdle;
   job.onmessage=({data})=>{
     if(!plates.has(data.id))plates.set(data.id,data.cloud);
     pending.shift();
     if(pending.length)job.postMessage(pending[0]);
     else job.terminate()
   };
   job.postMessage(pending[0])
 }catch{onIdle()}
}
if(typeof importScripts==='function'&&typeof document==='undefined'){
 importScripts('forest.js?v=8');
 self.onmessage=({data:id})=>{
   const cloud=constellation(id);
   plates.delete(id);
   self.postMessage({id,cloud},[cloud.data.buffer])
 }
}
