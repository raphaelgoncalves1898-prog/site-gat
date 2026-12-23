/*
 * GAT: cenas 3D em WebGL2, sem biblioteca externa.
 * - #cena-inicio: fileira de livros na abertura da home
 * - #cena-livro: livro pequeno na lateral dos artigos (folheia com a leitura)
 * - #cena-teatro: Teatro Amazonas na página Amazônia e sustentabilidade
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

  /* Teatro Amazonas, modelo simplificado em tons do site. Ergue-se do chão e gira devagar. */
  teatro(cv,sec){
    const o=this.gl(cv,`
layout(location=0) in vec3 a;layout(location=1) in vec3 nn;layout(location=2) in vec3 q;
uniform mat4 uM;uniform float uY;out vec3 L,N,P;flat out float K;out vec2 T;
void main(){L=a;K=q.x;T=q.yz;float c=cos(uY),s=sin(uY);
  P=vec3(a.x*c+a.z*s,a.y,-a.x*s+a.z*c);N=vec3(nn.x*c+nn.z*s,nn.y,-nn.x*s+nn.z*c);gl_Position=uM*vec4(P,1.);}`,`
in vec3 L,N,P;flat in float K;in vec2 T;uniform float uH;out vec4 o;
void main(){
  if(K>8.5){ // largo: ondas de pedra portuguesa
    float r=length(L.xz*vec2(1.,.86)),al=smoothstep(5.6,2.6,r);float w=sin(L.x*4.2+1.25*sin(L.z*3.1));float f=fwidth(w);
    vec3 c=mix(vec3(.118,.131,.215),vec3(.205,.225,.345),smoothstep(-f,f,w));
    vec2 d=max(abs(L.xz-vec2(.35,-1.2))-vec2(2.4,2.9),0.);c*=1.-.5*exp(-dot(d,d)*3.)*smoothstep(0.,2.5,uH);o=vec4(c*al,al);return;}
  if(L.y>uH)discard;
  vec3 n=normalize(N);if(!gl_FrontFacing)n=-n;
  float d=max(dot(n,normalize(vec3(-.28,.60,.90))),0.),s=.5+.5*n.y;
  vec3 c=vec3(.865,.885,.945);
  if(K>.5&&K<1.5)c=vec3(.975,.98,1.);
  if(K>1.5&&K<2.5)c=vec3(.18,.20,.335);
  if(K>3.5&&K<4.5)c=vec3(.42,.455,.63);
  // cúpula: k 3 domo, 5 tambor, 6 vitrais (T.x = volta, T.y = altura). Claro = amarelo, médio = verde, escuro = azul
  vec3 cl=vec3(.80,.83,.93),md=vec3(.40,.435,.64),es=vec3(.165,.185,.32);
  if(K>2.5&&K<6.5&&abs(K-4.)>.5){
    float u=abs(fract(T.x*8.+.5)-.5)*2.,fx=fwidth(T.x)*16.,fy=fwidth(T.y);
    vec3 az=vec3(.52,.57,.80);float bl=mod(floor(T.x*48.),3.);vec3 fb=bl<.5?cl:bl<1.5?az:es; // faixa de blocos
    if(K<3.5){
      c=mix(cl,md,smoothstep(.70-fy,.70+fy,T.y)); // calota de cima
      float q=u/.66+abs(T.y-.35)/.20,f=fx/.66+fy/.20;c=mix(c,es,smoothstep(1.+f,1.-f,q));c=mix(c,cl,smoothstep(.17+f,.17-f,q));
      c=mix(c,fb,smoothstep(.10+fy,.10-fy,T.y));}
    else if(K<5.5){ // quatro losangos grandes e quatro pequenos, com estrela de quatro pontas
      c=md;float v=abs(T.y-.555),w1=abs(fract(T.x*4.+.5)-.5)*.25,w2=abs(fract(T.x*4.)-.5)*.25,ft=fwidth(T.x);
      float q1=w1/.082+v/.30,f1=ft/.082+fy/.30,q2=w2/.037+v/.20,f2=ft/.037+fy/.20;
      c=mix(c,cl,max(smoothstep(1.+f1,1.-f1,q1),smoothstep(1.+f2,1.-f2,q2)));
      float e1=pow(w1/.026,.62)+pow(v/.17,.62),e2=pow(w2/.019,.62)+pow(v/.13,.62);
      c=mix(c,es,max(smoothstep(1.06,.94,e1),smoothstep(1.06,.94,e2)));
      c=mix(c,fb,smoothstep(.89-fy,.89+fy,T.y));}
    else{ // vitrais: lâminas altas e escuras, com caixilho claro
      float g=fract(T.x*96.),id=floor(T.x*96.),h=fract(sin(id*12.99)*4375.5);
      c=mix(vec3(.20,.235,.45),vec3(.40,.46,.78),h);float w=abs(g-.5)*2.,fw=fwidth(T.x)*96.;c=mix(c,vec3(.90,.92,.99),smoothstep(.80-fw,.80+fw,w)*(1.-.45*smoothstep(.4,1.2,fw)));}
    if(K<5.5){vec2 t=K<3.5?vec2(T.x*150.,T.y*26.):vec2(T.x*150.,T.y*15.);t.x+=.5*mod(floor(t.y),2.); // escamas
      float n1=fract(sin(dot(floor(t),vec2(12.9,78.2)))*43758.5),k=1.-smoothstep(.25,.9,max(fwidth(t.x),fwidth(t.y)));c*=1.-k*.16*n1-k*.22*smoothstep(.36,.5,abs(fract(t.y)-.5));}
  }
  c*=K>5.5&&K<6.5?.92:.36+.24*s+.56*d;c*=mix(.62,1.,smoothstep(.0,1.1,L.y));
  if(K<1.5&&uH<6.3)c+=vec3(.25,.28,.42)*smoothstep(.10,.0,uH-L.y);
  o=vec4(c,1.);}`);
    if(!o){cv.classList.add('parada');return;}const g=o.g,v=[];
    const quad=(a,b,c,d,n,k,t)=>{const p=[a,b,c,a,c,d],w=t||[[0,0],[1,0],[1,1],[0,1]],q=[w[0],w[1],w[2],w[0],w[2],w[3]];p.forEach((x,i)=>{const m=Array.isArray(n[0])?n[[0,1,2,0,2,3][i]]:n;v.push(...x,...m,k,...q[i]);});};
    const box=(x0,x1,y0,y1,z0,z1,k)=>{
      quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1],k);quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1],k);
      quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0],k);quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0],k);
      quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0],k);};
    // superfície de revolução: perfil [[r,y],...]
    const rev=(cx,cz,pf,sg,k)=>{for(let j=0;j<pf.length-1;j++){const [r0,y0]=pf[j],[r1,y1]=pf[j+1],l=Math.hypot(y1-y0,r0-r1)||1,nr=(y1-y0)/l,ny=(r0-r1)/l;
      for(let i=0;i<sg;i++){const A=i/sg*6.28319,B=(i+1)/sg*6.28319,ca=Math.cos(A),sa=Math.sin(A),cb=Math.cos(B),sb=Math.sin(B),t0=j/(pf.length-1),t1=(j+1)/(pf.length-1);
        const na=[sa*nr,ny,ca*nr],nb=[sb*nr,ny,cb*nr];
        quad([cx+sa*r0,y0,cz+ca*r0],[cx+sb*r0,y0,cz+cb*r0],[cx+sb*r1,y1,cz+cb*r1],[cx+sa*r1,y1,cz+ca*r1],[na,nb,nb,na],k,[[i/sg,t0],[(i+1)/sg,t0],[(i+1)/sg,t1],[i/sg,t1]]);}}};
    // coluna com base e capitel
    const col=(x,z,y0,y1,r)=>{box(x-r*1.5,x+r*1.5,y0,y0+.07,z-r*1.5,z+r*1.5,1);rev(x,z,[[r,y0+.07],[r*.84,y1-.09]],12,1);box(x-r*1.6,x+r*1.6,y1-.09,y1,z-r*1.6,z+r*1.6,1);};
    // janela em arco; f: 0 frente, 1 direita, -1 esquerda; c: centro na fachada; w: plano da parede
    const jan=(f,c,w,y0,h,l)=>{const P=(u,y,e)=>f===0?[c+u,y,w+e]:[w+f*e,y,c-f*u],n=f===0?[0,0,1]:[f,0,0],arco=(L,H,e,k)=>{const b=y0+H-L;quad(P(-L,y0,e),P(L,y0,e),P(L,b,e),P(-L,b,e),n,k);
        for(let i=0;i<10;i++){const A=i/10*Math.PI,B=(i+1)/10*Math.PI;quad(P(0,b,e),P(Math.cos(A)*L,b+Math.sin(A)*L,e),P(Math.cos(B)*L,b+Math.sin(B)*L,e),P(0,b,e),n,k);}};
      arco(l+.045,h+.045,.012,1);arco(l,h,.024,2);};
    // embasamento e escadaria
    box(-2.75,2.75,0,.26,-4.2,2.25,4);for(let i=0;i<5;i++)box(-1.35,1.35,0,.26-i*.052,2.25+i*.1,2.35+i*.1,1);
    // terraços laterais
    box(-2.45,2.45,.26,1.32,-2.6,.95,0);box(-2.52,2.52,1.32,1.40,-2.67,1.02,1);
    [-1,1].forEach(s=>{for(let i=0;i<=14;i++){const z=-2.6+i*.253;box(s*2.44-.025,s*2.44+.025,1.40,1.56,z-.025,z+.025,1);}box(s*2.44-.045,s*2.44+.045,1.56,1.61,-2.66,1.0,1);
      for(let i=0;i<7;i++)jan(s,-2.33+i*.5,s*2.45,.40,.74,.13);});
    // corpo principal
    box(-1.95,1.95,.26,2.42,-4,1.55,0);box(-2.02,2.02,1.36,1.43,-4.07,1.62,1);box(-2.08,2.08,2.42,2.54,-4.13,1.68,1);
    [-1,1].forEach(s=>{for(let i=0;i<10;i++)jan(s,-3.62+i*.53,s*1.95,1.56,.70,.13);for(let i=0;i<=10;i++)box(Math.min(s*1.95,s*2.0),Math.max(s*1.95,s*2.0),1.43,2.42,-3.92+i*.53-.05,-3.92+i*.53+.05,1);
      box(s*2.02-.04,s*2.02+.04,2.54,2.70,-4.07,1.62,1);});
    box(-2.06,2.06,2.54,2.70,1.58,1.66,1);
    [-1.62,1.62].forEach(x=>{jan(0,x,1.55,.42,.74,.13);jan(0,x,1.55,1.56,.70,.13);});
    // caixa do palco e telhado
    box(-1.62,1.62,2.54,3.02,-3.7,.75,0);box(-1.68,1.68,3.02,3.09,-3.76,.81,1);
    quad([-1.62,3.09,.75],[1.62,3.09,.75],[1.2,3.34,.3],[-1.2,3.34,.3],[0,.87,.49],4);quad([1.62,3.09,.75],[1.62,3.09,-3.7],[1.2,3.34,-3.2],[1.2,3.34,.3],[.51,.86,0],4);
    quad([-1.62,3.09,-3.7],[-1.62,3.09,.75],[-1.2,3.34,.3],[-1.2,3.34,-3.2],[-.51,.86,0],4);quad([1.62,3.09,-3.7],[-1.62,3.09,-3.7],[-1.2,3.34,-3.2],[1.2,3.34,-3.2],[0,.87,-.49],4);quad([-1.2,3.34,.3],[1.2,3.34,.3],[1.2,3.34,-3.2],[-1.2,3.34,-3.2],[0,1,0],4);
    // pórtico
    box(-1.22,1.22,.26,2.66,1.55,1.92,0);box(-1.28,1.28,1.34,1.45,1.55,2.22,1);box(-1.30,1.30,2.42,2.60,1.55,2.24,1);box(-1.22,1.22,2.60,2.72,1.55,2.14,0);
    for(let i=0;i<5;i++){const x=-.92+i*.46;jan(0,x,1.92,.28,.88,.14);jan(0,x,1.92,1.50,.78,.13);}
    for(let i=0;i<6;i++){const x=-1.15+i*.46;col(x,2.10,.26,1.34,.062);col(x,2.10,1.45,2.42,.055);}
    // frontão curvo
    const R=20,fy=x=>2.72+.62*Math.sqrt(Math.max(0,1-Math.pow(Math.abs(x)/1.22,2.2)));
    for(let i=0;i<R;i++){const a=-1.22+2.44*i/R,b=-1.22+2.44*(i+1)/R,A=fy(a),B=fy(b),l=Math.hypot(b-a,B-A),n=[-(B-A)/l,(b-a)/l,0];
      quad([a,2.72,2.06],[b,2.72,2.06],[b,B,2.06],[a,A,2.06],[0,0,1],0);quad([a,A,2.14],[b,B,2.14],[b,B,1.55],[a,A,1.55],n,1);
      quad([a,Math.max(2.72,A-.09),2.14],[b,Math.max(2.72,B-.09),2.14],[b,B,2.14],[a,A,2.14],[0,0,1],1);quad([b,2.72,1.55],[a,2.72,1.55],[a,A,1.55],[b,B,1.55],[0,0,-1],0);}
    rev(0,2.0,[[.0,3.34],[.09,3.36],[.05,3.44],[.10,3.52],[0,3.62]],12,1);
    // tambor, cúpula e lanternim
    const cz=-1.0,arc=(r,y,h,n)=>{const q=[];for(let i=0;i<=n;i++){const t=i/n*1.5;q.push([r*Math.cos(t),y+h*Math.sin(t)]);}return q;};
    rev(0,cz,[[1.36,3.05],[1.36,4.14]],96,5);
    rev(0,cz,[[1.36,4.14],[1.385,4.145],[1.385,4.175],[1.35,4.18]],96,1);rev(0,cz,[[1.35,4.18],[1.29,4.50]],96,6);
    rev(0,cz,[[1.29,4.50],[1.345,4.505],[1.34,4.545],[1.25,4.555]],96,1);
    rev(0,cz,arc(1.26,4.55,.80,20),96,3);
    rev(0,cz,[[.13,5.33],[.18,5.37],[.16,5.42],[.16,5.52],[.115,5.61],[.045,5.69],[.018,5.73],[.012,6.0],[0,6.02]],20,1);
    // chão
    quad([-7,0,7],[7,0,7],[7,0,-7],[-7,0,-7],[0,1,0],9);
    const F=new Float32Array(v),n=F.length/9;
    g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,F,g.STATIC_DRAW);
    for(let i=0;i<3;i++){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,3,g.FLOAT,false,36,i*12);}
    g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
    let mx=0,sx=0;const mv=e=>{if(e.pointerType==='touch')return;mx=e.clientX/innerWidth*2-1;};
    sec.addEventListener('pointermove',mv);this.off.push(()=>sec.removeEventListener('pointermove',mv));
    this.loop(cv,(t,still)=>{
      const asp=this.size(cv,g),b=sec.getBoundingClientRect(),sc=Math.min(1,Math.max(0,-b.top/b.height));sx+=(mx-sx)*.04;
      const e=still?1:1-Math.pow(1-Math.min(1,t/4.2),2.4);
      g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
      g.uniformMatrix4fv(o.u('uM'),false,this.cam(asp,.42,Math.max(18.5,15.2/asp*1.18),.20+sc*.35,2.62));
      g.uniform1f(o.u('uY'),still?.56:.56+Math.sin(t*.16)*.30+(1-e)*-.7+sx*.30);g.uniform1f(o.u('uH'),still?9:e*6.6);
      g.drawArrays(g.TRIANGLES,0,n);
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
var d=document.getElementById('cena-teatro');
if(d)new Cena().teatro(d,d.parentElement);
var b=document.getElementById('cena-livro');
if(b&&b.clientWidth){var c=new Cena();c.lv=b;c.tx=document.getElementById('texto');c.livro();}
})();
