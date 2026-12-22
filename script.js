(()=>{'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
$('#year')?.replaceChildren(String(new Date().getFullYear()));
const menu=$('#menuToggle'),mobile=$('#mobileMenu');
function closeMenu(){if(!menu||!mobile)return;mobile.hidden=true;menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Открыть меню')}
menu?.addEventListener('click',()=>{const open=mobile.hidden;mobile.hidden=!open;menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню')});
$$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const target=$(a.getAttribute('href'));if(!target)return;e.preventDefault();target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});history.replaceState(null,'',a.getAttribute('href'));closeMenu()}));
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
$('.stack-feature,.stack-card,.tool-list>div,.resource-grid article,.contact-feature>a').forEach(el=>el.classList.add('reveal'));
const reveal=$('.reveal');
if('IntersectionObserver'in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const io=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');io.unobserve(entry.target)}}),{threshold:.12});reveal.forEach(el=>io.observe(el))}else reveal.forEach(el=>el.classList.add('is-visible'));
const topNav=$('.topbar nav'),topNavLinks=topNav?$$('a[href^="#"]',topNav):[];
if(topNavLinks.length&&'IntersectionObserver'in window){
 const navSections=[$('#top'),...topNavLinks.map(link=>$(link.getAttribute('href')))].filter(Boolean);
 const sectionObserver=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{
   if(!entry.isIntersecting)return;
   topNavLinks.forEach(link=>{
    const active=entry.target.id!=='top'&&link.getAttribute('href')==='#'+entry.target.id;
    link.classList.toggle('is-current',active);
    if(active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');
   });
  });
 },{rootMargin:'-25% 0px -65% 0px',threshold:0});
 navSections.forEach(section=>sectionObserver.observe(section));
}
const messages=['Я не торможу. Я загружаю следующий уровень реальности.','Пиксель к пикселю — и готов новый проект.','Сначала работает. Потом красиво. Потом идеально.','Мой план? Ещё один коммит.','Ошибки — это просто незапланированные функции.','Система стабильна. Почти.'];let messageIndex=0;
$('#botSpeak')?.addEventListener('click',()=>{messageIndex=(messageIndex+1)%messages.length;const p=$('#robotMessage');p.animate?.([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:260,easing:'ease-out'});p.textContent=messages[messageIndex]});
const canvas=$('#gridField'),ctx=canvas?.getContext('2d',{alpha:true});
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(canvas&&ctx){
 let w=0,h=0,dpr=1,cell=44,raf=0,active=true,opacity=0;
 const gridCache=document.createElement('canvas'),gridCtx=gridCache.getContext('2d');
 const pointer={x:-1,y:-1},current={x:-1,y:-1};
 function paint(){
  if(!active)return;
  ctx.clearRect(0,0,w,h);
  if(gridCache.width)ctx.drawImage(gridCache,0,0,w,h);
  if(opacity>.006&&current.x>=0){
   const gx=Math.floor(current.x/cell)*cell,gy=Math.floor(current.y/cell)*cell,inset=4;
   const blocked=$('.hero-title,.display-heading').some(el=>{const r=el.getBoundingClientRect();return gx+cell>r.left&&gx<r.right&&gy+cell>r.top&&gy<r.bottom});
   if(!blocked){
    ctx.fillStyle='rgba(250,250,247,'+Math.min(.72,opacity*.72).toFixed(3)+')';
    ctx.fillRect(gx+inset,gy+inset,cell-inset*2,cell-inset*2);
   }
  }
 }
 function frame(){
  raf=0;if(!active)return;
  const target=fine&&!reduced&&pointer.x>=0?1:0;
  if(target){
   if(current.x<0){current.x=pointer.x;current.y=pointer.y}
   else{current.x+=(pointer.x-current.x)*.32;current.y+=(pointer.y-current.y)*.32}
  }
  opacity+=(target-opacity)*.24;
  if(Math.abs(target-opacity)<.008)opacity=target;
  paint();
  const moving=target&&Math.hypot(pointer.x-current.x,pointer.y-current.y)>.65;
  if(moving||Math.abs(target-opacity)>.01)raf=requestAnimationFrame(frame);
  else if(!target){current.x=-1;current.y=-1}
 }
 function requestFrame(){if(active&&!raf)raf=requestAnimationFrame(frame)}
 function resize(){
  cell=innerWidth<420?28:innerWidth<650?32:innerWidth<1000?38:44;
  dpr=Math.min(devicePixelRatio||1,1.5);w=innerWidth;h=innerHeight;
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);canvas.style.width=w+'px';canvas.style.height=h+'px';
  ctx.setTransform(dpr,0,0,dpr,0,0);
  gridCache.width=Math.round(w*dpr);gridCache.height=Math.round(h*dpr);
  if(gridCtx){
   gridCtx.setTransform(dpr,0,0,dpr,0,0);
   gridCtx.clearRect(0,0,w,h);gridCtx.strokeStyle='rgba(220,219,214,.075)';gridCtx.lineWidth=1;
   for(let x=0;x<=w;x+=cell){gridCtx.beginPath();gridCtx.moveTo(x+.5,0);gridCtx.lineTo(x+.5,h);gridCtx.stroke()}
   for(let y=0;y<=h;y+=cell){gridCtx.beginPath();gridCtx.moveTo(0,y+.5);gridCtx.lineTo(w+.5,y+.5);gridCtx.stroke()}
  }
  paint();if(pointer.x>=0)requestFrame();
 }
 if(fine&&!reduced){
  addEventListener('pointermove',e=>{pointer.x=e.clientX;pointer.y=e.clientY;requestFrame()},{passive:true});
  document.documentElement.addEventListener('pointerleave',()=>{pointer.x=-1;pointer.y=-1;requestFrame()},{passive:true});
  addEventListener('blur',()=>{pointer.x=-1;pointer.y=-1;requestFrame()},{passive:true});
 }
 document.addEventListener('visibilitychange',()=>{
  active=document.visibilityState==='visible';
  if(!active&&raf){cancelAnimationFrame(raf);raf=0}
  if(active){paint();if(pointer.x>=0||opacity>0)requestFrame()}
 });
 addEventListener('resize',resize,{passive:true});resize();
}
const hero=$('.hero'),eagles=$('.hero-eagle');
const tiltCards=$('[data-tilt]');
if(!reduced&&fine){tiltCards.forEach(card=>{let frame=0;card.addEventListener('pointermove',e=>{if(frame)return;frame=requestAnimationFrame(()=>{frame=0;const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;card.style.setProperty('--spot-x',((e.clientX-r.left)/r.width*100).toFixed(1)+'%');card.style.setProperty('--spot-y',((e.clientY-r.top)/r.height*100).toFixed(1)+'%');card.style.transform='perspective(1100px) rotateX('+(-y*5.2).toFixed(2)+'deg) rotateY('+(x*5.2).toFixed(2)+'deg) translateY(-5px)'})},{passive:true});card.addEventListener('pointerleave',()=>{card.style.transform='';card.style.removeProperty('--spot-x');card.style.removeProperty('--spot-y')},{passive:true})})}
if(hero&&eagles.length&&matchMedia('(hover:hover) and (pointer:fine)').matches&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 let move=0;
 const resetEagles=()=>eagles.forEach(eagle=>{eagle.style.setProperty('--eagle-x','0px');eagle.style.setProperty('--eagle-y','0px');eagle.style.setProperty('--eagle-tilt','0deg')});
 hero.addEventListener('pointermove',e=>{
  if(move)return;
  move=requestAnimationFrame(()=>{move=0;const r=hero.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;eagles.forEach((eagle,index)=>{const direction=index===0?1:-1;eagle.style.setProperty('--eagle-x',(x*-19*direction).toFixed(1)+'px');eagle.style.setProperty('--eagle-y',(y*-13).toFixed(1)+'px');eagle.style.setProperty('--eagle-tilt',(x*1.2*direction).toFixed(2)+'deg')})});
 },{passive:true});
 hero.addEventListener('pointerleave',resetEagles,{passive:true});
}
})();
/* Lightweight page progress indicator; one animation frame at most per scroll burst. */
let progressFrame=0;
function updatePageProgress(){
 progressFrame=0;
 const root=document.documentElement,scrollable=root.scrollHeight-innerHeight;
 const progress=scrollable>0?Math.min(1,Math.max(0,scrollY/scrollable)):0;
 root.style.setProperty('--page-progress',progress.toFixed(4));
}
addEventListener('scroll',()=>{
 if(!progressFrame)progressFrame=requestAnimationFrame(updatePageProgress);
},{passive:true});
addEventListener('resize',updatePageProgress,{passive:true});
updatePageProgress();
