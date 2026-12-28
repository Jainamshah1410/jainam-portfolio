(()=>{
 const sky=document.querySelector('.sky'),canvas=document.createElement('canvas')
 canvas.setAttribute('aria-hidden','true')
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'low-power'})
 if(!gl)return
 const compile=(type,src)=>{
  let sh=gl.createShader(type)
  gl.shaderSource(sh,'#version 300 es\n'+src);gl.compileShader(sh)
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
  return sh
 }
 const pr=gl.createProgram()
 gl.attachShader(pr,compile(gl.VERTEX_SHADER,`
 out vec2 pos;
 void main(){
   vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
   pos=vec2(p.x,1.-p.y);
   gl_Position=vec4(2.*p-1.,0.,1.);
 }`))
 gl.attachShader(pr,compile(gl.FRAGMENT_SHADER,`
 precision highp float;
 in vec2 pos;
 out vec4 outColor;
 uniform vec2 pointer,span,anchor;
 uniform sampler2D art;
 uniform float t;
 uniform int scene;
 float bell(float x){return exp(-x*x);}
 float random2(vec2 p){
    vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
    p3+=dot(p3,p3.yzx+33.33);
    return fract((p3.x+p3.y)*p3.z);
 }
 float stars(vec2 uv,float count,float seed){
   vec2 q=uv*vec2(1.6,1.)*count;
   vec2 g=floor(q);
   float z=random2(g+seed);
   vec2 p=fract(q)-vec2(.14+.72*z,.14+.72*random2(g.yx-seed));
   float a=sin((.74+z*.94)*t+z*89.)*.5+.5;
   float flare=bell(length(p)*26.)+.21*bell(length(p*vec2(29.,5.)))+.16*bell(length(p*vec2(4.,37.)));
   return flare*(.04+.93*a*a*a*a)*smoothstep(.66,1.,z);
 }
 void main(){
  vec2 p=pos;
  vec2 uv=p*span+anchor*(1.-span);
  vec2 u=uv;
  float x=uv.x,y=uv.y;
  vec3 col;
  if(scene==0){
    // Two banks of clouds move at different speeds, with the nearest one catching the sunlight.
    float h=smoothstep(.27,.88,y);
    float drift=sin(t*.145+.27*sin(t*.19));
    vec2 farUV=(u-.5)*.924+.5+vec2(.031*drift,.008*cos(.17*t));
    vec2 nearUV=(u-.5)*.854+.5+vec2(.064*sin(.18*t+.52),.019*cos(t*.24+.5));
    farUV+=pointer*vec2(.005,.003);nearUV+=pointer*vec2(.011,.007);
    float mask=smoothstep(.51,.93,y+.34*abs(x-.5));
    col=mix(texture(art,farUV).rgb,texture(art,nearUV).rgb,mask);
    float rays=bell(5.*(x+.55*y-.75-.24*sin(.27*t)));
    col+=vec3(.076,.061,.045)*rays*(1.-y*.39)+.022*h*sin(t*.34);
    col=mix(col,vec3(1.,.985,.945),.065+.095*h*h);
  }else if(scene==1){
    // Moving specular band on a flowing satin surface.
    float a=sin(t*.4+5.3*x+1.8*y),b=cos(.31*t-3.4*y+2.7*x);
    u=(u-.5)*.876+.5+vec2(a*.025+b*.018,.04*b-.02*a)+pointer*.007;
    col=texture(art,u).rgb;
    float f=y-.63-.21*sin(6.*x+.48*sin(t*.37))+.12*b;
    col+=vec3(.079,.081,.089)*bell(f*12.)+vec3(.054,.045,.037)*a;
    col-=.04*bell((f+.23)*7.);
  }else if(scene==2){
    vec2 shift=vec2(.018*sin(t*.146),.018*cos(t*.21))+pointer*.006;
    u=(u-.5)*.945+.5+shift;
    col=texture(art,u).rgb;
    float limb=length((u-vec2(.885,2.279))*vec2(1.6,1.))-1.61;
    float flare=.5+.5*sin(.93*t+.9);
    float glint=stars(u+vec2(.001*t,.0003*t),27.,17.)+stars(u-vec2(.0013*t,0.),41.,55.);
    col+=vec3(.74,.85,1.)*glint*smoothstep(.04,.31,limb);
    col+=vec3(.17,.29,.57)*bell(limb*42.)*flare;
    col+=vec3(.13,.085,.06)*bell(length((u-vec2(.885,.669))*vec2(1.6,1.))*9.)*flare;
    vec2 m=u-vec2(1.20-mod(t+3.,13.)*.33,.093+mod(t+3.,13.)*.078);
    col+=vec3(.48,.69,1.)*bell((m.y+.23636*m.x)*1030.)*exp(-max(0.,m.x)*22.)*smoothstep(-.005,.004,m.x)*smoothstep(.05,.18,limb);
  }else if(scene==3){
    // Travelling folds of reflected blue light.
    float a=sin(t*.51+4.7*x+1.1*y),b=cos(t*.32-6.*x+3.1*y);
    u=(u-.5)*.822+.5+vec2(.047*b,.052*a+.024*b)+pointer*.01;
    col=texture(art,u).rgb;
    float crest=y-.77+.115*a+.045*b;
    col+=vec3(.095,.129,.25)*bell(crest*24.);
    col+=vec3(.024,.04,.093)*bell(crest*8.);
    col*=1.+.12*sin(t*.64+u.x*9.);
  }else{
    float facet=55.*(x-.104*y+.015*sin(y*5.));
    float bend=sin(.64*t+facet*.098+1.8*y);
    u=(u-.5)*.88+.5+vec2(.018*bend+.006*sin(y*5.+t*.36),.043*bend)+.006*pointer;
    col=texture(art,u).rgb;
    float beam=bell((x-.31*y-.15-.59*sin(.47*t))*12.);
    col+=vec3(.18,.17,.12)*beam*(.63+.37*cos(6.283*facet));
    col+=vec3(.023,.037,.04)*bend;
  }
  outColor=vec4(col,1.);
 }`))
 gl.linkProgram(pr)
 if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr))
 gl.useProgram(pr)
 const u=Object.fromEntries(['scene','span','anchor','pointer','t'].map(k=>[k,gl.getUniformLocation(pr,k)]))
 const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex)
 for(let k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
 let active=-1,last=-1000,visible=true,ready=false,ratio=1,w=0,h=0,clock=0,stamp=0
 sky.append(canvas)
 canvas.addEventListener('webglcontextlost',()=>{sky.classList.remove('live');canvas.hidden=true;ready=false})
 const urls=[]
 function getSource(id){
  if(!urls[id]){
    const rule=getComputedStyle(sky)
    const css=id?rule.getPropertyValue('--scene'):rule.backgroundImage
    urls[id]=css.match(/url\(["']?(data:image\/[^"')]+)["']?\)/)?.[1]
  }
  return urls[id]
 }
 function paint(){
   if(!visible||document.hidden||!ready)return
   if(w!==innerWidth||h!==innerHeight){
    w=innerWidth;h=innerHeight
    let scale=Math.min(1.32,Math.sqrt(1090000/(w*h)))
    canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale)
    gl.viewport(0,0,canvas.width,canvas.height)
   }
   let aspect=w/h,dx=Math.min(1,aspect/ratio),dy=Math.min(1,ratio/aspect)
   if(!active){dx=Math.max(.645,dx);dy=1}
   gl.uniform2f(u.span,dx,dy)
   gl.uniform2f(u.anchor,w<=540?[.5,.56,.86,.49,.20][active]:.5,.5)
   gl.uniform2f(u.pointer,stopped?0:move.x,stopped?0:move.y)
   gl.uniform1i(u.scene,active);gl.uniform1f(u.t,clock)
   gl.drawArrays(gl.TRIANGLES,0,3);canvas.hidden=false;sky.classList.add('live')
 }
 function setupSky(){
   if(active===cfg.look){if(stopped)paint();return}
   let id=active=cfg.look,src=getSource(id)
   ready=false;canvas.hidden=true;sky.classList.remove('live')
   if(!src)return
   let img=new Image()
   img.onload=()=>{
     if(active!==id)return
     gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D)
     ratio=img.width/img.height;ready=true;paint()
   }
   img.src=src
 }
 if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)paint()}).observe(sky)
 addEventListener('refresh',setupSky);addEventListener('resize',paint);setupSky()
 function loop(ms){
   requestAnimationFrame(loop)
   if(document.hidden||stopped||!visible){stamp=ms;return}
   if(ms-last<39)return
   clock+=Math.min(.09,(ms-stamp)*.001);stamp=ms;last=ms;paint()
 }
 requestAnimationFrame(loop)
})()
