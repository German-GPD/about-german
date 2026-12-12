(()=>{'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
$('#year')?.replaceChildren(String(new Date().getFullYear()));
const menu=$('#menuToggle'),mobile=$('#mobileMenu');
function closeMenu(){if(!menu||!mobile)return;mobile.hidden=true;menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Открыть меню')}
menu?.addEventListener('click',()=>{const open=mobile.hidden;mobile.hidden=!open;menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню')});
$$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const target=$(a.getAttribute('href'));if(!target)return;e.preventDefault();target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});history.replaceState(null,'',a.getAttribute('href'));closeMenu()}));
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
const reveal=$$('.reveal');
if('IntersectionObserver'in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const io=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');io.unobserve(entry.target)}}),{threshold:.12});reveal.forEach(el=>io.observe(el))}else reveal.forEach(el=>el.classList.add('is-visible'));
const messages=['Я не торможу. Я загружаю следующий уровень реальности.','Пиксель к пикселю — и готов новый проект.','Сначала работает. Потом красиво. Потом идеально.','Мой план? Ещё один коммит.','Ошибки — это просто незапланированные функции.','Система стабильна. Почти.'];let messageIndex=0;
$('#botSpeak')?.addEventListener('click',()=>{messageIndex=(messageIndex+1)%messages.length;const p=$('#robotMessage');p.animate?.([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:260,easing:'ease-out'});p.textContent=messages[messageIndex]});
const canvas=$('#gridField'),ctx=canvas?.getContext('2d',{alpha:true}),fine=matchMedia('(hover:hover) and (pointer:fine)').matches,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(canvas&&ctx){
 let w=0,h=0,dpr=1,raf=0,active=true,opacity=0,cell=116;
 const pointer={x:-1,y:-1},current={x:-1,y:-1};
 function resize(){cell=innerWidth<650?92:innerWidth<1000?108:132;dpr=Math.min(devicePixelRatio||1,1.5);w=innerWidth;h=innerHeight;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);canvas.style.width=w+'px';canvas.style.height=h+'px';ctx.setTransform(dpr,0,0,dpr,0,0);draw(true)}
 function draw(force=false){
  if(!active)return;
  ctx.clearRect(0,0,w,h);
  // Quiet, fixed notebook grid. Only the single cell under the pointer is animated.
  ctx.strokeStyle='rgba(220,219,214,.075)';ctx.lineWidth=1;
  for(let x=0;x<=w;x+=cell){ctx.beginPath();ctx.moveTo(x+.5,0);ctx.lineTo(x+.5,h);ctx.stroke()}
  for(let y=0;y<=h;y+=cell){ctx.beginPath();ctx.moveTo(0,y+.5);ctx.lineTo(w,y+.5);ctx.stroke()}
  const target=fine&&!reduced&&pointer.x>=0?1:0;
  current.x+=(pointer.x-current.x)*.34;current.y+=(pointer.y-current.y)*.34;
  opacity+=(target-opacity)*(target?.3:.12);
  if(opacity>.008&&current.x>=0){
   const gx=Math.floor(current.x/cell)*cell,gy=Math.floor(current.y/cell)*cell;
   const inset=5;
   ctx.fillStyle='rgba(250,250,247,'+Math.min(.98,opacity).toFixed(3)+')';
   ctx.fillRect(gx+inset,gy+inset,cell-inset*2,cell-inset*2);
  }
  if(opacity>.008||target)raf=requestAnimationFrame(draw);else raf=0;
 }
 if(fine&&!reduced){
  addEventListener('pointermove',e=>{pointer.x=e.clientX;pointer.y=e.clientY;if(!raf)raf=requestAnimationFrame(draw)},{passive:true});
  addEventListener('pointerleave',()=>{pointer.x=-1;pointer.y=-1;if(!raf)raf=requestAnimationFrame(draw)},{passive:true});
 }
 document.addEventListener('visibilitychange',()=>{active=document.visibilityState==='visible';if(active)draw(true);else if(raf){cancelAnimationFrame(raf);raf=0}});
 addEventListener('resize',resize,{passive:true});resize();
}
const hero=$('.hero'),eagle=$('.hero-eagle');
const tiltCards=$$('[data-tilt]');
if(!reduced&&fine){tiltCards.forEach(card=>{let frame=0;card.addEventListener('pointermove',e=>{if(frame)return;frame=requestAnimationFrame(()=>{frame=0;const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;card.style.setProperty('--spot-x',((e.clientX-r.left)/r.width*100).toFixed(1)+'%');card.style.setProperty('--spot-y',((e.clientY-r.top)/r.height*100).toFixed(1)+'%');card.style.transform='perspective(1100px) rotateX('+(-y*5.2).toFixed(2)+'deg) rotateY('+(x*5.2).toFixed(2)+'deg) translateY(-5px)'})},{passive:true});card.addEventListener('pointerleave',()=>{card.style.transform='';card.style.removeProperty('--spot-x');card.style.removeProperty('--spot-y')},{passive:true})})}
if(hero&&eagle&&matchMedia('(hover:hover) and (pointer:fine)').matches&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 let move=0;
 hero.addEventListener('pointermove',e=>{
  if(move)return;
  move=requestAnimationFrame(()=>{move=0;const r=hero.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;eagle.style.setProperty('--eagle-x',(x*-19).toFixed(1)+'px');eagle.style.setProperty('--eagle-y',(y*-13).toFixed(1)+'px');eagle.style.setProperty('--eagle-tilt',(x*1.2).toFixed(2)+'deg')});
 },{passive:true});
 hero.addEventListener('pointerleave',()=>{eagle.style.setProperty('--eagle-x','0px');eagle.style.setProperty('--eagle-y','0px');eagle.style.setProperty('--eagle-tilt','0deg')},{passive:true});
}
})();