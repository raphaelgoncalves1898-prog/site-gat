/*
 * GAT: cenas 3D em WebGL2, sem biblioteca externa.
 * - #cena-inicio: fileira de livros na abertura da home
 * - #cena-livro: livro pequeno na lateral dos artigos (folheia com a leitura)
 * Sem WebGL2 a página funciona igual, só sem o desenho. Respeita prefers-reduced-motion.
 */
(function(){
class Cena{
  constructor(){this.off=[];}
  inicio(cv,hero){
    
    const o=this.gl(cv,`
layout(location=0) in vec3 a;layout(location=1) in vec3 nn;layout(location=2) in vec4 q;
uniform mat4 uM;uniform float uE,uF,uY;uniform vec2 uO;uniform float uV[11];
out vec3 P,L,Q;out vec3 N;flat out vec4 K;flat out float A;
void main(){
  vec3 p,n=nn;L=a;Q=nn;K=q;A=1.;
  float cy=cos(uY),sy=sin(uY);
  if(uF>.5){p=vec3((a.x-.5)*9.,0.,(a.z-.5)*7.);n=vec3(0,1,0);L=p;}
  else{
    float e=clamp(uE*3.4-q.w*.22,0.,1.);e=1.-pow(1.-e,4.);A=smoothstep(0.,.25,e);
    p=vec3((a.x-.5)*q.y,a.y*q.z,(a.z-.5)*1.36);
    p.x+=q.x+(1.-e)*2.6;p.z+=uV[gl_InstanceID]*.62;
  }
  P=vec3(p.x*cy-p.z*sy,p.y,p.x*sy+p.z*cy);N=vec3(n.x*cy-n.z*sy,n.y,n.x*sy+n.z*cy);
  gl_Position=uM*vec4(P,1.);gl_Position.xy+=uO*gl_Position.w;
}`,`
in vec3 P,L,Q;in vec3 N;flat in vec4 K;flat in float A;out vec4 o;uniform float uF,uE,uW;uniform float uV[11];
void main(){
  if(uF>.5){
    vec2 d=abs(L.xz-vec2(0.,.0))-vec2(1.42,.52);float k=length(max(d,0.));float al=.34*exp(-k*k*4.5);
    vec2 d2=abs(L.xz-vec2(uW,.62*uV[7]))-vec2(.02,.60);float k2=length(max(d2,0.));al=max(al,.30*exp(-k2*k2*9.)*uV[7]);
    al*=smoothstep(.25,.8,uE);o=vec4(vec3(.145,.16,.26)*al,al);return;}
  vec3 n=normalize(N);float d=max(dot(n,normalize(vec3(-.30,.72,.62))),0.);
  bool alvo=K.w>6.5&&K.w<7.5;vec3 b=alvo?vec3(.975,.98,.99):vec3(.145,.161,.259)*(1.+.10*sin(K.w*2.4)),c;
  if(Q.y>.5){float mx=min(L.x,1.-L.x)*K.y,mz=min(L.z,1.-L.z)*1.36;float f=fwidth(mx)+.001;
    float pg=smoothstep(.016,.016+f,mx)*smoothstep(.03,.03+f,1.36*(1.-L.z));c=mix(b*(.55+.6*d),vec3(.90,.915,.95)*(.72+.32*d),pg);}
  else if(Q.z>.5){float x=abs(L.x-.5)*2.,y=L.y*K.z,f=fwidth(y);c=b*(alvo?.70+.36*d:.62+.85*d)*mix(1.,alvo?.84:.58,pow(x,3.));
    float l=smoothstep(.007+f,.007,abs(y-.20))+smoothstep(.007+f,.007,abs(y-K.z+.20));c=mix(c,alvo?vec3(.145,.161,.259):vec3(.60,.64,.78),clamp(l,0.,1.)*.85);}
  else c=b*(alvo?.74+.30*d:.70+.75*d);
  c*=mix(.84,1.,smoothstep(0.,.5,L.y*K.z));
  o=vec4(c*A,A);
}`);
    if(!o){cv.classList.add('parada');return;}const g=o.g;
    const F=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],v=[],ix=[];
    F.forEach((n,k)=>{const u=n[0]?[0,1,0]:[1,0,0],w=n[2]?[0,1,0]:[0,0,1];
      [[0,0],[1,0],[0,1],[1,1]].forEach(([i,j])=>{for(let c=0;c<3;c++)v.push(n[c]?(n[c]+1)/2:u[c]*i+w[c]*j);v.push(...n);});const b=k*4;ix.push(b,b+1,b+2,b+2,b+1,b+3);});
    const buf=(d,t=g.ARRAY_BUFFER)=>{g.bindBuffer(t,g.createBuffer());g.bufferData(t,d,g.STATIC_DRAW);};
    buf(new Float32Array(v));g.enableVertexAttribArray(0);g.vertexAttribPointer(0,3,g.FLOAT,false,24,0);g.enableVertexAttribArray(1);g.vertexAttribPointer(1,3,g.FLOAT,false,24,12);
    buf(new Uint16Array(ix),g.ELEMENT_ARRAY_BUFFER);
    const N=11,W=.262,D=[],V=new Float32Array(N);
    for(let i=0;i<N;i++)D.push((i-(N-1)/2)*W,W*.965,1.92,i);
    buf(new Float32Array(D));g.enableVertexAttribArray(2);g.vertexAttribPointer(2,4,g.FLOAT,false,16,0);g.vertexAttribDivisor(2,1);
    g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
    let tx=9,ty=9,on=false;
    const mv=e=>{if(e.pointerType==='touch')return;const b=cv.getBoundingClientRect();tx=(e.clientX-b.left)/b.width*2-1;ty=1-(e.clientY-b.top)/b.height*2;on=true;},lv=()=>{on=false;};
    hero.addEventListener('pointermove',mv);hero.addEventListener('pointerleave',lv);
    this.off.push(()=>{hero.removeEventListener('pointermove',mv);hero.removeEventListener('pointerleave',lv);});
    this.loop(cv,(t,still)=>{
      const asp=this.size(cv,g),nar=cv.clientWidth<900,b=hero.getBoundingClientRect(),sc=Math.min(1,Math.max(0,-b.top/b.height));
      const tilt=.30+sc*.35,d=nar?Math.max(9.6,6.2/asp*1.2):8.6,Y=.56+Math.sin(t*.18)*.035,ox=nar?0:.42,oy=nar?-.58:-.03,m=this.cam(asp,.46,d,tilt,.88);
      let h=-1,best=.075;const c=Math.cos(Y),s=Math.sin(Y);
      if(on&&!nar)for(let i=0;i<N;i++){const x=(i-5)*W,z=.68,px=x*c-z*s,pz=x*s+z*c,w=m[11]*pz+m[7]*.96+m[15],u=(m[0]*px)/w+ox,v=(m[5]*.96+m[9]*pz+m[13])/w+oy,k=Math.abs(u-tx);if(Math.abs(v-ty)<.62&&k<best){best=k;h=i;}}
      const pronto=still?1:Math.min(1,Math.max(0,(t-3.4)/1.6));
      for(let i=0;i<N;i++){const a=(h<0?(i===7?.86:0):(i===h?.86:0))*pronto;V[i]=still?a:V[i]+(a-V[i])*.055;}
      g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
      g.uniformMatrix4fv(o.u('uM'),false,m);g.uniform2f(o.u('uO'),ox,oy);g.uniform1fv(o.u('uV'),V);
      g.uniform1f(o.u('uE'),still?1:Math.min(1,t/3.6));g.uniform1f(o.u('uY'),Y);g.uniform1f(o.u('uW'),2*W);
      g.depthMask(false);g.uniform1f(o.u('uF'),1);g.drawElementsInstanced(g.TRIANGLES,6,g.UNSIGNED_SHORT,24,1);g.depthMask(true);
      g.uniform1f(o.u('uF'),0);g.drawElementsInstanced(g.TRIANGLES,36,g.UNSIGNED_SHORT,0,N);
    });
  }

  livro(){
    const cv=this.lv,tx=this.tx;if(!cv||!cv.clientWidth)return;
    const o=this.gl(cv,`
layout(location=0) in vec2 a;uniform mat4 uM;uniform float uT,uN,uG,uY;out vec3 P;out vec2 U;flat out float S;
void main(){
  float i=float(gl_InstanceID)/(uN-1.);U=vec2(a.x,1.-a.y);S=fract(i*7.31);
  float f=smoothstep(0.,1.,clamp((uG*1.24-i)/.24,0.,1.));
  float base=mix(.10+(1.-i)*.16,3.0416-i*.16,f),lag=sin(f*3.14159);
  float x=0.,y=0.,th=base;
  for(int k=0;k<14;k++){float q=float(k)/14.;if(q>=a.x)break;float dl=min(1./14.,a.x-q);
    th=base-lag*1.15*(q-.15)+(1.-lag)*.34*(q-.25)*(f>.5?1.:-1.)*-1.;x+=cos(th)*dl;y+=sin(th)*dl;}
  vec3 p=vec3(x*1.12,y*1.12+.012*sin(uT+i*9.),(a.y-.5)*1.56);
  float c=cos(uY),s=sin(uY);P=vec3(p.x*c-p.z*s,p.y,p.x*s+p.z*c);gl_Position=uM*vec4(P,1.);
}`,`
in vec3 P;in vec2 U;flat in float S;out vec4 o;
uniform vec3 uEye;
float h1(float n){return fract(sin(n*127.1)*43758.5);}
void main(){
  vec3 n=normalize(cross(dFdx(P),dFdy(P)));
  vec3 V=normalize(uEye-P);if(dot(n,V)<0.)n=-n;
  float d=max(dot(n,normalize(vec3(-.45,.8,.55))),0.),rim=pow(1.-abs(dot(n,V)),3.);
  vec3 c;
  if(gl_FrontFacing){
    c=mix(vec3(.66,.69,.80),vec3(1.),smoothstep(0.,.75,d));
    float r=U.y*36.,k=floor(r),fw=fwidth(r);
    float ln=smoothstep(.5+fw,.5-fw,abs(fract(r)-.5)*2.);
    float len=.86-.34*step(.72,h1(k+S*91.))*h1(k*3.+S*17.);
    float m=step(.14,U.x)*step(U.x,len)*step(3.,k)*step(k,32.)*step(.13,h1(k*7.+S*5.));
    c=mix(c,vec3(.20,.23,.40),ln*m*.62*smoothstep(1.1,.35,fw));
  }else c=mix(vec3(.105,.118,.20),vec3(.27,.30,.50),d)+rim*.10;
  o=vec4(c,1.);
}`);
    if(!o)return;const g=o.g,n=this.grid(o,28,2),N=26;let G=0;
    this.loop(cv,(t,still)=>{
      const asp=this.size(cv,g),b=tx.getBoundingClientRect(),q=Math.min(1,Math.max(0,(innerHeight*.45-b.top)/b.height));
      G=still?q:G+(q-G)*.07;const tl=.78,d=5.1;
      g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
      g.uniformMatrix4fv(o.u('uM'),false,this.cam(asp,.56,d,tl,.22));
      g.uniform1f(o.u('uT'),t);g.uniform1f(o.u('uN'),N);g.uniform1f(o.u('uG'),.12+G*.80);g.uniform1f(o.u('uY'),-.22+G*.40+Math.sin(t*.4)*.03);
      g.uniform3f(o.u('uEye'),0,Math.sin(tl)*d,Math.cos(tl)*d);
      g.drawElementsInstanced(g.TRIANGLES,n,g.UNSIGNED_INT,0,N);
    });
  }

  gl(cv, vs, fs){
    const g=cv.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true});
    if(!g) return null;
    const mk=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,'#version 300 es\nprecision highp float;\n'+s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))console.warn(g.getShaderInfoLog(o));return o;};
    const p=g.createProgram();g.attachShader(p,mk(g.VERTEX_SHADER,vs));g.attachShader(p,mk(g.FRAGMENT_SHADER,fs));g.linkProgram(p);
    if(!g.getProgramParameter(p,g.LINK_STATUS)) return null;
    g.useProgram(p);g.enable(g.DEPTH_TEST);
    const c={};return {g,p,u:n=>c[n]??(c[n]=g.getUniformLocation(p,n))};
  }
  grid(o,nx,ny){
    const g=o.g,v=[],ix=[];
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)v.push(i/nx,j/ny);
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;ix.push(a,a+1,b,b,a+1,b+1);}
    g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array(v),g.STATIC_DRAW);
    g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint32Array(ix),g.STATIC_DRAW);
    return ix.length;
  }
  cam(asp,fov,d,tilt,ty){
    const f=1/Math.tan(fov/2),n=.1,z=60,c=Math.cos(tilt),s=Math.sin(tilt);
    return new Float32Array([f/asp,0,0,0, 0,f*c,s*(z+n)/(n-z)*1,-s, 0,-f*s,c*(z+n)/(n-z),-c, 0,-f*c*ty,(-d-s*ty)*(z+n)/(n-z)+2*z*n/(n-z),d+s*ty]);
  }
  size(cv,g){
    const r=Math.min(devicePixelRatio||1,2),w=Math.round(cv.clientWidth*r),h=Math.round(cv.clientHeight*r);
    if(w&&h&&(cv.width!==w||cv.height!==h)){cv.width=w;cv.height=h;}
    g.viewport(0,0,cv.width,cv.height);return cv.width/Math.max(1,cv.height);
  }
  loop(cv,draw){
    const mq=matchMedia('(prefers-reduced-motion: reduce)');let id=0,vis=true,t=0,last=0;
    const step=n=>{id=0;t+=last?Math.min(.05,(n-last)/1000):0;last=n;draw(t,false);go();};
    const go=()=>{if(!id&&vis&&!mq.matches&&!document.hidden)id=requestAnimationFrame(step);};
    const still=()=>{if(mq.matches){cancelAnimationFrame(id);id=0;draw(12,true);}else{last=0;go();}};
    const io=new IntersectionObserver(e=>{vis=e[e.length-1].isIntersecting;last=0;still();});io.observe(cv);
    const onV=()=>{last=0;still();},onS=()=>{if(mq.matches)draw(12,true);};
    mq.addEventListener('change',still);document.addEventListener('visibilitychange',onV);addEventListener('resize',onV);addEventListener('scroll',onS,{passive:true});
    draw(0,mq.matches);still();
    this.off.push(()=>{cancelAnimationFrame(id);io.disconnect();mq.removeEventListener('change',still);document.removeEventListener('visibilitychange',onV);removeEventListener('resize',onV);removeEventListener('scroll',onS);});
  }
  componentWillUnmount(){(this.off||[]).forEach(f=>f());}
}
var a=document.getElementById('cena-inicio');
if(a)new Cena().inicio(a,a.parentElement);
var b=document.getElementById('cena-livro');
if(b&&b.clientWidth){var c=new Cena();c.lv=b;c.tx=document.getElementById('texto');c.livro();}
})();
