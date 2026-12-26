const $=s=>document.querySelector(s),h=t=>String(t??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const web=u=>/^https:\/\//.test(u||'')?h(u):'';
let abierta=null,tm;const di=t=>{const m=$('#msg');m.textContent=t;m.hidePopover();m.showPopover();clearTimeout(tm);tm=setTimeout(()=>m.hidePopover(),3500)};
const medianoche=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate());
const fecha=f=>/^\d{4}-\d\d-\d\d$/.test(f)?new Date(f+'T12:00'):new Date(f);
const larga=f=>fecha(f).toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric'});
function hace(f){const d=fecha(f),n=Math.round((medianoche(new Date)-medianoche(d))/864e5);return n<=0?'Hoy, '+d.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'}):n==1?'Ayer':n<7?`Hace ${n} días`:d.toLocaleDateString('es-ES',{day:'numeric',month:'short',...(d.getFullYear()!=new Date().getFullYear()?{year:'numeric'}:{})})}
const icono=a=>`<span class="ico" aria-hidden="true">${web(a.ico)?`<img src="${web(a.ico)}" alt="" loading="lazy">`:h(a.n[0])}</span>`;
const cuantas=a=>a.p.length+DATOS.cola(a.id).length;
const fila=a=>{const n=cuantas(a);return`<li><button class="it" data-app="${h(a.id)}">${icono(a)}<b>${h(a.n)}</b><time datetime="${h(a.ult)}">${hace(a.ult)}</time><span class="que">${h(a.v[0]?.t||'Sin novedades anotadas')}</span>${n?`<span class="num">${n} ${n==1?'nota':'notas'}</span>`:''}</button></li>`};

function pinta(){
  const D=DATOS.datos(),l=D?.apps||[],foco=document.activeElement?.dataset?.app;
  $('#apps').innerHTML=l.filter(a=>a.tipo!='Proyecto').map(fila).join('');const p=l.filter(a=>a.tipo=='Proyecto');$('#otros').hidden=!p.length;$('#proy').innerHTML=p.map(fila).join('');
  if(foco&&!$('#dlg').open)document.querySelector(`[data-app="${CSS.escape(foco)}"]`)?.focus();
  const av=[],q=DATOS.cola().length,c=D?.cad?Math.ceil((new Date(D.cad)-Date.now())/864e5):99;
  if(!DATOS.hay())av.push('Abra aquí su enlace personal o péguelo abajo, en «Conexión». Solo hace falta una vez.');else if(!D&&!DATOS.error())av.push('Consultando GitHub…');
  if(DATOS.error())av.push(DATOS.error());if(q)av.push(q==1?'Hay 1 nota guardada en este dispositivo, pendiente de enviar.':`Hay ${q} notas guardadas en este dispositivo, pendientes de enviar.`);
  if(c<=20)av.push(c>0?`La llave de GitHub caduca en ${c} ${c==1?'día':'días'}. Hay que crear otra.`:'La llave de GitHub ha caducado. Hay que crear otra.');
  $('#aviso').hidden=!av.length;$('#aviso').innerHTML=av.map(x=>`<p>${h(x)}</p>`).join('');$('#act').hidden=!DATOS.hay();
  if(!DATOS.hay())$('#con').open=true;if(abierta)listas()}

function conexion(){$('#conx').innerHTML=(DATOS.hay()?'<p class="mut">Este dispositivo está conectado. Use el enlace solo para conectar otro dispositivo suyo: quien lo tenga puede leer y enviar notas.</p><div class="fila"><button id="cop">Copiar enlace personal</button></div>':'')+'<label for="enl" style="font-size:16px">Pegar un enlace personal</label><input id="enl" autocomplete="off" spellcheck="false"><div class="fila"><button id="une">Conectar</button></div>';
  if($('#cop'))$('#cop').onclick=async()=>{try{await navigator.clipboard.writeText(DATOS.enlace());di('Enlace copiado.')}catch{di('No se ha podido copiar.')}};
  $('#une').onclick=()=>{if(!DATOS.conecta($('#enl').value))return di('Ese texto no es un enlace personal.');$('#con').open=false;conexion();pinta();DATOS.trae()}}

// ---------- Ficha: primero la nota, después lo pendiente y las versiones ----------
const borr=id=>'mia-borrador-'+id,busca=id=>DATOS.datos()?.apps.find(a=>a.id==id);
function abre(id){const a=busca(id);if(!a)return;abierta=id;let b='';try{b=localStorage.getItem(borr(id))||''}catch{}
  $('#dlg').innerHTML=`<div class="cab">${icono(a)}<h2>${h(a.n)}</h2><button data-cierra>Cerrar</button></div><div class="cu"><section><label>Nueva nota<textarea id="txt" placeholder="Qué añadir, quitar o mejorar">${h(b)}</textarea></label><div class="fila"><button class="pri" data-envia>Enviar a GitHub</button>${web(a.url)?`<a class="bot" href="${web(a.url)}" target="_blank" rel="noopener">Abrir aplicación</a>`:''}</div></section><section id="pend"></section><section id="vers"></section><p><a class="mut" href="https://github.com/salvagzpr/${h(a.repo)}" target="_blank" rel="noopener">Ver el repositorio en GitHub</a></p></div>`;
  listas();if(!$('#dlg').open){$('#dlg').showModal();history.pushState({f:1},'')}$('#dlg').scrollTop=0;
  $('#txt').oninput=e=>{try{localStorage.setItem(borr(id),e.target.value)}catch{}}}
function listas(){const a=busca(abierta);if(!a||!$('#pend'))return;const q=DATOS.cola(a.id);
  $('#pend').innerHTML=a.p.length+q.length?`<h3>Notas pendientes</h3><ul class="notas">${q.map(x=>`<li><div><p>${h(x.t)}</p><small>Pendiente de enviar</small></div></li>`).join('')}${a.p.map(x=>`<li><div><p>${h(x.t)}</p><small>${hace(x.f)}</small></div><button data-hecha="${x.num}" data-r="${h(x.r)}">Hecha</button></li>`).join('')}</ul>`:'';
  $('#vers').innerHTML=`<h3>Últimas versiones</h3><p class="mut">Último trabajo: ${larga(a.ult)}.${a.sin?' Hay cambios posteriores a la última versión anotada.':''}</p>${a.v.length?`<ul class="ver">${a.v.map(v=>`<li><small>${larga(v.f)}</small><b>${h(v.t)}</b>${v.c.length?`<ul>${v.c.map(c=>`<li>${h(c)}</li>`).join('')}</ul>`:''}</li>`).join('')}</ul>`:'<p>Este proyecto aún no anota sus novedades.</p>'}`}

document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.app)abre(d.app);else if('cierra'in d)$('#dlg').close();
  else if('envia'in d){const id=abierta,t=$('#txt').value.trim();if(!t)return $('#txt').focus();if(!DATOS.nota(id,t))return di('No se ha podido guardar: el dispositivo no tiene espacio.');$('#txt').value='';try{localStorage.removeItem(borr(id))}catch{}
    b.disabled=true;await DATOS.envia();b.disabled=false;di(DATOS.cola(id).length?'Guardada en el dispositivo. Se enviará cuando se pueda.':'Nota enviada a GitHub.')}
  else if(d.hecha){b.disabled=true;try{await DATOS.hecha({r:d.r,num:+d.hecha});di('Nota marcada como hecha.')}catch(x){b.disabled=false;di(x.message=='Failed to fetch'?'Sin conexión. Inténtelo más tarde.':x.message)}}});
$('#dlg').addEventListener('close',()=>{abierta=null;if(history.state?.f)history.back()});addEventListener('popstate',()=>{if($('#dlg').open)$('#dlg').close()});
$('#act').onclick=async e=>{const b=e.target;b.disabled=true;b.textContent='Consultando…';await DATOS.trae(true);b.disabled=false;b.textContent='Actualizar';if(!DATOS.error())di('Actualizado.')};
DATOS.al(pinta);
(async()=>{conexion();pinta();const id=new URLSearchParams(location.search).get('app');if(id)history.replaceState(null,'',location.pathname);const ya=id&&busca(id);if(ya)abre(id);await DATOS.trae();if(id&&!ya)abre(id)})();
addEventListener('visibilitychange',()=>{if(document.visibilityState=='visible')DATOS.trae()});
if('serviceWorker'in navigator&&location.protocol=='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
