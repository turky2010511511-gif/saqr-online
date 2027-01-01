const ov=$('ov'),g=ov.getContext('2d'),menu=$('menu');
const WP=[{n:'راداري',range:900,cone:.87,lock:1.5},{n:'حراري',range:500,cone:.93,lock:.8}];
const S={snd:true,hard:false,hq:true,cock:false};
// name, speed, agility, endurance, radar, missiles, flares, engines, delta, canards, twin fins, color
const AIR=[['Su-33',60,65,60,55,3,24,2,0,1,1,'#5d7891'],['F-16',68,75,62,65,3,30,1,0,0,0,'#9aa3ab'],
['Rafale',75,80,72,76,4,34,2,1,1,0,'#7b8288'],['Gripen',78,85,75,82,4,38,1,1,1,0,'#8d9598'],
['F/A-18',82,83,85,84,5,42,2,0,0,1,'#a8aeb2'],['Typhoon',90,90,85,90,6,48,2,1,1,0,'#98a0a8'],
['Su-30',92,95,92,92,7,54,2,0,1,1,'#4d6a7d'],['F-15',100,96,100,98,8,60,2,0,0,1,'#7d858c']]
.map(([n,sp,mv,en,rd,ms,c,ne,delta,can,twin,color])=>{const t=mv/100,r=Math.ceil(ms*.6);return{n,st:[sp,mv,en,rd],ms,a:[r,ms-r],c,delta,can,twin,color,
v:50+.5*sp,b:100+1.1*sp,rr:.5+.85*t,rk:1+5*t,pk:.6+3*t,yr:.35+.75*t,dmg:Math.round(2800/en),rm:.45+.65*rd/100,det:700+8*rd,
eng:ne==2?[-.6,.6]:[0],tip:ne==2?5:4.2}});
const LBL=['السرعة','المناورة','التحمل','الرادار'];
let save={u:1,s:0,w:0};try{Object.assign(save,JSON.parse(localStorage.getItem('saqr-save')))}catch(e){}
function store(){try{localStorage.setItem('saqr-save',JSON.stringify(save))}catch(e){}}
const bar=(v,max=100,c='#ffb45c')=>`<i style="display:block;height:6px;background:#fff2;border-radius:3px"><i style="display:block;height:6px;width:${v/max*100}%;background:${c};border-radius:3px"></i></i>`;
const specs=a=>a.st.map((v,i)=>`${LBL[i]} ${v}/100${bar(v)}`).join('')+`الصواريخ ${a.ms} (${a.a[0]} راداري + ${a.a[1]} حراري)${bar(a.ms,8)}فلير وتشاف: ${a.c}`;
function compare(o,n){return[...LBL.map((l,i)=>[l,o.st[i],n.st[i],100]),['الصواريخ',o.ms,n.ms,8]]
.map(([l,x,y,m])=>`${l}: ${x} ← ${y} (${y>=x?'+':''}${y-x})${bar(x,m,'#889')}${bar(y,m,'#6d6')}`).join('')}
// name, description, type (k kills, r rings, t survive, m missile kills), goal, seconds between enemy missiles (0 none), max missiles, enemy speed
const MIS=[['التدريب الأول','أسقط 3 أهداف، بلا صواريخ معادية','k',3,0,0,20],
['حلقات الوادي','اعبر 5 حلقات','r',5,0,0,30],
['الاعتراض','أسقط 6 طائرات','k',6,12,1,35],
['الصمود','ابقَ حيًا 60 ثانية','t',60,8,2,40],
['صائد الصواريخ','أسقط 5 طائرات بالصواريخ فقط','m',5,9,2,48],
['حلقات تحت النار','اعبر 8 حلقات والصواريخ خلفك','r',8,6,2,55],
['المعركة الكبرى','أسقط 12 طائرة','k',12,5,3,65]];
let mk=0,dry=0;
let M=-1,clock=0,rings=0;
const ring3=new T.Mesh(new T.TorusGeometry(22,1.6,10,40),glow);ring3.visible=false;scene.add(ring3);
let cur=0,ammo=[4,4],cm=[12,12],hp=100,w=0,tgt=null,lock=0,stage=1,msg='',msgT=0,threats=[],own=[],next=8,beepT=0,cmT=0,T0=performance.now(),AC;
const p0=place;place=e=>{p0(e);e.userData.g=(e.userData.g||0)+1};
const blue=paint.clone();blue.color=col('#2f6fd0');
const friends=[-1,1].map(s=>{const f=makeJet(blue);f.userData.s=s;scene.add(f);return f});
const mg=new T.CylinderGeometry(.2,.2,3,8).rotateX(Math.PI/2);
function say(t){msg=t;msgT=2}
function beep(f,d=.08){if(!AC||!S.snd)return;const o=AC.createOscillator(),a=AC.createGain();o.type='square';o.frequency.value=f;a.gain.value=.05;o.connect(a).connect(AC.destination);o.start();o.stop(AC.currentTime+d)}
$('go').addEventListener('click',()=>{AC=new(window.AudioContext||window.webkitAudioContext)()});
function missile(p,v){const m=new T.Mesh(mg,dark);m.position.copy(p);scene.add(m);return{m,v,t:7}}
function launch(){if(ONLINE)return ONLINE.missile();if(!run||dead>0)return;if(!ammo[w])return say('نفدت الصواريخ');if(!tgt||lock<1)return say('لا يوجد قفل');
ammo[w]--;const q=missile(jet.localToWorld(V(0,-1,0)),fwd.clone().multiplyScalar(speed+80));q.e=tgt;q.g=tgt.userData.g;own.push(q);beep(300,.3)}
function decoy(i){if(!run||dead>0||!cm[i])return;cm[i]--;if(ONLINE)ONLINE.decoy(i);const at=jet.localToWorld(V(0,-4,14));
for(let k=0;k<35;k++)(i?fire:smoke).emit(at,rnd(45).add(V(0,-12,0)),1.4,i?3:2,1,i?[4,2,.6]:[.8,.85,.9],.9);
for(const q of threats)if(q.type==i&&Math.random()<.8)q.decoy=at.clone().add(V(0,-30,0));beep(150,.15)}
function cycle(){const l=enemies.filter(e=>e.position.distanceTo(pos)<P.det).sort((a,b)=>a.position.distanceTo(pos)-b.position.distanceTo(pos));tgt=l[(l.indexOf(tgt)+1)%l.length]||null;lock=0}
const swap=()=>{w=1-w;lock=0},view=()=>{S.cock=!S.cock};
let paused=false;
function settings(){if(!paused&&!run)return;paused=!paused;run=!paused;draw();menu.style.display=paused?'flex':'none'}
function draw(){menu.innerHTML='';for(const [t,f] of[['الصوت: '+(S.snd?'يعمل':'متوقف'),()=>S.snd=!S.snd],['الصعوبة: '+(S.hard?'صعب':'عادي'),()=>S.hard=!S.hard],
['الرسوم: '+(S.hq?'عالية':'سريعة'),()=>{S.hq=!S.hq;comp.passes[1].enabled=S.hq;reflect=S.hq;R.shadowMap.enabled=S.hq;sun.castShadow=S.hq}],['الكاميرا: '+(S.cock?'القمرة':'خارجية'),view],['متابعة اللعب',settings],['القائمة الرئيسية',quit]]){
const b=document.createElement('button');b.textContent=t;b.onclick=()=>{f();if(paused)draw()};menu.append(b)}}
const cell=(el,c,r)=>{el.style.right=`calc(10px + ${c} * (var(--w) + 8px))`;el.style.bottom=`calc(24px + ${r} * (var(--h) + 8px))`};
cell($('fire'),0,0);cell($('boost'),0,1);
for(const [t,code,f,c,r] of[['صاروخ','KeyM',launch,1,0],['السلاح','KeyQ',swap,1,1],['هدف','KeyT',cycle,1,2],['Flare','KeyX',()=>decoy(1),2,0],['Chaff','KeyZ',()=>decoy(0),2,1],['كاميرا','KeyC',view,2,2],['إعدادات','Escape',settings,0,2]]){
const el=document.createElement('button');el.className='b';el.textContent=t;cell(el,c,r);el.onpointerdown=f;document.body.insertBefore(el,menu);
addEventListener('keydown',e=>{if(e.code==code&&!e.repeat)f()})}
const rel=p=>{const h=Math.atan2(fwd.x,-fwd.z),x=p.x-pos.x,z=p.z-pos.z;return[x*Math.cos(h)+z*Math.sin(h),x*Math.sin(h)-z*Math.cos(h)]};
function txt(t,x,y,c='#ffe9c9',s=13){g.fillStyle=c;g.font=`600 ${s}px Tahoma`;g.textAlign='center';g.fillText(t,x,y)}
function ring(x,y,r,c){g.strokeStyle=c;g.lineWidth=1.5;g.beginPath();g.arc(x,y,r,0,7);g.stroke()}
function step(dt){next-=dt;cmT-=dt;
const Q=MIS[M];if(!ammo[0]&&!ammo[1]&&(dry+=dt)>10){ammo=[...P.a];dry=0;say('وصل إمداد الصواريخ')}
if(Q[4]&&next<=0&&threats.length<Q[5]+(S.hard?1:0)){const e=enemies.find(e=>e.position.distanceTo(pos)<900);if(e){const q=missile(e.position,pos.clone().sub(e.position).setLength(150));q.type=Math.random()<.5?0:1;threats.push(q)}next=Q[4]*(S.hard?.6:1)}
for(const list of[threats,own])for(let i=list.length-1;i>=0;i--){const q=list[i],mine=list==own;q.t-=dt;
const alive=!mine||q.e.userData.g==q.g,aim=mine?(alive?q.e.position:null):(q.decoy||pos);
if(aim)q.v.lerp(aim.clone().sub(q.m.position).setLength(mine?420:S.hard?220:175),Math.min(1,dt*(mine?4:1.4)));
q.m.position.addScaledVector(q.v,dt);q.m.lookAt(q.m.position.clone().add(q.v));smoke.emit(q.m.position,rnd(3),1,2,3,[.8,.75,.7],.6);fire.emit(q.m.position,V(),.12,3,0,[3,1.2,.3],1);
const hit=aim&&q.m.position.distanceTo(aim)<12;
if(hit||q.t<=0){if(hit){boom(q.m.position);if(mine){score++;mk++;place(q.e)}else if(!q.decoy&&dead<=0){hp=Math.max(0,hp-P.dmg);shake=2;beep(80,.4)}}scene.remove(q.m);list.splice(i,1)}}
if(hp<=0){boom(pos);dead=2.5;jet.visible=false}
const n=1+Math.floor(score/6);if(n>stage){stage=n;ammo=[...P.a];cm=[P.c,P.c];hp=100;say('المرحلة '+n+': أعيدت تعبئة الذخيرة')}
if(!tgt||tgt.position.distanceTo(pos)>P.det){tgt=null;cycle()}
if(tgt){const d=tgt.position.clone().sub(pos),ok=d.length()<WP[w].range*P.rm&&d.normalize().dot(fwd)>WP[w].cone,was=lock;lock=ok?Math.min(1,lock+dt*P.rm/WP[w].lock):0;if(lock==1&&was<1)beep(1200,.25)}
beepT-=dt;if(threats.length&&beepT<=0){beep(880);beepT=.25}
for(const f of friends){const p=V(f.userData.s*28,4,18).applyAxisAngle(V(0,1,0),yaw).add(pos);f.position.lerp(p,Math.min(1,dt*2));f.quaternion.slerp(jet.quaternion,dt*2)}}
function hud(){const W=innerWidth,H=innerHeight;if(ov.width!=W||ov.height!=H){ov.width=W;ov.height=H}g.clearRect(0,0,W,H);
if($('start').style.display!='none')return;
const hd=(Math.atan2(fwd.x,-fwd.z)*180/Math.PI+360)%360;
for(let a=0;a<360;a+=15){const d=((a-hd+540)%360)-180;if(Math.abs(d)<30)txt({0:'N',90:'E',180:'S',270:'W'}[a]||a,W/2+d*2.2,18)}
txt('▼ '+Math.round(hd)+'°',W/2,36);
card(8,'السرعة كم/س',Math.round(speed*7));card(W-114,'الارتفاع م',Math.round(pos.y));
const x=56,y=112,r=46;g.fillStyle='#0a201088';g.beginPath();g.arc(x,y,r,0,7);g.fill();ring(x,y,r,'#7f8');ring(x,y,r/2,'#7f83');txt('▲',x,y+4,'#fff',10);
for(const [list,c,s] of[[enemies,'#f55','◆'],[friends,'#6af','●']])for(const o of list){const[a,b]=rel(o.position);if(Math.hypot(a,b)<P.det){const px=x+a/P.det*r,py=y-b/P.det*r;txt(s,px,py+4,c,11);if(o==tgt)ring(px,py,8,'#fff')}}
const X=W-56;ring(X,y,45,'#fc6');txt('RWR',X,y+4,'#fc6',11);
for(const q of threats){const[a,b]=rel(q.m.position),l=Math.hypot(a,b)||1;txt(q.type?'IR':'R',X+a/l*33,y-b/l*33+4,'#f44',15)}
txt(`الهيكل ${hp}%`,W/2,62,hp<40?'#f55':'#9f9');
txt(`${WP[0].n} ${ammo[0]}${w?'':' ◀'}   ${WP[1].n} ${ammo[1]}${w?' ◀':''}`,W/2,203);
txt(`Chaff ${cm[0]}   Flare ${cm[1]}   ${P.n}   ${goal()}`,W/2,221);
if(tgt){cam.updateMatrixWorld();const p=tgt.position.clone().project(cam),dist=Math.round(tgt.position.distanceTo(pos));
const st=lock==1?'تم القفل':lock>0?'جارٍ القفل '+Math.round(lock*100)+'%':'تتبع';
txt(st+' | '+dist+' م',W/2,185,lock==1?'#f55':'#ffd28a');
if(p.z<1){const px=(p.x+1)*W/2,py=(1-p.y)*H/2;g.strokeStyle=lock==1?'#f55':'#ffd28a';g.strokeRect(px-18,py-18,36,36)}}
if(threats.length&&performance.now()%500<300){const t=threats[0].type;txt('⚠ صاروخ '+WP[t].n+': استخدم '+(t?'Flare':'Chaff'),W/2,H*.34,'#f44',17);g.strokeStyle='#f44';g.lineWidth=6;g.strokeRect(3,3,W-6,H-6)}
if(msgT>0)txt(msg,W/2,H*.29,'#fff',18);
if(S.cock){g.fillStyle='#14161a';g.beginPath();g.moveTo(0,H);g.lineTo(0,H*.74);g.quadraticCurveTo(W/2,H*.64+70,W,H*.74);g.lineTo(W,H);g.fill();
g.strokeStyle='#14161a';g.lineWidth=14;g.beginPath();g.moveTo(0,H*.75);g.lineTo(W*.14,0);g.moveTo(W,H*.75);g.lineTo(W*.86,0);g.stroke()}}
// per aircraft: nose, radius, wing, tailplane, canard, fins[x,cant,height,z], engines, intakes[x,y,z,w,h,len], colour, accent, canopy[z,len]
const LOOK=[
{N:-7,r:.8,W:[[0,-3.4],[1.2,-1.6],[5.4,1.6],[5.4,2.6],[1.2,2.4],[0,2.4]],H:[[0,3],[3,4.4],[3,5.2],[0,4.6]],C:[[0,-3.2],[2.5,-1.8],[2.5,-1.3],[0,-1.8]],F:[[1.5,0,2.3,2.4]],E:[-1,1],I:[1,-.6,0,.8,.7,3.6],c:'#3f6f9f',k:'#cfe4f5',P:[-3,2]},
{N:-6,r:.6,W:[[0,-2.6],[.8,-1],[3.6,1],[3.6,2],[0,2]],H:[[0,2.6],[2,3.8],[2,4.4],[0,4.2]],F:[[0,0,2.6,1.8]],E:[0],I:[0,-.75,-1.2,.9,.55,2.4],c:'#a9b4bc',k:'#2d5fa8',P:[-2.4,2.6]},
{N:-6.2,r:.65,W:[[0,-2],[4.2,2.6],[4.2,3.2],[0,3.2]],H:null,C:[[0,-2.6],[2.2,-1.4],[2.2,-1],[0,-1.2]],F:[[0,0,2.5,1.8]],E:[-.45,.45],I:[.8,-.4,-.6,.55,.7,2.6],c:'#4f6354',k:'#d8d3b8',P:[-2.6,2]},
{N:-5.6,r:.55,W:[[0,-1],[3.5,2.6],[3.5,3.2],[0,3.2]],H:null,C:[[0,-3],[2.4,-1.5],[2.4,-1],[0,-1.6]],F:[[0,0,2.2,2]],E:[0],I:[.7,-.2,-1,.5,.7,2],c:'#c9ced2',k:'#e0a100',P:[-2.2,1.9]},
{N:-6.4,r:.65,W:[[0,-4],[.9,-1.8],[1.4,-.3],[4.8,.5],[4.8,1.8],[0,2.2]],H:[[0,2.8],[2.9,3.8],[2.9,4.8],[0,4.4]],F:[[.8,.45,2.5,1.2]],E:[-.45,.45],I:[.85,-.4,-.4,.6,.7,3],c:'#d5d9dc',k:'#b3261e',P:[-2.9,2.2]},
{N:-6.6,r:.65,W:[[0,-1.8],[4.6,2.8],[4.6,3.4],[0,3.6]],H:null,C:[[0,-4.8],[1.9,-3.8],[1.9,-3.5],[0,-3.8]],F:[[0,0,2.9,1.6]],E:[-.45,.45],I:[0,-.8,-1,1.5,.6,3],c:'#6b7178',k:'#19c3b5',P:[-3,2.2]},
{N:-7.4,r:.82,W:[[0,-3.8],[1.3,-1.6],[5.8,1.8],[5.8,2.8],[1.2,2.6],[0,2.6]],H:[[0,3.2],[3.2,4.6],[3.2,5.6],[0,4.8]],C:[[0,-3.6],[2.7,-2],[2.7,-1.5],[0,-2]],F:[[1.6,0,2.8,2.4]],E:[-1.05,1.05],I:[1.05,-.6,0,.85,.75,3.8],c:'#2c3b57',k:'#e8662a',P:[-2.9,3.1]},
{N:-6.8,r:.75,W:[[0,-2.2],[1.3,-1.8],[5.2,1],[5.2,2.2],[1.2,2.8],[0,2.8]],H:[[0,2.8],[1.4,3.2],[3.3,4.4],[3.3,5.4],[1.4,5],[0,4.6]],F:[[1.25,0,3,2]],E:[-.62,.62],I:[1.25,-.15,-1.4,.8,1.1,4.2],c:'#62696f',k:'#f2c230',P:[-3,2.3]}];
AIR.forEach((a,i)=>{const L=LOOK[i];a.eng=L.E;a.tip=Math.max(...L.W.map(q=>q[0]))});
const full=h=>[...h,...h.slice().reverse().map(([x,z])=>[-x,z])];
const skins=LOOK.map(L=>{const m=paint.clone();m.color=col(L.c);m.metalness=.45;return m});
const accs=LOOK.map(L=>new T.MeshStandardMaterial({color:col(L.k),metalness:.4,roughness:.4}));
function model(i,grp=jet,skin=skins[i],ac=accs[i]){grp.clear();const L=LOOK[i],add=(geo,m,x=0,y=0,z=0)=>part(geo,m,x,y,z,grp);
add(new T.LatheGeometry([[L.r*.6,-4.2],[L.r,-2.5],[L.r,0],[L.r*.7,2.8],[L.r*.45,4.6],[.02,-L.N]].map(a=>new T.Vector2(...a)),18).rotateX(-Math.PI/2),skin);
add(wing(full(L.W),.14),skin);if(L.H)add(wing(full(L.H),.09),skin,0,-.1,0);if(L.C)add(wing(full(L.C),.09),ac,0,.3,0);
for(const[x,cant,h,z]of L.F)for(const d of x?[-1,1]:[1]){const f=add(wing([[0,z-.4],[h,z+1.4],[h,z+2.2],[0,z+2]],.1),ac,d*x,.3,0);f.rotation.z=Math.PI/2-d*cant}
const[ix,iy,iz,iw,ih,il]=L.I;for(const x of ix?[-ix,ix]:[0])add(new T.BoxGeometry(iw,ih,il),skin,x,iy,iz+il/2-1);
for(const x of L.E){add(new T.CylinderGeometry(.4,.52,1,18,1,true).rotateX(Math.PI/2),dark,x,0,4.2);add(new T.CircleGeometry(.38,18),glow,x,0,4.55)}
const tip=Math.max(...L.W.map(q=>q[0]));for(const x of[-tip,tip])add(new T.CylinderGeometry(.13,.13,2.6,8).rotateX(Math.PI/2),ac,x,0,1.8);
add(new T.SphereGeometry(.55,18,12),glass,0,L.r*.85,L.P[0]).scale.set(.85,.8,L.P[1])}
function icon(i){const L=LOOK[i],poly=(h,c)=>h?`<polygon points="${full(h).join(' ')}" fill="${c}" stroke="#0008" stroke-width=".1"/>`:'';
const[ix,,iz,iw,,il]=L.I;return`<svg viewBox="-6.5 -8 13 14.5" width="110" height="122" style="display:block;margin:4px auto;direction:ltr">${poly(L.W,L.c)}${poly(L.H,L.c)}${(ix?[-ix,ix]:[0]).map(x=>`<rect x="${x-iw/2}" y="${iz-1}" width="${iw}" height="${il}" fill="${L.c}"/>`).join('')}
<polygon points="0,${L.N} ${L.r},-2.5 ${L.r},0 ${L.r*.6},4.4 ${-L.r*.6},4.4 ${-L.r},0 ${-L.r},-2.5" fill="${L.c}" stroke="#0008" stroke-width=".1"/>${poly(L.C,L.k)}
${L.F.map(([x,cant,h,z])=>(x?[-1,1]:[1]).map(d=>`<line x1="${d*x}" y1="${z}" x2="${d*(x+Math.sin(cant)*h)}" y2="${z+2}" stroke="${L.k}" stroke-width=".3"/>`).join('')).join('')}
${L.E.map(x=>`<circle cx="${x}" cy="4.8" r=".4" fill="#ffb45c"/>`).join('')}<ellipse cx="0" cy="${L.P[0]}" rx=".45" ry="${L.P[1]*.55}" fill="#d9952f"/></svg>`}
enemies.forEach((e,i)=>model([0,2,3,5,6,1][i],e,red,dark));friends.forEach(f=>model(1,f,blue,dark));
const box=$('start');
function page(title,items){box.style.display='flex';box.innerHTML=`<h1>${title}</h1>`;
for(const [n,d,fn] of items){const b=document.createElement('button');b.innerHTML=n+(d?`<small>${d}</small>`:'');b.onclick=fn;box.append(b)}}
const home=()=>page('صقر الغروب',[['النسخة 6','',()=>{}],['دخول',`طائرتك: ${AIR[save.s].n} | المفتوحة ${save.u}/8`,missions],['حظيرة الطائرات','',()=>hangar(home)]]);
function missions(){page('اختر المهمة',[...MIS.map((m,i)=>{const open=i<save.u;return[(open?'':'🔒 ')+(i+1)+'. '+m[0]+(i<save.u-1?' ✓':''),m[1]+(i<7?'<br>الجائزة: '+AIR[i+1].n:''),()=>{if(open)hangar(missions,i)}]}),['رجوع','',home]])}
function hangar(back,m){page('حظيرة الطائرات',[...AIR.map((a,i)=>{const open=i<save.u;return[(open?'':'🔒 ')+a.n+(i==save.s?' ✓':''),icon(i)+specs(a)+(open?'':`<br>تُفتح بالفوز بالمهمة ${i}`),
()=>{if(!open)return;save.s=i;store();m==null?hangar(back):begin(m,i)}]}),['رجوع','',back]])}
function placeRing(){ring3.position.copy(fwd).setY(0).normalize().applyAxisAngle(V(0,1,0),(Math.random()-.5)*.9).multiplyScalar(420).add(pos);
ring3.position.y=Math.max(height(ring3.position.x,ring3.position.z),0)+70;ring3.lookAt(pos.x,ring3.position.y,pos.z)}
function clearShots(){for(const q of[...threats,...own])scene.remove(q.m);threats=[];own=[]}
function begin(m,i){AC=AC||new(window.AudioContext||window.webkitAudioContext)();M=m;cur=m;mk=0;dry=0;EV=MIS[m][6];const a=AIR[i];P=a;model(i);clearShots();
ammo=[...a.a];cm=[a.c,a.c];hp=100;score=0;stage=1;w=0;tgt=null;lock=0;clock=0;rings=0;next=Math.max(MIS[m][4],6);dead=0;roll=pitch=0;speed=a.v;
pos.y=Math.max(height(pos.x,pos.z),0)+180;fwd.set(0,0,-1).applyAxisAngle(V(0,1,0),yaw);camPos.copy(pos).addScaledVector(fwd,-20);
enemies.forEach(place);ring3.visible=MIS[m][2]=='r';if(ring3.visible)placeRing();box.style.display='none';run=true;say(MIS[m][1])}
function end(win){run=false;M=-1;ring3.visible=false;clearShots();for(const k in K)K[k]=0;
const items=[['القائمة الرئيسية','',home]];let title=win?'اكتملت المهمة':'فشلت المهمة';
if(win){save.w++;if(cur==save.u-1&&save.u<8){const n=save.u++;title='فُتحت '+AIR[n].n;const old=AIR[save.s];
items.unshift(['استخدم '+AIR[n].n,`مقارنة مع ${old.n} (الرمادي الحالية، الأخضر الجديدة)<br>`+compare(old,AIR[n]),()=>{save.s=n;store();home()}])}store()}
page(title,items)}
function quit(){if(ONLINE)ONLINE.leave();paused=false;menu.style.display='none';run=false;M=-1;ring3.visible=false;clearShots();home()}
const progress=()=>({k:score,r:rings,t:clock,m:mk})[MIS[M][2]];
function mission(dt){clock+=dt;if(MIS[M][2]=='r'){if(pos.distanceTo(ring3.position)<24){rings++;beep(900,.15);placeRing()}
else if(ring3.position.clone().sub(pos).dot(fwd)<-60)placeRing()}
if(progress()>=MIS[M][3])end(true)}
const goal=()=>M<0?'':MIS[M][2]=='t'?`الوقت المتبقي ${Math.ceil(MIS[M][3]-clock)} ث`:`${MIS[M][2]=='r'?'الحلقات':'الأهداف'} ${progress()}/${MIS[M][3]}`;
function card(x,label,val){g.fillStyle='#0008';g.fillRect(x,8,106,48);g.strokeStyle='#ffd28a';g.lineWidth=1;g.strokeRect(x,8,106,48);txt(label,x+53,23,'#ffd28a',11);txt(val,x+53,46,'#fff',19)}
home();
const render=comp.render.bind(comp);comp.render=()=>{const now=performance.now(),dt=Math.min((now-T0)/1000,.05);T0=now;msgT-=dt;
if(M>=0&&dead>0)end(false);else if(!ONLINE&&run&&dead<=0){step(dt);mission(dt)}jet.visible=dead<=0&&!S.cock;
if(S.cock&&dead<=0){cam.position.copy(jet.localToWorld(V(0,1.2,-3)));cam.up.set(0,1,0).applyQuaternion(jet.quaternion);cam.lookAt(cam.position.clone().addScaledVector(fwd,100));sky.position.copy(cam.position);
const a=pos.clone().addScaledVector(fwd,200);cam.updateMatrixWorld();a.project(cam);$('aim').style.left=(a.x+1)*50+'%';$('aim').style.top=(1-a.y)*50+'%'}
render();hud()};
