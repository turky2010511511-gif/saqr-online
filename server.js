const http=require('http'),crypto=require('crypto'),{WebSocketServer}=require('ws'),{Match}=require('./rules');
const PORT=process.env.PORT||2567,ORIGIN=process.env.ALLOWED_ORIGIN||'',GRACE=+(process.env.GRACE_MS||30000),MAX=2,rooms=new Map();
const send=(ws,t,d)=>ws&&ws.readyState===1&&ws.send(JSON.stringify({t,d}));
function makeRoom(){let code;do code=Array.from({length:5},()=>'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[crypto.randomInt(31)]).join('');while(rooms.has(code));
const r={code,socks:new Map(),away:new Map(),host:null};
r.match=new Match((id,t,d)=>{if(id===null)r.socks.forEach(s=>send(s,t,d));else send(r.socks.get(id),t,d)});rooms.set(code,r);return r}
function drop(r,id){r.socks.delete(id);r.match.remove(id);if(r.host===id)r.host=r.socks.keys().next().value||null;
if(!r.socks.size&&!r.away.size)rooms.delete(r.code)}
const server=http.createServer((q,res)=>{res.writeHead(q.url==='/health'?200:404,{'Access-Control-Allow-Origin':'*'});res.end(q.url==='/health'?'{"game":"saqr"}':'')});
const wss=new WebSocketServer({server,maxPayload:2048,verifyClient:i=>!ORIGIN||i.origin===ORIGIN});
wss.on('connection',ws=>{let r,id;ws.alive=true;ws.on('pong',()=>ws.alive=true);ws.on('error',()=>{});
ws.on('message',raw=>{let m;try{m=JSON.parse(raw)}catch(e){return}if(!m)return;const{t,d={}}=m;
 if(!r){const o=d||{},code=String(o.code||'').toUpperCase();
  if(t==='resume'){const x=rooms.get(code),a=x&&x.away.get(o.token);if(!a)return send(ws,'error','انتهت الجلسة');
   clearTimeout(a.timer);x.away.delete(o.token);r=x;id=a.id;r.socks.set(id,ws);r.host=r.host||id;r.match.players[id]={...a.p,seen:r.match.t};
   send(ws,'joined',{code,id,token:o.token});send(ws,'spawn',{p:a.p.p,yaw:0});ws.token=o.token;return}
  if(t==='create'){if(rooms.size>=500)return send(ws,'error','السيرفر ممتلئ');r=makeRoom()}
  else if(t==='join'){const x=rooms.get(code);if(!x)return send(ws,'error','الغرفة غير موجودة');if(x.socks.size+x.away.size>=MAX)return send(ws,'error','الغرفة ممتلئة');r=x}
  else return;
  id=crypto.randomUUID();ws.token=crypto.randomUUID();r.socks.set(id,ws);r.host=r.host||id;
  send(ws,'joined',{code:r.code,id,token:ws.token});r.match.add(id,o.name,o.plane);return}
 const g=r.match;
 if(t==='state')g.state(id,d);else if(t==='gun')g.gun(id);else if(t==='missile')g.missile(id,d&&d.type);
 else if(t==='decoy')g.decoy(id,d&&d.type);else if(t==='crash')g.kill(id);else if(t==='leave'){ws.left=true;ws.close()}});
ws.on('close',()=>{if(!r||r.socks.get(id)!==ws)return;const p=r.match.players[id];
 if(!ws.left&&p){const x=r,i=id,k=ws.token;x.away.set(k,{id:i,p,timer:setTimeout(()=>{x.away.delete(k);if(!x.socks.size&&!x.away.size)rooms.delete(x.code)},GRACE)})}
 drop(r,id)})});
let last=Date.now();setInterval(()=>{const now=Date.now(),dt=Math.min((now-last)/1000,.2);last=now;
for(const r of rooms.values()){if(!r.socks.size)continue;r.match.tick(dt);const s={players:r.match.players,missiles:r.match.missiles,host:r.host};r.socks.forEach(w=>send(w,'snap',s))}},50);
setInterval(()=>wss.clients.forEach(w=>{if(!w.alive)return w.terminate();w.alive=false;w.ping()}),5000);
server.listen(PORT,()=>console.log('saqr server on '+PORT));
