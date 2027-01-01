// يحمّل المكتبات بالترتيب مع مصادر بديلة، ويعرض سبب الفشل على الشاشة
(()=>{
const V='0.147.0',B=['vendor/three/',`https://cdn.jsdelivr.net/npm/three@${V}/`,`https://unpkg.com/three@${V}/`];
const LIBS=['build/three.min.js',...['shaders/CopyShader','shaders/LuminosityHighPassShader','postprocessing/EffectComposer','postprocessing/RenderPass','postprocessing/ShaderPass','postprocessing/UnrealBloomPass','objects/Reflector'].map(n=>`examples/js/${n}.js`)];
const go=document.getElementById('go');go.disabled=true;
const fail=m=>{const p=document.createElement('p');p.id='booterr';p.style.cssText='color:#ffb4a0;direction:rtl';p.textContent='تعذر تشغيل الرسوم: '+m;document.getElementById('start').append(p)};
let jsError='';addEventListener('error',e=>{if(e.message&&!jsError)jsError=e.message+' ('+String(e.filename).split('/').pop()+':'+e.lineno+')'});
const load=src=>new Promise(ok=>{const s=document.createElement('script');const done=r=>{clearTimeout(t);if(!r)s.remove();ok(r)};const t=setTimeout(()=>done(false),20000);s.async=false;s.src=src;s.onload=()=>done(true);s.onerror=()=>done(false);document.body.append(s)});
(async()=>{
for(const f of LIBS){let ok=false;for(const b of B)if(ok=await load(b+f))break;if(!ok)return fail('لم يُحمّل '+f+'. تحقق من الإنترنت أو مانع الإعلانات ثم أعد تحميل الصفحة.')}
for(const n of['game','combat','models','config','online']){jsError='';if(!await load(`js/${n}.js`))return fail(`الملف js/${n}.js غير موجود على الموقع. ارفع محتوى مجلد netlify كاملًا.`);
if(jsError)return fail(jsError)}
go.disabled=false})();
})();
