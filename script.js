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
if(canvas&&ctx){let w=0,h=0,dpr=1,raf=0,mouse={x:-1000,y:-1000},current={x:-1000,y:-1000},last=0,active=true;const cell=38;
function resize(){dpr=Math.min(devicePixelRatio||1,1.5);w=innerWidth;h=innerHeight;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);canvas.style.width=w+'px';canvas.style.height=h+'px';ctx.setTransform(dpr,0,0,dpr,0,0);draw(true)}
function draw(force=false){if(!active)return;const now=performance.now();if(!force&&now-last<32){raf=requestAnimationFrame(draw);return}last=now;current.x+=(mouse.x-current.x)*.13;current.y+=(mouse.y-current.y)*.13;ctx.clearRect(0,0,w,h);
for(let x=0;x<=w+cell;x+=cell){ctx.beginPath();for(let y=0;y<=h+cell;y+=8){let dx=x-current.x,dy=y-current.y,dist=Math.hypot(dx,dy),push=fine&&!reduced&&dist<230?(1-dist/230)*5:0,px=x+(dist?dx/dist*push:0);if(y===0)ctx.moveTo(px,y);else ctx.lineTo(px,y)}let near=fine&&!reduced?Math.max(0,1-Math.abs(x-current.x)/180):0;ctx.strokeStyle='rgba(205,203,197,'+(0.065+near*.08)+')';ctx.lineWidth=.7;ctx.stroke()}
for(let y=0;y<=h+cell;y+=cell){ctx.beginPath();for(let x=0;x<=w+cell;x+=8){let dx=x-current.x,dy=y-current.y,dist=Math.hypot(dx,dy),push=fine&&!reduced&&dist<230?(1-dist/230)*5:0,py=y+(dist?dy/dist*push:0);if(x===0)ctx.moveTo(x,py);else ctx.lineTo(x,py)}ctx.strokeStyle='rgba(205,203,197,.065)';ctx.lineWidth=.7;ctx.stroke()}
if(fine&&!reduced&&Math.hypot(mouse.x-current.x,mouse.y-current.y)>0.7)raf=requestAnimationFrame(draw);else raf=0}
if(fine&&!reduced){addEventListener('pointermove',e=>{mouse.x=e.clientX;mouse.y=e.clientY;if(!raf)raf=requestAnimationFrame(draw)});addEventListener('pointerleave',()=>{mouse.x=-1000;mouse.y=-1000;if(!raf)raf=requestAnimationFrame(draw)})}
document.addEventListener('visibilitychange',()=>{active=document.visibilityState==='visible';if(active)draw(true);else if(raf)cancelAnimationFrame(raf)});addEventListener('resize',resize,{passive:true});resize()}
}
const hero=$('.hero'),orbit=$('.hero-orbit');
if(hero&&orbit&&matchMedia('(hover:hover) and (pointer:fine)').matches&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 let move=0;
 hero.addEventListener('pointermove',e=>{if(move)return;move=requestAnimationFrame(()=>{move=0;const r=hero.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;orbit.style.setProperty('--orbit-x',(x*12).toFixed(1)+'px');orbit.style.setProperty('--orbit-y',(y*9).toFixed(1)+'px')})},{passive:true});
 hero.addEventListener('pointerleave',()=>{orbit.style.setProperty('--orbit-x','0px');orbit.style.setProperty('--orbit-y','0px')},{passive:true});
}
})();