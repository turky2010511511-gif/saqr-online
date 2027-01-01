/* نماذج الطائرات شبه الواقعية: تحلّ محل model() القديمة */
(()=>{
// F=مقاطع البدن [z,نصف العرض,نصف الارتفاع,y] | N=محركات [x,y,z1,z2,r] | I=مداخل [x,y,z1,z2,w,h] | C=القمرة [z,طول,عرض] | c=ألوان التمويه
const D=[
{F:[[-7,.02,.02,-.25],[-5.8,.4,.4,-.12],[-3.8,.65,.7,.05],[-1.5,1.1,.62,.05],[1.5,1.4,.42,0],[3.6,.7,.3,0],[6,.08,.08,0]],N:[[1,-.35,-.8,4.6,.55]],I:[[1,-.6,-1.6,1,.75,.6]],C:[-3.6,2.6,.45],c:['#6f93b3','#46678c','#8fabc4']},
{F:[[-6,.02,.02,0],[-4.8,.33,.36,0],[-2.8,.6,.68,0],[0,.9,.6,0],[2.4,.68,.58,0],[4.2,.55,.55,0]],N:[[0,0,3.4,4.7,.55]],I:[[0,-.65,-2,1.6,.62,.38]],C:[-2.6,2.9,.5],V:1,c:['#a3adb5','#7c8791','#8e99a3']},
{F:[[-6.2,.02,.02,-.1],[-4.8,.36,.38,0],[-2.6,.55,.65,0],[0,1,.58,0],[2.4,.95,.48,0],[4.2,.75,.36,0]],N:[[.42,0,2.6,4.7,.4]],I:[[.85,-.2,-1.5,1.4,.35,.55]],C:[-2.9,2.3,.42],c:['#7d868b','#5c666d','#6d777d']},
{F:[[-5.6,.02,.02,0],[-4.3,.3,.33,0],[-2.3,.52,.6,0],[.2,.72,.52,0],[2.6,.6,.5,0],[4.2,.46,.46,0]],N:[[0,0,3.3,4.7,.47]],I:[[.68,-.1,-1.4,1.2,.28,.45]],C:[-2.5,2.1,.4],c:['#9aa3a6','#848e92','#adb4b6']},
{F:[[-6.4,.02,.02,0],[-5,.34,.34,0],[-2.8,.62,.68,0],[0,1,.55,0],[2.6,.95,.48,0],[4.2,.8,.38,0]],N:[[.45,0,2.6,4.8,.43]],I:[[.95,-.3,-.8,2,.38,.48]],C:[-3.1,2.4,.45],c:['#b8c0c5','#8f999f','#a5aeb3']},
{F:[[-6.6,.02,.02,0],[-5.2,.36,.36,0],[-3,.62,.68,0],[0,.95,.6,0],[2.6,.98,.46,0],[4.2,.82,.38,0]],N:[[.45,0,2.6,4.8,.43]],I:[[.42,-.72,-2.2,1.4,.4,.36]],C:[-3.2,2.3,.45],c:['#99a0a8','#7d858f','#8b929b']},
{F:[[-7.4,.02,.02,-.3],[-6.2,.42,.42,-.15],[-4,.68,.75,.08],[-1.5,1.15,.65,.05],[1.6,1.45,.42,0],[3.6,.7,.3,0],[7,.07,.07,0]],N:[[1.05,-.35,-.8,4.8,.58]],I:[[1.05,-.6,-1.6,1,.78,.62]],C:[-3.6,3.6,.47],c:['#4d6f8c','#2b3b55','#8399a8']},
{F:[[-6.8,.02,.02,0],[-5.4,.38,.38,0],[-3.2,.65,.72,0],[-1,.9,.65,0],[2,1.15,.45,0],[4.4,.8,.3,0]],N:[[.62,0,1,4.9,.57]],I:[[1.25,-.1,-2.2,1.8,.45,.68]],C:[-3.3,2.7,.48],c:['#7a8188','#5a6168','#6b7279']}];
const V2=(x,y)=>new T.Vector2(x,y);
function loft(st,n=16,sq=.85,a0=0,a1=Math.PI*2){const p=[],ix=[];
for(const[z,w,h,y=0,x=0]of st)for(let j=0;j<=n;j++){const a=a0+(a1-a0)*j/n,c=Math.cos(a),s=Math.sin(a);
p.push(x+Math.sign(c)*Math.abs(c)**sq*w,y+Math.sign(s)*Math.abs(s)**sq*h,z)}
for(let k=0;k<st.length-1;k++)for(let j=0;j<n;j++){const a=k*(n+1)+j,b=a+1,c=a+n+1;ix.push(a,b,c,b,c+1,c)}
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g}
// دمج القطع حسب الخامة لتقليل أوامر الرسم على الجوال
function merge(list){const P=[],N=[],U=[];for(let g of list){if(g.index)g=g.toNonIndexed();const p=g.attributes.position.array,n=g.attributes.normal.array;
for(let i=0;i<p.length;i+=3){P.push(p[i],p[i+1],p[i+2]);N.push(n[i],n[i+1],n[i+2]);U.push(p[i]/12+.5,p[i+2]/15+.5)}}
const m=new T.BufferGeometry();[['position',P,3],['normal',N,3],['uv',U,2]].forEach(([k,a,s])=>m.setAttribute(k,new T.Float32BufferAttribute(a,s)));return m}
function camo(i){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),[a,b,d]=D[i].c;
let s=i*97+13;const r=()=>(s=(s*16807)%2147483647)/2147483647;g.fillStyle=a;g.fillRect(0,0,256,256);
for(let k=0;k<22;k++){g.fillStyle=k%2?b:d;g.beginPath();const x=r()*256,y=r()*256;g.moveTo(x,y);for(let j=0;j<5;j++)g.lineTo(x+r()*80-40,y+r()*80-40);g.fill()}
g.strokeStyle='#0004';g.lineWidth=1;for(let k=16;k<256;k+=28){g.strokeRect(k,-1,0,258);g.strokeRect(60,k,136,0)}
g.fillStyle=LOOK[i].k;for(const x of[55,190]){g.beginPath();g.arc(x,150,6,0,7);g.fill()}
const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;return t}
const mats={},cache=new Map(),metal=new T.MeshStandardMaterial({color:col('#4a4744'),metalness:.9,roughness:.35,flatShading:true,side:T.DoubleSide}),
white=new T.MeshStandardMaterial({color:col('#d8dadc'),metalness:.3,roughness:.5});
function build(i){const L=LOOK[i],d=D[i],body=[],acc=[],dk=[],noz=[],fire=[],ms=[],can=[];
const at=(g,x,y,z)=>g.translate(x,y,z),tube=(r1,r2,l,n=10,open=false)=>new T.CylinderGeometry(r1,r2,l,n,1,open).rotateX(Math.PI/2);
body.push(loft(d.F,20));
body.push(wing(full(L.W),.13));if(L.H)body.push(at(wing(full(L.H),.08),0,-.12,0));if(L.C)body.push(at(wing(full(L.C),.07),0,.22,0));
for(const[x,cant,h,z]of L.F)for(const s of x?[-1,1]:[1])acc.push(at(wing([[0,z-.7],[h,z+1.3],[h,z+2.1],[0,z+2.1]],.09).rotateZ(Math.PI/2-s*cant),s*x,.25,0));
for(const[x,y,z1,z2,r]of d.N)for(const s of x?[-1,1]:[1]){const X=s*x,len=z2-z1;
body.push(loft([[z1,r*.7,r*.6,y,X],[z1+len*.35,r,r*.9,y,X],[z2-.5,r,r,y,X]],14,1));
noz.push(at(tube(r*.72,r*.95,.85,12,true),X,y,z2-.1));dk.push(at(new T.CircleGeometry(r*.7,12),X,y,z2-.3));fire.push(at(new T.CircleGeometry(r*.42,12),X,y,z2-.25))}
for(const[x,y,z1,z2,w,h]of d.I)for(const s of x?[-1,1]:[1]){const X=s*x;
body.push(loft([[z1,w/2,h/2,y,X],[(z1+z2)/2,w*.56,h*.55,y,X],[z2,w*.3,h*.25,y*.4,X*.8]],14,.6));dk.push(at(new T.CircleGeometry(.5,14).rotateY(Math.PI).scale(w*.88,h*.88,1),X,y,z1-.02))}
const[cz,cl,cw]=d.C,top=Math.max(...d.F.filter(f=>Math.abs(f[0]-cz)<2.2).map(f=>f[2]))*.72;
can.push(loft([[-.5,.02,.02],[-.3,.65,.55],[-.05,1,1],[.25,.8,.75],[.5,.05,.05]].map(([t,w,h])=>[cz+t*cl,w*cw,h*.55,top]),14,1,0,Math.PI));
for(const u of[-.3,.12])acc.push(loft([[cz+u*cl-.04,cw*.9,.5,top],[cz+u*cl+.04,cw*.9,.5,top]],10,1,0,Math.PI));
const tip=Math.max(...L.W.map(q=>q[0])),tz=L.W.find(q=>q[0]===tip)[1]+.4;
for(const s of[-1,1])for(const[x,y,z]of[[tip,0,tz],[tip*.62,-.34,tz-.3]]){const X=s*x;ms.push(at(tube(.09,.09,2.1),X,y,z),at(tube(.005,.09,.4),X,y,z-1.25),at(new T.BoxGeometry(.5,.03,.24),X,y,z+.85),at(new T.BoxGeometry(.03,.5,.24),X,y,z+.85));if(y)acc.push(at(new T.BoxGeometry(.08,.3,.9),X,-.19,z))}
acc.push(at(tube(.03,.03,.9,6),0,d.F[0][3],d.F[0][0]-.35));
if(d.V)for(const s of[-1,1])acc.push(at(wing([[0,2],[.6,3],[.6,3.5],[0,3.5]],.05).rotateZ(Math.PI/2+s*.35),s*.4,-.95,0));
return[body,acc,dk,noz,fire,ms,can].map(merge)}
model=function(i,grp=jet,skin=skins[i],ac=accs[i]){grp.clear();
if(!cache.has(i))cache.set(i,build(i));
if(skin===skins[i]){if(!mats[i])mats[i]=new T.MeshStandardMaterial({map:camo(i),metalness:.35,roughness:.5,side:T.DoubleSide});skin=mats[i]}
else skin.side=T.DoubleSide;
[skin,ac,dark,metal,glow,white,glass].forEach((m,k)=>part(cache.get(i)[k],m,0,0,0,grp))};
model(save.s);
enemies.forEach((e,i)=>model([0,2,3,5,6,1][i],e,red,dark));friends.forEach(f=>model(1,f,blue,dark));
})();
