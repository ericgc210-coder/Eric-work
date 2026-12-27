(() => {
 const root=document.documentElement, body=document.body, reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const fine=matchMedia('(pointer:fine)').matches;
 const sections=[...document.querySelectorAll('[data-phase]')], links=[...document.querySelectorAll('[data-chapter]')];
 const progress=document.querySelector('.e-progress i');
 if(!reduce&&'IntersectionObserver' in window){
   body.classList.add('js-motion');
   const reveal=new IntersectionObserver((entries)=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');reveal.unobserve(e.target)}}),{threshold:.08,rootMargin:'0px 0px 40px 0px'});
   document.querySelectorAll('.reveal').forEach(el=>reveal.observe(el));
 }
 const parallax=[...document.querySelectorAll('[data-parallax]')];
 let scheduled=false;
 function renderScroll(){
  scheduled=false; const h=innerHeight; const sc=scrollY; const max=Math.max(1,root.scrollHeight-h);
  progress.style.width=(sc/max*100)+'%';
  let phase=''; for(const s of sections){const rect=s.getBoundingClientRect();if(rect.top<=h*.45&&rect.bottom>0)phase=s.dataset.phase;}
  links.forEach(a=>{const on=a.dataset.chapter===phase;a.classList.toggle('active',on);if(on)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
  if(!reduce){for(const el of parallax){const r=el.getBoundingClientRect();if(r.bottom<0||r.top>h)continue;const t=Math.max(-1,Math.min(1,(r.top+r.height*.5-h*.5)/(h*.9)));el.style.setProperty('--parallax',(t*-24).toFixed(1)+'px');el.style.setProperty('--scale',(1.06+Math.abs(t)*.045).toFixed(3));}}
 }
 function scrollUpdate(){if(!scheduled){scheduled=true;requestAnimationFrame(renderScroll)}}
 addEventListener('scroll',scrollUpdate,{passive:true});addEventListener('resize',scrollUpdate);renderScroll();
 const hero=document.querySelector('.e-hero'), heroImg=hero.querySelector('.hero-photo img');
 if(fine&&!reduce)hero.addEventListener('pointermove',e=>{const b=hero.getBoundingClientRect();const x=(e.clientX-b.left-b.width/2)*.014,y=(e.clientY-b.top-b.height/2)*.014;heroImg.style.translate=x+'px '+y+'px'});
 hero.addEventListener('pointerleave',()=>heroImg.style.translate='0 0');
 const lens=document.querySelector('.lens-cursor'),buttons=[...document.querySelectorAll('.photo-open')];
 if(fine&&!reduce){
   function hideLens(b){lens.classList.remove('is-on');b.removeAttribute('data-active-lens')}
   buttons.forEach(b=>{b.addEventListener('pointermove',e=>{
     if(e.pointerType==='touch')return;const im=b.querySelector('img');const rect=im.getBoundingClientRect();if(!im.naturalWidth)return;
     const factor=Math.max(rect.width/im.naturalWidth,rect.height/im.naturalHeight),iw=im.naturalWidth*factor,ih=im.naturalHeight*factor;
     const obj=getComputedStyle(im).objectPosition.split(' ');const percent=(v)=>v?.endsWith('%')?parseFloat(v)/100:.5;
     const offX=(iw-rect.width)*percent(obj[0]),offY=(ih-rect.height)*percent(obj[1]),zx=2.05;
     const px=(e.clientX-rect.left+offX)*zx,py=(e.clientY-rect.top+offY)*zx;
     lens.style.backgroundImage='url("'+im.currentSrc+'")';lens.style.backgroundSize=iw*zx+'px '+ih*zx+'px';lens.style.backgroundPosition=(57.5-px)+'px '+(57.5-py)+'px';
     lens.style.transform='translate('+e.clientX+'px,'+e.clientY+'px)';lens.classList.add('is-on');b.setAttribute('data-active-lens','');
   });b.addEventListener('pointerleave',()=>hideLens(b));b.addEventListener('blur',()=>hideLens(b));});
   addEventListener('scroll',()=>{lens.classList.remove('is-on');buttons.forEach(b=>b.removeAttribute('data-active-lens'))},{passive:true});
 }
 const dialog=document.querySelector('#photo-dialog'),close=dialog.querySelector('.close-photo'),im=dialog.querySelector('img'),caption=dialog.querySelector('p');let opener=null;
 buttons.forEach(b=>b.addEventListener('click',()=>{lens.classList.remove('is-on');b.removeAttribute('data-active-lens');opener=b;im.src=b.dataset.img;im.alt=b.querySelector('img').alt;caption.textContent=b.dataset.caption;dialog.showModal();body.style.overflow='hidden';close.focus()}));
 close.addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 dialog.addEventListener('close',()=>{body.style.overflow='';im.removeAttribute('src');opener?.focus({preventScroll:true})});
 const canvas=document.querySelector('#clouds'),ctx=canvas.getContext('2d');if(!ctx)return;
 const cloudSection=canvas.parentElement;let width=0,height=0,dpr=1,awake=false,raf=0,last=0,clock=0;
 const pointer={x:-1000,y:-1000,active:false};
 const clouds=Array.from({length:14},(_,i)=>({x:((i*197)%1000)/1000,y:.15+((i*173)%700)/1000,r:.12+((i*93)%140)/1000,vx:0,vy:0,dx:0,dy:0,seed:i*.937,tint:i%3}));
 function resize(){width=cloudSection.clientWidth;height=cloudSection.clientHeight;dpr=Math.min(devicePixelRatio||1,1.7);canvas.width=width*dpr;canvas.height=height*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);draw(0)}
 function draw(dt){
  ctx.clearRect(0,0,width,height);clock+=dt;const scale=Math.max(width,height);
  const colors=['210,225,236','230,232,215','160,190,211'];
  for(let i=0;i<clouds.length;i++){
   const c=clouds[i];let x=c.x*width+Math.sin(clock*.13+c.seed)*38+c.dx,y=c.y*height+Math.cos(clock*.12+c.seed)*28+c.dy;
   if(pointer.active&&!reduce){const dx=x-pointer.x,dy=y-pointer.y,dist=Math.hypot(dx,dy);const r=scale*.22;if(dist<r){const k=(1-dist/r)*22;c.vx+=dx/(dist||1)*k*dt;c.vy+=dy/(dist||1)*k*dt;
    for(const n of clouds)if(n!==c){let d=Math.hypot((n.x-c.x)*width+n.dx-c.dx,(n.y-c.y)*height+n.dy-c.dy);if(d<r){n.vx+=c.vx*.013;n.vy+=c.vy*.013;}}}}
   c.vx=(c.vx-c.dx*.6*dt)*Math.pow(.18,dt);c.vy=(c.vy-c.dy*.6*dt)*Math.pow(.18,dt);c.dx+=c.vx*dt*12;c.dy+=c.vy*dt*12;
   for(let j=0;j<7;j++){const xx=x+(j-3)*scale*.025,yy=y+Math.sin(j*1.7+c.seed)*scale*.024-Math.cos(j*.8)*scale*.012,r=c.r*scale*(.31+(j%4)*.09);
    ctx.save();ctx.translate(xx,yy);ctx.scale(1,.36+(j%4)*.085);const g=ctx.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,'rgba('+colors[c.tint]+',.18)');g.addColorStop(.45,'rgba('+colors[c.tint]+',.105)');g.addColorStop(1,'rgba('+colors[c.tint]+',0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();ctx.restore();
   }
  }
 }
 function frame(ts){if(!awake)return;const dt=Math.min(.04,(ts-last)/1000||0);last=ts;draw(dt);raf=requestAnimationFrame(frame)}
 if(!reduce){cloudSection.addEventListener('pointermove',e=>{const r=cloudSection.getBoundingClientRect();pointer.x=e.clientX-r.left;pointer.y=e.clientY-r.top;pointer.active=true});cloudSection.addEventListener('pointerleave',()=>pointer.active=false);new IntersectionObserver(e=>{awake=e[0].isIntersecting;cancelAnimationFrame(raf);if(awake){last=performance.now();raf=requestAnimationFrame(frame)}},{rootMargin:'100px'}).observe(cloudSection);}
 addEventListener('resize',resize);resize();
})();
