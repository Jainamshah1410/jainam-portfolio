'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],root=document.documentElement,body=document.body,page=body.dataset.page,home=page==='index',clamp=n=>Math.max(0,Math.min(1,n)),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
let cfg={look:0,light:0,cam:0,fx:0,stop:reduce}
try{Object.assign(cfg,JSON.parse(sessionStorage.PreviewDraftV24||'{}'))}catch{}
window.pick={act:1,animation:3,cam:0,light:0};window.move={x:0,y:0,p:0,sec:0,beat:0,press:0}
window.studioLight=(key,rim,back,camera)=>{
 const {x,y,sec}=move
 key.position.y=4-y*2
 rim.intensity+=.65*Math.sin(sec*.8)
 if(cfg.cam===1){camera.position.x=x*.085;camera.position.y=-y*.034;camera.lookAt(0,0,0)}
 if(cfg.cam===2)camera.zoom+=.05+.038*Math.sin(sec)
 camera.updateProjectionMatrix()
}
const controls={look:['Colour','Sky','Orchid','Pearl'],light:['Lighting','Ice','Sunset','Studio'],cam:['Camera','Drift','Orbit','Close'],fx:['Transitions','Auto','Iris','Split']}
if(!home&&page!=='services'){delete controls.light;controls.cam=['Camera','Classic','Tilt','Close'];if(page==='about')delete controls.look}
function setup(){
 window.stopped=cfg.stop
 root.classList.toggle('paused',cfg.stop)
 body.dataset.look=cfg.look;body.dataset.light=cfg.light;body.dataset.cam=cfg.cam
 pick.cam=[0,4,0][cfg.cam];pick.light=[0,3,1][cfg.light]
 $('#halt').innerHTML=cfg.stop?'<svg viewBox="0 0 24 24"><path d="M6 4L20 12L6 20Z"/></svg>':'<svg viewBox="0 0 24 24"><path d="M9 5v14m6-14v14" style="stroke-width:3"/></svg>'
 $('#halt').setAttribute('aria-label',cfg.stop?'Resume motion':'Pause motion')
 $('#options').innerHTML=Object.entries(controls).map(([k,[name,...names]])=>'<p>'+name+'</p><div class="row">'+names.map((n,i)=>'<button data-key="'+k+'" data-i="'+i+'" aria-pressed="'+(cfg[k]===i)+'">'+n+'</button>').join('')+'</div>').join('')
 try{sessionStorage.PreviewDraftV24=JSON.stringify(cfg)}catch{}
 window.dispatchEvent(new Event('refresh'))
}
cfg.stop=!parent.pref.motion;setup()
$('#options').onclick=e=>{let b=e.target;if(b.dataset.key){cfg[b.dataset.key]=+b.dataset.i;setup();$('#options [data-key="'+b.dataset.key+'"][data-i="'+b.dataset.i+'"]').focus()}}
function stop(v){let el=$('#journey'),y=el?.getBoundingClientRect().top,below=el?.getBoundingClientRect().bottom<80,before=el?.offsetHeight;if(cfg.stop!==v){cfg.stop=v;$('#pause')?.click()}setup();if(el&&y<0){let a=all('.stepNav .steps button').findIndex(b=>b.getAttribute('aria-pressed')==='true');window.scrollTo({top:below?at(el)-y+el.offsetHeight-before:at(el)+Math.max(0,el.offsetHeight-$('.skyPin').offsetHeight)*(.05+.90*a/8),behavior:'instant'})}}
$('#halt').onclick=()=>stop(!cfg.stop)
$('#reset').onclick=()=>{Object.assign(cfg,{look:0,light:0,cam:0,fx:0});stop(reduce)}
function settings(v){$('aside').hidden=!v;$('#tune').setAttribute('aria-expanded',v)}
$('#tune').onclick=()=>settings($('aside').hidden)
addEventListener('pointerdown',e=>{if(!e.target.closest('aside,#tune'))settings(false)})
addEventListener('keydown',e=>{if(e.key==='Escape')settings(false)})
const shades={index:'#b3ccff',projects:'#073327',services:'#2b2aaf',about:'#0d1035'}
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

 $('.explore').onclick=e=>{e.preventDefault();$('#discover').scrollIntoView({behavior:stopped?'instant':'smooth'})}
 function scrollHome(){
  let h=$('#stage').offsetHeight
  root.style.setProperty('--shift',stopped?0:clamp(scrollY/h*2.6))
  root.style.setProperty('--off',stopped?0:clamp(($('#discover').getBoundingClientRect().top/h-.08)*1.2))
  
 }
 addEventListener('scroll',scrollHome,{passive:true});addEventListener('resize',scrollHome);addEventListener('refresh',scrollHome);scrollHome()
}
function frame(t){
 requestAnimationFrame(frame)
 if(stopped||t-stamp<32||document.hidden)return
 const dt=Math.min(.065,(t-stamp)*.001);stamp=t
 move.sec+=dt;move.beat=Math.sin(move.sec*.83)
 move.x+=(tx-move.x)*.14;move.y+=(ty-move.y)*.14
 if(home&&scrollY<innerHeight*1.25)dispatchEvent(new Event('refresh'))
 if(!home&&window.drawObjects&&!$('dialog[open]'))drawObjects(move)
}
if(home||page==='services')requestAnimationFrame(frame)

const many=(n,el)=>Array.from({length:n},(_,i)=>'<'+el+' style="--i:'+i+'"></'+el+'>').join('')
const go=top=>scrollTo({top,behavior:stopped?'instant':'smooth'})
const at=el=>el.getBoundingClientRect().top+scrollY
function jumpTo(hash){const el=$(hash);if(el){history.pushState(null,'',hash);go(at(el));el.setAttribute('tabindex','-1');el.focus({preventScroll:true})}}
all('.up').forEach(b=>b.onclick=()=>{history.replaceState(null,'',location.pathname.startsWith('/')?location.href.split('#')[0]:location.pathname);go(0);$('.logo').focus({preventScroll:true})})
function tilt(el){
 el.onpointermove=e=>{if(stopped||e.pointerType==='touch')return
 const v=el.getBoundingClientRect()
 el.style.setProperty('--rx',((e.clientX-v.left)/v.width-.5)*23+'deg')
 el.style.setProperty('--ry',(.5-(e.clientY-v.top)/v.height)*19+'deg')}
 el.onpointerleave=()=>{el.style.setProperty('--rx','0deg');el.style.setProperty('--ry','0deg')}
}
function flip(el){el.setAttribute('aria-pressed',el.getAttribute('aria-pressed')!=='true')}
const ranges=all('[data-tone]'), reveal=all('.reveal,.jump,.lines,.feature .float,.spotlight')
const watch=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('in')}),{threshold:.09})
reveal.forEach(el=>watch.observe(el))
let actions=[],animating=false,lastY=0
function refresh(){
 animating=false
 const y=scrollY,h=innerHeight
 $('#progress').style.transform='scaleX('+clamp(y/Math.max(1,root.scrollHeight-h))+')'
 body.classList.toggle('dark',ranges.some(el=>{let b=el.getBoundingClientRect();return b.top<60&&b.bottom>=60}))
 body.classList.toggle('deep',y>h*.45)
 if(Math.abs(y-lastY)>4){body.classList.toggle('down',y>lastY&&y>80&&y+h<root.scrollHeight-28);lastY=y}
 actions.forEach(fn=>fn())
}
function request(){if(!animating){animating=true;requestAnimationFrame(refresh)}}
;['scroll','resize','refresh','pageshow','load'].forEach(k=>addEventListener(k,request,{passive:true}))
function select(list,i){list.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))}
function modal(el){
 el.querySelector('.close').onclick=()=>el.close()
 el.onclose=()=>{root.style.overflow='';request()}
 el.onclick=e=>{
 if(e.target===el){let b=el.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)el.close()}}
 root.style.overflow='hidden';el.showModal();el.scrollTop=0
}
function draft(topic,text,mail,wa){
 mail.href='mailto:'+encodeURIComponent(parent.words.contact[7])+'?subject='+encodeURIComponent(topic)+'&body='+encodeURIComponent(text)
 wa.href='https://wa.me/'+parent.words.contact[8].replace(/\D/g,'')+'?text='+encodeURIComponent(text)
}
function navigatorRow(el,titles,pick){
 el.querySelector('.steps').replaceChildren(...titles.map(t=>{let b=document.createElement('button');b.setAttribute('aria-label',t);return b}))
 const list=Array.from(el.querySelectorAll('.steps button'));let active=0
 list.forEach((b,i)=>b.onclick=()=>pick(i))
 el.querySelector('.prev').onclick=()=>pick((active+titles.length-1)%titles.length)
 el.querySelector('.next').onclick=()=>pick((active+1)%titles.length)
 return i=>{active=i;select(list,i)}
}
if(home){
 const lines=$('.lines')
 const words=document.createTreeWalker(lines,NodeFilter.SHOW_TEXT),items=[]
 while(words.nextNode())items.push(words.currentNode)
 for(const n of items)n.replaceWith(...n.textContent.split(/(\s+)/).map(w=>{if(!w.trim())return w;let s=document.createElement('span');s.textContent=w;return s}))
 const text=all('.lines span')
 actions.push(()=>{
 let p=stopped?1:clamp((innerHeight-lines.getBoundingClientRect().top)/(innerHeight*.54))
 text.forEach((s,i)=>s.style.opacity=.39+.61*clamp((p*1.12-i/text.length)*7))
 })
 tilt($('.float'))
}
if(page==='projects'){
 $('.fins').innerHTML=many(38,'b');
 const cases=all('.case'),dialog=$('#gallery'),names=parent.words.projects.slice(0,3).map(x=>x[1])
 let active=0
 cases.forEach((c,i)=>{const row=$('.caseNav').cloneNode(true);row.className='caseNav inlineNav';c.append(row);navigatorRow(row,names,n=>go(at(cases[n])))(i)})
 const mark=navigatorRow($('.exhibition>.caseNav'),names,i=>go(at(cases[i])))
 function inspect(i){
 const labels=[['Storefront','Collection'],['Order form'],['Front cover','Back cover']][i]
 const images=Array.from(cases[i].querySelectorAll('.art img'))
 $('#gallery strong').textContent=names[i]
 $('#gallery .switch').innerHTML=labels.map(title=>'<button>'+title+'</button>').join('')
 $('#gallery .switch').hidden=labels.length<2
 const tabs=all('#gallery .switch button')
 function show(j){select(tabs,j);$('.pictures').replaceChildren(images[j].cloneNode());dialog.scrollTop=0;$('.pictures img').onclick=e=>e.currentTarget.classList.toggle('zoom')}
 tabs.forEach((b,j)=>b.onclick=()=>show(j));show(i===2&&$('.binding').getAttribute('aria-pressed')==='true'?1:0)
 modal(dialog)
 }
 cases.forEach((c,i)=>{
 let art=c.querySelector('.art')
 if(art){tilt(art);if(i!==1)c.querySelector('[data-view]').onclick=()=>inspect(i);art.onclick=()=>i===2?flip(art):i===1?$('#divineForm').click():inspect(i)}
 })
 $('#flip').onclick=()=>flip($('.binding'))
 actions.push(()=>{
 cases.forEach((c,i)=>{
 let v=c.getBoundingClientRect(),d=v.top/v.height
 c.style.setProperty('--d',stopped?0:Math.max(-1,Math.min(d,1)))
 if(v.top<=innerHeight*.5&&v.bottom>innerHeight*.5)active=i
 })
 mark(active)
 $('.exhibition>.caseNav').classList.toggle('gone',$('.exhibition').getBoundingClientRect().bottom<innerHeight-15||$('.exhibition').getBoundingClientRect().top>innerHeight*.6)
 })
 addEventListener('keydown',e=>{if($('.exhibition').getBoundingClientRect().bottom>innerHeight*.4&&$('.exhibition').getBoundingClientRect().top<innerHeight*.55&&!document.querySelector('dialog[open]')&&!e.target.closest('aside,button,textarea,input,select,[contenteditable]')&&/^Arrow(Left|Right)$/.test(e.key))go(at(cases[(active+(e.key==='ArrowLeft'?2:1))%3]))})
}
if(page==='services'){
 const groups=all('.service'),cat=all('.categories button')
 const options=parent.words.services.map(s=>s[3])
 const colors=[['#101538','#3456e5','#a8d6ff'],['#461126','#e94834','#ffbe6a'],['#051d25','#087577','#91f4ed'],['#090d27','#203670','#a6b6ff'],['#441331','#a73062','#ffc98d']]
 groups.forEach((el,i)=>{const row=$('.serviceGallery>.categories').cloneNode(true);row.className='categories inlineNav';el.append(row);let buttons=[...row.querySelectorAll('button')];select(buttons,i);buttons.forEach((b,j)=>b.onclick=()=>go(at(groups[j])))})
 const lab=window.lab={index:0,turn:0,pitch:0,burst:0,offset:0}
 $('.dial').innerHTML=many(96,'b')
 let last=-1
 function update(){
 let best=Infinity,offset=0,i=0
 groups.forEach((el,j)=>{let b=el.getBoundingClientRect(),d=(b.top+b.height/2-innerHeight/2)/b.height
 if(Math.abs(d)<best){best=Math.abs(d);i=j;offset=-d}})
 const mobile=matchMedia('(max-width:760px) and (orientation:portrait)').matches
 if(mobile){let delta=1e6;groups.forEach((el,j)=>{const d=el.getBoundingClientRect().top;if(Math.abs(d)<Math.abs(delta)){delta=d;i=j}})
 $('.artSpace').style.translate='0 '+delta+'px'
 }else $('.artSpace').style.translate='none'
 lab.offset=clamp(offset+.5)-.5
 if(i!==last){
 lab.index=i;last=i;lab.burst=0;$('#burst').setAttribute('aria-pressed','false');$('#burst').setAttribute('aria-label','Expand sculpture');body.dataset.service=i;lab.pitch=lab.turn=0
 colors[i].forEach((color,k)=>root.style.setProperty('--c'+k,color))
 root.style.setProperty('--big',1);$('#burst').innerHTML='<span aria-hidden="true">+</span>';select(cat,i)
 }
 const bottom=$('#stageArt').getBoundingClientRect().top
 $('.serviceGallery>.categories').classList.toggle('gone',bottom<innerHeight-30)
 if(stopped&&window.drawObjects)drawObjects(move)
 }
 actions.push(update);update()
 cat.forEach((b,i)=>b.onclick=()=>go(at(groups[i])))
 $('#burst').onclick=()=>{lab.burst=1-lab.burst;root.style.setProperty('--big',1+.4*lab.burst);$('#burst').innerHTML=lab.burst?'<span aria-hidden="true">−</span>':'<span aria-hidden="true">+</span>';if(stopped)window.drawObjects?.(move)}
 const c=$('#jewels');let drag
 c.onpointerdown=e=>{drag=[e.clientX,e.clientY,lab.turn,lab.pitch];c.setPointerCapture(e.pointerId)}
 c.onpointermove=e=>{if(drag){lab.turn=drag[2]+(e.clientX-drag[0])*.012;lab.pitch=drag[3]+(e.clientY-drag[1])*.009;if(stopped)window.drawObjects?.(move)}}
 c.onlostpointercapture=()=>drag=null
 c.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();lab.turn+=e.key==='ArrowLeft'?-.4:.4;window.drawObjects?.(move)}}
 all('.serviceList button').forEach(b=>b.onclick=()=>{
 const [i,j]=b.dataset.s.split(','),[name,description,q]=options[i][j],idea=$('#idea')
 $('#brief h2').textContent=name;$('#brief p').textContent=description;$('#brief label').textContent=q
 idea.value=b.dataset.note||''
 idea.oninput=()=>{b.dataset.note=idea.value;draft(name,'Hi Jainam, I’d like to talk about '+name.toLowerCase()+'.'+(idea.value.trim()?'\n\n'+idea.value.trim():' Could we arrange a call?'),$('#write'),$('#chat'))}
 idea.oninput();modal($('#brief'))
 })
}
if(page==='about'){

 
 const chapters=parent.words.chapters
 const map=$('#walk'),timeline=$('#history'),more=$('#seeAll')
 timeline.hidden=true
 let where=0,progress=0,night=parent.pref.theme!=='light',walk,seen=false,t=0,tick=0,raf=0
 function paint(now){
 raf=0;if(!walk||!seen||document.hidden)return
 let dt=Math.max(0,Math.min(.065,(now-tick)/1000));tick=now
 const target=position
 if(stopped)progress=target
 else{t+=dt;const d=target-progress;progress+=Math.sign(d)*Math.min(Math.abs(d)*(1-Math.exp(-dt*5.4)),dt*.69)}
 walk.render(progress,night,t)
 if(!stopped)raf=requestAnimationFrame(draw)
 }
 function draw(now){if(!seen){raf=0;return}if(!stopped&&now-tick<38){raf=requestAnimationFrame(draw);return}paint(now)}
 function wake(){if(!raf&&seen)raf=requestAnimationFrame(draw)}
 let position=0,track=$('#journey'),pin=$('.skyPin')
 const lane=$('#lane'),length=lane.getTotalLength(),path=$('#trail')
 const stars=Array.from(chapters,(_,i)=>{
 let point=lane.getPointAtLength(length*i/(chapters.length-1)),s=document.createElement('b')
 s.textContent='✦';s.style.left=point.x/10+'%';s.style.top=point.y/84*100+'%';$('.constellation').append(s);return s})
 path.style.strokeDasharray=length
 ;['.starlight','.field'].forEach((selector,k)=>{
 $(selector).innerHTML=Array.from({length:54},(_,i)=>'<b style="left:'+((i*21.342+k*6)%99)+'%;top:'+((i*37.828)%91)+'%;animation-delay:-'+(i%21*.36)+'s">'+(i%11?'·':'✦')+'</b>').join('')
 })
 function distance(){return Math.max(0,track.offsetHeight-pin.offsetHeight)}
 function seek(i){
 if(stopped||distance()===0){position=i/(chapters.length-1);show(i);rail();return}
 go(at(track)+distance()*(i/(chapters.length-1)*.90+.05))
 }
 window.walkTo=seek;window.walkIndex=()=>where;const selectChapter=navigatorRow($('.stepNav'),chapters.map(c=>c[1]),seek)
 function rail(){
 stars.forEach((s,i)=>s.classList.toggle('lit',i<=where))
 path.style.strokeDashoffset=length*(1-position)
 if(map.hidden)$('.walkScene').style.backgroundImage='url(media/walk-'+(where<2?0:where<4?3:6)+'.jpg)'
 }
 function travel(){
 const y=track.getBoundingClientRect().top
 if(!stopped){
 $('.galaxy').style.transform='scale('+(1+.13*clamp(scrollY/innerHeight))+')'
 $('.starlight').style.translate='0 '+(-Math.min(1,scrollY/innerHeight)*85)+'px'
 }
 if(timeline.hidden&&distance()>0&&!stopped){
 position=clamp((-y/distance()-.05)/.90)
 let i=Math.round(position*(chapters.length-1))
 if(where!==i)show(i)
 pin.style.setProperty('--pos',position)
 }
 rail();wake()
 }
 actions.push(travel)
 
 function show(i){
 where=i;selectChapter(i);rail()
 const [date,title,copy]=chapters[i]
 $('.chapter span').textContent=date;$('.chapter h3').textContent=title;$('.chapter p').textContent=copy
 if(!stopped)$('.chapter').animate([{opacity:0,transform:'translateY(14px)'},{}],{duration:480,easing:'ease-out'})
 wake()
 }
 show(0)
 new IntersectionObserver(([e])=>{
 seen=e.isIntersecting
 if(seen&&!walk){
 try{walk=window.makeJourney(map)}catch{map.hidden=true;$('#night').hidden=true;$('.walkScene').classList.add('stillJourney');rail()}
 }
 wake()
 },{rootMargin:'150px'}).observe(map)
 $('#night').textContent=night?'☀':'☾';$('#night').setAttribute('aria-pressed',night);$('#night').onclick=e=>{night=!night;e.currentTarget.setAttribute('aria-pressed',night);e.currentTarget.textContent=night?'☀':'☾';wake()}
 document.addEventListener('visibilitychange',wake);addEventListener('refresh',wake);addEventListener('resize',wake)
 more.onclick=()=>{
 timeline.hidden=!timeline.hidden;more.setAttribute('aria-expanded',!timeline.hidden)
 more.textContent=timeline.hidden?'Full timeline ＋':'Close timeline −'
 track.classList.toggle('listing',!timeline.hidden);$('.chapterWrap').hidden=!timeline.hidden
 if(!timeline.hidden){window.scrollTo({top:at(track),behavior:'instant'})}else{window.scrollTo({top:at(track)+distance()*(where/(chapters.length-1)*.90+.05),behavior:'instant'})}request()
 }
 let firstX=0
 map.ontouchstart=e=>firstX=e.touches[0].clientX
 map.ontouchend=e=>{const d=firstX-e.changedTouches[0].clientX;if(Math.abs(d)>65)seek((where+(d>0?1:chapters.length-1))%chapters.length)}
 $('#journey').onkeydown=e=>{if(!timeline.hidden)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();seek((where+(e.key==='ArrowLeft'?chapters.length-1:1))%chapters.length)}}
}
request()
if(false&&location.hash&&document.getElementById(location.hash.slice(1)))document.fonts.ready.then(()=>{document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:'instant'})})
