'use strict';
const body=document.body,music=$('music'),editor=$('editor'),panel=$('panel'),title=$('titleGroup');
const defaultWish='May all your wishes come true.';
let coverEpoch=null,kind=0,change=null,oldKind=0,introFinished=false;
const calm=matchMedia('(prefers-reduced-motion: reduce)');
function activeFace(id){
 if(kind!==id)scene.yaw=0;
 kind=id;
 $('scene').setAttribute('aria-label',sceneNames[id]+' in falling snow');
 $('play').querySelector('span').textContent=['Light the tree','Light the cabin','Ride the sleigh'][id];
 Array.from($('cycle').querySelectorAll('i')).forEach((n,i)=>n.classList.toggle('on',i===id));
 $('cycle').setAttribute('aria-label','Next scene, '+sceneNames[(id+1)%3]);
 $('treeStar').setAttribute('aria-label',mode==='cover'?'Light up the star':'Next scene');
 if(id)constellation(id)
}
function nextScene(){
 if(study||editor.open||panel.open||change||mode==='playing'&&!introFinished)return;
 const next=(kind+1)%3;
 if(next)constellation(next);
 if(mode==='preview'){
   draft.kind=next;$('write').elements.theme.value=scenes[next]
 }
 if(calm.matches)activeFace(next);
 else change={next,start:performance.now(),swapped:false};
 wake()
}
$('cycle').onclick=nextScene;
function announceReady(){
 introFinished=true;$('treeStar').setAttribute('aria-label','Next scene');body.classList.add('ready');wake()
}
function openingLight(){
 const s=scene,f=s.fit;
 if(!f)return;
 const focus=projectPoint(kind===1?[0,373,184]:[287,321,0],getTravel(s),kind===2?1:0);
 makeBurst(kind?f.X+focus[0]*f.U:s.cx,kind?f.Y+focus[1]*f.U:s.tip-s.H*.043,true)
}
let mode='cover',study=false,startAt=0,burstDone=false,popTimer,hideTimer,oldMode='',draft=null,base=null;
const clean=(s,n)=>Array.from((s||'').normalize('NFC').replace(/[\u0000-\u0009\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,'').trim()).slice(0,n).join('');
function getCard(){
 const p=new URLSearchParams(location.hash.slice(1));
 return {kind:Math.max(0,scenes.indexOf(p.get('scene'))),to:clean(p.get('to'),28),wish:clean(p.get('wish'),90).replace(/\s*\n\s*/g,' ')||defaultWish,from:clean(p.get('from'),28),tone:clamp(parseInt(p.get('color'))||0,0,3)}
}
function seeCard(c){
 change=null;activeFace(c.kind);
 $('to').textContent=c.to?'To '+c.to:'';
 $('wish').textContent=c.wish;
 $('from').textContent=c.from?'— '+c.from:'';
 opt.tone=c.tone;colorButtons();layoutScene();
}
function resetLink(){
 coverEpoch=null;blooms=[];clearTimeout(popTimer);$('pop').classList.remove('visible');$('pop').textContent='';
 if(editor.open)editor.close();if(panel.open)panel.close();base=getCard();draft=null;setMode('cover');seeCard(base)
}
function formCard(){
 return {kind:Math.max(0,scenes.indexOf($('write').elements.theme.value)),to:clean($('recipient').value,28),wish:clean($('message').value,90).replace(/\s*\n\s*/g,' ')||defaultWish,from:clean($('sender').value,28),tone:opt.tone}
}
function shareLink(c){
 const p=new URLSearchParams();
 if(c.kind)p.set('scene',scenes[c.kind]);
 if(c.to)p.set('to',c.to);
 if(c.wish!==defaultWish)p.set('wish',c.wish);
 if(c.from)p.set('from',c.from);
 if(c.tone)p.set('color',c.tone);
 return location.origin+location.pathname+(p.toString()?'#'+p.toString():'')
}
function tell(t,ms=2300){clearTimeout(popTimer);$('pop').textContent=t;$('pop').classList.add('visible');popTimer=setTimeout(()=>$('pop').classList.remove('visible'),ms)}
function wake(){
 clearTimeout(hideTimer);body.classList.remove('asleep');
 if(mode!=='cover'&&mode!=='preview'&&!study)hideTimer=setTimeout(()=>{if(!editor.open&&!panel.open)body.classList.add('asleep')},3900);
}
function setMode(m){
 mode=m;$('treeStar').setAttribute('aria-label',mode==='cover'?'Light up the star':mode==='playing'?'Light up the star':'Next scene');introFinished=m!=='playing';body.classList.toggle('ready',introFinished);
 for(const name of ['cover','playing','steady','preview'])body.classList.toggle(name,m===name);
 if(m==='preview'||m==='cover'){study=false;body.classList.remove('shooting')}
 wake();layoutScene()
}
function musicState(){
 let active=!music.paused;
 $('sound').setAttribute('aria-pressed',String(active));
 $('sound').querySelector('use').setAttribute('href',active?'#note':'#mute');
 $('sound').title=active?'Pause music':'Play music';$('sound').setAttribute('aria-label',$('sound').title)
}
music.addEventListener('play',musicState);music.addEventListener('pause',musicState);
let silent=false;
async function listen(){
 try{music.volume=.78;await music.play()}
 catch{if(music.paused)tell('Tap the music note to try playing the music again.');musicState()}
}
$('sound').onclick=()=>{if(music.paused){silent=false;listen()}else{silent=true;music.pause()}wake()};
function start(){
 if(mode==='preview')return;
 if(change){activeFace(change.next);change=null}
 burstDone=false;startAt=performance.now();setMode('playing');
 if(!silent){music.currentTime=0;listen()}
}
$('play').onclick=start;$('again').onclick=start;
$('skip').onclick=()=>{setMode('steady');openingLight()};
function storyFrame(now,s){
 let t=mode==='playing'?Math.max(0,(now-startAt)*.001):100;
 if(mode==='playing'&&t>=60){if(!introFinished)announceReady();mode='steady';body.classList.replace('playing','steady');t=100}
 s.t=t;
 // The first bell lands at about five seconds. Let the hand finish while
 // the tree is already lit, leaving the rest of the minute for the snowfall.
 let f=1-smooth(0,.63,t);
 s.ground=Math.max(f,smooth(.12,1.84,t));
 s.makeTree=Math.max(f,smooth(.78,4.1,t));
 s.lightUp=Math.max(f,smooth(2.58,4.92,t));
 s.star=Math.max(f,smooth(4.64,5.16,t));
 s.zoom=1+.048*smooth(.75,6,t)*(1-smooth(41,60,t));
 if(mode==='playing'&&t>.59&&t<.79&&kind&&!touch)s.yaw=0;
 if(mode==='playing'&&!burstDone&&t>=5.02){
  burstDone=true;openingLight()
 }
 if(mode==='playing'&&!introFinished&&t>=10.03)announceReady();
 s.cross=0;s.fall=0;
 if(change){
   const q=clamp((now-change.start)/2460);
   s.cross=q;
   if(q<.455){
     s.fall=q/.455;
     s.star=1-smooth(.09,.45,s.fall)
   }else{
     if(!change.swapped){activeFace(change.next);change.swapped=true}
     const f=(q-.455)/.545;
     s.makeTree=smooth(0,.975,f);s.lightUp=smooth(.19,.93,f);s.star=smooth(.71,.99,f);
     if(q>=1)change=null
   }
 }
 s.kind=kind;
 if(coverEpoch===null)coverEpoch=now;
 const signing=mode==='playing'&&t>.52;
 const cover=mode==='cover'&&!calm.matches;
 const progress=cover?clamp((now-coverEpoch)/2680):signing?clamp((t-5.08)/4.37):1;
 const visible=Math.max(1-smooth(0,.48,t),smooth(4.6,5.09,t));
 if(title.style.getPropertyValue('--vis')!==String(visible))title.style.setProperty('--vis',visible);
 writeChristmas(progress,cover);
 $('words').style.opacity=signing?smooth(8.96,10.03,t):1;
}
$('treeStar').onclick=()=>{
 if(study)shoot(false);else if(mode==='cover')start();else if(introFinished)nextScene();else openingLight()
};
let touch,hold;
$('scene').addEventListener('pointerdown',e=>{
 if(e.target===$('treeStar'))return;
 if(!e.isPrimary)return;
 touch={x:e.clientX,y:e.clientY,last:e.clientX,pan:false,done:false};
 if(e.target.setPointerCapture)e.target.setPointerCapture(e.pointerId);
 hold=setTimeout(()=>{if(touch&&!touch.pan&&mode!=='preview'){touch.done=true;shoot(!study)}},680)
});
$('scene').addEventListener('pointermove',e=>{
 if(!touch||!e.isPrimary)return;
 if(Math.hypot(touch.x-e.clientX,touch.y-e.clientY)>7)touch.pan=true;
 if(touch.pan)drag-=(e.clientX-touch.last)*TAU/Math.max(190,Math.min(scene.w,scene.H*1.26));
 touch.last=e.clientX
});
$('scene').addEventListener('pointerup',e=>{
 if(!e.isPrimary)return;
 clearTimeout(hold);
 if(touch&&!touch.pan&&!touch.done){
   if(study){shoot(false)}else if(introFinished){nextScene()}else{makeBurst(e.clientX,e.clientY);wake()}
 }
 touch=null
});
$('scene').addEventListener('pointercancel',()=>{clearTimeout(hold);touch=null});
document.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!study)wake()});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(study)shoot(false);else if(mode==='preview')exitPreview(false)}
 if(!study)wake()
});
function shoot(enabled){
 if(mode==='preview')return;
 if(panel.open)panel.close();
 if(enabled){setMode('steady');tell('Photo mode · Tap the sky to exit',1850)}
 study=enabled;body.classList.toggle('shooting',enabled);if(!enabled)wake();
}
function fullState(){
 const on=!!(document.fullscreenElement||document.webkitFullscreenElement);
 $('full').querySelector('use').setAttribute('href',on?'#shrink':'#expand');
 $('full').title=on?'Exit full screen':'Full screen';$('full').setAttribute('aria-label',$('full').title);
 layoutScene()
}
$('full').onclick=async()=>{
 const element=document.documentElement;
 try{
 if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
 else if(element.requestFullscreen||element.webkitRequestFullscreen)await (element.requestFullscreen||element.webkitRequestFullscreen).call(element);
 else throw Error();
 }catch{shoot(true);tell('Controls hidden. In Safari, choose Add to Home Screen for a full-screen view.',3200)}
 fullState();wake()
};
document.addEventListener('fullscreenchange',fullState);document.addEventListener('webkitfullscreenchange',fullState);
function openEditor(){
 const c=draft||{...base,kind:change?change.next:kind};
 $('write').elements.theme.value=scenes[c.kind];thumbnails();
 $('recipient').value=c.to;$('message').value=c.wish;$('sender').value=c.from;
 $('result').textContent='';$('manual').hidden=true;$('send').hidden=typeof navigator.share!=='function';
 editor.showModal()
}
$('make').onclick=openEditor;
$('write').oninput=()=>{draft=formCard();$('result').textContent='';$('manual').hidden=true};
$('show').onclick=()=>{
 draft=formCard();editor.close();oldMode=mode;oldKind=change?change.next:kind;
 setMode('preview');seeCard(draft);
};
function exitPreview(reopen){
 const tone=opt.tone;setMode(oldMode==='cover'?'cover':'steady');seeCard({...base,tone,kind:oldKind});if(reopen)openEditor();
}
$('edit').onclick=()=>exitPreview(true);
function manualLink(url,msg){
 if(mode==='preview')exitPreview(true);
 $('manual').hidden=false;$('address').value=url;$('result').textContent=msg;$('address').focus();$('address').select()
}
async function copy(){
 draft=formCard();let url=shareLink(draft);
 if(location.protocol==='file:'){
   if(mode==='preview')exitPreview(true);
   $('result').textContent='Open the card on its published website to share a link.';return
 }
 try{await navigator.clipboard.writeText(url)}
 catch{
   const area=document.createElement('textarea');area.value=url;area.style.position='absolute';area.style.left='-5000px';(editor.open?editor:body).append(area);area.select();let ok=false;
   try{ok=document.execCommand('copy')}catch{}area.remove();
   if(!ok){manualLink(url,'Copy the link above to share your card.');return}
 }
 let hint=draft.to?'Link copied for '+draft.to+'.':'Link copied.';
 if(mode==='preview'){tell(hint);return}
 $('result').textContent=hint+' Change the name to make another card.';$('manual').hidden=true;
}
$('write').onsubmit=e=>{e.preventDefault();copy()};$('finish').onclick=copy;
$('send').onclick=async()=>{
 draft=formCard();
 if(location.protocol==='file:'){copy();return}
 try{await navigator.share({title:'A Winter Wish · A Christmas Card',url:shareLink(draft)})}
 catch(e){if(e.name!=='AbortError')manualLink(shareLink(draft),'Copy the link to share your card.')}
};
for(let d of [editor,panel]){
 d.querySelector('.close').onclick=()=>d.close();
 d.addEventListener('click',e=>{if(e.target===d){let r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}});
 d.onclose=wake
}
$('settings').onclick=()=>panel.showModal();
function colorButtons(){for(let el of $('palette').children)el.setAttribute('aria-pressed',String(Number(el.dataset.color)===opt.tone))}
for(let el of $('palette').children)el.onclick=()=>{opt.tone=Number(el.dataset.color);colorButtons()};
for(let [key,text,min,max] of [['scale','Scene size',.65,1.27],['xpos','Left / right',-.24,.22],['ypos','Up / down',-.18,.18],['spin','Motion',0,3],['bright','Brightness',.4,1.75],['density','Stardust',.28,1],['snow','Snowfall',0,1.55]]){
 let label=document.createElement('label'),r=document.createElement('input');
 label.textContent=text;label.appendChild(r);Object.assign(r,{type:'range',min,max,step:.01,value:opt[key],name:key});r.oninput=()=>opt[key]=Number(r.value);
 $('sliders').append(label)
}
$('shoot').onclick=()=>shoot(true);
$('reset').onclick=()=>{Object.assign(opt,defaults);colorButtons();for(let el of $('sliders').elements)el.value=opt[el.name]};
window.addEventListener('hashchange',resetLink);
window.addEventListener('resize',layoutScene);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake()});
resetLink();
prepareScenes();
document.fonts.ready.then(layoutScene);requestAnimationFrame(renderFrame)
