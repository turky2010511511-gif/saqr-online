let room=null,others={},snap=null,shots={},note='',acc=0,gunT=0,was=0;
const menuPage=page;
page=(t,items)=>menuPage(t,t==='صقر الغروب'?[...items,['Multiplayer','لعب أونلاين برمز الغرفة',lobby]]:items);
const exitBtn=document.createElement('button');exitBtn.textContent='مغادرة الغرفة';
exitBtn.style.cssText='position:fixed;left:8px;top:35%;z-index:9;display:none;font-size:14px;padding:8px';document.body.append(exitBtn);
exitBtn.onclick=()=>{leave();home()};
function serverUrl(){const u=(window.SAQR_SERVER||'').trim().replace(/\/+$/,'').replace(/^http/,'ws');
if(u)return u;if(['localhost','127.0.0.1'].includes(location.hostname))return'ws://'+location.hostname+':2567';return''}
// اتصال واحد بالغرفة مع إعادة محاولة تلقائية
function connect(type,data,fail){const url=serverUrl();if(!url)return fail('لم يُضبط رابط السيرفر في js/config.js');
const r={handlers:{},closed:false,code:'',token:'',sessionId:'',tries:0,
send(t,d){if(this.ws.readyState===1)this.ws.send(JSON.stringify({t,d}))},
leave(){this.closed=true;clearInterval(this.watch);this.send('leave');this.ws.close()}};
const end=m=>{if(r.closed)return;r.closed=true;clearInterval(r.watch);r.ws.close();if(room===r)leave();fail(m)};
const open=(t,d)=>{const ws=r.ws=new WebSocket(url);r.last=Date.now();ws.onopen=()=>r.send(t,d);
ws.onmessage=e=>{if(r.closed||r.ws!==ws)return;const m=JSON.parse(e.data);r.last=Date.now();
if(m.t==='joined'){r.code=m.d.code;r.token=m.d.token;r.sessionId=m.d.id;r.tries=0;note='';if(room!==r)enter(r)}
else if(m.t==='error')end(m.d);else r.handlers[m.t]&&r.handlers[m.t](m.d)};
ws.onclose=()=>{if(r.closed||r.ws!==ws)return;if(!r.token||++r.tries>12)return end('تعذر الاتصال بالسيرفر');
note='انقطع الاتصال، جارٍ إعادة المحاولة...';setTimeout(()=>!r.closed&&open('resume',{code:r.code,token:r.token}),2000)}};
r.watch=setInterval(()=>{if(Date.now()-r.last>(r.token?8000:90000))r.ws.close()},2000);
open(type,data);return r}
function lobby(msg=''){menuPage('Multiplayer',[]);const box=$('start');
const field=(ph,v)=>{const i=document.createElement('input');i.placeholder=ph;i.value=v;i.style.cssText='font-size:18px;padding:10px;margin:6px;text-align:center;width:260px';box.append(i);return i};
const name=field('اسمك',localStorage.getItem('saqr-name')||''),code=field('رمز الغرفة (للانضمام)','');
const btn=(t,f)=>{const b=document.createElement('button');b.textContent=t;b.onclick=f;box.append(b)};
let pending=null;const go=join=>{if(pending&&!pending.closed)return;if(join&&!code.value.trim())return p.textContent='أدخل رمز الغرفة';
localStorage.setItem('saqr-name',name.value);AC=AC||new(window.AudioContext||window.webkitAudioContext)();p.textContent='جارٍ الاتصال... قد يأخذ دقيقة';
pending=connect(join?'join':'create',{name:name.value,plane:save.s,code:code.value.trim()},lobby)};
btn('Create Room',()=>go(false));btn('Join Room',()=>go(true));btn('رجوع',()=>{if(pending&&!room)pending.leave();home()});
const p=document.createElement('p');p.textContent=msg||'الطائرة: '+AIR[save.s].n;box.append(p)}
function enter(r){room=r;const a=AIR[save.s];P=a;model(save.s);M=-1;w=0;dead=0;ring3.visible=false;clearShots();
for(const o of[...enemies,...friends])o.visible=false;
ONLINE={missile(){if(run&&dead<=0)r.send('missile',{type:w})},decoy(i){r.send('decoy',{type:i})},leave};
r.handlers.spawn=(d=>{pos.set(...d.p);yaw=d.yaw;pitch=roll=0;dead=0;speed=a.v;cm=[a.c,a.c];fwd.set(0,0,-1).applyAxisAngle(V(0,1,0),yaw);camPos.copy(pos).addScaledVector(fwd,-22)});exitBtn.style.display='block';
r.handlers.snap=s=>snap=s;r.handlers.event=t=>{note=t;setTimeout(()=>note='',3000)};
$('start').style.display='none';run=true}
function leave(){const r=room;room=null;ONLINE=null;run=false;note='';exitBtn.style.display='none';for(const k in K)K[k]=0;if(r)r.leave();
for(const k in others)scene.remove(others[k]);for(const k in shots)scene.remove(shots[k]);others={};shots={};snap=null;
for(const o of[...enemies,...friends])o.visible=true}
const baseHud=hud;
hud=()=>{if(!ONLINE)return baseHud();const now=performance.now(),dt=Math.min((now-acc)/1000,.1);acc=now;
const W=innerWidth,H=innerHeight;if(ov.width!=W||ov.height!=H){ov.width=W;ov.height=H}g.clearRect(0,0,W,H);
if(!snap||$('start').style.display!='none')return;
const me=snap.players[room.sessionId];if(!me)return;ammo=me.ammo;
if(now-gunT>50){gunT=now;room.send('state',{p:pos.toArray(),q:jet.quaternion.toArray()});if(K.Space&&dead<=0)room.send('gun')}
if(dead>0&&!was&&me.alive)room.send('crash');
if(!me.alive){dead=Math.max(dead,.2);jet.visible=false}else if(dead<=0)jet.visible=!S.cock;
was=dead>0;
card(8,'السرعة كم/س',Math.round(speed*7));card(W-114,'الارتفاع م',Math.round(pos.y));
txt('رمز الغرفة: '+room.code+' | اللاعبون '+Object.keys(snap.players).length+'/2',W/2,76,'#ffd28a',17);let y=98;
for(const [id,p] of Object.entries(snap.players)){txt(`${id===snap.host?'★ ':''}${p.name}: ${p.kills} إصابة | ${p.deaths} سقوط | ${p.hp}%`,W/2,y,id==room.sessionId?'#9f9':'#f88');y+=18;
if(id==room.sessionId)continue;let o=others[id];if(!o){o=others[id]=new T.Group();o.quaternion.set(...p.q);model(p.plane,o);o.position.set(...p.p);scene.add(o)}
o.visible=p.alive;o.position.lerp(V(...p.p),Math.min(1,dt*12));o.quaternion.slerp(new T.Quaternion(...p.q),Math.min(1,dt*12));
const v=o.position.clone().project(cam),d=Math.round(o.position.distanceTo(pos));
if(v.z<1&&Math.abs(v.x)<1&&Math.abs(v.y)<1){const x=(v.x+1)*W/2,yy=(1-v.y)*H/2;ring(x,yy,18,'#f55');txt(p.name+' '+d+'م',x,yy-24,'#f88')}
else{const[a,b]=rel(o.position),l=Math.hypot(a,b)||1;txt('◆ '+d+'م',W/2+a/l*120,H*.45-b/l*120,'#f55',15)}}
for(const k in others)if(!snap.players[k]){scene.remove(others[k]);delete others[k]}
const live=new Set();let warn=false;for(const m of snap.missiles){live.add(''+m.id);let o=shots[m.id];if(!o){o=shots[m.id]=new T.Mesh(mg,dark);scene.add(o)}
o.position.set(...m.p);smoke.emit(o.position,rnd(3),.8,3,2,[.8,.75,.7],.6);fire.emit(o.position,V(),.12,3,0,[3,1.2,.3],1);if(m.to==room.sessionId)warn=m.type?'Flare':'Chaff'}
for(const k in shots)if(!live.has(k)){boom(shots[k].position);scene.remove(shots[k]);delete shots[k]}
txt(`${w?'حراري':'راداري'} ${me.ammo[w]}   Chaff ${cm[0]}   Flare ${cm[1]}`,W/2,y+6);
if(warn)txt('⚠ صاروخ عليك: '+warn,W/2,H*.34,'#f44',18);if(note)txt(note,W/2,H*.29,'#fff',18)};
home();
