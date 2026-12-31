// اختبار: سيرفر حقيقي + عميلان عبر WebSocket
const {spawn}=require('child_process'),WS=require('ws'),assert=require('assert');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const client=(t,d)=>new Promise(ok=>{const ws=new WS('ws://127.0.0.1:2599'),c={ws,last:{},send:(t,d)=>ws.send(JSON.stringify({t,d}))};
ws.on('open',()=>c.send(t,d));ws.on('message',m=>{const x=JSON.parse(m);c.last[x.t]=x.d;if(x.t==='joined'||x.t==='error')ok(c)})});
(async()=>{const s=spawn(process.execPath,['server.js'],{cwd:__dirname,env:{...process.env,PORT:2599}});await sleep(600);
const pass=n=>console.log('PASS',n);
try{const a=await client('create',{name:'A',plane:0}),{code,id}=a.last.joined;assert(code.length===5);pass('create');
let b=await client('join',{code,name:'B',plane:7});const B=b.last.joined;await sleep(200);
assert.equal(Object.keys(a.last.snap.players).length,2);assert.equal(Object.keys(b.last.snap.players).length,2);pass('join + both visible');
assert((await client('join',{code})).last.error);assert((await client('join',{code:'ZZZZZ'})).last.error);pass('full/unknown room rejected');
for(const[x,y,other]of[[a,b,id],[b,a,B.id]]){const p=x.last.snap.players[other].p.map((v,i)=>v+(i?0:5)),q=[0,.7071,0,.7071];x.send('state',{p,q});await sleep(150);
 assert.deepEqual(y.last.snap.players[other].p,p);assert.deepEqual(y.last.snap.players[other].q,q)}pass('position/rotation sync both ways');
b.ws.terminate();await sleep(200);assert.equal(Object.keys(a.last.snap.players).length,1);
b=await client('resume',{code,token:B.token});await sleep(150);assert.equal(b.last.joined.id,B.id);assert.equal(Object.keys(a.last.snap.players).length,2);pass('reconnect');
a.send('leave');await sleep(200);assert.equal(b.last.snap.host,B.id);assert.equal(Object.keys(b.last.snap.players).length,1);pass('host leaves, host transferred');
const c=await client('join',{code,name:'C'});assert(c.last.joined);pass('new player joins after host left');
console.log('ALL PASSED')}catch(e){console.error(e);process.exitCode=1}finally{s.kill();setTimeout(()=>process.exit(),100)}})();
