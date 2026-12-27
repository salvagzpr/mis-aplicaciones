// Ejecuta script/Codigo.gs con GitHub, propiedades y caché simulados, y lo sirve en local para prueba.py.
const fs=require('fs'),vm=require('vm'),http=require('http'),path=require('path');
const P={GITHUB:'llave-de-prueba',CLAVE:'c'.repeat(64),VISTA:'v'.repeat(64),URL:'https://script.google.com/macros/s/prueba/exec'},C={},B=(process.argv[2]||path.join(__dirname,'catalogo-prueba.json'));
const repo=(n,priv)=>({name:n,private:priv,has_issues:true,owner:{login:'salvagzpr'},pushed_at:'2026-12-20T10:00:00Z',has_pages:!priv});
const cat=JSON.parse(fs.readFileSync(B)),pub=['garaje','estaria-bien','inspiracion-app','app-finanzas','sitios-y-recetas','cuaderno-especies','piano','mis-aplicaciones'];
const nombres=[...new Set(cat.apps.flatMap(a=>a.repos)),'notas-aplicaciones','app-nueva'],issues={},pet=[];let num=1,cae=false;
issues['notas-aplicaciones']=[{number:99,title:'[garaje] ajena',body:'NO DEBE SALIR',user:{login:'otro'},created_at:'2026-12-25T10:00:00Z'}];
const R=(c,b,h={})=>({getResponseCode:()=>c,getContentText:()=>typeof b=='string'?b:JSON.stringify(b),getHeaders:()=>h});
function red(p){pet.push(p);const u=p.url.replace('https://api.github.com',''),m=/^\/repos\/salvagzpr\/([\w.-]+)\/(.+)$/.exec(u);
  if(p.headers.Authorization!='Bearer llave-de-prueba')return R(401,{});
  if(u.startsWith('/user/repos'))return R(200,nombres.map(n=>repo(n,!pub.includes(n)&&n!='app-nueva')),{'GitHub-Authentication-Token-Expiration':P.CAD||'2027-12-26 10:00:00 UTC'});
  const[,r,q]=m;if(q=='contents/catalogo.json')return R(200,JSON.stringify(cat));
  if(q=='contents/NOVEDADES.md')return['garaje','sitios-y-recetas','finanzas'].includes(r)?R(200,'# Novedades\n\n## 25/12/2026 · Primera versión\n- Vieja\n\n## 26/12/2026 · Registro de cada vez que la hace\n- Fecha y **estrellas**\n- Qué cambiar\n'):R(404,{});
  if(q.startsWith('commits'))return R(200,[...[...r].map((c,i)=>({commit:{author:{name:'x'},committer:{date:'2026-12-'+String(1+(c.charCodeAt(0)*7+i*5)%9).padStart(2,'0')+'T09:00:00Z'},message:'Add files via upload'}})),{author:{login:'github-actions[bot]'},commit:{committer:{date:'2026-12-26T22:50:00Z'},message:'Banco: leer ING'}},{commit:{author:{name:'x'},committer:{date:'2026-12-26T22:40:00Z'},message:'Enlaza normas [skip ci]'}},{commit:{committer:{date:'2026-12-26T22:30:00Z'},message:'[mantenimiento] Novedades'}},{commit:{committer:{date:r=='garaje'?'2026-12-26T20:52:00Z':'2026-12-'+(10+nombres.indexOf(r)%14)+'T09:00:00Z'},message:r=='widget-tiempo'?'Franja con frase para el próximo cambio':'Add files via upload'}}]);
  if(q.startsWith('issues?'))return R(200,issues[r]||[]);
  if(q=='issues'&&p.method=='post'){const o={number:num++,...JSON.parse(p.payload),user:{login:'salvagzpr'},created_at:new Date().toISOString()};(issues[r]??=[]).unshift(o);return R(201,o)}
  const v=/^issues\/(\d+)$/.exec(q);if(v&&!p.method){const x=(issues[r]||[]).find(x=>x.number==v[1]);return x?R(200,x):R(404,{})}
  const k=/^issues\/(\d+)$/.exec(q);if(k&&p.method=='patch'){const x=issues[r].find(x=>x.number==k[1]);Object.assign(x,JSON.parse(p.payload),{closed_at:new Date().toISOString()});return R(200,x)}
  throw Error('ruta no simulada '+u)}
const ctx={console,JSON,Object,Array,Date,String,Math,Error,encodeURIComponent,
  PropertiesService:{getScriptProperties:()=>({getProperty:k=>P[k]??null,setProperty:(k,v)=>P[k]=v})},
  CacheService:{getScriptCache:()=>({get:k=>C[k]??null,put:(k,v)=>C[k]=v,putAll:o=>Object.assign(C,o),remove:k=>delete C[k]})},
  LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock(){}})},Utilities:{formatDate:d=>new Date(+d+36e5).toISOString().slice(0,10)},
  UrlFetchApp:{fetch:(url,o)=>red({url,...o}),fetchAll:l=>l.map(red)},ContentService:{MimeType:{JSON:1},createTextOutput:t=>({setMimeType:()=>t})}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(__dirname,'../script/Codigo.gs'),'utf8'),ctx);
module.exports={ctx,P,C,issues,pet};
if(require.main===module)http.createServer((q,s)=>{let b='';q.on('data',d=>b+=d).on('end',()=>{s.setHeader('Access-Control-Allow-Origin','*');
  if(q.url=='/cae'){cae=!cae;return s.end('')}if(cae){s.destroy();return}
  s.end(q.method=='POST'?ctx.doPost({postData:{contents:b}}):ctx.doGet({parameter:Object.fromEntries(new URL('http://x'+q.url).searchParams)}))})}).listen(8791,()=>console.log('listo'));
