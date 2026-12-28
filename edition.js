(()=>{
'use strict'
const q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)],id=s=>document.getElementById(s),w=parent.words,p=parent.pref,b=document.body,pg=b.dataset.page,el=(tag,cl,child)=>{let o=document.createElement(tag);if(cl)o.className=cl;if(child!=null)o.textContent=child;return o},say=(s,t)=>{if(q(s))q(s).textContent=t},on=(s,fn)=>{if(q(s))q(s).onclick=fn},save=()=>parent.saveDraft(),pad=n=>String(n).padStart(2,'0')
const visible=o=>{let r=o.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight&&!document.hidden}
function periodic(o,fn){let last=0,seen=false,raf;function draw(t){if(!seen)return;if(t-last>=33){fn(t);last=t}if(p.motion)raf=requestAnimationFrame(draw)}
function start(){cancelAnimationFrame(raf);if(seen)raf=requestAnimationFrame(draw)}
new IntersectionObserver(([e])=>{seen=e.isIntersecting;start()}).observe(o);addEventListener('refresh',start);addEventListener('resize',start)}
function external(s){try{let u=new URL(s);return u.protocol==='https:'?u.href:''}catch{return ''}}
qa('[data-t]').forEach(o=>o.textContent=o.dataset.t.split('.').reduce((x,k)=>x?.[k],w)??'')
qa('.profileChoice').forEach(o=>{o.textContent=w.profiles[0]+' ↓';o.onclick=()=>parent.showProfiles()})
qa('nav a').forEach((o,i)=>o.textContent=['Home',w.home[13],w.home[14],w.home[15]][i])
say('.quickTalk',w.contact[0]+' ↗');say('#allSkills',w.labels[1]+' ↗');say('#skills .skillFoot a',w.labels[27]+' ↓');say('#about .mini',w.labels[28]);say('#hold',w.labels[29]);say('.skipstory',w.labels[5]+' ↓')
let v=id('recording'),mix=[],jobs=[],sync=[],vol=()=>[.36,.65,1,0][p.volume]
function audio(name,loop=false,gain=1){let x=new Audio('media/'+name);x.preload='none';x.loop=loop;x.gain=gain;x.volume=gain*vol();mix.push(x);return x}
function solo(x){if(x!==parent.navScore)parent.navScore.pause();for(let t of [...mix,v])if(t!==x&&!t.paused)t.pause()}
function runAudio(x){if(!x)return;solo(x);x.play().catch(()=>{let n=el('span','notice','Use the sound control to play audio.');b.append(n);setTimeout(()=>n.remove(),3000)})}
function update(k){
 b.dataset.theme=p.theme;b.dataset.effect=p.name;b.dataset.role=p.role;b.dataset.layout=p.layout;b.dataset.arrival=p.arrival
 id('themeMode').textContent=p.theme==='dark'?'☼':'☾';id('themeMode').title=p.theme==='dark'?'Try light mode':'Try dark mode'
 if(window.stopped===p.motion&&typeof stop==='function')stop(!p.motion)
 if(k==='motion'&&!p.motion)solo(null)
 mix.forEach(x=>x.volume=x.gain*vol())
 if(k==='volume'||k==='init')v.volume=vol()
 sync.forEach(fn=>fn(k));dispatchEvent(new Event('refresh'))
}
window.updatePrefs=update
on('#themeMode',()=>{p.theme=p.theme==='light'?'dark':'light';save();update('theme')})
id('halt').addEventListener('click',()=>{p.motion=!window.stopped;save();update('motion')})
id('reset')?.addEventListener('click',()=>{p.motion=!window.stopped;save();update('motion')})
function confetti(){if(!p.motion||p.arrival!==1)return;for(let i=0;i<60;i++){let chip=el('i','confetti');chip.style.left=Math.random()*100+'vw';chip.style.background=['#ffca64','#ee809a','#99caff','#c2adff','#fcfbef'][i%5];b.append(chip);chip.animate([{transform:'translateY(-25px)'},{transform:'translate('+((Math.random()-.5)*350)+'px,107vh) rotateX(870deg) rotate('+Math.random()*900+'deg)'}],{delay:Math.random()*440,duration:1700+Math.random()*1100,easing:'cubic-bezier(.27,.44,.72,.98)'}).onfinish=()=>chip.remove()}}
window.reloadReels=()=>{}
window.jump=(s='',instant=false)=>{let o=s?id(s):null;
 if(s==='journey'&&o&&!p.motion)window.walkTo?.(0)
 scrollTo({top:o?scrollY+o.getBoundingClientRect().top:0,behavior:!p.motion||instant?'instant':'smooth'})}

on('#backTop',()=>window.jump(''))
document.addEventListener('click',e=>{let a=e.target.closest('a');if(!a||e.defaultPrevented||a.hasAttribute('download'))return;let href=a.getAttribute('href')||''
 if(href.startsWith('#')){e.preventDefault();window.jump(href.slice(1));return}
 let m=href.match(/^(index|projects|services|about)\.html(?:#([\w-]+))?$/)
 if(m){e.preventDefault();parent.change(m[1],m[2]||'')}
})
if(pg==='index')on('.explore',e=>{e.preventDefault();window.jump('discover')})
let mail=w.contact[7].trim().replace(/[\r\n?]/g,''),phone=w.contact[8].replace(/\D/g,'')
say('#mailText',mail);id('mailText').href='mailto:'+mail;id('tel').href='tel:+'+phone;say('#tel',w.labels[21]+' ↗');say('#copyMe',w.labels[22])
;['li','ig','tw'].forEach((s,i)=>{let href=external(w.links[i+1]);id(s).hidden=!href;if(href)id(s).href=href})
say('#li',w.labels[20]+' ↗')

// Only hold visitor messages in this open tab. Never save them to the portfolio draft.
const music=id('music'),nv=parent.navScore
const songSet=()=>[nv,...mix.filter(x=>!x.src.endsWith('.wav'))]
function soundState(){
 const hot=songSet().some(x=>!x.paused&&x.volume>0)
 music.setAttribute('aria-pressed',String(hot))
 music.title=hot?'Pause music':'Play Navkar'
 music.setAttribute('aria-label',music.title)
}
window.refreshSound=soundState
function startNav(){
 if(!vol()||!nv.paused)return
 nv.volume=vol()*.82
 runAudio(nv)
}
music.onclick=()=>{
 if(songSet().some(x=>!x.paused&&x.volume>0)){solo(null);return}
 if(!vol()){p.volume=0;save();update('volume')}
 startNav()
}
sync.push(k=>{nv.volume=.82*vol();if(!vol())nv.pause();soundState()})

const note=id('noteText'),drafts=(parent.visitorDrafts??=new Map())
let topic='',draftKey=''
function draftLinks(){const val=encodeURIComponent(note.value.trim()),subject=encodeURIComponent(topic)
 id('emailLink').href='mailto:'+mail+'?subject='+subject+'&body='+val
 id('waLink').href='https://wa.me/'+phone+'?text='+val
}
function contextCue(row,from=''){
 if(!row||!row[0])return
 topic=from||row[0]
 draftKey=JSON.stringify([row[0],row[2]])
 say('#whereFrom',topic);say('#promptContact',row[1])
 note.value=drafts.get(draftKey)??row[2]
 note.rows=Math.min(8,Math.max(2,note.value.split('\n').length+1))
 draftLinks()
}
note.oninput=()=>{drafts.set(draftKey,note.value);draftLinks()}
function serviceEvent(){contextCue(w.cues[3]);window.jump('contact')}
function serviceCue(i){let [title,prompt]=w.services[i]
 return [title,prompt,'Hi Jainam, I’d like to talk about '+title+'. My idea is…']}
function atContext(){
 if(id('stageArt').getBoundingClientRect().top<innerHeight*.47){contextCue(pg==='index'||pg==='projects'?w.cues[2]:w.cues[3]);return}if(pg==='services'){contextCue(serviceCue(window.lab?.index??0));return}
 let sections=qa('main section:not(#contact)'),r=sections.filter(o=>o.getBoundingClientRect().top<innerHeight*.47).at(-1)
 if(r?.id==='stageArt'||r?.id==='outside'){contextCue(w.cues[3]);return}
 if(r?.id==='journey'){contextCue(w.cues[1]);return}
 if(pg==='projects'){
 let index=['rachana','divine','becoming','films','production'].indexOf(r?.id)
 if(r?.id==='research'){contextCue(w.cues[5]);return}
 if(index!==-1){contextCue([r.querySelector('h2').textContent,...w.enquiries[index]]);return}
 if(r?.id==='skills'&&id('skillTitle').textContent===w.skills[10][0]){contextCue(w.cues[4]);return}
 contextCue(w.cues[2]);return
 }
 if(pg==='index'&&r?.classList.contains('showcase')){contextCue([w.home[9],...w.enquiries[0]]);return}
 contextCue(w.cues[0])
}
function closingCue(){if(pg==='projects')return w.cues[2];if(pg==='about')return w.cues[0];if(pg==='services')return w.cues[2];return w.cues[2]}
// Scrolling, layout changes and focus must never replace a visitor's choice.
contextCue(closingCue())
q('.quickTalk').onclick=e=>{e.preventDefault();if(id('contact').getBoundingClientRect().top>innerHeight*.47)atContext();window.jump('contact')}
on('#mic',serviceEvent)
on('#bigTalk',()=>{id('emailLink').click()})
q('.reasons').remove()


new IntersectionObserver(([e])=>{b.classList.toggle('inContact',e.isIntersecting);if(!e.isIntersecting)v.pause()},{threshold:.18}).observe(id('contact'))
function offscreen(el,x){new IntersectionObserver(([e])=>{if(!e.isIntersecting)x.pause()}).observe(el)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)solo(null)})
addEventListener('pagehide',()=>solo(null))
if(pg==='index'){
 addEventListener('scroll',()=>b.classList.toggle('belowHero',scrollY>innerHeight*.8));const n=q('h1.name');n.textContent='';for(const [j,part] of w.home[0].split(' ').entries()){let wrap=el('span');wrap.style.setProperty('--i',j*3);[...part].forEach((letter,i)=>{let l=el('em',null,letter);l.style.setProperty('--j',i);wrap.append(l)});if(j)n.append(' ');n.append(wrap)}
 say('#profession',w.home[1]);say('#special',w.home[2]);say('#exploreLabel',w.home[3])
 let timer
 function point(e){const r=n.getBoundingClientRect();let on=e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;n.classList.toggle('lit',on);if(on)n.style.setProperty('--mx',(e.clientX-r.left)/r.width*100+'%')}
 addEventListener('pointermove',point);addEventListener('pointerdown',e=>{point(e);clearTimeout(timer);timer=setTimeout(()=>n.classList.remove('lit'),1500)})
}

if(pg==='index'){
 const room=id('discover'),stars=id('firstGlint'),c=stars.getContext('2d')
 function meeting(){let [heading,title,line]=w.openings[p.opening]||w.openings[0];say('#meetTitle',heading);id('meetLine').replaceChildren(...title.split(/(AI tools|comedy|exactly what I meant)/gi).map((part,i)=>i%2?el('em',null,part):part));say('#meetNote',line);id('meetNote').hidden=!line;q('#discover .actions a:first-child').textContent=w.home[6]+' ↗';q('#discover .actions a:last-child').textContent=w.home[7]+' ↗'}
 meeting();sync.push(k=>{if(k==='opening')meeting()})
 let target=.5
 room.onpointermove=e=>target=e.clientX/innerWidth
 let drift=.5
 function trail(now){let rect=room.getBoundingClientRect(),fw=Math.floor(rect.width),fh=Math.floor(rect.height)
 if(fw<1||fh<1)return
 if(stars.width!==fw||stars.height!==fh){stars.width=fw;stars.height=fh}
 let f=p.motion?Math.min(1,Math.max(0,(innerHeight-rect.top)/innerHeight)):1,t=p.motion?now/845:0
 drift+=(target-drift)*.05
 room.style.setProperty('--enter',Math.min(1,f*1.35));c.clearRect(0,0,fw,fh)
 let x=fw*(fw<710?.89:.805)+fw*.055*(drift-.5),y=fh*(fw<710?.82:.5)+45*Math.sin(t*.31),rad=Math.min(fw*.26,fh*.47)
 c.save();c.translate(x,y);c.rotate(-.62)
 for(let i=0;i<27;i++){let r=rad*(.55+.027*i);c.lineWidth=i===15?1.7:.6;c.strokeStyle='rgba('+(p.theme==='light'?'87,68,161,':'233,208,155,')+(i===15?.64:.28)+')'
 c.beginPath();c.ellipse(0,0,r,r*(.36+.12*Math.sin(t*.5+i*.047)),i*.019+.1*Math.sin(t*.29),0,Math.PI*2);c.stroke()
 let z=i*.27+t*.55;c.beginPath();c.arc(Math.cos(z)*r,Math.sin(z)*r*.46,i%4===0?2.1:1,0,6.29);c.fillStyle='#ffd091';c.fill()}
 c.restore()
 for(let i=0;i<110;i++){let a=i*5.31+.056*t,r=(i*17.9%fw)*(f*.68+.43);let xx=x+r*Math.sin(a),yy=y+r*Math.cos(a);c.fillStyle='rgba(249,226,184,'+(.4+.35*Math.sin(t+i))+')';c.beginPath();c.arc(xx,yy,.5+(i%3)*.45,0,6.29);c.fill()}
 }
 trail(0);periodic(room,trail)
}
if(pg==='services'){
 let stage=q('.fixedArt'),cv=el('canvas','lumen'),c=cv.getContext('2d');stage.insertBefore(cv,q('.artSpace'))
 let u=.6,h=.5;addEventListener('pointermove',e=>{u=e.clientX/innerWidth;h=e.clientY/innerHeight})
 let tip=el('button','fromBrief','Continue to Let’s talk ↗')
 q('#brief .briefbody .actions').after(tip)
 qa('button[data-s]').forEach(o=>o.addEventListener('click',()=>{
 let [i,j]=o.dataset.s.split(',').map(Number),[title,desc,prompt]=w.services[i][3][j],idea=id('idea')
 function send(){let msg=i===4&&j===2?w.cues[3][2]:'Hi Jainam, I’d like to discuss '+title+'.'
 if(idea.value.trim())msg+='\n\n'+idea.value.trim()
 id('write').href='mailto:'+mail+'?subject='+encodeURIComponent(title)+'&body='+encodeURIComponent(msg)
 id('chat').href='https://wa.me/'+phone+'?text='+encodeURIComponent(msg)
 return msg}
 idea.oninput=()=>{o.dataset.note=idea.value;send()};send()
 tip.onclick=()=>{let msg=send();id('brief').close();contextCue([title,prompt,msg],w.services[i][0]+' · '+title);window.jump('contact')}
 }))
 function aura(now){let t=p.motion?now/1860:0,r=stage.getBoundingClientRect(),ww=stage.clientWidth,hh=stage.clientHeight
 if(!ww||!hh)return
 if(cv.width!==ww||cv.height!==hh){cv.width=ww;cv.height=hh}
 c.clearRect(0,0,ww,hh);c.globalCompositeOperation='lighter'
 let x=ww*(ww>760?.745:.52)+38*(u-.5),y=hh*(ww>760?.5:.27)+30*(h-.5),z=Math.min(ww*.34,hh*.5)
 let tone=['130,190,255','255,170,85','129,249,224','173,196,255','255,203,132'][lab.index]
 for(let i=0;i<3;i++){let xx=x+z*.6*Math.sin(t+i*2.18),yy=y+z*.56*Math.cos(t*.8+i*1.9);let g=c.createRadialGradient(xx,yy,1,xx,yy,z*.91);g.addColorStop(0,'rgba('+tone+',.17)');g.addColorStop(1,'rgba('+tone+',0)');c.fillStyle=g;c.fillRect(xx-z,yy-z,z*2,z*2)}
 for(let i=0;i<73;i++){let ang=i*1.814+t*.078,rr=z*(.52+(i*7.453%1)*1.25),xx=x+rr*Math.cos(ang),yy=y+rr*Math.sin(ang)-9*Math.sin(i+t)
 c.fillStyle='rgba('+tone+','+(.28+.23*Math.sin(i+t*1.4))+')';c.beginPath();c.arc(xx,yy,.55+(i%5)*.25,0,6.29);c.fill()}
 }
 aura(0);periodic(stage,aura)
}


if(pg==='services'){
 say('#brief strong',w.labels[15]);id('idea').placeholder=w.labels[16];say('.briefbody small',w.labels[17])
 let route=el('a','seeWork',w.labels[14]+' ↗'),inviteCard=el('div','invitation')
 q('.briefbody').prepend(inviteCard);inviteCard.innerHTML='<small>✦</small><i>You’re invited</i><span>WITH LOVE</span>'
 qa('button[data-s]').forEach(o=>o.addEventListener('click',()=>{const [i,j]=o.dataset.s.split(',').map(Number);inviteCard.hidden=i!==4||j!==0;route.href='projects.html#'+[['research','divine','rachana'],['films','becoming','production'],['divine','rachana','divine'],['production','films','production'],['becoming','becoming','stageArt']][i][j]}))
}

if(pg==='about'){
 const hero=id('about'),ph=q('.photo'),light=id('day'),sky=id('nightPic'),app=id('cycling'),bless=id('blessing')
 let scene=p.land,fade=scene,word=0,line=0,held=false,lastT=0,played=0
 function switchTo(idx){scene=idx;hero.dataset.mode=idx;ph.setAttribute('aria-pressed',!!idx);say('#sceneName',w.about[2+idx]);if(!p.motion)paint(performance.now())}
 let entered=-999
 ph.onpointerenter=e=>{if(e.pointerType==='mouse'&&matchMedia('(hover:hover)').matches){entered=performance.now();switchTo(1-scene)}}
 ph.onclick=e=>{if(!e.detail||e.pointerType!=='mouse'||performance.now()-entered>650)switchTo(1-scene)}
 on('#landSwitch',()=>switchTo(1-scene))
 hero.onclick=e=>{if(!e.target.closest('button,a,h1,p,.mini'))switchTo(1-scene)}
 const words=w.intro.filter(x=>x.trim()),lines=w.spirit.filter(x=>x.trim())
 function resize(){app.style.fontSize='';const first=q('.words h1>span:first-child');let width=q('.words h1').clientWidth-parseFloat(getComputedStyle(app).fontSize)*.4-(getComputedStyle(q('.words h1 br')).display==='none'?first.getBoundingClientRect().width:0);if(app.offsetWidth>width&&width>1)app.style.fontSize=(width/app.offsetWidth)+'em'}
 function rotate(){app.textContent=words[word%words.length]||w.home[0];bless.textContent=lines[line%lines.length]||'';resize();if(word&&p.motion){app.animate([{transform:'translateY(15%)',opacity:0,filter:'blur(5px)'},{transform:'none',opacity:1,filter:'blur(0)'}],{duration:620,easing:'ease-out'});if(word%3===0)bless.animate([{opacity:0,transform:'translateY(7px)'},{}],{duration:700})}}
 on('#hold',()=>{held=!held;id('hold').textContent=held?'Resume words':w.labels[29];id('hold').setAttribute('aria-pressed',held)})
 function paint(t){let dt=Math.min(260,t-lastT);lastT=t
 if(!p.motion)fade=scene;else fade+=(scene-fade)*(1-Math.exp(-dt/230))
 if(p.motion&&!held){played+=dt;if(played>2220){word++;if(word%3===0)line++;played=0;rotate()}}
 window.paintSky?.(t*.00145,fade)}
 rotate();document.fonts.ready.then(resize);addEventListener('resize',resize);switchTo(scene);periodic(hero,paint)
 const kgf=audio('kgf.mp3')
 ph.addEventListener('click',startNav)
const journey=id('journey'),key=id('walkPlay')
 let profileShortcut=el('button','under profileShortcut',w.profiles[0]+' ↓');profileShortcut.onclick=()=>parent.showProfiles();q('.chapterButtons').append(profileShortcut)
 say('#journeyLink',w.labels[4]+' ↓');say('.chapterHead h2',w.labels[4]);say('#seeAll',w.labels[3]+' ＋')
 let complete=false,walking=false,raf=0,lastStop=-1,manualMute=false,inJourney=false
const last=w.chapters.length-1,under=audio('kgf.mp3',false,.72)
function chapter(i){
 if(lastStop===i)return
 lastStop=i
 const night=id('night')
 if((night.getAttribute('aria-pressed')==='true')!==(i%2===0))night.click()
}
function walk(){
 if(kgf.paused)return
 let f=Math.min(1,kgf.currentTime/(kgf.duration||29.906)),step=Math.min(last,Math.floor(f*(last+1)))
 const pos=Math.min(1,Math.max(0,(f*(last+1)-.5)/last))
 const d=journey.offsetHeight-q('.skyPin').offsetHeight
 if(p.motion&&d>0)window.scrollTo({top:scrollY+journey.getBoundingClientRect().top+d*(.05+pos*.9),behavior:'instant'})
 else if(step!==window.walkIndex?.())window.walkTo?.(step)
 chapter(step);raf=requestAnimationFrame(walk)
}
function stopWalk(){cancelAnimationFrame(raf);walking=false;key.textContent=complete?'↻ Replay journey':kgf.currentTime>0?'▶ Resume journey':'▶ '+w.labels[2]}
kgf.onplay=()=>{walking=true;key.textContent='Ⅱ Pause journey';cancelAnimationFrame(raf);walk()}
kgf.onpause=stopWalk
kgf.onended=()=>{complete=true;stopWalk();chapter(last)}
key.onclick=()=>{
 manualMute=true
 if(!kgf.paused){kgf.pause();return}
 if(!id('history').hidden)id('seeAll').click()
 if(complete||!kgf.currentTime){complete=false;kgf.currentTime=0;lastStop=-1}
 if(!p.motion)window.jump('journey',true)
 runAudio(kgf)
}
function scoreScroll(){
 const box=journey.getBoundingClientRect(),here=box.top<innerHeight*.48&&box.bottom>innerHeight*.45
 if(here&&!inJourney){inJourney=true;tryScore()}
 if(!here&&inJourney){inJourney=false;manualMute=false;under.pause();kgf.pause()}
}
function tryScore(){
 if(!inJourney||!id('history').hidden||!vol()||manualMute||!kgf.paused||!under.paused||!p.motion||under.ended)return
 solo(under);under.play().catch(()=>{})
}
addEventListener('scroll',scoreScroll,{passive:true})
for(const ev of ['touchend','click','keydown'])document.addEventListener(ev,e=>{if(!e.target.closest('button,textarea,a'))tryScore()},{passive:true})
id('seeAll').addEventListener('click',()=>{if(!id('history').hidden)under.pause()})
music.addEventListener('click',()=>{if(inJourney)manualMute=true})
requestAnimationFrame(scoreScroll)

function interrupt(){if(walking){manualMute=true;kgf.pause()}}
 addEventListener('wheel',interrupt,{passive:true});addEventListener('touchmove',interrupt,{passive:true})
 document.addEventListener('click',e=>{if(!e.target.closest('#walkPlay,#night,.soundWalk'))interrupt()},true)
 document.addEventListener('keydown',e=>{if(['ArrowRight','ArrowLeft','ArrowDown','ArrowUp','PageDown','PageUp','End','Home'].includes(e.key))interrupt()})
 sync.push(k=>{if(k==='land')switchTo(p.land);if(k==='theme'&&(id('night').getAttribute('aria-pressed')==='true')!==(p.theme==='dark'))id('night').click()})
}
if(pg==='projects'){
 const skills=w.skills,buttons=[],tune=audio('pirates.mp3')
let active=-1,pausedByUser=false,order=[],lastSlot=-1
const slot=()=>Math.min(skills.length-1,Math.floor(skills.length*tune.currentTime/(tune.duration||35)))
// One turn per skill. Avoid an apparent step to the neighbour at the start.
function shuffleTour(first){
 const pool=skills.map((_,i)=>i).filter(i=>i!==first)
 for(let i=pool.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[pool[i],pool[j]]=[pool[j],pool[i]]
 }
 if(first!=null)pool.unshift(first)
 else{
  const n=pool.findIndex(i=>i!==active&&i!==(active+1)%skills.length)
  if(n>0)[pool[0],pool[n]]=[pool[n],pool[0]]
 }
 return pool
}
function advanceTour(){
 if(tune.paused||!order.length)return
 const now=slot()
 if(now===lastSlot)return
 lastSlot=now;show(order[now])
}
function show(i){
 i=(i+skills.length)%skills.length
 if(active===i)return
 active=i;buttons.forEach((o,j)=>{o.setAttribute('aria-pressed',j===i);o.classList.toggle('hit',j===i)})
 say('#group',pad(i+1)+'   /   '+pad(skills.length));say('#skillTitle',skills[i][0]);say('#skills #story',skills[i][1])
 qa('#bars button').forEach((x,j)=>x.classList.toggle('on',j===i))
 if(p.motion)id('skillTitle').animate([{opacity:0,transform:'translateY(8px)'},{}],{duration:330})
}
function browse(i){
 if(!tune.paused){pausedByUser=true;tune.pause()}
 show(i);showTour()
}
function strike(i){
 if(pausedByUser||!vol()){browse(i);return}
 if(tune.paused){
  tune.currentTime=0;order=shuffleTour(i);lastSlot=0;show(i);runAudio(tune)
 }else{
  // Honour a directly played key, then shuffle the remaining ones.
  lastSlot=slot();order.splice(lastSlot,skills.length,...shuffleTour(i).slice(0,skills.length-lastSlot));show(i)
 }
}
skills.forEach(([title],i)=>{
 const o=el('button'),sharp=[1,3,6,8,10].includes(i)
 buttons.push(o);o.append(el('span',null,title.trim()[0]?.toUpperCase()||''))
 o.setAttribute('aria-label',title);o.onclick=()=>strike(i)
 if(sharp)o.style.left=id('ivory').children.length/7*100+'%'
 id(sharp?'ebony':'ivory').append(o)
 const mark=el('button');mark.setAttribute('aria-label',title);mark.onclick=()=>browse(i);id('bars').append(mark)
})
function showTour(){say('#tour',tune.paused?(tune.ended?'↻ Replay skills':tune.currentTime?'▶ Resume skills':'▶ '+w.labels[0]):'Ⅱ Pause skills')}
tune.onplay=showTour;tune.onpause=()=>{if(!tune.ended)pausedByUser=true;showTour()}
tune.onended=()=>{pausedByUser=false;lastSlot=-1;showTour()}
tune.ontimeupdate=advanceTour
on('#tour',()=>{
 if(!tune.paused){pausedByUser=true;tune.pause();return}
 pausedByUser=false
 if(tune.ended)tune.currentTime=0
 lastSlot=slot()
 if(!order.length||!tune.currentTime)order=shuffleTour()
 else{
  // Resume from the same audio position and immediately light a different key.
  let choices=order.slice(lastSlot+1).filter(i=>i!==active)
  if(!choices.length)choices=skills.map((_,i)=>i).filter(i=>i!==active)
  const next=choices[Math.floor(Math.random()*choices.length)]
  const pool=order.slice(lastSlot).filter(i=>i!==next)
  for(let i=pool.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1))
   ;[pool[i],pool[j]]=[pool[j],pool[i]]
  }
  order.splice(lastSlot,skills.length,next,...pool.slice(0,skills.length-lastSlot-1))
 }
 show(order[lastSlot])
 runAudio(tune)
})
offscreen(id('skills'),tune)
on('#prevSkill',()=>browse(active-1));on('#nextSkill',()=>browse(active+1))
showTour();show(0)

const list=id('skillList')
 function reader(practice){tune.pause();id('listRows').replaceChildren();say('#skillList h3',practice?'7 skill areas':w.labels[1]);(practice?w.practice:skills).forEach((row,i)=>{let item=el(practice?'details':'div',practice?'':'plainSkill'),head=el(practice?'summary':'span',null,pad(i+1)+'      '+row[0]);item.append(head);item.append(el('p',null,row[1]));if(practice)item.append(el('p',null,row[3]));id('listRows').append(item)});list.showModal();list.scrollTop=0}
 on('#allSkills',()=>reader(false));on('#seven',()=>reader(true));qa('.reader').forEach(d=>d.querySelector('.circle').onclick=()=>d.close())
 qa('.case').forEach((o,i)=>{let r=w.projects[i];o.querySelector('.tiny').textContent=r[0];o.querySelector('h2').textContent=r[1];o.querySelector('p').textContent=r[2];o.querySelector('[data-view]').textContent=w.labels[[8,10,11][i]]+' ↗'
 if(i===0){let shop=o.querySelector('.under');shop.textContent=w.labels[9]+' ↗';shop.href=external(w.links[0]);shop.hidden=!external(w.links[0])}
 if(i===1){o.querySelector('.copy').append(el('small','otherApps',r[4]));id('divineForm').href=external(w.links[4])}
 if(i===2){o.querySelector('.copy p').append(el('small','signedBook',r[3]));let link=el('button','nextBook',r[4]+' ↗');link.onclick=()=>id('bookGallery').showModal();o.querySelector('.copy').append(link);say('#flip',w.labels[12]+' ↻');let art=el('img');art.alt='Shripal and Mayna under the moon';art.src='media/epic.png';id('bookViews').append(art,el('p',null,r[5]))}})
 const glow=id('bookLight'),c=glow.getContext('2d')
 periodic(glow,now=>{let x=glow.clientWidth,y=glow.clientHeight;if(glow.width!==x||glow.height!==y){glow.width=x;glow.height=y}c.clearRect(0,0,x,y);let t=now*.00048
 for(let a=0;a<39;a++){let a1=a/39,h=y*(.65+.1*Math.sin(t+a1)+.36*a1);c.beginPath();c.moveTo(-10,h);c.bezierCurveTo(.42*x,h+.43*y,.73*x,h-.66*y,x+15,y*(.22+.46*a1+.15*Math.sin(t)));c.strokeStyle='rgba(253,190,115,'+(.065+.08*a1)+')';c.stroke()}
 for(let j=1;j<=85;j++){let xx=(x*((j*.779)%1)+40*Math.sin(j+t)),yy=(y*(j*.617%1)-t*19%y+y)%y;c.fillStyle='rgba(255,229,185,'+(.3+.25*Math.sin(j+3*t))+')';c.beginPath();c.arc(xx,yy,.5+j%3*.5,0,6.29);c.fill()}})
 let sheet=q('.prints'),filmIndex=0
 ;[1,4,5].forEach((j,i)=>{let a=el('article'),im=el('img');im.src='media/film'+[0,2,3][i]+'.jpg';im.alt=w.projects[3][j];a.append(im,el('small',null,pad(i+1)+'   /   '+w.credits[i]),el('h3',null,im.alt));sheet.append(a)})
 const slides=[...sheet.children],lastFilm=slides.length-1
 sheet.setAttribute('role','region')
 sheet.setAttribute('aria-label','Stuti & Stavan covers. Swipe left or right, or use the arrow keys.')
 sheet.tabIndex=0
 id('filmPrev').textContent='←';id('filmNext').textContent='→'
 const filmNumber=id('filmNo')
 filmNumber.setAttribute('aria-live','polite')
 const cue=el('span','swipeCue','Swipe left')
 q('.filmCtrl').append(cue)
 let filmFrame=0,goTo=-1
 function films(){
  filmFrame=0
  const progress=sheet.scrollLeft/Math.max(1,sheet.clientWidth)
  filmIndex=Math.min(lastFilm,Math.max(0,Math.round(progress)))
  if(goTo===filmIndex)goTo=-1
  const text=pad(filmIndex+1)+'   /   '+pad(slides.length)
  if(filmNumber.textContent!==text)filmNumber.textContent=text
  const direction=filmIndex===lastFilm?'Swipe right':'Swipe left'
  if(cue.textContent!==direction)cue.textContent=direction
  slides.forEach((o,i)=>{
   let d=p.motion?Math.max(-1,Math.min(1,i-progress)):0
   o.style.setProperty('--shift',d.toFixed(3))
   o.style.setProperty('--distance',Math.abs(d).toFixed(3))
   o.setAttribute('aria-hidden',String(i!==filmIndex))
  })
 }
 function scrollToFilm(i,instant=false){
  goTo=Math.min(lastFilm,Math.max(0,i))
  sheet.scrollTo({left:goTo*sheet.clientWidth,behavior:p.motion&&!instant?'smooth':'instant'})
  films()
 }
 const stepFilm=n=>scrollToFilm(((goTo<0?filmIndex:goTo)+n+slides.length)%slides.length)
 sheet.addEventListener('scroll',()=>{if(!filmFrame)filmFrame=requestAnimationFrame(films)},{passive:true})
 sheet.addEventListener('scrollend',()=>{goTo=-1;films()})
 sheet.addEventListener('keydown',e=>{
  if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
   e.preventDefault()
   scrollToFilm(e.key==='Home'?0:e.key==='End'?lastFilm:filmIndex+(e.key==='ArrowRight'?1:-1))
  }
 })
 // Horizontal input stays in the gallery. Vertical scrolling stays with the page.
 sheet.addEventListener('wheel',e=>{
  if(e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||Math.abs(e.deltaY)<1||e.shiftKey)return
  // Standard mouse wheels can step through a cover under the pointer.
  if(e.deltaMode===0&&Math.abs(e.deltaY)<50)return
  let n=Math.sign(e.deltaY)
  if((n<0&&filmIndex===0)||(n>0&&filmIndex===lastFilm))return
  e.preventDefault()
  if(performance.now()-wheelStamp>440){wheelStamp=performance.now();stepFilm(n)}
 },{passive:false})
 let wheelStamp=-1000
 let drag
 sheet.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='mouse'||e.button!==0)return
  drag={start:e.clientX,i:filmIndex}
  sheet.setPointerCapture(e.pointerId);sheet.classList.add('dragging');e.preventDefault()
 })
 sheet.addEventListener('pointermove',e=>{
  if(drag)sheet.scrollLeft=drag.i*sheet.clientWidth+drag.start-e.clientX
 })
 sheet.addEventListener('lostpointercapture',e=>{
  if(!drag)return
  let delta=drag.start-e.clientX
  sheet.classList.remove('dragging')
  scrollToFilm(drag.i+(Math.abs(delta)>30?Math.sign(delta):0));drag=null
 })
 on('#filmPrev',()=>stepFilm(-1));on('#filmNext',()=>stepFilm(1))
 new ResizeObserver(()=>scrollToFilm(filmIndex,true)).observe(sheet)
 sync.push(k=>{if(k==='motion')scrollToFilm(filmIndex,true)});films()

id('paperURL').href=external(w.projects[4][6])

}
{
 const foil=id('foil'),fc=foil.getContext('2d',{willReadFrequently:true}),spark=id('chips'),sc=spark.getContext('2d'),fx=audio('foil-rub.wav',true,.40)

 const song=audio(pg==='index'?'rolex.mp3':'dhurandhar.mp3',false,.60)
 let songPlayed=false,fadeSong
 function scoreStart(){
  lightCue('touch');
  if(!p.scratchOn||!vol()||p.score===2)return
  if(!songPlayed||song.paused&&!song.ended){solo(null);songPlayed=true;clearInterval(fadeSong);song.currentTime=0;song.volume=song.gain*vol()
   if(p.score===0)song.play().catch(()=>{songPlayed=false})}
 }
 function finishSong(){clearInterval(fadeSong);if(song.paused)return
  let start=performance.now(),gain=song.volume
  fadeSong=setInterval(()=>{let k=1-(performance.now()-start)/1300
    if(k<=0){song.pause();clearInterval(fadeSong);song.volume=vol()*song.gain}
    else song.volume=gain*k},44)}
 function resetSong(){clearInterval(fadeSong);song.pause();songPlayed=false}
 offscreen(id('stageArt'),song);offscreen(id('stageArt'),fx)
 sync.push(k=>{if(k==='score'){resetSong();p.scratchOn=p.score!==2;save();hush();soundState()}})


 let img=0,was=false,pointer=null,prev=null,frame=0,lastCheck=0,quiet,particles=[],rubbed=false
 const wideCard=matchMedia('(min-width: 961px), (min-width: 761px) and (orientation: landscape)');let size=wideCard.matches?1440:810,H=wideCard.matches?810:1215,back=el('canvas');back.width=size;back.height=H
 function portraitFoil(fc,w,h){
 const g=fc.createLinearGradient(0,0,w,h)
 ;['#775227','#ffdc9a','#ffefc6','#be8f49','#ffecba','#e3ba77','#937446'].forEach((c,i)=>g.addColorStop(i/6,c))
 fc.fillStyle=g;fc.fillRect(0,0,w,h)
 fc.save()
 fc.translate(w*.5,h*.5);if(w>h){fc.rotate(Math.PI/2);fc.scale(1,w/1215)}else fc.scale(w/810,h/1215)
 fc.strokeStyle='#85541f99';fc.lineWidth=2
 fc.strokeRect(-382,-584,764,1168)
 fc.strokeStyle='#fff6ce';fc.strokeRect(-375,-577,750,1154)
 for(let s of [-1,1]){fc.save();fc.scale(s,s)
 for(let i=0;i<38;i++){fc.beginPath();fc.strokeStyle='#633d1e45';fc.lineWidth=1.1;fc.ellipse(-254,-586,118+i*11,220+i*6,-.86,0,Math.PI*2);fc.stroke()}
 fc.restore()}
 if(w>h)fc.scale(1,1215/w)
 for(let i=0;i<104;i++){let a=2*Math.PI*i/104,r=178+(i%4?23:62);fc.strokeStyle='#68411a88';fc.beginPath();fc.moveTo(161*Math.cos(a),161*Math.sin(a));fc.lineTo(r*Math.cos(a),r*Math.sin(a));fc.stroke()}
 for(let r of [148,154,264]){fc.beginPath();fc.arc(0,0,r,0,Math.PI*2);fc.stroke()}
 function star(x,y,r){fc.save();fc.translate(x,y);fc.beginPath();fc.moveTo(0,-r);for(let i=0;i<4;i++){fc.quadraticCurveTo(r*.095,-r*.09,r,0);fc.rotate(Math.PI/2)}fc.closePath();fc.fillStyle='#583717';fc.fill();fc.restore()}
 star(0,0,120);star(78,-78,26);star(-78,78,18);star(0,-320,15);star(0,320,15);fc.restore()
 foilCaption(fc,w,h,false)
 let pix=fc.getImageData(0,0,w,h)
 for(let i=0;i<pix.data.length;i+=4){let d=(Math.random()-.5)*20;for(let k=0;k<3;k++)pix.data[i+k]+=d}
 fc.putImageData(pix,0,0)
}

function foilCaption(fc,width,height,mic){
 const tall=height>width
 fc.save()
 fc.textAlign='center';fc.textBaseline='middle'
 fc.font='bold '+(tall?49:mic?61:54)+'px Georgia, serif'
 fc.shadowColor='#fff7db';fc.shadowBlur=4;fc.shadowOffsetY=2
 fc.fillStyle='#402710'
 fc.fillText('Scratch to reveal',width/2,tall?1012:mic?620:722,width*.83)
 fc.restore()
}

function printFoil(){foil.width=spark.width=size;foil.height=spark.height=H;if(pg==='index'||pg==='projects'){portraitFoil(fc,size,H);back.getContext('2d').drawImage(foil,0,0);return}
 let g=fc.createLinearGradient(0,0,size,H)
 ;['#85704d','#f3d9a4','#a68959','#eed39a','#fceac0','#af935b','#ecd09a'].forEach((color,i)=>g.addColorStop(i/6,color));fc.fillStyle=g;fc.fillRect(0,0,size,H)
 fc.strokeStyle='#6e4a2544';fc.lineWidth=1.2
 for(let side=0;side<2;side++){fc.save();if(side){fc.translate(size,H);fc.rotate(Math.PI)}
 for(let i=0;i<55;i++){fc.beginPath();fc.ellipse(15,75,200+i*12,74+i*10,.68,0,Math.PI*2);fc.stroke()}fc.restore()}
 let pix=fc.getImageData(0,0,size,H);for(let i=0;i<pix.data.length;i+=4){let d=(Math.random()-.5)*30;for(let k=0;k<3;k++)pix.data[i+k]+=d}fc.putImageData(pix,0,0)
 fc.save();fc.lineWidth=2;fc.strokeStyle='#fff1c3aa';fc.strokeRect(23,23,size-46,H-46);fc.strokeStyle='#44321d8c';fc.strokeRect(30,30,size-60,H-60);fc.translate(size/2,H>size?540:345)
 for(let j=0;j<4;j++){fc.strokeStyle='#53381488';fc.lineWidth=j?1:3;fc.beginPath();fc.arc(0,0,140+7*j,0,Math.PI*2);fc.stroke()}
 fc.strokeStyle='#40291a';fc.fillStyle='#40291a';fc.lineJoin=fc.lineCap='round';fc.lineWidth=8
 fc.beginPath();fc.roundRect(-38,-95,76,130,38);fc.stroke()
 for(let j=0;j<4;j++){let y=-53+15*j;fc.beginPath();fc.moveTo(-35,y);fc.lineTo(-19,y);fc.moveTo(35,y);fc.lineTo(19,y);fc.stroke()}
 fc.beginPath();fc.moveTo(-65,-18);fc.lineTo(-65,-1);fc.arc(0,-1,65,Math.PI,0,true);fc.lineTo(65,-18);fc.moveTo(0,64);fc.lineTo(0,95);fc.moveTo(-33,95);fc.lineTo(33,95);fc.stroke()
 for(let j=-1;j<=1;j+=2){for(let n=0;n<(H>size?12:32);n++){let height=6+Math.abs(Math.sin(n*.5)*Math.cos(n*.22))*68;fc.fillRect(j*(192+14*n),-height,4,2*height)}}
 
 
 fc.restore();foilCaption(fc,size,H,true);back.getContext('2d').drawImage(foil,0,0)
 }
 // Keep the real rubbing sample and layer short, velocity-sensitive grains over it.
 let context,grit,brushLevel,frictionBuffer,returnLevel,pressing=false
 fx.preload='auto'
 function soundGrain(speed){
  if(!context){
   const Context=window.AudioContext||window.webkitAudioContext
   if(!Context)return
   context=new Context()
   brushLevel=context.createGain();brushLevel.gain.value=0
   brushLevel.connect(context.destination)
   const rate=context.sampleRate
   frictionBuffer=context.createBuffer(1,Math.round(rate*1.2),rate)
   const pcm=frictionBuffer.getChannelData(0)
   let low=0,mid=0,texture=.45
   for(let n=0;n<pcm.length;n++){
    const noise=Math.random()*2-1
    low+=.105*(noise-low);mid+=.53*(noise-mid)
    if(Math.random()<.005)texture=.18+Math.random()*.8
    pcm[n]=(mid-low)*texture*(.84+.16*Math.sin(n/rate*204))
   }
  }
  if(context.state==='suspended')context.resume().catch(()=>{})
  if(!grit){
   grit=context.createBufferSource();grit.buffer=frictionBuffer
   grit.loop=true;grit.connect(brushLevel);grit.start()
  }
  const now=context.currentTime,amount=Math.min(1,speed/55)
  grit.playbackRate.setTargetAtTime(.78+.55*amount,now,.02)
  brushLevel.gain.setTargetAtTime(vol()*fx.gain*(.4+.55*amount),now,.008)
 }
 function stroke(speed){
  if(!p.scratchOn||p.score===2||!vol()||was)return
  if(!pressing){
   pressing=true;clearInterval(returnLevel)
   if(!song.paused)song.volume=vol()*song.gain
   if(fx.paused){fx.volume=vol()*fx.gain;fx.play().catch(()=>{})}
  }
  try{soundGrain(speed)}catch{}
  clearTimeout(quiet);quiet=setTimeout(hush,115)
 }
 function hush(){
  clearTimeout(quiet);fx.pause()
  if(grit){
   brushLevel.gain.setTargetAtTime(0,context.currentTime,.011)
   grit.stop(context.currentTime+.042);grit=null
  }
  if(!pressing)return
  pressing=false;clearInterval(returnLevel)
  if(was||song.paused||Math.abs(song.volume-vol()*song.gain)<.005)return
  const t=performance.now(),start=song.volume
  returnLevel=setInterval(()=>{
   const u=Math.min(1,(performance.now()-t)/240)
   if(pressing||was||song.paused||!vol()){clearInterval(returnLevel);return}
   song.volume=Math.min(1,start+(vol()*song.gain-start)*u)
   if(u>=1)clearInterval(returnLevel)
  },24)
 }
 sync.push(k=>{if(k==='volume'||k==='motion')hush()})
 addEventListener('pagehide',hush)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hush()})
 new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)hush()}).observe(foil)

 const isPortfolio=pg==='index'||pg==='projects'
// Page ownership is fixed, including when this browser remembers a legacy photo choice.
const initialArt=pg==='services'?1:0
function startEnquiry(){if(!was)return;if(isPortfolio){contextCue(w.cues[2]);window.jump('contact')}else serviceEvent()}
// Each card opens once for the lifetime of this page, including internal navigation.
const opened=parent.openedFoils??=Object.create(null)
const cardScene=id('stageArt'),cardHeading=pg==='about'?q('#outside .copy h2'):id('punchline')
const curves={"rolex":[0,0,0,20,5,7,0,0,4,0,0,0,0,81,57,78,95,76,54,39,3,3,0,83,76,71,85,62,31,8,0,59,46,96,78,83,88,73,26,4,0,25,50,85,90,80,82,61,9,0,0,0,2,68,66,89,84,54,0,0,19,29,51,51,100,92,86,50,37,12,48,36,45,45,81,81,96,56,54,9,35,31,58,48,100,62,84,39,37,0,0,0,59,52,84,89,87,48,45,7,8,0,78,74,70,85,77,34,19,0,56,57,83,77,72,86,86,21,7,0,30,32,100,85,84,76,66,18,0,0,0,0,79,50,85,85,60,0,0,2,26,39,49,78,69,88,63,31,27,30,40,46,59,79,83,94,70,48,24,45,34,36,36,27,0,0,6,48,5,0,0,42,61,79,85,91,47,45,13,9,19,43,78,72,80,84,36,19,0,44,52,72,88,77,85,98,32,20,0,24,28,92,85,80,80,78,23,0,0,0,0,80,41,85,85,65,0,0,0,14,31,72,83,100,77,64,22,24,27,45,41,67,64,74,94,74,51,23,29,38,44,64,94,76,71,73,26,0,0,0,14,60,84,89,100,50,52,17,7,13,27,70,90,75,91,45,27,7,34,53,53,85,74,83,97,39,19,0,27,27,77,93,76,90,77,36,0,0,0,0,69,50,82,89,74,18,0,0,22,33,64,58,100,79,73,29,31,25,41,36,18,4,0,0,6,35,42,11,37,41,43,56,25,16,8,26,25,0,0,0,78,48,79,88,57,16,26,27,24,39,70,65,78,82,65,20,35,54,45,55,63,75,86,86,50,0,4,0,21,43,71,100,91,61,50,0,1,15,0,21,65,91,99,75,37,0,3,16,0,53,18,53,80,60,48,33,41,48,60,66,51,71,67,93,50,29,45,48,47,75,56,100,89,80,20,24,13,13,0,69,15,91,98,70,5,26,27,32,40,76,81,80,80,64,26,18,38,37,50,68,65,95,88,54,7,0,12,24,33,55,86,100,58,27],"dhurandhar":[0,0,0,0,0,0,0,2,41,94,39,20,42,80,38,14,19,24,12,8,14,10,0,3,75,81,2,5,49,100,100,86,10,81,65,15,3,6,12,74,76,1,0,58,85,12,14,28,84,30,1,3,9,7,9,6,5,0,0,82,74,4,2,60,100,87,86,25,100,72,16,14,8,14,99,63,0,0,61,75,15,18,55,88,30,6,10,17,4,7,9,5,0,1,82,60,6,6,62,88,78,66,30,83,44,10,8,13,27,87,44,0,0,78,82,1,11,54,95,31,8,7,16,8,12,6,8,0,0,91,44,6,2,54,72,65,49,34,76,32,0,0,0,24,86,23,0,0,68,62,0,3,56,83,12,4,12,11,11,7,6,4,0,18,97,50,12,5,94,86,96,58,46,100,32,8,7,12,37,90,25,0,0,90,69,7,11,78,85,0,4,11,12,6,14,8,12,0,18,88,41,10,6,72,75,93,52,41,99,24,12,8,5,50,91,31,0,0,88,48,5,5,62,75,0,4,16,19,13,11,8,2,0,37,81,26,9,15,92,77,92,40,55,84,14,7,3,10,54,79,0,0,0,0,0]},curve=pg==='index'?curves.rolex:curves.dhurandhar
let lastRub=-5000,lastFlash=-5000,power=0,beam=0,entryEffect
cardHeading.classList.add('musicHeading')
function lightCue(reason){
 if(!p.motion)return
 const now=performance.now()
 if(reason==='touch'&&now-lastFlash<650)return
 lastFlash=now
 const start=reason==='entry',rise=reason==='done'
 const effect=pg==='projects'?'translate(-15px,6px) rotate(-2deg)':pg==='services'?'translateY(12px) scale(.92)':pg==='about'?'translateY(10px)':'scale(1.12) translateY(7px)'
 entryEffect?.cancel()
 entryEffect=cardHeading.animate([
  {transform:start?effect:'none',opacity:start?.34:1,backgroundPosition:'112% 50%',filter:'blur('+(start?5:0)+'px)'},
  {offset:.46,transform:rise?'scale(1.065)':'scale(1.018)',opacity:1,backgroundPosition:'48% 50%',filter:'brightness(1.35) drop-shadow(0 2px 11px var(--halo))'},
  {transform:'none',opacity:1,backgroundPosition:'0% 50%',filter:'none'}
 ],{duration:start?1240:rise?1120:710,easing:'cubic-bezier(.23,.77,.34,1)'})
}
let headingIn=false
new IntersectionObserver(items=>{
 for(const item of items){
  if(item.intersectionRatio>.38&&!headingIn){headingIn=true;lightCue('entry')}
  if(!item.isIntersecting)headingIn=false
 }
},{threshold:[0,.4,.8]}).observe(cardHeading)
// Follow the recorded dynamics of the supplied file. The envelope contains only 16 brightness values per second.
cardScene.lightAt=t=>{
 if(!p.motion)return 0
 const playing=!song.paused&&song.volume>0&&p.score===0
 const pos=song.currentTime*16,bin=Math.floor(pos),fract=pos-bin
 const level=playing?((curve[bin]||0)*(1-fract)+(curve[bin+1]||0)*fract)*.01*Math.min(1,song.volume/(song.gain*vol()||1)):0
 const touch=Math.max(0,1-(t-lastRub)/350)
 const glow=Math.max(0,1-(t-lastFlash)/900)
 const energy=Math.min(1,level*.91+touch*.26+glow*.54)
 power+=(energy-power)*(energy>power?.67:.245)
 if(power<.005&&energy===0)power=0
 if(power!==0||beam!==0){
  beam=power
  cardHeading.style.setProperty('--note',power.toFixed(3))
  cardHeading.style.setProperty('--band',((playing?Math.sin(song.currentTime*3.6)*.5+.5:touch)*power*95).toFixed(2)+'%')
  cardScene.style.setProperty('--note',power.toFixed(3))
 }
 return power
}
sync.push(k=>{if(!p.motion){entryEffect?.cancel();power=beam=0;cardHeading.style.removeProperty('--note');cardHeading.style.removeProperty('--band');cardScene.style.removeProperty('--note')}})
function reveal(restoring=false){
 if(was)return;was=true;id('stageArt').classList.add('artVisible');hush();finishSong();foil.classList.add('cleared');q('.scratch').classList.add('open')
 say('#stageHint',isPortfolio?'':w.endings[img]);id('revealStage').hidden=false
 if(pg==='about')id('mic').hidden=true
 if(!restoring)lightCue('done')
 opened[pg]=true
 say('#revealStage',pg==='about'?'Talk about an event ↗':w.stage[1]+' ↗');id('audience').onclick=startEnquiry;foil.tabIndex=-1
 if(p.motion&&!restoring){for(let j=0;j<56;j++)add(size/2,H/2,30);animate()}
}
function reset(i){
 id('stageArt').classList.remove('artVisible');foil.tabIndex=0;resetSong();img=i;was=false;rubbed=false;pointer=null;prev=null;hush()
 q('.scratch').classList.remove('open');id('audience').onclick=null
 fc.globalCompositeOperation='source-over';fc.drawImage(back,0,0);foil.classList.remove('cleared')
 say('#stageHint','');id('revealStage').hidden=true
 if(opened[pg]!=null)reveal(true)
}
// After a long rub some mobile browsers send pointerup but omit the synthetic click.
function cardAction(button,action){
 let touch=null,lastTap=-Infinity,fallback
 button.addEventListener('pointerdown',e=>{
  touch=e.isPrimary&&e.pointerType!=='mouse'?[e.pointerId,e.clientX,e.clientY]:null
 })
 button.addEventListener('pointercancel',()=>touch=null)
 button.addEventListener('pointerup',e=>{
  const point=touch;touch=null
  if(!point||point[0]!==e.pointerId||!was||Math.hypot(e.clientX-point[1],e.clientY-point[2])>10)return
  const r=button.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return
  clearTimeout(fallback);fallback=setTimeout(()=>{if(was){lastTap=performance.now();action()}},190)
 })
 button.onclick=e=>{clearTimeout(fallback);if(e.detail===0||performance.now()-lastTap>500)action()}
}
if(pg!=='about'){
 const title=w.stage[{index:0,projects:3,services:4}[pg]]
 const h=id('punchline')
 h.textContent=title;h.setAttribute('aria-label',title)
}
wideCard.addEventListener('change',()=>{
 if(pointer!=null)release()
 particles.length=0
 let mask=el('canvas');mask.width=size;mask.height=H;mask.getContext('2d').drawImage(foil,0,0)
 size=wideCard.matches?1440:810;H=wideCard.matches?810:1215
 back.width=size;back.height=H;printFoil()
 if(rubbed&&!was){fc.globalCompositeOperation='destination-in';fc.drawImage(mask,0,0,size,H);fc.globalCompositeOperation='source-over'}
 if(was)fc.clearRect(0,0,size,H)
})
new IntersectionObserver(([e])=>{id('stageArt').classList.toggle('onStage',e.isIntersecting)},{threshold:0}).observe(id('stageArt'))

function add(x,y,speed){particles.push({x,y,u:(Math.random()-.5)*speed,v:-Math.random()*speed*.67,a:1,size:1.6+Math.random()*7})}
 function animate(){if(frame)return
 function step(){sc.clearRect(0,0,size,H);particles=particles.filter(x=>x.a>0);for(const point of particles){point.a-=.032;point.x+=point.u;point.y+=point.v;point.v+=.52;sc.save();sc.globalAlpha=Math.max(0,point.a);sc.translate(point.x,point.y);sc.rotate(point.a*12);sc.fillStyle=point.u>1?'#f8ce75':'#fff3cc';sc.fillRect(0,0,point.size,point.size*.54);sc.restore()}frame=particles.length?requestAnimationFrame(step):0}
 frame=requestAnimationFrame(step)}
 function check(){if(!rubbed||was)return;let bytes=fc.getImageData(0,0,size,H).data,n=0,total=0;for(let y=3;y<H;y+=13)for(let x=4;x<size;x+=13){n+=bytes[(y*size+x)*4+3]<35?1:0;total++}
 if(n/total>=.85)reveal()}
 function rub(e){if(pointer!==e.pointerId||was)return;lastRub=performance.now()
 const r=foil.getBoundingClientRect(),x=(e.clientX-r.left)*size/r.width,y=(e.clientY-r.top)*H/r.height
 let rad=size>H?Math.max(45,Math.min(54,33000/r.width)):Math.max(46,Math.min(57,19200/r.width));fc.globalCompositeOperation='destination-out';fc.lineCap='round';fc.lineWidth=rad*2;fc.strokeStyle='#000';fc.beginPath();fc.moveTo(prev?.x??x,prev?.y??y);fc.lineTo(x+.1,y+.1);fc.stroke()
 for(let j=0;j<24;j++){let ang=Math.random()*6.28,l=rad*(.93+.19*Math.random());fc.beginPath();fc.arc(x+Math.cos(ang)*l,y+Math.sin(ang)*l,Math.random()*7+.5,0,6.3);fc.fill()}
 if(prev&&p.scratchOn&&p.score!==2&&vol()&&Math.hypot(x-prev.x,y-prev.y)>1){stroke(Math.hypot(x-prev.x,y-prev.y))}
 if(p.motion){for(let j=0;j<4;j++)add(x+(Math.random()-.5)*rad,y,14);animate()}
 prev={x,y};rubbed=true;if(performance.now()-lastCheck>145){check();lastCheck=performance.now()}}
 function release(){hush();pointer=null;prev=null;check()}
 foil.onpointerdown=e=>{if(was||pointer!=null)return;foil.setPointerCapture(e.pointerId);pointer=e.pointerId;scoreStart();stroke(10);rub(e)}
 foil.onpointermove=rub;foil.onpointerup=foil.onpointercancel=foil.onlostpointercapture=release
 foil.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!was){scoreStart();reveal()}}}
 cardAction(id('revealStage'),startEnquiry);printFoil();reset(initialArt)
}
for(const item of mix){for(const type of ['play','pause','ended'])item.addEventListener(type,soundState)}
if(pg==='index'){
 const role=id('profession')
 role.classList.toggle('twoWords',/^Creative\s+Consultant$/i.test(role.textContent.trim()))
 const name=q('h1.name'),desc=q('.directoryV [data-t="home.18"]'),feature=id('featured')
 function refreshHome(){
  feature.hidden=!p.feature
  desc.textContent=w.bios[p.bio]
 }
 refreshHome();sync.push(k=>{if(['feature','bio'].includes(k))refreshHome()})
 let sweep,entered=false
 function shine(){
  if(!p.motion||!visible(name)||entered)return
  entered=true
  const start=performance.now()
  name.classList.add('firstSweep')
  role.animate([{transform:'perspective(480px) translateZ(-45px)',filter:'blur(3px) brightness(1)',offset:0},{filter:'blur(0) brightness(1.43)',offset:.54},{transform:'none'}],{duration:1250,delay:135,easing:'cubic-bezier(.16,.73,.23,1)'})
  function shineFrame(t){
    const f=Math.min(1,(t-start)/1650)
    name.style.setProperty('--beam',(-26+152*f)+'%')
    if(f<1&&p.motion)sweep=requestAnimationFrame(shineFrame)
    else name.classList.remove('firstSweep')
  }
  sweep=requestAnimationFrame(shineFrame)
 }
 function waitReady(){if(!window.sinceReady&&performance.now()<9000){requestAnimationFrame(waitReady);return}setTimeout(shine,320)}
 waitReady()
 let clearName
 function finger(e){
  if(e.pointerType==='mouse'||!p.motion)return
  let r=name.getBoundingClientRect()
  if(e.clientY<r.top||e.clientY>r.bottom)return
  name.classList.add('lit');name.style.setProperty('--mx',Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*100+'%')
  clearTimeout(clearName);clearName=setTimeout(()=>name.classList.remove('lit'),920)
 }
 addEventListener('pointermove',finger,{passive:true});addEventListener('pointerdown',finger,{passive:true})
}
if(pg==='services'){
 const model=id('jewels')
 let origin
 function expand(){id('burst').click()}
 id('burst').addEventListener('click',()=>{startNav();const on=!!window.lab?.burst;id('burst').setAttribute('aria-pressed',String(on));id('burst').setAttribute('aria-label',on?'Gather sculpture':'Expand sculpture')})
 model.addEventListener('pointerdown',e=>{origin=[e.clientX,e.clientY]})
 model.addEventListener('pointerup',e=>{if(origin&&Math.hypot(e.clientX-origin[0],e.clientY-origin[1])<9)expand();origin=null})
 model.addEventListener('pointercancel',()=>origin=null)
 model.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();expand()}})
 model.setAttribute('aria-label','Tap or press Enter to expand. Drag to rotate.')
}
if(pg==='projects'){
 id('flip').hidden=true
 q('.binding').setAttribute('aria-label','Turn the book over')
}
const sections=qa('main section'),cardBox=q('#stageArt .scratch'),navigation=q('header nav')
const contact=id('contact'),hero=id('stage'),progress=id('progress'),editButton=parent.document.getElementById('edit')
const directoryRows=qa('#directory>a,#directory>.mini')
const corner=q('header .logo')
const topTargets=[corner,q('header .tools'),q('header nav'),editButton]
// Use the original silhouette to read the actual backdrop, even over moving light.
// Two clipped SVGs remain as the fallback for browsers without backdrop filters.
const mark=corner.querySelector('svg'),lowerMark=mark.cloneNode(true)
const silhouette=mark.cloneNode(true)
silhouette.setAttribute('xmlns','http://www.w3.org/2000/svg')
corner.style.setProperty('--mark-shape','url("data:image/svg+xml,'+encodeURIComponent(silhouette.outerHTML)+'")')
lowerMark.setAttribute('aria-hidden','true');lowerMark.classList.add('lowerMark');corner.append(lowerMark)
function paintMark(rect,toneAt,places){
 const top=toneAt(rect.top+.1),bottom=toneAt(rect.bottom-.1)
 let edge=rect.bottom
 if(top!==bottom){
  const entry=places.find(([section,bounds])=>bounds.height>0&&bounds.top>rect.top&&bounds.top<rect.bottom)
  if(entry)edge=entry[1].top
 }
 const cut=100*Math.max(0,Math.min(1,(edge-rect.top)/Math.max(1,rect.height)))
 corner.style.setProperty('--division',cut.toFixed(2)+'%')
 mark.style.fill=top==='light'?'#000':'#fff'
 lowerMark.style.fill=bottom==='light'?'#000':'#fff'
}
const readable=qa('main h1,main h2,main h3,main p,main summary,main .mini,main .tiny,main .chapterButtons,main .stageFoot,main .skillFoot,main .proof .actions,main .actions a,main .serviceList button,main .directoryV a,main .caseNav,main .categories,main .skillHead button,main .artPicker,main #whereFrom,main #noteText,main .profileChoice,main .actions button,main #bigTalk,main .scenefoot,main .skipstory,main .stepNav,main #mic,main .talkCopy a,main .contactEnd button').filter(o=>!o.closest('dialog,#stage'))
let ticking=false,arrived=false
function scrollPass(){
 ticking=false
 const height=innerHeight
 if(progress)progress.style.transform='scaleX('+Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-height))+')'
 let c=contact.getBoundingClientRect(),frac=Math.max(0,Math.min(1,(height-c.top)/height))
 // The background stays anchored to the viewport as the section slides past it.
 contact.style.setProperty('--fixedY',p.motion?-Math.max(0,c.top).toFixed(1)+'px':'0px')
 b.classList.toggle('enteringTalk',frac>.025)
 if(frac>=.54&&!arrived){arrived=true;confetti()}
 if(frac<.08)arrived=false
 const places=sections.map(s=>[s,s.getBoundingClientRect()])
 const frames=topTargets.map(x=>x?.getBoundingClientRect())
 const cardRect=cardBox.getBoundingClientRect()
 // Pick the colour at each control, including the bottom navigation on mobile.
 const toneAt=y=>{
  const s=places.findLast(([o,r])=>r.top<=y&&r.bottom>y)?.[0]
  if(!s)return 'dark'
  if(s===hero)return ['2','3'].includes(b.dataset.look)?'dark':'light'
  if(['directory','divine','production'].includes(s.id))return 'light'
  if(p.theme==='light'&&(s.matches('.service')||['research','becoming','journey','outside'].includes(s.id)))return 'light'
  return 'dark'
 }
 for(const [node,rect] of [[corner,frames[0]],[navigation,frames[2]],[topTargets[1],frames[1]]]){
  if(!rect||!node)continue
  const tone=toneAt(rect.top+rect.height/2)
  if(node.dataset.on!==tone)node.dataset.on=tone
 }
 paintMark(frames[0],toneAt,places)
 for(const row of directoryRows){
  const rowRect=row.getBoundingClientRect(),offset=frames[0].bottom+1-rowRect.top
  const under=offset> -16&&rowRect.bottom>0&&rowRect.left<frames[0].right
  row.classList.toggle('passingLogo',under)
  if(under)row.style.setProperty('--edgeFade',offset.toFixed(1)+'px')
 }
 const texts=readable.filter(n=>!n.closest('.prints article[aria-hidden=true]')).map(n=>n.getBoundingClientRect()).filter(rect=>rect.width>1&&rect.height>1&&rect.bottom>0&&rect.top<height)
 if(cardRect.top<height&&cardRect.bottom>0)texts.push(cardRect)
 const activeCover=q('#films .prints article[aria-hidden=false]')
 if(activeCover){
  const still=activeCover.querySelector('img').getBoundingClientRect(),caption=activeCover.querySelector('h3').getBoundingClientRect()
  if(still.top<height&&caption.bottom>0)texts.push({left:still.left,right:still.right,top:still.top,bottom:caption.bottom})
 }
 const hide=frames.map(r=>r&&texts.some(t=>t.top<r.bottom+3&&t.bottom>r.top-3&&t.left<r.right+1&&t.right>r.left-1))
 for(let i=0;i<topTargets.length;i++){
  const target=topTargets[i]
  if(!target)continue
  let collision=!!hide[i]
  if(target===navigation&&frac<.02&&frames[i]&&frames[i].top>height*.5&&cardRect.top<frames[i].bottom&&cardRect.bottom>frames[i].top-5)collision=true
  if(target===corner){
   // The JS stays visible on section boundaries, including while a link is moving past it.
   target.classList.toggle('overType',collision)
   target.classList.toggle('overCard',cardRect.top<frames[i].bottom&&cardRect.bottom>frames[i].top&&cardRect.left<frames[i].right&&cardRect.right>frames[i].left)
   collision=false
  }
  if(target===editButton){target.style.opacity=collision?'0':'';target.style.pointerEvents=collision?'none':''}
  else target.classList.toggle('clearType',collision)
 }
 contact.style.setProperty('--arrive',p.motion?Math.min(1,frac*1.34):1)
 for(let [s,r] of places){
  if(r.top>height+40||r.bottom< -20||!r.height)continue
  let g=p.motion?Math.max(0,Math.min(1,(height-r.top)/(height*.58))):1
  s.style.setProperty('--seen',g.toFixed(3))
  s.style.setProperty('--travel',(p.motion?Math.max(-1,Math.min(1,r.top/height)):0).toFixed(3))
 }
}
function schedulePass(){if(ticking)return;ticking=true;requestAnimationFrame(scrollPass)}
for(const type of ['scroll','resize','load','pageshow','refresh'])addEventListener(type,schedulePass,{passive:true})
document.fonts.ready.then(schedulePass)
document.addEventListener('toggle',schedulePass,true)
if(pg==='index')corner.addEventListener('click',()=>{if(p.motion)window.perform?.('hello')})
new ResizeObserver(schedulePass).observe(q('main'))
new MutationObserver(schedulePass).observe(b,{attributes:true,attributeFilter:['data-look','data-theme']})
if(id('filmNo'))new MutationObserver(schedulePass).observe(id('filmNo'),{childList:true})
schedulePass()
// The hero, introduction, service sculptures and journey have their own moving scenes.
const activeSky=new IntersectionObserver(events=>events.forEach(e=>e.target.classList.toggle('moving',e.isIntersecting)))
// The sticky artwork spans the full viewport. The five text columns only span part of it.
for(const scene of qa('main section:not(#stage,#discover,#about,#journey,.service),main .serviceGallery>.fixedArt')){
 if(['directory','stageArt','skills','films','outside','contact'].includes(scene.id)){
  scene.classList.add('drifting')
  activeSky.observe(scene)
  continue
 }
 const field=el('div','ambient')
 field.setAttribute('aria-hidden','true')
 if(getComputedStyle(scene).position==='static')scene.classList.add('staticPosition')
 scene.classList.add('drifting')
 scene.append(field);activeSky.observe(scene)
}


// Each scene draws only while on screen. Respect the common motion control.
{
 const palettes={
  skills:['99,154,255','161,119,255','255,202,120'],
  contact:({index:['38,171,249','104,81,255','125,238,255'],projects:['30,191,173','56,105,228','133,255,211'],services:['143,83,235','244,98,150','255,206,152'],about:['98,113,247','192,90,162','245,197,131']})[pg]
 }
 const monitor=new IntersectionObserver(items=>{for(const item of items){
  const state=scenes.get(item.target)
  state.inView=item.isIntersecting
  if(state.inView)state.start()
  else cancelAnimationFrame(state.req)
 }})
 const scenes=new Map()
 for(const [key,palette] of Object.entries(palettes)){
  const block=id(key),stamp=key==='contact'?q('#signature>span'):null
  if(!block)continue
  const parentLayer=block
  const canvas=el('canvas','flowArt');canvas.setAttribute('aria-hidden','true')
  if(key==='contact')q('.contactLight').after(canvas)
  else parentLayer.append(canvas)
  const ctx=canvas.getContext('2d',{alpha:true})
  const state={inView:false,req:0,prev:0,clock:0,last:0,start(){cancelAnimationFrame(this.req);this.last=0;if(this.inView&&!document.hidden)this.req=requestAnimationFrame(draw)}}
  scenes.set(parentLayer,state);monitor.observe(parentLayer)
  function draw(now){
   if(!state.inView||document.hidden)return
   if(p.motion)state.req=requestAnimationFrame(draw)
   if(p.motion&&state.last&&now-state.last<32)return
   state.clock+=state.last?Math.min(105,now-state.last)*.001:0;state.last=now
   const W=canvas.clientWidth,H=canvas.clientHeight
   if(!W||!H)return
   const d=Math.min(devicePixelRatio,1.35,Math.sqrt(1100000/(W*H)))
   const tw=Math.round(W*d),th=Math.round(H*d)
   if(tw!==canvas.width||th!==canvas.height){canvas.width=tw;canvas.height=th}
   ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,W,H)
   const t=state.clock,sin=Math.sin,cos=Math.cos
   // Move the signature through the same phases as the lights behind it.
   if(stamp&&stamp.offsetWidth){
    const sweep=.5+.5*sin(.89*t),lift=.5+.5*cos(.74*t)
    stamp.style.setProperty('--sweep',(sweep*100).toFixed(1)+'%')
    stamp.style.setProperty('--rise',(lift*100).toFixed(1)+'%')
    stamp.style.setProperty('--shine',(.36+.59*lift).toFixed(2))
   }
   const col=(k,a)=>'rgba('+palette[k]+','+a+')'
   function glow(x,y,r,k,peak){
    let g=ctx.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,col(k,peak));g.addColorStop(.47,col(k,peak*.52));g.addColorStop(1,col(k,0))
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
   }
   const contact=key==='contact'
   const amp=1,base=contact?.49:.37
   const right=contact
   const centre=right?.76:.46
   ctx.globalCompositeOperation='screen'
   glow(W*(centre+.26*sin(.89*t)),H*(base+.19*cos(.74*t)),Math.max(W,H)*.56,0,(contact?.53:.38)*amp)
   glow(W*(.47+.36*cos(.71*t+.4)),H*(.64+.24*sin(.9*t)),Math.max(W,H)*.49,1,(contact?.54:.36)*amp)
   glow(W*(.77+.22*cos(t*.8)),H*(.26+.14*sin(t*1.14)),Math.max(W,H)*.31,2,.21*amp)
   // Fine strands repeatedly cross, like a sound wave or a turning fold of silk.
   const strands=26
   for(let k=0;k<strands;k++){
    const f=k/(strands-1),u=f-.5
    ctx.beginPath()
    for(let i=0;i<=76;i++){
     const a=i/76
     let centerY,spread
     if(contact){
      centerY=.61-.28*a+.21*sin(a*5.3+t*.92)+.068*cos(7*a-t*1.46)
      spread=.24*sin(5.2*a+t*.71)+.09*sin(a*9.4-t)
     }else{
      centerY=.405+.13*sin(5*a-t*1.2)+.09*cos(a*7.5+t*1.05)
      spread=.31*sin(5.8*a+t*1.2)
     }
     const y=(centerY+spread*u+.028*sin(u*4+a*8-t))*H
     if(!i)ctx.moveTo(0,y);else ctx.lineTo(a*W,y)
    }
    const g=ctx.createLinearGradient(0,0,W,0)
    const intensity=(k%8===0?.53:.26)*amp
    const highlight=.5+.41*sin(t*1.44+u*1.3)
    g.addColorStop(0,col(0,intensity*.53));g.addColorStop(highlight,col(2,intensity));g.addColorStop(1,col(1,intensity*.92))
    ctx.strokeStyle=g;ctx.lineWidth=k%8===0?1.5:.85;ctx.stroke()
   }
   ctx.globalCompositeOperation='source-over'
  }
 }
 function refreshScenes(){scenes.forEach(st=>st.start())}
 addEventListener('resize',refreshScenes);addEventListener('refresh',refreshScenes)
 document.addEventListener('visibilitychange',refreshScenes)
}
for(const target of qa('#prevSkill,#nextSkill,#filmPrev,#filmNext,.stepNav .prev,.stepNav .next,.caseNav .prev,.caseNav .next')){
 const prev=target.matches('#prevSkill,#filmPrev,.prev')
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 const path=document.createElementNS(svg.namespaceURI,'path')
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true')
 path.setAttribute('d',prev?'M20 12H4M10 6l-6 6 6 6':'M4 12h16M14 6l6 6-6 6')
 if(!target.hasAttribute('aria-label'))target.setAttribute('aria-label',prev?'Previous':'Next')
 svg.append(path);target.replaceChildren(svg);target.classList.add('centerArrow')
}

// The artwork remains at its native ratio. All moving light is behind the content.
{
 const {sin,cos,PI,abs,max,min}=Math,TAU=2*PI
 const pick=(i,k=0)=>{const x=Math.sin(38.23*i+13.18*k+6.4)*857.77;return x-Math.floor(x)}
 const scene=id('stageArt')
 const registry=new Map()
 function newLayer(host,style){
  if(!host)return
  const c=el('canvas','flowArt environment '+style);c.setAttribute('aria-hidden','true')
  host.appendChild(c)
  const ctx=c.getContext('2d')
  let W=1,H=1,S=1,R=1,T=0,D=0,X=0,Y=0,px=0,py=0,L=0
  function spot(x,y,r,color,opacity,squash=1){
   if(opacity<.001||r<=0)return
   ctx.save();ctx.translate(x,y);ctx.scale(1,squash)
   const g=ctx.createRadialGradient(0,0,0,0,0,r)
   g.addColorStop(0,color);g.addColorStop(.46,color+'89');g.addColorStop(1,color+'00')
   ctx.globalAlpha=min(1,opacity);ctx.fillStyle=g;ctx.fillRect(-r,-r,r*2,r*2);ctx.restore()
  }
  function lamp(x,y,width,tx,ty,fan,ink,gain){
   ctx.save();ctx.globalAlpha=min(1,gain)
   ctx.translate(x,y);let d=Math.hypot(tx-x,ty-y)
   ctx.rotate(Math.atan2(ty-y,tx-x)-.5*PI)
   const g=ctx.createLinearGradient(-fan,0,fan,0)
   for(const [u,a] of [[0,'00'],[.25,'33'],[.5,'bf'],[.75,'33'],[1,'00']])g.addColorStop(u,ink+a)
   ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-width,0);ctx.lineTo(-fan,d);ctx.lineTo(fan,d);ctx.lineTo(width,0);ctx.fill()
   ctx.restore();spot(x,y,fan*.66,ink,gain*.8)
  }
  function glowDust(count,color,diam,area=1){
   for(let j=0;j<count;j++){
    const a=pick(j),s=pick(j,3),r=diam*(.2+s*.82)
    let x=(a+.059*sin(1.1*T+13*j))*W,y=((pick(j,2)+2-(T*(.031+.031*s))%1)%1)*H*area
    const light=.2+.8*sin(T*.8+j*23)**2
    const alpha=.42*light*(.5+abs(x/W-.5))
    ctx.globalAlpha=alpha;ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();ctx.globalAlpha=1
   }
  }
  // Large translucent pleats turn and open at different depths. The navigation stays still.
  function paper(){
   spot(W*(.6+.32*sin(T*.88)),H*(.29+.24*cos(.83*T)),R*.51,'#7bb9fe',.55)
   spot(W*(.56+.42*cos(.72*T)),H*(.75+.16*sin(T*.97)),R*.51,'#d5b6ff',.62)
   spot(W*(.58+.33*cos(T*.97)),H*(.26+.29*sin(T*.73)),R*.38,'#ffbf85',.56)
   const x=(.84+.09*sin(.64*T)+X*.035)*W,y=(.52+.105*cos(.76*T)+D*.18+Y*.04)*H
   const radius=min(W*.63,H*.53)*(1+.11*sin(T*1.12))
   ctx.save();ctx.translate(x,y);ctx.rotate(-.38+.27*sin(T*.76)+.52*D)
   ctx.scale(1,.96+.12*sin(.8*T))
   // A turning fan made from wide folded bands, each with a lit and a shaded edge.
   for(let i=0;i<25;i++){
    const f=i/24,phase=TAU*f,op=.5+.5*sin(T*.89+phase*1.15)
    let a=1.03+.56*sin(T*.64)+f*(4.35+.75*sin(T*.8))+.6*D
    let l=radius*(.62+.3*op+.10*cos(2*phase+T)),w=l*(.108+.042*op)
    const cold=cos(phase*1.6+T*.71)
    const hue=cold>.68?'#fda770':cold<-.18?'#537be9':'#8d8bef'
    ctx.save();ctx.rotate(a)
    const grad=ctx.createLinearGradient(0,-w,0,w*.92)
    grad.addColorStop(0,'#ffffffa8');grad.addColorStop(.39,'#eefcff40');grad.addColorStop(.56,hue+'30')
    grad.addColorStop(.97,hue+'9b');grad.addColorStop(1,'#ffffffab')
    ctx.fillStyle=grad;ctx.beginPath()
    ctx.moveTo(l*.10,0);ctx.quadraticCurveTo(.72*l,-w*.87,l,-w)
    ctx.bezierCurveTo(l*1.07,-w,l*1.07,w*.75,l*.94,w)
    ctx.quadraticCurveTo(.69*l,w*.58,.10*l,0);ctx.fill()
    ctx.restore()
   }
   ctx.restore()
   spot(x,y,radius*.57,'#ffffff',.95)
   // Fade back to paper at the text edge.
   const veil=ctx.createLinearGradient(0,0,W,0)
   veil.addColorStop(0,'#fafcffd6');veil.addColorStop(.44,'#f2f7ff99');veil.addColorStop(.92,'#f6f8ff0c')
   ctx.fillStyle=veil;ctx.fillRect(0,0,W,H)
  }
  function sky(){
   ctx.globalCompositeOperation='screen'
   spot((.19+.24*sin(T*.82))*W,(.38+.24*cos(.78*T)+D*.22)*H,R*.52,'#2564d8',.76)
   spot((.82+.18*cos(.82*T))*W,(.19+.29*sin(T*.77))*H,R*.49,'#7361f7',.55+L*.24)
   spot(W*(.52+.41*cos(T*.92)),H*(.83+.19*sin(T*.66)),R*.37,'#f19754',.45+L*.26)
   // The nearer stars travel faster. Keep the heading clear.
   const total=min(180,Math.round(64+W*.052))
   for(let i=1;i<total;i++){
    const d=.18+pick(i,4),x=((pick(i)+T*.026*d+2+X*.032*d)%1)*W,
     y=((pick(i,1)+T*.009*d+3.03+D*.22*d+Y*.018)%1)*H
    const mask=(abs(x/W-.5)<.33&&y<H*.24)?.28:1
    const r=(.51+d*.97)*min(1.6,S/390),a=mask*(.48+.44*sin(i+T*(1.4+d)))
    ctx.fillStyle=i%4?'#cadcff':'#ffe8ab';ctx.globalAlpha=a;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()
    ctx.globalAlpha=1
    if(i%8===2)spot(x,y,r*6,'#a0beff',a*.73)
   }
   for(let i=0;i<5;i++){
    const u=(T/(3.8+.38*i)+.201*i+.024)%1,fade=sin(PI*u)**2
    const x=W*(1.34-1.70*u+.06*sin(i*7)),y=H*(.09+pick(i,7)*.65+.45*u-.15+D*.15)
    const len=min(240,R*.27)*(.65+.35*cos(i*3))
    const g=ctx.createLinearGradient(x,y,x+len,y-.47*len)
    g.addColorStop(0,'#fff3d4');g.addColorStop(.18,'#b5e0ffe8');g.addColorStop(1,'#94bdff00')
    ctx.fillStyle=g;ctx.globalAlpha=fade;ctx.beginPath();ctx.moveTo(x,y-1.4)
    ctx.lineTo(x+len,y-.47*len);ctx.lineTo(x,y+1.4);ctx.fill();ctx.globalAlpha=1
    spot(x,y,12,'#97ddff',fade*.92)
   }
   spot(W*(.47+.33*sin(T)),H*.2,R*.28,'#ffdb93',L*.63,.24)
  }
  function glass(){
   ctx.globalCompositeOperation='screen'
   spot(W*(.16+.21*sin(T*.94)),H*(.4+.33*sin(.68*T)),R*.56,'#09b3a4',.74)
   spot(W*(.75+.28*cos(T*.74)),H*(.63+.32*sin(.68*T)),R*.45,'#6b92e7',.55)
   // Through a moving pane of sea glass, every shared edge refracts the light.
   const s=max(92,R*.19)
   const point=(i,j)=>[i*s+s*.33*sin(j*8+i*52+T*.86)+D*42+X*15,j*s+s*.38*cos(i*14+j*8+T*1.04)+Y*14]
   for(let j=-2;j<H/s+1;j++)for(let i=-2;i<W/s+1;i++){
    const a=point(i,j),b=point(i+1,j),c=point(i+1,j+1),d=point(i,j+1)
    const shine=(.5+.5*cos(T*1.8+i*8+j*14))**4
    const g=ctx.createLinearGradient(...a,...c)
    const color=(i+j)%4?'#43cdb9':'#f8b85c'
    g.addColorStop(0,color+'00');g.addColorStop(.9,color+'5b');g.addColorStop(1,'#a3fcccac')
    ctx.globalAlpha=.10+.29*shine+.18*L;ctx.fillStyle=g
    ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.lineTo(...c);ctx.lineTo(...d);ctx.closePath();ctx.fill()
    ctx.lineWidth=1.25;ctx.strokeStyle='#a5efc2';ctx.stroke();ctx.globalAlpha=1
   }
   spot(W*(.46+.43*sin(T*1.02)),H*.17,R*.32,'#ffe297',.3+.58*L,.6)
  }
  function theatre(){
   ctx.globalCompositeOperation='screen'
   const r=W*.24
   spot(.5*W,H*.13,R*.47,'#c45a41',.35+.27*L)
   for(let i=0;i<4;i++){
    const opposite=i%2,side=opposite?1:-1
    let x=W*(opposite?.89:.11)+W*.065*sin(.81*T+i*4),y=H*(-.047+.012*i)
    const center=W*(.5+(.35+.13*(i>1))*sin(T*(.64+.09*i)+i*2.64)-.08*side+D*.13+X*.09)
    const ink=['#ffd47a','#fa8284','#ffb472','#b697ff'][i]
    lamp(x,y,4,center,H*1.14,r*.83,ink,.21+L*.32)
    spot(x,y,H*.28,ink,.32+.48*L)
    spot(center,H*.82,H*.35,ink,.28+L*.21,.28)
   }
   glowDust(55,'#ffce99',1.5)
  }
  function auditorium(){
   // A low, warm reflection and out-of-focus footlights around the stage.
   ctx.globalCompositeOperation='screen'
   spot(W*(.46+.13*sin(T*.64)),H*(.43+.066*cos(.76*T)),R*.50,'#9c583c',.34+L*.31)
   spot(W*(.10+.09*cos(T)),H*.66,H*.62,'#572d68',.28)
   for(let j=0;j<29;j++){
    const r=pick(j,7),left=j%2===0,u=(.035+.15*pick(j,4))+.049*cos(j*37+T*.91)+X*.02
    const x=(left?u:1-u)*W,y=H*(.43+.49*sin(j*3.62+T*(.12+r*.08))+D*.12)
    const a=(.25+.72*sin(11*j+T*(.79+r))**2)*(.65+L*.32)
    const rad=(.008+r*r*.030)*S
    spot(x,y,rad*2.7,'#ff984a',a*.29)
    spot(x,y,rad,'#ffcb7c',a*.37)
   }
   spot(W*(.48+.31*cos(T)),H*.58,R*.26,'#ffb758',.14+.46*L,.26)
  }
  function garden(){
   ctx.globalCompositeOperation='screen'
   spot(W*(.75+.23*sin(.94*T)),H*(.3+.23*cos(.62*T)),R*.62,'#f59b3e',.51)
   spot(W*(.43+.37*cos(.9*T)),H*.73,R*.51,'#be4b87',.44)
   // Scattered light with tumbling petals, slow and irregular like the breeze.
   for(let j=0;j<25;j++){
    const a=pick(j),m=.25+pick(j,6),z=pick(j,2)
    let x=(a+.13*sin(j+T*.57)+.05*D+X*.035)*W,y=H*((z+2+T*.066*m+D*.07*m)%1)
    const r=m*min(17,max(7,S*.015))
    ctx.save();ctx.translate(x,y);ctx.rotate(T*(.59+m*.32)+j*7)
    ctx.scale(.21+.79*abs(sin(T*.9+j*4)),1)
    ctx.globalAlpha=(.26+.49*m)*min(1,4*y/H,4*(1-y/H))
    let g=ctx.createLinearGradient(-r*1.3,-r,r,r)
    g.addColorStop(0,'#fff5b8');g.addColorStop(.49,j%3?'#ffaf61':'#f59ab4');g.addColorStop(1,'#ef5349')
    ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,-r);ctx.bezierCurveTo(-.99*r,-.4*r,-.65*r,.82*r,.24*r,r)
    ctx.quadraticCurveTo(.9*r,0,0,-r);ctx.fill();ctx.restore()
   }
  }
  const paint={paper,sky,glass,theatre,auditorium,garden}[style]
  let handle=0,last=0,isVisible=false
  function draw(now){
   if(!isVisible||document.hidden)return
   if(p.motion)handle=requestAnimationFrame(draw)
   if(last&&now-last<31&&p.motion)return
   if(last&&p.motion)T+=min(.14,(now-last)/1000)
   last=now
   const rect=c.getBoundingClientRect()
   W=c.clientWidth;H=c.clientHeight;if(!W||!H)return
   R=max(W,H);S=min(W,H)
   const scale=min(1.45,devicePixelRatio,Math.sqrt(1050000/(W*H)))
   const width=Math.round(W*scale),height=Math.round(H*scale)
   if(c.width!==width||c.height!==height){c.width=width;c.height=height}
   if(p.motion){D=max(-1,min(1,rect.top/innerHeight));X+=(px-X)*.09;Y+=(py-Y)*.09}
   if(style!=='garden'&&style!=='paper')L=scene.lightAt(now)
   ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,W,H);ctx.save()
   ctx.translate(W*.5,H*.5);ctx.scale(1+abs(D)*.074,1+abs(D)*.074);ctx.translate(-W*.5,-H*.5)
   paint()
   ctx.restore()
  }
  host.addEventListener('pointermove',e=>{if(!p.motion)return;px=e.clientX/innerWidth-.5;py=e.clientY/innerHeight-.5},{passive:true})
  host.addEventListener('pointerleave',()=>{px=py=0},{passive:true})
  function start(visible=isVisible){
   cancelAnimationFrame(handle);isVisible=visible;last=0
   if(visible&&!document.hidden)handle=requestAnimationFrame(draw)
  }
  registry.set(host,start)
 }
 newLayer(id('directory'),'paper')
 newLayer(id('films'),'garden')
 newLayer(pg==='about'?id('outside'):scene,({index:'sky',projects:'glass',services:'theatre',about:'auditorium'})[pg])
 const observer=new IntersectionObserver(list=>{for(const e of list)registry.get(e.target)(e.isIntersecting)})
 registry.forEach((start,host)=>observer.observe(host))
 const refresh=()=>registry.forEach(start=>start())
 document.addEventListener('visibilitychange',refresh)
 addEventListener('resize',refresh);addEventListener('refresh',refresh)
}


// The private motion viewer can replay the real scroll from the last card to contact.
if(new URLSearchParams(parent.location.search).has('entrance')&&parent.startSection==='stageArt'){
 let cancelled=false
 const interrupt=()=>{cancelled=true}
 for(const type of ['wheel','pointerdown','keydown','touchstart'])addEventListener(type,interrupt,{passive:true,once:true})
 document.fonts.ready.then(()=>setTimeout(()=>{
  if(cancelled)return
  if(!p.motion){window.jump('contact',true);return}
  const from=scrollY,to=from+contact.getBoundingClientRect().top,stamp=performance.now()
  function advance(now){
   if(cancelled||!p.motion)return
   const t=Math.min(1,Math.max(0,(now-stamp)/2550))
   scrollTo({top:from+(to-from)*(.5-.5*Math.cos(Math.PI*t)),behavior:'instant'})
   if(t<1)requestAnimationFrame(advance)
  }
  requestAnimationFrame(advance)
 },1250))
}

update('init')

function position(){if(parent.resumeY!=null){scrollTo({top:parent.resumeY,behavior:'instant'});parent.resumeY=null}else if(parent.startSection)window.jump(parent.startSection,true)}
document.fonts.ready.then(()=>requestAnimationFrame(position))
})()

