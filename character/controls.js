'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],root=document.documentElement,body=document.body,page=body.dataset.page,home=page==='index',clamp=n=>Math.max(0,Math.min(1,n)),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
let cfg={look:3,type:0,light:0,cam:0,fx:0,stop:reduce}
try{Object.assign(cfg,JSON.parse(sessionStorage.jainamCobaltHome||'{}'))}catch{}
cfg.fiveSkies=true;cfg.look=3;
window.pick={act:1,animation:3,cam:0,light:0};window.move={x:0,y:0,p:0,sec:0,beat:0,press:0}
window.studioLight=(key,rim,back,camera)=>{
 const {x,y,sec}=move
 key.position.y=4-y*2
 rim.intensity+=.65*Math.sin(sec*.8)
 if(cfg.cam===1){camera.position.x=x*.038;camera.position.y=-y*.012;camera.lookAt(0,0,0)}
 if(cfg.cam===2)camera.zoom+=.05+.038*Math.sin(sec)
 camera.updateProjectionMatrix()
}
const controls={look:['Background','Sky','Silk','Orbit','Cobalt','Glass'],type:['Name','Studio','Book','Round','All caps','Light','Italic'],light:['Lighting','Ice','Sunset','Studio'],cam:['Camera','Classic','Drift','Close'],fx:['Transitions','Auto','Iris','Split']}
if(!home&&page!=='services'){controls.light=['Lighting','Natural','Warm','Glow'];controls.cam=['Camera','Classic','Tilt','Close']}
function setup(){
 window.stopped=cfg.stop
 root.classList.toggle('paused',cfg.stop)
 body.dataset.type=cfg.type;body.dataset.look=cfg.look;body.dataset.light=cfg.light;body.dataset.cam=cfg.cam
 pick.cam=[0,4,0][cfg.cam];pick.light=[0,3,1][cfg.light]
 $('#halt').innerHTML=cfg.stop?'<svg viewBox="0 0 24 24"><path d="M6 4L20 12L6 20Z"/></svg>':'<svg viewBox="0 0 24 24"><path d="M9 5v14m6-14v14" style="stroke-width:3"/></svg>'
 $('#halt').setAttribute('aria-label',cfg.stop?'Resume motion':'Pause motion')
 $('#options').innerHTML=Object.entries(controls).map(([k,[name,...names]])=>'<p>'+name+'</p><div class="row">'+names.map((n,i)=>'<button data-key="'+k+'" data-i="'+i+'" aria-pressed="'+(cfg[k]===i)+'">'+n+'</button>').join('')+'</div>').join('')
 try{sessionStorage.jainamCobaltHome=JSON.stringify(cfg)}catch{}
 window.dispatchEvent(new Event('refresh'))
}
cfg.stop=parent.pref.motion===false;setup()
$('#options').onclick=e=>{let b=e.target;if(b.dataset.key){cfg[b.dataset.key]=+b.dataset.i;setup();$('#options [data-key="'+b.dataset.key+'"][data-i="'+b.dataset.i+'"]').focus()}}
function stop(v){if(cfg.stop!==v){cfg.stop=v;$('#pause')?.click()}setup()}
$('#halt').onclick=()=>stop(!cfg.stop)
$('#reset').onclick=()=>{Object.assign(cfg,{look:3,type:0,light:0,cam:0,fx:0});stop(reduce)}
function settings(v){$('aside').hidden=!v;$('#tune').setAttribute('aria-expanded',v)}
$('#tune').onclick=()=>settings($('aside').hidden)
addEventListener('pointerdown',e=>{if(!e.target.closest('aside,#tune'))settings(false)})
addEventListener('keydown',e=>{if(e.key==='Escape')settings(false)})
const shades={index:'#b3ccff',projects:'#073327',services:'#2b2aaf',about:'#f0e8de'}
root.style.setProperty('--shade',shades[page])
const ease='cubic-bezier(.76,0,.18,1)'
function transition(k,opening){
 const el=opening?$('#veil'):$('#cover')
 if(stopped||reduce){el.style.display='none';return}
 const effect=cfg.fx===1?'about':cfg.fx===2?'services':k
 el.style.animation='none';el.style.display='block';el.style.background=shades[k]
 let masks={index:['inset(0 0 100% 0)','inset(0 0 0% 0)'],projects:['polygon(0 110%,100% 100%,100% 100%,0 100%)','polygon(0 0%,100% -10%,100% 100%,0 100%)'],about:['circle(0% at 50% 50%)','circle(75% at 50% 50%)'],services:['inset(0 50% 0 50%)','inset(0 0% 0 0%)']}[effect]
 if(opening)masks.reverse()
 let a=el.animate({clipPath:masks},{duration:opening?630:485,fill:'both',easing:ease})
 if(opening)a.onfinish=()=>el.style.display='none'
}
transition(page,true)
addEventListener('pageshow',e=>{if(e.persisted){$('#cover').style.display='none';transition(page,true)}})
let tx=0,ty=0,stamp=0
addEventListener('pointermove',e=>{tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1},{passive:true})
document.addEventListener('pointerleave',()=>tx=ty=0)
if(home){
 const name=$('.name')
 name.innerHTML=name.textContent.split(' ').map((w,i)=>'<span style="--i:'+i*3+'">'+w+'</span>').join(' ')
 $('.petals').innerHTML=Array.from({length:18},(_,i)=>'<b style="--n:'+i+'"></b>').join('')
 
 function scrollHome(){
  let h=$('#stage').offsetHeight
  root.style.setProperty('--shift',stopped?0:clamp(scrollY/h*2.6))
  root.style.setProperty('--off',stopped?0:clamp(($('#discover').getBoundingClientRect().top/h-.08)*1.2))
  body.classList.toggle('dark',scrollY>h*1.1)
 }
 addEventListener('scroll',scrollHome,{passive:true});addEventListener('resize',scrollHome);addEventListener('refresh',scrollHome);scrollHome()
}
function frame(t){
 requestAnimationFrame(frame)
 if(stopped||t-stamp<32||document.hidden)return
 const dt=Math.min(.065,(t-stamp)*.001);stamp=t
 move.sec+=dt;move.beat=Math.sin(move.sec*.83)
 move.x+=(tx-move.x)*.14;move.y+=(ty-move.y)*.14
 if(home&&scrollY<innerHeight*1.32&&window.ready)dispatchEvent(new Event('refresh'))
 if(window.drawObjects)drawObjects(move)
}
if(home||page==='services')requestAnimationFrame(frame)
const many=(n,el)=>Array.from({length:n},(_,i)=>'<'+el+' style="--i:'+i+'"></'+el+'>').join('')
function follow(art,e){
 let v=art.getBoundingClientRect()
 if(!stopped){art.style.setProperty('--rx',(e.clientX-v.left-v.width/2)/v.width*27+'deg');art.style.setProperty('--ry',-(e.clientY-v.top-v.height/2)/v.height*24+'deg')}
}
function tilt(el){el.onpointermove=e=>follow(el,e);el.onpointerleave=()=>{el.style.setProperty('--rx','0deg');el.style.setProperty('--ry','0deg')}}
function flip(el){el.setAttribute('aria-pressed',el.getAttribute('aria-pressed')!=='true')}
const go=h=>scrollTo({top:h,behavior:stopped?'instant':'smooth'})
if(page==='projects'){
 const cases=all('.case'),modal=$('dialog')
 $('.fins').innerHTML=many(32,'b')
 $('.dots').innerHTML=cases.map(c=>'<button aria-label="'+c.querySelector('h1').textContent+'"></button>').join('')
 let active=0
 function inspect(c){
 const title=c.querySelector('h1').textContent
 modal.querySelector('strong').textContent=title
 $('.pictures').innerHTML=Array.from(c.querySelectorAll('img')).map((m,i)=>'<img src="'+m.getAttribute('src')+'" alt="'+(m.alt||title+' view '+(i+1))+'">').join('')
 modal.showModal();root.style.overflow='hidden';modal.scrollTop=0
 }
 modal.onclose=()=>root.style.overflow=''
 modal.onclick=e=>{if(e.target===modal)modal.close()}
 cases.forEach((c,i)=>{
 const a=c.querySelector('.artwork')
 tilt(a);a.onclick=()=>i===2?flip(a):inspect(c)
 c.querySelector('.open').onclick=()=>inspect(c)
 all('.dots button')[i].onclick=()=>go(c.offsetTop)
 })
 function gallery(){
 cases.forEach((c,i)=>{
 let v=c.getBoundingClientRect(),d=v.top/v.height
 c.style.setProperty('--d',stopped?0:Math.max(-1,Math.min(d,1)))
 if(Math.abs(d)<.51)active=i
 })
 all('.dots button').forEach((b,i)=>b.setAttribute('aria-pressed',i===active))
 body.classList.toggle('dark',active===0)
 }
 addEventListener('keydown',e=>{if(!modal.open&&!e.target.closest('aside')&&/^Arrow(Left|Right)$/.test(e.key))go(cases[(active+(e.key==='ArrowLeft'?2:1))%3].offsetTop)})
 addEventListener('scroll',gallery,{passive:true});addEventListener('refresh',gallery);gallery()
}
if(page==='services'){
 window.lab={index:-1,turn:0,pitch:0,burst:0,offset:0}
 const lab=window.lab,titles=['Strategy','Creative','AI Studio'],palettes=[['#151852','#646fff','#c4e9ff'],['#5d1123','#fe6040','#ffd06a'],['#06181e','#087577','#8efed1']]
 $('.dial').innerHTML=many(96,'b')
 function update(){
 let u=scrollY/(document.documentElement.scrollHeight-innerHeight)*2
 let i=Math.max(0,Math.min(2,Math.round(u)));lab.offset=u-i
 if(i!==lab.index){
 lab.index=i;lab.burst=0;lab.pitch=lab.turn=0
 $('.lab h1').textContent=titles[i];$('.console span').textContent='0'+(i+1)+' / 03'
 palettes[i].forEach((color,k)=>root.style.setProperty('--c'+k,color))
 if(!stopped)$('.lab h1').animate([{opacity:0,transform:'translateY(55%) scale(.8)',filter:'blur(18px)'},{}],{duration:700,easing:'cubic-bezier(.17,.88,.3,1)'})
 $('#burst').innerHTML='Expand <i>＋</i>'
 }
 if(stopped&&window.drawObjects)drawObjects(move)
 }
 function skip(v){go((lab.index+v+3)%3*(root.scrollHeight-innerHeight)/2)}
 all('.console button').forEach((b,i)=>b.onclick=()=>skip(i?1:-1))
 $('#burst').onclick=()=>{lab.burst=1-lab.burst;root.style.setProperty('--big',1+.5*lab.burst);$('#burst').innerHTML=lab.burst?'Gather <i>−</i>':'Expand <i>＋</i>';if(stopped&&window.drawObjects)drawObjects(move)}
 const c=$('#jewels');let drag
 c.onpointerdown=e=>{drag=[e.clientX,e.clientY,lab.turn,lab.pitch];c.setPointerCapture(e.pointerId)}
 c.onpointermove=e=>{if(drag){lab.turn=drag[2]+(e.clientX-drag[0])*.012;lab.pitch=drag[3]+(e.clientY-drag[1])*.009;if(stopped&&window.drawObjects)drawObjects(move)}}
 c.onlostpointercapture=()=>drag=null
 c.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){lab.turn+=e.key==='ArrowLeft'?-.4:.4;if(window.drawObjects)drawObjects(move)}}
 body.classList.add('dark')
 addEventListener('resize',update);addEventListener('scroll',update,{passive:true});update()
}
if(page==='about'){
 $('.waves').innerHTML=many(28,'b')
 tilt($('.print'));$('.print button').onclick=e=>flip(e.currentTarget)
 $('.explore').onclick=e=>{e.preventDefault();go($('#contact').offsetTop)}
 function aboutScroll(){
 let p=clamp(scrollY/$('#contact').offsetTop)
 body.classList.toggle('dark',p>.89);root.style.setProperty('--p',stopped?0:p)
 }
 addEventListener('scroll',aboutScroll,{passive:true});aboutScroll()
}
