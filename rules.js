// Server-side game rules (no network code, so they can be tested alone)
const MS=[3,3,4,4,5,6,7,8],DMG=[47,45,39,37,33,33,30,28],CM=[24,30,34,38,42,48,54,60],SPD=[166,175,183,186,190,199,201,210];
const sub=(a,b)=>a.map((v,i)=>v-b[i]),len=a=>Math.hypot(...a);
const fwd=([x,y,z,w])=>[-2*(x*z+w*y),-2*(y*z-w*x),-(1-2*(x*x+y*y))];
const cone=(a,b)=>{const d=sub(b.p,a.p),f=fwd(a.q),l=len(d)||1;return{dist:l,cos:d.reduce((s,v,i)=>s+v*f[i],0)/l}};
class Match{
 constructor(send=()=>{},rand=Math.random){this.players={};this.missiles=[];this.send=send;this.rand=rand;this.t=0;this.id=0}
 add(id,name,plane){plane=Number.isInteger(plane)&&plane>=0&&plane<8?plane:0;const slot=Object.values(this.players).some(p=>p.slot===0)?1:0;
  this.players[id]={slot,name:String(name||'طيار').slice(0,12),plane,kills:0,deaths:0};this.spawn(id)}
 remove(id){delete this.players[id];this.missiles=this.missiles.filter(m=>m.from!==id&&m.to!==id)}
 spawn(id){const p=this.players[id],r=Math.ceil(MS[p.plane]*.6);
  Object.assign(p,{p:[0,300,p.slot?-450:450],q:p.slot?[0,1,0,0]:[0,0,0,1],hp:100,alive:true,ammo:[r,MS[p.plane]-r],cm:[CM[p.plane],CM[p.plane]],gun:0,msl:0,seen:this.t,down:0});
  this.send(id,'spawn',{p:p.p,yaw:p.slot?Math.PI:0})}
 state(id,d){const p=this.players[id];if(!p||!p.alive||!d)return;const ok=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite);
  if(!ok(d.p,3)||!ok(d.q,4))return;
  if(len(sub(d.p,p.p))>SPD[p.plane]*(this.t-p.seen)*1.5+40)return this.send(id,'spawn',{p:p.p,yaw:0});
  p.p=d.p;p.q=d.q;p.seen=this.t}
 foe(id){return Object.keys(this.players).find(k=>k!==id&&this.players[k].alive)}
 gun(id){const a=this.players[id],k=this.foe(id);if(!a||!a.alive||this.t-a.gun<.1)return;a.gun=this.t;if(!k)return;
  const c=cone(a,this.players[k]);if(c.dist<600&&c.cos>.995)this.damage(k,DMG[this.players[k].plane]/6,id)}
 missile(id,type){const a=this.players[id],k=this.foe(id);if(!a||!a.alive||!k||(type!==0&&type!==1)||!a.ammo[type]||this.t-a.msl<1)return false;
  const c=cone(a,this.players[k]);if(c.dist>(type?650:1100)||c.cos<(type?.9:.85))return false;
  a.ammo[type]--;a.msl=this.t;this.missiles.push({id:++this.id,from:id,to:k,type,p:[...a.p],v:fwd(a.q).map(v=>v*260),life:7});return true}
 decoy(id,type){const p=this.players[id];if(!p||(type!==0&&type!==1)||!p.cm[type])return;p.cm[type]--;
  for(const m of this.missiles)if(m.to===id&&m.type===type&&this.rand()<.12)m.life=0}
 damage(id,n,by){const p=this.players[id];if(!p.alive)return;p.hp=Math.max(0,Math.round(p.hp-n));if(!p.hp)this.kill(id,by)}
 kill(id,by){const p=this.players[id];if(!p||!p.alive)return;p.alive=false;p.hp=0;p.deaths++;p.down=this.t;
  const k=this.players[by];if(k)k.kills++;this.send(null,'event',k?`${k.name} أسقط ${p.name}`:`${p.name} اصطدم بالأرض`)}
 tick(dt){this.t+=dt;
  for(const m of this.missiles){m.life-=dt;const t=this.players[m.to];if(!t||!t.alive){m.life=0;continue}
   const d=sub(t.p,m.p),l=len(d)||1,s=Math.min(1,dt*2.5);m.v=m.v.map((v,i)=>v+(d[i]/l*300-v)*s);
   const step=m.v.map(v=>v*dt),u=Math.max(0,Math.min(1,d.reduce((a,v,i)=>a+v*step[i],0)/(len(step)**2||1)));
   if(m.life>0&&len(sub(d,step.map(v=>v*u)))<15){this.damage(m.to,DMG[t.plane],m.from);m.life=0}
   m.p=m.p.map((v,i)=>v+step[i])}
  this.missiles=this.missiles.filter(m=>m.life>0);
  for(const [id,p] of Object.entries(this.players))if(!p.alive&&this.t-p.down>3)this.spawn(id)}
}
module.exports={Match};
