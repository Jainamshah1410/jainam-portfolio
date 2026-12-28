(function(){const $=id=>document.getElementById(id),{cos,sin,random}=Math,pi=Math.PI,tau=pi*2;let fade=0,clock=0,aurora=0;const sky=$('air').getContext('2d'),stars=Array.from({length:205},()=>[random(),random(),random()*tau,.4+random()*1.2]),ripples=Array.from({length:93},()=>[random(),random(),random()*6])
function fit(c){let el=c.canvas,r=el.getBoundingClientRect(),d=Math.min(1.7,devicePixelRatio);if(!r.width)return;if(el.width!==Math.round(r.width*d)||el.height!==Math.round(r.height*d)){el.width=Math.round(r.width*d);el.height=Math.round(r.height*d)}c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,r.width,r.height);return [r.width,r.height]}
function blob(c,x,y,r,a,rgb){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+rgb+','+a+')');g.addColorStop(1,'rgba('+rgb+',0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
function atmosphere(){
let c=sky,[w,h]=fit(c),t=clock,r=$('day').getBoundingClientRect(),s=Math.max(w/555,r.height/312),W=555*s,H=312*s,x0=(w-W)*(w<=675?.53:.5),y0=h-(H+r.height)/2
c.globalCompositeOperation='lighter'
if(aurora>.008){
c.save();c.globalAlpha=.3*aurora;for(let x=0;x<w;x+=3){let z=x/w,y=h*(.48+.11*sin(7*z+.4*t)+.07*cos(14*z-.3*t)+.04*sin(21*z+.13*t)),g=c.createLinearGradient(x,y-.4*h,x,y+.02*h);g.addColorStop(0,'transparent');g.addColorStop(.55,'#6864cc66');g.addColorStop(.95,'rgba(64,255,191,'+(.6+.3*sin(z*120+t))+')');g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(x,y-.4*h,3,.42*h)}c.restore()}
if(1-fade>.005)stars.forEach(([a,b,z,m],i)=>{
let x=(a*w+t*(1.4+m))%w,y=b*h*.76,alpha=(.56+.42*sin(t*1.25+z))*(1-fade)
c.fillStyle='rgba(240,243,255,'+alpha+')';c.beginPath();c.arc(x,y,m*.8,0,tau);c.fill();if(i%9===0){blob(c,x,y,8,alpha*.55,'182,192,255');c.fillRect(x-3,y-.4,6,.8);c.fillRect(x-.4,y-3,.8,6)}})
if(fade>.005){
let x=x0+307*s,y=y0+249*s
blob(c,x+s*14*sin(t*.54),y-107*s,s*78,fade*(.12+.05*sin(t*1.25)),'255,183,78')
stars.slice(0,44).forEach(([a,b,z,m])=>{let xx=a*w+21*sin(z+t*.49),yy=y-20*s-b*h*.37+13*cos(z+t*.54)+7*sin(t+z),al=fade*(.52+.45*sin(z+t*1.38));blob(c,xx,yy,10*m,al*.47,'255,173,27');c.fillStyle='rgba(255,225,126,'+al+')';c.beginPath();c.arc(xx,yy,1.35*m,0,tau);c.fill()})
for(let [lx,ly,f] of [[265,249,.74],[307,246,1],[361,253,.65]]){let xx=x0+lx*s,yy=y0+ly*s
for(let i=-3;i<=3;i++){c.save();c.translate(xx,yy+s*sin(t*.94+lx)*.73);c.rotate(i*(.39+.04*sin(t*.93+lx))+.06*sin(t+lx));c.beginPath();let l=s*f*(15-Math.abs(i)*1.6);c.moveTo(0,0);c.quadraticCurveTo(-l*.32,-.4*l,0,-l);c.quadraticCurveTo(l*.29,-l*.5,0,0);c.fillStyle='rgba(255,213,132,'+fade*(.16+.1*cos(t+lx))+')';c.fill();c.restore()}
c.strokeStyle='rgba(255,222,162,'+fade*(.39-.39*((t*.34+lx*.22)%1))+')';c.beginPath();c.ellipse(xx,yy+9*s,(14+26*((t*.34+lx*.22)%1))*s,(1+4*((t*.34+lx*.22)%1))*s,0,0,tau);c.stroke()}}
for(let warm of [0,1]){let mix=warm?fade:1-fade;if(mix<.005)continue
let top=y0+(warm?261:268)*s-(warm?0:r.bottom-$('nightPic').getBoundingClientRect().bottom)
if(!warm){
let horizon=(h-top)*.7
for(let i=0;i<64;i++){let f=i/64,y=top+horizon*f+sin(t*1.8+i)*.62,x=w*(.50+.014*sin(i*62+t+.6*sin(i))+f*.041*sin(i*.37+t*.54)),l=(1.4+f*5)*(1.1+.86*sin(t*1.3+i*11))*s
c.fillStyle='rgba(255,195,128,'+mix*(.10+.085*cos(i*2.92+t*2))*(1-f)+')';c.fillRect(x-l,y,l*2,.8+f*.9)}}
ripples.forEach(([u,v,p])=>{let y=top+v*(h-top),x=w*(.5+(u-.5)*.81)+sin(t*1.2+p)*10,al=mix*(.03+.13*(1+cos(p*6+t*1.74)))*Math.exp(-Math.abs(u-.53)*9)
c.fillStyle='rgba('+(warm?'255,204,104,':'180,195,255,')+al+')';c.fillRect(x,y+sin(p+t*.81),s*(1.7+5*v+3*cos(p+t)),.6+v)})}
c.globalCompositeOperation='source-over'}
window.paintSky=(t,n)=>{clock=t;fade=n;atmosphere()}})()