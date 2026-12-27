const projects=[
['yinlu','银鹭牛奶花生','金犊奖参赛作品 · 广告短片','点外卖要等两次。一次是选不出吃什么，一次是等它送到。我把这两段等待拍进同一个房间，用开罐即食的便利，回应她此刻的饥饿。','我提出核心创意，设计镜头和转场，全程掌镜并独立完成剪辑。组员参与讨论执行细节，负责撰写报告。'],
['voyage','未竟的远航','AI 历史动画 · 项目组长','相框落地，镜头推向旧照片里的轮船。我们从晚年唐绍仪的书房回到少年启程的港口，追问一件事：求学计划提前中止，少年们带回来的知识后来去了哪里？','我负责脚本和生成提示词，将故事拆成 19 段，规划关键帧和跨年代转场。作为组长，我安排分工和进度，逐阶段审核并反馈。团队按期交片，获得老师表扬。']]
const $=id=>document.getElementById(id),[road,film,room,list,stage]=['road','film','room','list','stage'].map($),walls=[...document.querySelectorAll('.wall')]
let active=0
function resume(){if(road.paused)road.play().catch(()=>{})}
document.addEventListener('pointerdown',resume)
document.addEventListener('visibilitychange',resume)
$('menu').onclick=()=>list.showModal()
function watchFilm(i){
 active=i;road.playbackRate=1
 if(list.open)list.close()
 let [file,...copy]=projects[i]
 room.dataset.film=file
 ;['filmTitle','category','idea','work'].forEach((id,k)=>$(id).textContent=copy[k])
 $('serial').textContent='Film 0'+(i+1)
 $('english').textContent=i?'The Unfinished Voyage':'Yinlu'
 $('roles').textContent=i?'项目统筹　/　脚本　/　AI 影像':'创意　/　摄影　/　剪辑'
 $('next').textContent='下一部　　'+projects[1-i][1]+'　↗'
 film.setAttribute('aria-label',copy[0])
 film.poster=file+'.webp';film.src=file+'.mp4'
 if(!room.open)room.showModal()
 room.scrollTop=0;film.play().catch(()=>{})
}
room.onclose=()=>{film.pause();film.removeAttribute('src');film.load();resume()}
$('next').onclick=()=>watchFilm(1-active)
walls.forEach((w,i)=>{
 w.onclick=()=>watchFilm(i)
 w.onpointerenter=e=>{if(e.pointerType==="mouse")road.playbackRate=.55}
 w.onpointerleave=()=>road.playbackRate=1
})
// Local wall coordinates are measured from each edge toward the tunnel.
let W,H
function resize(){W=stage.clientWidth;H=stage.clientHeight;paint(road.currentTime)}
function paint(t){
 walls.forEach((w,i)=>{
 const [edge,inner,top,high,base,low]=wallAt(i,t)
 const X=W/384,Y=H/216
 const x=i?W-inner*X:edge*X,r=i?W-edge*X:inner*X
 const y=(i?high:top)*Y,z=(i?top:high)*Y
 const h=(i?low:base)*Y-y,g=(i?base:low)*Y-z,q=h/g
 w.firstElementChild.style.transform='matrix3d('+[(r*q-x)/640,(z*q-y)/640,0,(q-1)/640,0,h/360,0,0,0,0,1,0,x,y,0,1]+')'
 const angle=Math.atan2((low-base)*Y,r-x)*(i?-1:1)
 w.lastElementChild.style.transform='translate('+(i?r-W*.008:x+W*.008)+'px,'+(base*Y)+'px) translateX('+(i?-100:0)+'%) rotate('+angle+'rad)'
 w.style.setProperty('--x',x+'px');w.style.setProperty('--y',(base+10)*Y+'px')
 w.style.opacity=Math.min(1,t*5,Math.max(0,10-t)*5)
 })
}
function frame(_,meta){paint(meta?meta.mediaTime:road.currentTime);schedule()}
function schedule(){if(road.requestVideoFrameCallback)road.requestVideoFrameCallback(frame);else requestAnimationFrame(frame)}
addEventListener('resize',resize);resize();schedule();resume()
