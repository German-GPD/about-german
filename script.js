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
 let w=0,h=0,dpr=1,raf=0,last=0,active=true,intensity=0,cell=innerWidth<650?72:innerWidth<1000?92:116;
 const gap=7;let size=cell-gap;
 const pointer={x:-1000,y:-1000},current={x:-1000,y:-1000};
 function resize(){cell=innerWidth<650?72:innerWidth<1000?92:116;size=cell-gap;dpr=Math.min(devicePixelRatio||1,1.5);w=innerWidth;h=innerHeight;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);canvas.style.width=w+'px';canvas.style.height=h+'px';ctx.setTransform(dpr,0,0,dpr,0,0);draw(true)}
 function draw(force=false){
  if(!active)return;
  const now=performance.now();
  if(!force&&now-last<16){raf=requestAnimationFrame(draw);return}
  last=now;
  const easing=intensity>0?0.22:0.14;
  current.x+=(pointer.x-current.x)*easing;current.y+=(pointer.y-current.y)*easing;
  const target=fine&&!reduced&&pointer.x>=0?1:0;
  intensity+=(target-intensity)*(target?0.24:0.075);
  ctx.clearRect(0,0,w,h);
  for(let y=0;y<h+cell;y+=cell){
   for(let x=0;x<w+cell;x+=cell){
    const cx=x+size/2,cy=y+size/2,dist=Math.hypot(cx-current.x,cy-current.y);
    const influence=Math.max(0,1-dist/(cell*5.8));
    const wave=(Math.sin(now*.0035-dist*.022)+1)*.5;const ripple=(Math.sin(dist*.045-now*.008)+1)*.5;const alpha=Math.pow(influence,1.05)*intensity*(.72+wave*.28);
    if(alpha>.008){const inset=(1-influence)*7,drift=influence*6+wave*influence*2.2,pop=1+ripple*influence*.07;ctx.fillStyle='rgba(250,250,247,'+Math.min(.96,alpha*1.45).toFixed(3)+')';ctx.fillRect(x+inset+(current.x-cx)/Math.max(dist,1)*drift,y+inset+(current.y-cy)/Math.max(dist,1)*drift,(size-inset*2)*pop,(size-inset*2)*pop)}
    ctx.strokeStyle='rgba(220,219,214,'+(0.10+alpha*.2).toFixed(3)+')';ctx.lineWidth=.8;ctx.strokeRect(x+.5,y+.5,cell-1,cell-1);
   }
  }
  if(intensity>.008||target)raf=requestAnimationFrame(draw);else raf=0;
 }
 if(fine&&!reduced){
  addEventListener('pointermove',e=>{pointer.x=e.clientX;pointer.y=e.clientY;if(!raf)raf=requestAnimationFrame(draw)},{passive:true});
  addEventListener('pointerleave',()=>{pointer.x=-1000;pointer.y=-1000;if(!raf)raf=requestAnimationFrame(draw)},{passive:true});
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