// Conexión con el script de Google, que es quien habla con GitHub. Sin enlace personal no hay datos: la página pública está vacía.
// Cada nota se guarda primero en el dispositivo y después se envía: se puede escribir sin cobertura.
const DATOS=(()=>{
const G=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},P=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const lee=t=>{const m=String(t).match(/#enlace=(.+)$/);if(!m)return;let a;try{a=decodeURIComponent(m[1].trim()).split('|')}catch{return}
  if(/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(a[0])&&/^\w{20,}$/.test(a[1]||''))return{u:a[0],k:a[1]}};
const n=lee(location.hash);if(n){P('mia-enlace',n);history.replaceState(null,'',location.pathname+location.search)}
let E=G('mia-enlace'),D=G('mia-datos',null),cola=G('mia-cola',[]),temp,enviando=null,cambia=()=>{},error='';
class Propio extends Error{}
const pide=async(op,x)=>{const r=await fetch(E.u,{method:'POST',body:JSON.stringify({k:E.k,op,...x})}).then(r=>r.json());if(!r.ok)throw new Propio(r.error);return r.r};
const dice=e=>e?e.message=='clave'?'El enlace personal ya no es válido. Péguelo de nuevo en «Conexión».':e instanceof Propio&&e.message!='ocupado'?e.message:'Sin conexión. Se muestran los últimos datos.':'';
function envia(){return enviando??=(async()=>{await null;clearTimeout(temp);let mal;while(E&&cola.length){const c=cola[0];try{const r=await pide('nota',c),a=D?.apps.find(x=>x.id==c.app);if(a&&!a.p.some(x=>x.r==r.r&&x.num==r.num))a.p.unshift(r);cola=cola.filter(x=>x.id!=c.id);P('mia-cola',cola);P('mia-datos',D);cambia()}catch(e){mal=e;temp=setTimeout(envia,30000);break}}enviando=null;error=dice(mal);cambia();return!mal})()}
return{hay:()=>!!E,datos:()=>D,cola:id=>cola.filter(c=>!id||c.app==id),error:()=>error,al(f){cambia=f},envia,
  enlace:()=>E?location.origin+location.pathname+'#enlace='+encodeURIComponent(E.u+'|'+E.k):'',
  conecta(t){const n=lee(t);if(!n)return false;P('mia-enlace',E=n);return true},
  nota(app,t){const antes=cola;cola=[...cola,{id:Date.now().toString(36)+Math.random().toString(36).slice(2,8),app,t,f:new Date().toISOString()}];if(!P('mia-cola',cola)){cola=antes;return false}cambia();return true},
  async hecha(x,no){await pide('hecha',{r:x.r,num:x.num,no:!!no});for(const a of D.apps){const y=a.p.find(y=>y.r==x.r&&y.num==x.num);if(!y)continue;a.p=a.p.filter(z=>z!=y);if(!no)a.h=[{...y,f:new Date().toISOString()},...(a.h||[])]}P('mia-datos',D);cambia()},
  async trae(fresco){if(!E)return;if(!await envia())return;try{D=await pide('todo',{fresco:!!fresco});P('mia-datos',D);error=''}catch(e){error=dice(e)}cambia()}}
})();
addEventListener('online',()=>DATOS.envia());
// Con la página ya abierta, el enlace personal solo cambia lo que va tras #: se recarga para recogerlo. Otra ventana sin conectar se recarga al conectarse una.
addEventListener('hashchange',()=>{if(location.hash.startsWith('#enlace='))location.reload()});
addEventListener('storage',e=>{if(e.key=='mia-enlace'&&!e.oldValue&&e.newValue)location.reload()});
