(()=>{
const T=window.T3, canvas=$('#jewels'),scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,4000)
let r
try{r=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'})}catch{body.classList.add('no3d');return}
camera.position.z=1500
const pi=Math.PI,tw=2*pi,sin=Math.sin,cos=Math.cos
const shader=(tint,amount)=>new T.ShaderMaterial({uniforms:{tint:{value:new T.Color(tint)},strength:{value:amount},key:{value:0},warm:{value:0}},vertexShader:`
varying vec3 N;varying vec3 P;
void main(){N=normalMatrix*normal;P=(modelViewMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*vec4(P,1.);}`,
fragmentShader:`
varying vec3 N;varying vec3 P;uniform vec3 tint;uniform float strength,key,warm;
float rect(float a,float b,float x){return smoothstep(a-.035,a+.035,x)*(1.-smoothstep(b-.035,b+.035,x));}
void main(){
 vec3 n=normalize(N);vec3 R=reflect(normalize(vec3(P.xy*.00032,-1.)),n);
 float u=atan(R.x,R.z)+key;
 float y=R.y+.17*sin(2.*u+1.)+.12*cos(3.*u);
 float f=pow(1.-abs(n.z),2.);
 vec3 sky=mix(vec3(.24,.38,.66),vec3(.87,.94,1.),smoothstep(.12,.95,y));
 vec3 base=mix(vec3(.97,.81,.8),vec3(.18,.26,.50),smoothstep(-.93,-.26,y));
 vec3 col=mix(base,sky,smoothstep(-.15,.02,y));
 col*=1.-.86*rect(-.28,-.09,y);
 col*=1.-.75*rect(.14,.27,y)*rect(-1.8,.7,sin(u));
 col*=1.-.78*rect(.40,.82,sin(u))*rect(-.34,.85,y);
 col=mix(col,col*tint*1.24+vec3(.035,.035,.1),strength);
 float light=rect(.39,.48,y)+.75*rect(-.39,-.34,y)+.9*rect(.67,.97,y)+rect(-.77,-.53,sin(u))*rect(-.06,.85,y)+.65*rect(.33,.39,sin(u))*rect(-.8,.76,y);
 col=mix(col,vec3(1.,.99,1.),clamp(light,0.,1.));
 col+=.25*f*vec3(.65,.8,1.)+.1*warm*vec3(1.,.24,-.52)+vec3(.6)*pow(max(dot(n,normalize(vec3(-.5,.6,.8))),0.),44.);
 gl_FragColor=vec4(col,1.);
}`})
const silver=shader('#ffffff',0),blue=shader('#5484ff',.88),pearl=shader('#eec3ff',.5),gold=shader('#ffc04b',.85)
function add(parent,g,m,x=0,y=0,z=0){let o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o}
function star(n=4){
 let g=new T.SphereGeometry(1,96,56),p=g.attributes.position,v=new T.Vector3()
 for(let i=0;i<p.count;i++){
 v.fromBufferAttribute(p,i);let a=Math.atan2(v.y,v.x),s=.46+.62*Math.pow(.5+.5*cos(n*a),4)*Math.pow(1-v.z*v.z,2)
 p.setXYZ(i,v.x*s,v.y*s,v.z*.34)}
 g.computeVertexNormals();return g
}
let collection=[],render
const sphere=new T.SphereGeometry(1,40,28)
if(home){
 const clicks=[-10,-10]
const buttons=['Change sky colour','Spin sculpture and switch lighting'].map((label,i)=>{
 const b=document.createElement('button');b.className='orb';b.setAttribute('aria-label',label)
 b.onclick=()=>{clicks[i]=move.sec;const k=i?'light':'look';cfg[k]=(cfg[k]+1)%3;setup()}
 $('#stage').append(b);return b
})
const set=[ [star(),silver,.192,.57,.074],[new T.TorusKnotGeometry(.67,.235,180,26,2,3),blue,.823,.583,.077],[sphere,silver,.727,.746,.021],[sphere,blue,.284,.457,.016],[sphere,pearl,.092,.677,.012],[star(),silver,.911,.44,.024]]
 for(const [g,m] of set)collection.push(add(scene,g,m))
 render=({sec:t,x,y},w,h)=>{
 if(scrollY>h*1.32)return
 const phone=w<=520&&w<h
 collection.forEach((o,i)=>{
 let [,,a,b,s]=set[i],u=phone?[.113,.89,.795,.213,.049,.925][i]:a,v=phone?[.38,.41,.321,.31,.55,.283][i]:b
 let near=Math.exp(-6*(Math.hypot(x-(u*2-1),y-(v*2-1))))
 o.position.set((u-.5)*w+x*13*sin(i+1)+cos(t*.49+i)*5,(.5-v)*h+sin(t+i*3)*8-y*10+scrollY*(.16+i*.042),0)
 o.scale.setScalar(Math.min(w,h*1.82)*s*.89*(1+.14*near)*(phone?1.26:1))
 if(i<2){buttons[i].style.left=(o.position.x+w/2)+'px';buttons[i].style.top=(h/2-o.position.y)+'px'}
 o.rotation.set(.23*sin(t+i)+y*.38,(i===1?t*.28:.34*sin(t*.72+i))+.6*x,(i===1?t*-.13:-.32+.13*cos(t*.55))+i*.3+near*.7+(i<2&&!stopped?tw*Math.pow(clamp(1-(t-clicks[i])/1.4),3):0))
 })
 r.render(scene,camera)
 }
}else{
const rig=new T.Group();scene.add(rig)
const groups=Array.from({length:5},()=>{let g=new T.Group();rig.add(g);return g})
let plates=[],bloom=[],atom=[]
const shape=new T.Shape()
shape.moveTo(-.69,-.85);shape.lineTo(.69,-.85);shape.quadraticCurveTo(.85,-.85,.85,-.69);shape.lineTo(.85,.69);shape.quadraticCurveTo(.85,.85,.69,.85);shape.lineTo(-.69,.85);shape.quadraticCurveTo(-.85,.85,-.85,.69);shape.lineTo(-.85,-.69);shape.quadraticCurveTo(-.85,-.85,-.69,-.85)
let plate=new T.ExtrudeGeometry(shape,{depth:.055,bevelSize:.052,bevelThickness:.052,bevelSegments:6}).center()
for(let j=0;j<5;j++)plates.push(add(groups[0],plate,j%2?silver:blue))
const petal=new T.TorusGeometry(.48,.098,16,70)
for(let j=0;j<24;j++)bloom.push(add(groups[1],petal,j%4?gold:pearl))
add(groups[1],sphere,silver).scale.setScalar(.305)
const path=new T.TorusGeometry(.98,.026,12,100)
for(let j=0;j<6;j++){
 let ring=add(groups[2],path,silver);ring.rotation.set(j*.5,.76,j*.31);atom.push(ring)
 add(ring,sphere,j%2?gold:silver,.98,0,0).scale.setScalar(.096)
}
add(groups[2],new T.TorusKnotGeometry(.32,.119,128,24),pearl)

const ruby=shader('#ff477a',.9),sea=shader('#68ebcd',.85)
const group=g=>{let h=new T.Group;g.add(h);return h}
const orb=(g,m,x,y,z,a,b=a,c=a)=>{let o=add(g,sphere,m,x,y,z);o.scale.set(a,b,c);return o}
const hoop=(g,m,r,w)=>add(g,new T.TorusGeometry(r,w,18,96),m)
const curve=(g,m,arr,w)=>add(g,new T.TubeGeometry(new T.CatmullRomCurve3(arr.map(v=>new T.Vector3(...v))),60,w,14),m)
const block=(g,m,x,y,z,w,h,d)=>{let o=add(g,plate,m,x,y,z);o.scale.set(w/1.81,h/1.81,d/.16);return o}
const repeat=(n,fn)=>Array.from({length:n},(_,j)=>fn(j,j*tw/n))
let focus=groups[3];block(focus,silver,0,0,0,1.86,1.255,.51);block(focus,blue,0,-.057,.103,1.88,.82,.41)
block(focus,gold,.56,.661,0,.32,.121,.25);orb(focus,ruby,-.678,.435,.289,.084)
let ringsCam=repeat(6,j=>{let a=hoop(focus,[blue,silver,gold][j%3],.507-j*.059,.055);a.position.z=.33+j*.047;return a})
orb(focus,blue,0,0,.524,.251,.251,.128)
const lotus=repeat(16,(j,a)=>{let g=group(groups[4]);g.rotation.y=a;let o=group(g);o.position.y=-.56;orb(o,j%2?gold:ruby,0,.58,0,.294,.687,.132);return o})
orb(groups[4],gold,0,-.2,0,.29)
let expanded=0,active=-1,enter=0
render=({sec:t,x,y},w,h)=>{
 const {index:i,burst:b,turn,pitch,offset}=window.lab
 if(i!==active){groups.forEach((g,j)=>g.visible=j===i);active=i;enter=0}
 enter=stopped?1:enter+(1-enter)*.13
 expanded=stopped?b:expanded+(b-expanded)*.1
 const k=expanded
 rig.scale.setScalar(Math.min(w*.315,h*.325)*(cfg.cam===2?1.16:1)*(1-.46*(1-enter))*(1-.1*k))
 rig.position.y=h*.015+sin(t*1.65)*6
 rig.rotation.set(pitch+y*.24+.07*sin(t*1.21),turn+x*(cfg.cam===1?1:.45)+.26*sin(t*.72)+(1-enter)*1.7,stopped?0:offset*.62,'YXZ')
 plates.forEach((o,j)=>{o.position.y=(j-2)*(.266+k*.22);o.rotation.set(pi/2,0,.68+.23*sin(t+j*.29)+(j-2)*k*.38)})
 groups[0].rotation.x=.44;groups[0].rotation.z=-.18
 bloom.forEach((o,j)=>{let a=j*tw/bloom.length+t*.12;o.position.set(.62*cos(a),.62*sin(a),k*.49*sin(a*4+t));o.rotation.set(.55+k*.8,.33,a,'ZXY');o.scale.set(1+.38*k,.53,1)})
 atom.forEach((o,j)=>{o.rotation.z=t*.64+j*.87;o.rotation.y=sin(j+t*.4)*1.23;o.scale.setScalar(1+k*.07*j)})
 groups[2].rotation.z=t*.2
 if(i===4){groups[4].rotation.set(.376,.19*t,0);let z=stopped?1:Math.min(1,enter*enter*enter*1.18);lotus.forEach((o,j)=>o.rotation.x=.05+z*(.45+(j%2)*.46+k*.6+.034*sin(j+t*1.3)))}
 if(i===3){focus.rotation.y=-.4-.28*k;ringsCam.forEach((o,j)=>o.position.z=.33+j*(.047+.096*k))}
 r.render(scene,camera)
}
}
function draw(state){
 if(!home&&canvas.getBoundingClientRect().bottom<=0)return
 let w=canvas.clientWidth,h=canvas.clientHeight
 if(!w||!h)return
 if(w!==draw.w||h!==draw.h){draw.w=w;draw.h=h;r.setPixelRatio(Math.min(1.65,devicePixelRatio,Math.sqrt(2300000/(w*h))));r.setSize(w,h,false);Object.assign(camera,{left:-w/2,right:w/2,top:h/2,bottom:-h/2});camera.updateProjectionMatrix()}
 for(let m of [silver,blue,gold,pearl]){m.uniforms.key.value=state.x*.55+state.sec*.06;m.uniforms.warm.value=[0,1,-.3][cfg.light]}
 render(state,w,h)
}
window.drawObjects=draw
addEventListener('refresh',()=>draw(move));addEventListener('resize',()=>draw(move));draw(move)
})()