const T=THREE,$=id=>document.getElementById(id),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),col=h=>new T.Color(h).convertSRGBToLinear();
const R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
R.setPixelRatio(Math.min(devicePixelRatio,1.5));R.setSize(innerWidth,innerHeight);
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
document.body.prepend(R.domElement);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(65,innerWidth/innerHeight,1,6000);
scene.fog=new T.FogExp2(col('#d9885c'),.00065);

/* ===== Golden hour ===== */
const sunDir=V(-.35,.2,-1).normalize();
const sky=new T.Mesh(new T.SphereGeometry(4000,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
uniforms:{s:{value:sunDir}},
vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`uniform vec3 s;varying vec3 d;
float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+1.),f.x),f.y);}
float F(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*N(p);p*=2.1;a*=.5;}return v;}
void main(){vec3 n=normalize(d);float h=max(n.y,0.),a=max(dot(n,s),0.);
vec3 c=mix(vec3(.72,.25,.11),vec3(.36,.22,.3),smoothstep(0.,.2,h));c=mix(c,vec3(.045,.085,.22),smoothstep(.15,.65,h));
c+=vec3(1.,.42,.1)*pow(a,8.)*.7+vec3(1.,.65,.3)*pow(a,90.)+vec3(9.,5.,2.)*smoothstep(.9993,.9997,a);
float k=smoothstep(.48,.78,F(n.xz/(h+.12)*1.4))*smoothstep(0.,.12,n.y);
c=mix(c,mix(vec3(.22,.12,.16),vec3(1.6,.65,.25),pow(a,3.)),k*.8);
gl_FragColor=vec4(c,1.);}`}));
scene.add(sky);
const pm=new T.PMREMGenerator(R),es=new T.Scene();es.add(sky.clone());
scene.environment=pm.fromScene(es,0,1,5000).texture;
const sun=new T.DirectionalLight(col('#ffb066'),3);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0008;sun.shadow.normalBias=1.2;
Object.assign(sun.shadow.camera,{left:-450,right:450,top:450,bottom:-450,near:1,far:2200});
scene.add(sun,sun.target,new T.HemisphereLight(col('#8d9be0'),col('#5a3420'),.6));

/* ===== Procedural terrain ===== */
const hash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
function noise(x,y){const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);
return T.MathUtils.lerp(T.MathUtils.lerp(hash(i,j),hash(i+1,j),u),T.MathUtils.lerp(hash(i,j+1),hash(i+1,j+1),u),v)}
function height(x,z){let h=0,a=1,f=.0018;for(let o=0;o<5;o++){h+=a*noise(x*f,z*f);a*=.5;f*=2.1}return Math.pow(h/1.94,2.6)*520-35}
/* detail normal map for PBR surfaces */
function normalTex(rep){const n=128,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),im=g.createImageData(n,n);
for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4,w=k=>Math.sin((x*k+y*3)*Math.PI/64)+Math.sin((y*k-x*5)*Math.PI/64);
im.data[i]=128+w(7)*22+Math.random()*24-12;im.data[i+1]=128+w(11)*22+Math.random()*24-12;im.data[i+2]=255;im.data[i+3]=255}
g.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep,rep);return t}
function pbr(rep,panel){const n=128,mk=()=>{const c=document.createElement('canvas');c.width=c.height=n;return c},a=mk(),b=mk(),ga=a.getContext('2d'),gb=b.getContext('2d'),A=ga.createImageData(n,n),B=gb.createImageData(n,n);
const tile=(x,y,q)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,h=y-j,u=f*f*(3-2*f),v=h*h*(3-2*h),H=(X,Y)=>hash((X+q)%q,(Y+q)%q),L=T.MathUtils.lerp;return L(L(H(i,j),H(i+1,j),u),L(H(i,j+1),H(i+1,j+1),u),v)};
const ht=(x,y)=>{x=(x+n)%n;y=(y+n)%n;return tile(x/16,y/16,8)+.5*tile(x/8,y/8,16)+.25*tile(x/2,y/2,64)-(panel&&(x%32<1||y%48<1)?.8:0)};
for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4,k=panel?1.5:3,v=V((ht(x-1,y)-ht(x+1,y))*k,(ht(x,y+1)-ht(x,y-1))*k,1).normalize(),r=150+ht(x,y)*60;
A.data[i]=128+v.x*127;A.data[i+1]=128+v.y*127;A.data[i+2]=128+v.z*127;A.data[i+3]=B.data[i+3]=255;B.data[i]=B.data[i+1]=B.data[i+2]=r}
ga.putImageData(A,0,0);gb.putImageData(B,0,0);return[a,b].map(c=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep,rep);t.anisotropy=4;return t})}
const SIZE=600,SEG=56,land=new T.MeshStandardMaterial({vertexColors:true,roughness:.92,metalness:0,normalMap:normalTex(30)});
[land.normalMap,land.roughnessMap]=pbr(30);land.roughness=1;
const sss={value:V()};land.onBeforeCompile=h=>{h.uniforms.sunV=sss;h.fragmentShader='uniform vec3 sunV;\n'+h.fragmentShader.replace('#include <emissivemap_fragment>',
'#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.45,.2)*pow(max(dot(-normalize(vViewPosition),sunV),0.),4.)*.55;')};
const C={sand:col('#b89368'),grass:col('#4f5a2c'),rock:col('#6d5a50'),snow:col('#efe2da')},tc=new T.Color();
function build(m,cx,cz){const g=m.geometry,p=g.attributes.position,c=g.attributes.color,nr=g.attributes.normal;
for(let i=0;i<p.count;i++){const x=p.getX(i)+cx*SIZE,z=p.getZ(i)+cz*SIZE,h=height(x,z),e=6;p.setY(i,h);
const n=V(height(x-e,z)-height(x+e,z),2*e,height(x,z-e)-height(x,z+e)).normalize();nr.setXYZ(i,n.x,n.y,n.z);
tc.copy(h<6?C.sand:C.grass);tc.lerp(C.rock,T.MathUtils.smoothstep(1-n.y,.15,.4));tc.lerp(C.rock,T.MathUtils.smoothstep(h,80,130));
if(h>170+noise(x*.03,z*.03)*40&&n.y>.6)tc.copy(C.snow);const q=26,av=(height(x-q,z)+height(x+q,z)+height(x,z-q)+height(x,z+q))/4;
tc.multiplyScalar((.8+noise(x*.08,z*.08)*.4)*T.MathUtils.clamp(1-(av-h)*.09,.45,1.05));c.setXYZ(i,tc.r,tc.g,tc.b)}
p.needsUpdate=c.needsUpdate=nr.needsUpdate=true;g.computeBoundingSphere();m.position.set(cx*SIZE,0,cz*SIZE);m.userData.k=cx+','+cz}
const chunks=[];
for(let i=0;i<49;i++){const g=new T.PlaneGeometry(SIZE,SIZE,SEG,SEG).rotateX(-Math.PI/2);
g.setAttribute('color',new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3));
const m=new T.Mesh(g,land);m.receiveShadow=m.castShadow=true;chunks.push(m);scene.add(m)}
function stream(limit){const cx=Math.round(pos.x/SIZE),cz=Math.round(pos.z/SIZE),need=[];
for(let r=0;r<=3;r++)for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++)if(Math.max(Math.abs(x),Math.abs(z))==r)need.push([cx+x,cz+z]);
const keys=new Set(need.map(a=>a.join())),have=new Set(chunks.map(m=>m.userData.k)),free=chunks.filter(m=>!keys.has(m.userData.k));
for(const [x,z] of need){if(limit<=0||!free.length)break;if(!have.has(x+','+z)){build(free.pop(),x,z);limit--}}}
const water=new T.Reflector(new T.PlaneGeometry(9000,9000),{textureWidth:512,textureHeight:512,clipBias:.003,shader:{
uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},t:{value:0},s:{value:sunDir}},
vertexShader:'uniform mat4 textureMatrix;varying vec4 r;varying vec3 w;void main(){r=textureMatrix*vec4(position,1.);vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
fragmentShader:`uniform sampler2D tDiffuse;uniform float t;uniform vec3 s;varying vec4 r;varying vec3 w;
float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+1.),f.x),f.y);}
float F(vec2 p){return N(p+t*.5)+.5*N(p*2.3-t*.7);}
void main(){vec2 p=w.xz*.07,e=vec2(.3,0);vec3 n=normalize(vec3((F(p-e)-F(p+e))*.13,1.,(F(p-e.yx)-F(p+e.yx))*.13));
vec3 v=normalize(cameraPosition-w);vec4 q=r;q.xy+=n.xz*r.w*.3;
vec3 c=mix(vec3(.01,.06,.08),texture2DProj(tDiffuse,q).rgb,clamp(.25+pow(1.-max(dot(n,v),0.),4.),0.,1.));
c+=vec3(4.,2.,.7)*pow(max(dot(reflect(-v,n),s),0.),250.);float d=length(cameraPosition-w)*.00065;
gl_FragColor=vec4(mix(c,vec3(.69,.25,.1),1.-exp(-d*d)),1.);}`}});
water.rotation.x=-Math.PI/2;scene.add(water);
const mirror=water.onBeforeRender;let reflect=true;water.onBeforeRender=(...a)=>{if(reflect)mirror(...a)};

/* ===== PBR jet ===== */
const paint=new T.MeshStandardMaterial({color:col('#7d858c'),metalness:.75,roughness:.38,normalMap:normalTex(2),normalScale:new T.Vector2(.15,.15)});
const dark=new T.MeshStandardMaterial({color:col('#24272b'),metalness:.9,roughness:.3});
const glass=new T.MeshPhysicalMaterial({color:col('#8a5a1c'),metalness:.9,roughness:.04,clearcoat:1});
const glow=new T.MeshBasicMaterial({color:new T.Color(4,1.6,.4)});
[paint.normalMap,paint.roughnessMap]=pbr(1.5,1);paint.normalScale.set(.35,.35);paint.roughness=.6;
function part(g,m,x=0,y=0,z=0,p){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o}
function wing(pts,th){const s=new T.Shape(pts.map(a=>new T.Vector2(a[0],a[1])));
return new T.ExtrudeGeometry(s,{depth:th,bevelThickness:.04,bevelSize:.05,bevelSegments:1}).rotateX(Math.PI/2)}
function makeJet(skin){const j=new T.Group();
const prof=[[.45,-4],[.7,-2.8],[.82,-.5],[.66,1.8],[.42,3.6],[.02,6]].map(a=>new T.Vector2(...a));
part(new T.LatheGeometry(prof,20).rotateX(-Math.PI/2),skin,0,0,0,j);
part(wing([[0,-1.6],[4.6,1.4],[4.6,2.3],[.7,2.2],[-.7,2.2],[-4.6,2.3],[-4.6,1.4]],.1),skin,0,0,0,j);
part(wing([[0,1.8],[2.3,3.5],[2.3,4.1],[-2.3,4.1],[-2.3,3.5]],.08),skin,0,0,0,j);
for(const s of[-1,1]){const f=part(wing([[0,1.6],[2,3.4],[2,4],[0,3.8]],.08),skin,s*.6,.3,0,j);f.rotation.z=Math.PI/2-s*.3;
part(new T.BoxGeometry(.7,.6,3),dark,s*.85,-.25,.4,j);
part(new T.CylinderGeometry(.1,.1,2.2,8).rotateX(Math.PI/2),dark,s*4.6,0,1.8,j)}
part(new T.SphereGeometry(.55,20,12),glass,0,.55,-1.6,j).scale.set(.85,.8,2.5);
part(new T.CylinderGeometry(.42,.55,.8,20,1,true).rotateX(Math.PI/2),dark,0,0,4.2,j);
part(new T.CircleGeometry(.4,20),glow,0,0,4.45,j);return j}
const jet=makeJet(paint);scene.add(jet);

/* ===== Particle system ===== */
function particles(N,blend){const g=new T.BufferGeometry(),P=new Float32Array(N*3),A=new Float32Array(N*4),S=new Float32Array(N),d=[];let n=0;
g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('c',new T.BufferAttribute(A,4));g.setAttribute('s',new T.BufferAttribute(S,1));
const pts=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:blend,uniforms:{k:{value:innerHeight}},
vertexShader:'attribute vec4 c;attribute float s;uniform float k;varying vec4 v;void main(){v=c;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=min(s*k/-m.z,256.);gl_Position=projectionMatrix*m;}',
fragmentShader:'varying vec4 v;void main(){float a=smoothstep(.5,0.,length(gl_PointCoord-.5));gl_FragColor=vec4(v.rgb,v.a*a);}'}));
pts.frustumCulled=false;scene.add(pts);
return{emit(p,v,life,size,grow,c,al){d[n]={p:p.clone(),v:v.clone(),t:life,life,size,grow,c,al};n=(n+1)%N},
update(dt){for(let i=0;i<N;i++){const q=d[i];if(!q||q.t<=0){S[i]=0;continue}q.t-=dt;q.p.addScaledVector(q.v,dt);const f=Math.max(q.t/q.life,0);
P.set([q.p.x,q.p.y,q.p.z],i*3);A.set([...q.c,q.al*f],i*4);S[i]=q.size*(1+q.grow*(1-f))}
for(const k in g.attributes)g.attributes[k].needsUpdate=true}}}
const fire=particles(1200,T.AdditiveBlending),smoke=particles(900,T.NormalBlending);
const rnd=s=>V(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(s);
function boom(p){for(let i=0;i<90;i++)fire.emit(p,rnd(90),.4+Math.random()*.8,5,1,[3,1.1+Math.random(),.2],1);
for(let i=0;i<30;i++)smoke.emit(p,rnd(30),2.5,9,3,[.08,.06,.06],.7)}

/* ===== Enemies & weapons ===== */
const red=new T.MeshStandardMaterial({color:col('#a3261c'),metalness:.6,roughness:.35,emissive:col('#3a0500')});
const pos=V(0,170,0),fwd=V(0,0,-1),enemies=[],bullets=[];
function place(e){const a=(Math.random()-.5)*1.6,d=300+Math.random()*500;
e.position.copy(fwd).setY(0).normalize().applyAxisAngle(V(0,1,0),a).multiplyScalar(d).add(pos);
e.position.y=Math.max(height(e.position.x,e.position.z),0)+60+Math.random()*90;e.userData.h=Math.random()*6.28}
for(let i=0;i<6;i++){const e=makeJet(red);e.scale.setScalar(1.3);scene.add(e);enemies.push(e);place(e)}
const bg=new T.CylinderGeometry(.12,.12,7,6).rotateX(Math.PI/2);

/* ===== Post processing ===== */
const rt=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType});rt.samples=4;
const comp=new T.EffectComposer(R,rt);comp.addPass(new T.RenderPass(scene,cam));
comp.addPass(new T.UnrealBloomPass(new T.Vector2(innerWidth,innerHeight),.65,.5,.9));
const grade=new T.ShaderPass({uniforms:{tDiffuse:{value:null},t:{value:0},b:{value:0},gv:{value:0},sp:{value:new T.Vector2()},mv:{value:new T.Vector2()}},
vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`uniform sampler2D tDiffuse;uniform float t,b,gv;uniform vec2 sp,mv;varying vec2 u;
void main(){vec2 d=u-.5;float e=dot(d,d);vec2 bl=d*e*(.05+b*.18)+mv*e*3.;vec3 c=vec3(0.);
for(int i=0;i<6;i++)c+=texture2D(tDiffuse,u-bl*float(i)/5.).rgb;c/=6.;
vec2 q=u,st=(sp-u)/32.;vec3 ray=vec3(0.);float w=1.;
for(int i=0;i<32;i++){q+=st;ray+=clamp(texture2D(tDiffuse,q).rgb-1.,0.,3.)*w;w*=.94;}
c+=ray*vec3(1.,.7,.4)*.025*gv;
c=pow(max(c,0.),vec3(1./2.2));float l=dot(c,vec3(.299,.587,.114));
c=mix(vec3(l),c,1.14);c=(c-.5)*1.07+.5;c*=mix(vec3(.93,.98,1.1),vec3(1.08,1.,.9),smoothstep(.15,.8,l));
c*=1.-e*.8;c+=(fract(sin(dot(u+fract(t),vec2(12.9,78.2)))*43758.5)-.5)*.022;gl_FragColor=vec4(c,1.);}`});
comp.addPass(grade);
function resize(){R.setSize(innerWidth,innerHeight);comp.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
addEventListener('resize',resize);resize();

/* ===== Input ===== */
const K={},st={x:0,y:0};let run=false,score=0,cool=0,shake=0,dead=0;
addEventListener('keydown',e=>{K[e.code]=1;if(e.code=='Space'||e.code.startsWith('Arrow'))e.preventDefault()});
addEventListener('keyup',e=>K[e.code]=0);
const stick=$('stick'),knob=$('knob');
function drag(e){const r=stick.getBoundingClientRect();let x=(e.clientX-r.x-65)/55,y=(e.clientY-r.y-65)/55,l=Math.max(1,Math.hypot(x,y));
st.x=x/l;st.y=y/l;knob.style.transform=`translate(${st.x*40}px,${st.y*40}px)`}
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);drag(e)};
stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))drag(e)};
stick.onpointerup=stick.onpointercancel=()=>{st.x=st.y=0;knob.style.transform=''};
for(const [id,key] of[['fire','Space'],['boost','ShiftLeft']]){const b=$(id);
b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);K[key]=1};b.onpointerup=b.onpointercancel=()=>K[key]=0}
$('go').onclick=()=>{$('start').style.display='none';run=true};

/* ===== Loop ===== */
let ONLINE=null,EV=35,P={rr:1.1,rk:4,pk:2.2,yr:.85,v:95,b:190,eng:[0],tip:4.6};
let yaw=0,pitch=0,roll=0,speed=90,last=performance.now();
const eu=new T.Euler(0,0,0,'YXZ'),camPos=V(0,176,25),camUp=V(0,1,0);
stream(49);
function loop(now){requestAnimationFrame(loop);const dt=Math.min((now-last)/1000,.05);last=now;
const boost=K.ShiftLeft||K.ShiftRight?1:0;
if(run&&dead<=0){
const ix=T.MathUtils.clamp((K.ArrowRight||K.KeyD?1:0)-(K.ArrowLeft||K.KeyA?1:0)+st.x,-1,1);
const iy=T.MathUtils.clamp((K.ArrowUp||K.KeyW?1:0)-(K.ArrowDown||K.KeyS?1:0)-st.y,-1,1);
roll+=(-ix*P.rr-roll)*dt*P.rk;pitch+=(iy*.7-pitch)*dt*P.pk;yaw+=roll*dt*P.yr;
speed+=((boost?P.b:P.v)-speed)*dt*1.5;}
jet.quaternion.setFromEuler(eu.set(pitch,yaw,roll));fwd.set(0,0,-1).applyQuaternion(jet.quaternion);
if(run&&dead<=0){pos.addScaledVector(fwd,speed*dt);if(pos.y>600){pos.y=600;pitch=Math.min(pitch,0)}
if(pos.y<Math.max(height(pos.x,pos.z),0)+2){boom(pos);dead=2.5;shake=2;jet.visible=false}
for(let i=0;i<(boost?6:2)*P.eng.length;i++)fire.emit(jet.localToWorld(V(P.eng[i%P.eng.length],0,4.7)),rnd(5).addScaledVector(fwd,-20),boost?.18:.09,boost?2.2:1.3,-.6,[2.5,.9,.3],.8);
for(const s of[-1,1])smoke.emit(jet.localToWorld(V(s*P.tip,0,2.6)),V(),.7,.5,2,[.9,.75,.65],.3);
cool-=dt;if(K.Space&&cool<=0){cool=.11;for(const s of[-1,1]){const b=new T.Mesh(bg,glow);b.position.copy(jet.localToWorld(V(s*2,-.2,-1)));b.quaternion.copy(jet.quaternion);
b.userData={v:fwd.clone().multiplyScalar(650),t:1.4};scene.add(b);bullets.push(b)}}}
jet.position.copy(pos);
if(dead>0&&(dead-=dt)<=0){pos.y=Math.max(height(pos.x,pos.z),0)+180;pitch=roll=0;jet.visible=true}
for(const e of ONLINE?[]:enemies){const u=e.userData;u.h+=dt*.25;e.rotation.set(0,u.h,.35,'YXZ');
if(run)e.position.add(V(-Math.sin(u.h),0,-Math.cos(u.h)).multiplyScalar(EV*dt));
if(e.position.distanceTo(pos)>1300)place(e)}
for(let i=bullets.length-1;i>=0;i--){const b=bullets[i],u=b.userData,a=b.position.clone();b.position.addScaledVector(u.v,dt);u.t-=dt;
const seg=new T.Line3(a,b.position.clone());
for(const e of ONLINE?[]:enemies)if(seg.closestPointToPoint(e.position,true,V()).distanceTo(e.position)<9){boom(e.position);score++;place(e);u.t=0;break}
if(u.t<=0){scene.remove(b);bullets.splice(i,1)}}
fire.update(dt);smoke.update(dt);
/* ===== Chase camera ===== */
const k=1-Math.exp(-dt*6);
if(dead<=0){camPos.lerp(V(0,5,20+boost*5).applyQuaternion(jet.quaternion).add(pos),k);
camPos.addScaledVector(fwd,speed*dt*(1-k))}
shake*=Math.exp(-dt*3);cam.position.copy(camPos).add(rnd(shake*4+boost*.25));
cam.position.y=Math.max(cam.position.y,height(cam.position.x,cam.position.z)+3,3);
camUp.lerp(V(0,1,0).applyAxisAngle(fwd,roll*.4),k).normalize();cam.up.copy(camUp);
cam.lookAt(pos.clone().addScaledVector(fwd,25));
cam.fov+=((boost?80:65)-cam.fov)*dt*3;cam.updateProjectionMatrix();
const aim=pos.clone().addScaledVector(fwd,200).project(cam);$('aim').style.left=(aim.x+1)*50+'%';$('aim').style.top=(1-aim.y)*50+'%';
stream(1);sky.position.copy(cam.position);water.position.set(pos.x,0,pos.z);
sun.target.position.copy(pos).addScaledVector(fwd,250).setY(0);sun.position.copy(sun.target.position).addScaledVector(sunDir,900);
sss.value.copy(sunDir).transformDirection(cam.matrixWorldInverse);water.material.uniforms.t.value=now*.001;
const sp=cam.position.clone().addScaledVector(sunDir,1000).project(cam),G=grade.uniforms;G.sp.value.set((sp.x+1)/2,(sp.y+1)/2);
G.gv.value=T.MathUtils.clamp(cam.getWorldDirection(V()).dot(sunDir)*2-.8,0,1);G.mv.value.set(roll*.014,0);
if(run)fire.emit(cam.position.clone().addScaledVector(fwd,60).add(rnd(90)),rnd(3),1.5,.5,0,[2,1,.35],.6);
$('sc').textContent='الإصابات '+score;$('sp').textContent=Math.round(speed*7)+' كم/س';$('al').textContent='الارتفاع '+Math.round(pos.y)+' م';
grade.uniforms.t.value=now*.001;grade.uniforms.b.value=boost;comp.render()}
requestAnimationFrame(loop);
