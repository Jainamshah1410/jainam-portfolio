'use strict'
const q=s=>document.querySelector(s),a=s=>[...document.querySelectorAll(s)],frame=q('#screen'),book=q('#profilesPane'),safe=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))
const routes=['strategy','creative','ai','video','personal'],related=['research','films','divine','production','stageArt']
// Start the scenes on every fresh visit. A visitor's pause applies across routes.
// The stylesheets still tone down transitions when the device requests it.
const fresh={theme:'dark',motion:true,volume:0,name:0,role:0,keys:1,opening:0,score:0,reveal:0,repeat:0,heading:0,land:0,layout:0,arrival:1,bio:0,art:0,feature:0,keysOn:true,scratchOn:true}
window.words=structuredClone(defaults);window.pref={...fresh};window.clips=[]
window.saveDraft=()=>{}
let pg='',view='',refresh=false
const linkProfile='<button class="profileChoice" type="button">Choose a profile ↓</button>'
// The header can be interactive while the character and page scripts are downloading.
// Give cross-page links real top-level URLs, including when opened in a new tab.
function installNavigation(){
 document.addEventListener('click',e=>{
  const a=e.target.closest('a[href]')
  if(!a||e.defaultPrevented||a.hasAttribute('download')||e.button!==0||e.ctrlKey||e.shiftKey||e.altKey||e.metaKey)return
  if(a.dataset.pageLink){
   e.preventDefault()
   // Let the route handler alone own this click, even on an explicit index.html URL.
   e.stopImmediatePropagation()
   const [page,section]=a.dataset.pageLink.split('/')
   parent.change(page,section)
  }else if(!window.jump&&a.getAttribute('href').startsWith('#')){
   e.preventDefault()
   parent.startSection=a.getAttribute('href').slice(1)
  }
 },true)
}
function assemble(p){
 const root=new URL(location.href)
 root.hash=''
 const safeRoot=safe(root.href)
 const early='<script>('+installNavigation.toString()+')()<\/script>'
 return pageMarkup(p).replace('<head>','<head>'+early)
  .replace('<button id="halt" aria-label="Pause motion"></button>','')
  .replace('<div id="options">','<button type="button" id="halt" class="motionSetting">Pause motion</button><div id="options">')
  .replace('</head>','<style>header .tools #tune{display:grid!important;place-items:center}aside .motionSetting{display:block;width:100%;min-height:38px;margin-top:12px;padding:8px 12px;border:1px solid currentColor;border-radius:22px;font-weight:600}</style></head>')
  .replace(/src="(base|character\/controls|edition)\.js"/g,'src="$1.js?v=motion3"')
  .replace(/href="(index|projects|services|about)\.html(?:#([\w-]+))?"/g,(_,page,id)=>{
   const path=page+(id?'/'+id:'')
   return 'href="'+safeRoot+'#'+path+'" target="_top" data-page-link="'+path+'"'
  })
}
function pageMarkup(p){
 const ss=words.services.map(([title,tag,desc,items],i)=>'<section class="service" id="'+routes[i]+'"><div class="copy"><div class="tiny">0'+(i+1)+' &nbsp; / &nbsp; 05 &nbsp; · &nbsp; '+safe(tag)+'</div><h2>'+safe(title)+'</h2><p>'+safe(desc)+'</p><div class="serviceList">'+items.map(([name],j)=>'<button data-s="'+i+','+j+'">'+safe(name)+' <span>↗</span></button>').join('')+'</div></div></section>').join('')+'<div class="categories">'+['Strategy','Creative','AI & web','Video','Personal'].map((s,i)=>'<button data-group="'+i+'">'+s+'</button>').join('')+'</div>'
 const out='<div class="tiny">'+safe(words.labels[5])+'</div><h2>'+safe(words.hobbies[0][0])+'</h2><p>'+safe(words.hobbies[0][1])+'</p>'+words.hobbies.slice(1).map(([t,d])=>'<details><summary>'+safe(t)+'</summary><p>'+safe(d)+'</p></details>').join('')
 const hist='<div class="career"><div><h3>'+safe(words.home[0])+'</h3><p>'+safe(words.home[2])+'</p></div>'+linkProfile+'</div><div>'+words.timeline.map(([d,t,x])=>'<article><time>'+safe(d)+'</time><h3>'+safe(t)+'</h3><p>'+safe(x)+'</p></article>').join('')+'</div>'
 return pages[p].replace('<b id="profession"></b>',()=>'<b id="profession">'+safe(words.home[1])+'</b>').replace('<small id="special"></small>',()=>'<small id="special">'+safe(words.home[2])+'</small>').replace('@@services@@',()=>ss).replace('@@timeline@@',()=>hist).replace('@@outside@@',()=>out).replace(/<a href="media\/\.\.\/Jainam-Shah.pdf"[^<]*<\/a>/,linkProfile).replace('<div class="tools">','<div class="tools"><a href="#contact" class="talk quickTalk">Let’s talk ↗</a>').replace('<head>','<head><base href="'+new URL('./',location.href).href+'">').replace('<body ','<body data-theme="'+pref.theme+'" ')
}
function render(path,force=false,sy=null){let [p,section='']=path.split('/');if(!Object.hasOwn(pages,p))p='index';if(p==='about'&&section==='stageArt')section='outside'
 document.body.dataset.reviewPage=p;view=p+(section?'/'+section:'');document.title='Jainam Shah · '+({index:'Home',projects:'My work',services:'Services',about:'About me'})[p]
 if(!force&&pg===p&&frame.contentWindow?.jump){window.startSection=section;frame.contentWindow.jump(section);return}
 pg=p;window.startSection=section;window.resumeY=sy;frame.srcdoc=assemble(pg)
}
window.change=(p,sec='')=>{let h=p+(sec?'/'+sec:'');if(location.hash!=='#'+h)history.pushState(null,'','#'+h);render(h)}
window.onpopstate=()=>render(location.hash.slice(1))
window.showProfiles=()=>{let w=words.profiles;q('#profilesPane h1').textContent=w[0];q('#editions').innerHTML=['CV','Freelance'].map((t,i)=>'<article><h2>'+safe(w[1+i*2])+'</h2><p>'+safe(w[2+i*2])+'</p><img alt="'+t+' preview" src="media/'+t+'.png"><a class="download" href="Jainam-Shah-'+t+'.pdf" download>'+safe(w[5])+' ↓</a><a href="Jainam-Shah-'+t+'.pdf" target="_blank" rel="noopener">'+safe(w[6])+' ↗</a></article>').join('');book.showModal();book.scrollTop=0}

q('#profilesPane .x').onclick=()=>book.close()
window.navScore=new Audio('media/navkar.mp3')
navScore.preload='none';navScore.loop=true
pref.theme='dark'
window.addEventListener('pagehide',()=>navScore.pause())
document.addEventListener('visibilitychange',()=>{if(document.hidden)navScore.pause()})
window.musicControls=()=>window.dispatchEvent(new Event('scorechange'))
for(const k of ['play','pause','ended'])navScore.addEventListener(k,()=>frame.contentWindow?.refreshSound?.())

render(location.hash.slice(1))
