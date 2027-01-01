const $=s=>document.querySelector(s),h=t=>String(t??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const web=u=>/^https:\/\//.test(u||'')?h(u):'',G=(k,d='')=>{try{return localStorage.getItem(k)??d}catch{return d}},P=(k,v)=>{try{v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch{}};
const calma=matchMedia('(prefers-reduced-motion:reduce)');
let abierta=null,tm;const di=t=>{const m=$('#msg');m.textContent=t;m.hidePopover();m.showPopover();clearTimeout(tm);tm=setTimeout(()=>m.hidePopover(),3500)};
const medianoche=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate());
const fecha=f=>/^\d{4}-\d\d-\d\d$/.test(f)?new Date(f+'T12:00'):new Date(f);
const larga=f=>fecha(f).toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric'});
const clave=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
function hace(f){const d=fecha(f),n=Math.round((medianoche(new Date)-medianoche(d))/864e5);return n<=0?'Hoy, '+d.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'}):n==1?'Ayer':n<7?`Hace ${n} días`:d.toLocaleDateString('es-ES',{day:'numeric',month:'short',...(d.getFullYear()!=new Date().getFullYear()?{year:'numeric'}:{})})}
const cuenta=(n,a,b)=>n+' '+(n==1?a:b);

// ---------- Color y dibujo: del catálogo; si faltan, uno fijo según el nombre ----------
const PAL=[['#5b2bd6','#f4edff'],['#006b5c','#d5fff2'],['#b3261e','#ffe9e0'],['#00529b','#e2f3ff'],['#8a3b00','#ffeedd'],['#a01378','#ffe6f6']],HEX=/^#[0-9a-f]{6}$/i;
const tono=a=>HEX.test(a.col||'')&&HEX.test(a.tin||'')?[a.col,a.tin]:PAL[[...a.id].reduce((s,c)=>s+c.charCodeAt(0),0)%PAL.length];
const col=a=>{const[c,t]=tono(a);return`--c:${c};--t:${t}`};
const dib=(a,c='dib')=>web(a.ico)?`<img class="${c}" src="${web(a.ico)}" alt="">`:`<span class="let" aria-hidden="true">${h(a.n[0])}</span>`;
const ico=a=>`<span class="ico" style="${col(a)}">${web(a.ico)?`<img src="${web(a.ico)}" alt="">`:h(a.n[0])}</span>`;
// «Por inventar»: aplicaciones que aún no existen. El script la envía como una más; el color y el dibujo se ponen aquí.
const NUEVAS='nuevas-apps',vest=a=>a.id==NUEVAS?{...a,col:'#b9f227',tin:'#14210a',ico:'https://salvagzpr.github.io/mis-aplicaciones/arte/nueva.svg?v=2'}:a;
const apps=()=>(DATOS.datos()?.apps||[]).map(vest),mias=()=>apps().filter(a=>a.tipo!='Proyecto'&&a.id!=NUEVAS),busca=id=>apps().find(a=>a.id==id);
const cuantas=a=>a.p.length+DATOS.cola(a.id).length;
// El nombre llena su hueco: primero se ensancha o estrecha la letra y, si no basta, cambia el cuerpo.
function ajusta(e,max,min=22){const w=e.parentElement.clientWidth;if(!w)return;let s=max;const ancho=x=>{e.style.fontStretch=x+'%';return e.getBoundingClientRect().width};
  for(;;s-=2){e.style.fontSize=s+'px';if(ancho(56)<=w||s<=min)break}let a=56,b=145;for(let i=0;i<7;i++){const m=(a+b)/2;ancho(m)<=w?a=m:b=m}e.style.fontStretch=Math.floor(a)+'%'}
const ajustaTodo=()=>{document.querySelectorAll('.carta .tit').forEach((e,i)=>ajusta(e,e.closest('#apps li:first-child')?58:40));const f=$('#dlg .tit');if(f)ajusta(f,innerWidth<760?74:96)};

const carta=a=>{const n=cuantas(a);return`<li><button class="carta" data-app="${h(a.id)}" style="${col(a)}">${dib(a)}<div><span class="tit">${h(a.n)}</span><span class="que">${h(a.v[0]?.t||'Sin novedades anotadas')}</span><span class="pie"><time datetime="${h(a.ult)}">${hace(a.ult)}</time>${n?`<span class="num">${cuenta(n,'idea','ideas')}</span>`:''}</span></div></button></li>`};

// ---------- Lanzador de ideas ----------
let meta=G('mia-meta'),reto='';
const RETOS=['¿Qué quitaría de {}?','¿Qué hace en {} más de una vez por semana?','Si {} solo tuviera un botón, ¿cuál sería?','¿Qué le molestó la última vez que usó {}?','¿Qué dato le falta a {}?','¿Cómo sería {} con una sola mano?','¿Qué debería avisarle {} sin que lo pida?','¿Qué copiaría para {} de su aplicación favorita?','¿Qué podría hacer {} mientras duerme?','¿Qué le enseñaría a un amigo de {}?','¿Qué tarda demasiado en {}?','¿Qué tendría {} si fuera un juego?','¿Qué haría {} sin cobertura, en mitad del campo?','¿Con qué otra aplicación suya hablaría {}?','¿Qué pantalla de {} no abre nunca?','¿Cómo sería {} dentro de un año?','¿Qué haría {} con una foto?','¿Qué podría dictarle a {} en vez de escribir?'];
const INVENTOS=['¿Qué tarea de esta semana le ha sobrado?','¿Qué apunta en papel y luego no encuentra?','¿Qué busca en internet una y otra vez?','¿Qué hoja de cálculo merece ser una aplicación?','¿Qué olvida siempre antes de salir de viaje?','¿Qué le gustaría saber al despertarse?','¿Qué aplicación usa a diario y no soporta?','¿Qué afición suya no tiene aplicación todavía?','¿Qué regalaría a un amigo si supiera programarlo?','¿Qué dos aplicaciones suyas juntaría en una nueva?','¿Qué haría con los datos que ya guarda?','¿Qué colecciona sin darse cuenta?'];
function lanzador(){const m0=mias(),l=[busca(NUEVAS),...m0].filter(Boolean);$('#idea').hidden=!m0.length;if(!m0.length)return;if(!l.some(a=>a.id==meta))meta=m0[0].id;const a=busca(meta),[c,t]=tono(a),L=$('#lanza');
  L.style.setProperty('--c',c);L.style.setProperty('--t',t);document.querySelector('meta[name=theme-color]').content=c;
  const nv=a.id==NUEVAS;if(reto&&nv!=INVENTOS.includes(reto))reto='';const q=(reto||(nv?'¿Qué quiere desarrollar?':'¿Qué le falta a {}?')).replace('{}',a.n);if($('#preg').textContent!=q)$('#preg').textContent=q;
  const f=$('#fondo');f.hidden=!web(a.ico);if(web(a.ico)&&f.dataset.id!=a.id){f.dataset.id=a.id;f.src=a.ico;f.style.animation='none';f.offsetWidth;f.style.animation=''}
  const T=$('#tira'),firma=l.map(a=>a.id+a.ico).join();if(T.dataset.f!=firma){T.dataset.f=firma;T.innerHTML=l.map(a=>`<button data-meta="${h(a.id)}" aria-label="${h(a.n)}">${ico(a)}</button>`).join('')}
  T.querySelectorAll('button').forEach(b=>{const si=b.dataset.meta==meta;if(si&&T.dataset.m!=meta){T.dataset.m=meta;T.scrollLeft=b.offsetLeft-T.clientWidth/2+28}b.setAttribute('aria-pressed',si)})}
function vuela(de,a,t){if(calma.matches||!de||!a)return;const x=de.getBoundingClientRect(),y=a.getBoundingClientRect(),e=document.createElement('div');e.className='vuela';e.textContent=t.slice(0,140);const w=Math.min(x.width,280);e.style.cssText=`left:${x.left}px;top:${x.top}px;width:${w}px;max-height:110px`;(a.closest('dialog')||document.body).append(e);
  const dx=y.left+y.width/2-x.left-w/2,dy=y.top+y.height/2-x.top-e.offsetHeight/2;e.animate([{transform:'none',offset:0},{transform:'translateY(-46px) rotate(-7deg) scale(1.04)',offset:.35,easing:'cubic-bezier(.6,0,.9,.4)'},{transform:`translate(${dx}px,${dy}px) rotate(16deg) scale(.08)`,opacity:.9}],{duration:760,easing:'cubic-bezier(.2,.8,.3,1)'}).onfinish=()=>{e.remove();a.animate([{scale:1},{scale:1.18},{scale:1}],{duration:320})};navigator.vibrate?.(18)}
// Conversación nueva de Claude con el encargo ya escrito; la envía Salvador. También se copia, por si la aplicación de Claude se abre con el cuadro vacío.
function encargo(a,t){const nueva=a.id==NUEVAS;return(nueva?'Quiero desarrollar algo nuevo en mi GitHub personal (salvagzpr). Puede ser una aplicación, un widget, una guía u otra cosa: propón primero qué conviene.':`Trabaja en esta idea para mi proyecto personal «${a.n}», repositorio salvagzpr/${a.repo} de mi GitHub personal.`)+`\n\nIdea:\n${t}\n\nAntes de empezar, lee el CLAUDE.md de salvagzpr/ops${nueva?' y crea el repositorio con la plantilla salvagzpr/plantilla-proyecto':' y el CLAUDE.md del proyecto'}. Al terminar, prueba los cambios, súbelos a main, anota la versión en NOVEDADES.md y cierra como completada la incidencia de salvagzpr/${a.notas} que contiene esta idea.`}
function trabaja(id,t){const p=encargo(busca(id),t),q=encodeURIComponent(p);navigator.clipboard?.writeText(p).catch(()=>{});window.open('https://claude.ai/new'+(q.length<7000?'?q='+q:''),'_blank','noopener')}
async function lanza(id,campo,b,destino,borrador,ya){oye?.para(undefined,true);const t=campo.value.trim();if(!t)return campo.focus();if(!DATOS.nota(id,t))return di('No se ha podido guardar: el dispositivo no tiene espacio.');if(ya)trabaja(id,t);
  vuela(campo,destino(),t);campo.value='';P(borrador,'');reto='';lanzador();b.disabled=true;await DATOS.envia();b.disabled=false;di(DATOS.cola(id).length?'Guardada en el dispositivo. Se enviará cuando se pueda.':id==NUEVAS?'Guardada en «Por inventar».':`Idea enviada a ${busca(id).n}.`)}
// Dictado del navegador: el audio lo transcribe el servicio de voz del propio navegador.
const Voz=window.SpeechRecognition||window.webkitSpeechRecognition;let oye=null;$('#voz').hidden=!Voz;
// El móvil cierra la escucha con cada pausa: aquí se encadena otra hasta que se toca «Parar» o pasa SILENCIO sin voz.
// El navegador no da el volumen a la vez que dicta: la línea se aviva con los avisos de voz, no mide el sonido.
const SILENCIO=60e3,MOVIL=/Android|iPhone|iPad/i.test(navigator.userAgent),GRAVES={'not-allowed':'El navegador no tiene permiso para usar el micrófono.','service-not-allowed':'El navegador no permite dictar aquí.','audio-capture':'No se encuentra ningún micrófono.',network:'El dictado necesita conexión.','language-not-supported':'El navegador no tiene dictado en español.'};
const ONDA='<div class="onda" hidden><div class="puntos" aria-hidden="true">'+Array.from({length:28},(_,i)=>`<i style="--i:${i};--a:${(1.6+2.6*Math.abs(Math.sin(i*1.7))).toFixed(2)}"></i>`).join('')+'</div><b role="status"></b><time></time></div>';
$('#txt0').insertAdjacentHTML('afterend',ONDA);
/** Une los trozos de una escucha. Algunos móviles repiten lo anterior al principio del siguiente: entonces lo sustituye. */
const une=l=>l.reduce((t,r)=>{const n=r[0].transcript.trim();return!n?t:t&&n.toLowerCase().startsWith(t.toLowerCase())?n:(t+' '+n).trim()},'');
/** Dicta en un campo (la portada o la ficha). Solo escucha uno a la vez; al enviar o cerrar la ficha se para. */
function dicta(b,c,borrador){if(oye){const mismo=oye.boton==b;oye.para();if(mismo)return}
  const o=c.parentElement.querySelector('.onda'),ini=Date.now();let v,viva=true,voz=ini,cortas=0,calla;
  const pon=(e,t)=>{o.dataset.e=e;const s=o.querySelector('b');if(s.textContent!=t)s.textContent=t};
  const oido=()=>{voz=Date.now();pon('voz','Le oigo');clearTimeout(calla);calla=setTimeout(()=>viva&&pon('espera','Grabando. Siga cuando quiera'),1600)};
  const reloj=()=>{const s=(Date.now()-ini)/1e3|0;o.querySelector('time').textContent=(s/60|0)+':'+String(s%60).padStart(2,'0');if(Date.now()-voz>SILENCIO)yo.para('Parado: un minuto sin voz')};
  const edita=()=>v.abort(); // si se escribe a mano mientras graba, la escucha siguiente parte de lo escrito
  const yo=oye={boton:b,para(t='Grabación parada',ya){if(!viva)return;viva=false;oye=null;clearInterval(tic);clearTimeout(calla);c.removeEventListener('input',edita);b.textContent='Dictar';b.classList.remove('graba');pon('fin',t);navigator.vibrate?.([18,60,18]);setTimeout(()=>{if(o.dataset.e=='fin')o.hidden=true},4000);ya?v.abort():v.stop()}};
  const escucha=()=>{const antes=c.value.trim(),t0=Date.now();let mia=true;v=new Voz();v.lang='es-ES';v.interimResults=true;v.continuous=!MOVIL;
    v.onspeechstart=()=>viva&&oido();
    v.onresult=e=>{if(!mia||!c.isConnected||!viva&&oye?.boton==b)return;const t=une([...e.results]);if(!t)return;if(viva)oido();c.value=(antes?antes+' ':'')+t;c.scrollTop=c.scrollHeight;P(borrador,c.value)};
    v.onerror=e=>{if(GRAVES[e.error]&&viva){di(GRAVES[e.error]);yo.para('No se está grabando')}};
    v.onend=()=>{mia=false;if(!viva)return;cortas=Date.now()-t0<400?cortas+1:0;if(cortas>4){di('No se ha podido dictar.');return yo.para('No se está grabando')}setTimeout(()=>viva&&escucha(),cortas*250)};
    const a=v.abort.bind(v);v.abort=()=>{mia=false;a()};
    try{v.start()}catch{yo.para('No se está grabando')}};
  const tic=setInterval(reloj,500);o.hidden=false;pon('espera','Grabando. Hable cuando quiera');reloj();b.textContent='Parar';b.classList.add('graba');c.addEventListener('input',edita);escucha()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)oye?.para()});
$('#voz').onclick=()=>dicta($('#voz'),$('#txt0'),'mia-borrador-inicio');

// ---------- Por inventar: cada idea es una semilla de forma irregular ----------
function vivero(){const a=busca(NUEVAS);$('#vivero').hidden=!a;if(!a)return;const l=[...DATOS.cola(NUEVAS).map(x=>({...x,num:0})),...a.p],B=$('#semillas'),x=B.scrollLeft;$('#vivero').style.cssText=col(a);
  $('#cuantas').textContent=l.length?l.length+' en ciernes':'';
  B.innerHTML=l.map((s,i)=>{const k=s.num||i+3,[c,t]=PAL[k%PAL.length],n=s.t.length;return`<button class="semilla f${k%4}" data-app="${NUEVAS}" data-num="${s.num}" style="--c:${c};--t:${t};--d:${-(k%7)}s"><span class="${n<30?'g':n<75?'m':'p'}">${h(s.t)}</span></button>`}).join('')+`<button class="semilla hueco f1" data-siembra><span class="m">${l.length?'Otra más':'Plante aquí la primera'}</span></button>`;B.scrollLeft=x}

// ---------- Pulso ----------
let dia=null;
function pulso(){const l=apps().filter(a=>a.act&&Object.keys(a.act).length);$('#pulso').hidden=!l.length;if(!l.length)return;const hoy=medianoche(new Date),ds=Array.from({length:30},(_,i)=>{const d=new Date(hoy);d.setDate(d.getDate()-29+i);return clave(d)});
  const por=ds.map(d=>l.filter(a=>a.act[d]).map(a=>[a,a.act[d]]).sort((x,y)=>y[1]-x[1])),top=Math.max(4,...por.map(x=>x.length));if(!ds.includes(dia))dia=null;
  let r=0;for(let i=por[29].length?29:28;i>=0&&por[i].length;i--)r++;
  const que=i=>por[i].length?por[i].map(([a])=>a.n).join(', '):'sin cambios',i=dia?ds.indexOf(dia):-1,corta=d=>fecha(d).toLocaleDateString('es-ES',{day:'numeric',month:'short'});
  $('#lee').textContent=i>=0?corta(dia)+': '+que(i):r>1?`${r} días seguidos creando`:cuenta(por.filter(x=>x.length).length,'día','días')+' de trabajo en 30';
  $('#barras').innerHTML=por.map((x,j)=>`<button data-dia="${ds[j]}" aria-pressed="${ds[j]==dia}"${j==29?' class="hoy"':''} aria-label="${h(corta(ds[j])+': '+que(j))}">${x.length?x.map(([a])=>`<i style="height:${Math.floor(92/top)-2}px;--b:${tono(a)[0]}"></i>`).join(''):'<i></i>'}</button>`).join('')}

function pinta(){const D=DATOS.datos(),foco=document.activeElement?.dataset?.app;
  $('#apps').innerHTML=mias().map(carta).join('');const p=apps().filter(a=>a.tipo=='Proyecto');$('#otros').hidden=!p.length;$('#proy').innerHTML=p.map(carta).join('');
  if(foco&&!$('#dlg').open)document.querySelector(`.carta[data-app="${CSS.escape(foco)}"]`)?.focus();
  const av=[],q=DATOS.cola().length,c=D?.cad?Math.ceil((new Date(D.cad)-Date.now())/864e5):99;
  if(!DATOS.hay())av.push('Abra aquí su enlace personal o péguelo abajo, en «Conexión». Solo hace falta una vez.');else if(!D&&!DATOS.error())av.push('Consultando GitHub…');
  if(DATOS.error())av.push(DATOS.error());if(q)av.push(q==1?'Hay 1 idea guardada en este dispositivo, pendiente de enviar.':`Hay ${q} ideas guardadas en este dispositivo, pendientes de enviar.`);
  if(c<=20)av.push(c>0?`La llave de GitHub caduca en ${cuenta(c,'día','días')}. Hay que crear otra.`:'La llave de GitHub ha caducado. Hay que crear otra.');
  $('#aviso').hidden=!av.length;$('#aviso').innerHTML=av.map(x=>`<p>${h(x)}</p>`).join('');$('#act').hidden=!DATOS.hay();
  if(!DATOS.hay())$('#con').open=true;lanzador();pulso();vivero();if(abierta)listas();ajustaTodo()}

function conexion(){$('#conx').innerHTML=(DATOS.hay()?'<p>Este dispositivo está conectado. Use el enlace solo para conectar otro dispositivo suyo: quien lo tenga puede leer y enviar notas.</p><div class="fila"><button id="cop">Copiar enlace personal</button></div>':'')+'<label for="enl">Pegar un enlace personal</label><input id="enl" autocomplete="off" spellcheck="false"><div class="fila"><button id="une">Conectar</button></div>';
  if($('#cop'))$('#cop').onclick=async()=>{try{await navigator.clipboard.writeText(DATOS.enlace());di('Enlace copiado.')}catch{di('No se ha podido copiar.')}};
  $('#une').onclick=()=>{if(!DATOS.conecta($('#enl').value))return di('Ese texto no es un enlace personal.');$('#con').open=false;conexion();pinta();DATOS.trae()}}

// ---------- Ficha: primero la idea, después lo pendiente, lo cumplido y las versiones ----------
const borr=id=>'mia-borrador-'+id;
function llena(id){const a=busca(id);abierta=id;$('#dlg').style.cssText=col(a);
  $('#dlg').innerHTML=`<div class="fcab">${dib(a)}<button data-cierra>Cerrar</button><div class="cajt"><h2 class="tit" style="font-weight:900">${h(a.n)}</h2></div></div><div class="cu"><section><label>${id==NUEVAS?'¿Qué quiere desarrollar?':'Nueva idea'}<textarea id="txt" placeholder="${id==NUEVAS?'Una aplicación, un widget, una guía… lo que sea':'Qué añadir, quitar o mejorar'}">${h(G(borr(id)))}</textarea>${Voz?ONDA:''}</label><div class="fila"><button class="lleno" data-envia>Anotar</button><button class="lleno rayo" data-envia="ya">Anotar y trabajar</button>${Voz?'<button class="suave" data-dicta>Dictar</button>':''}${web(a.url)?`<a class="bot suave" href="${web(a.url)}" target="_blank" rel="noopener">Abrir aplicación</a>`:''}</div></section><section id="pend"></section><section id="vers"></section><section id="cump"></section><p><a style="color:inherit" href="https://github.com/salvagzpr/${h(a.repo)}" target="_blank" rel="noopener">Ver el repositorio en GitHub</a></p></div>`;
  listas();$('#txt').oninput=e=>P(borr(id),e.target.value)}
function abre(id,de,num){if(!busca(id))return;const va=()=>{llena(id);if(!$('#dlg').open){$('#dlg').showModal();history.pushState({f:1},'')}$('#dlg').scrollTop=0;$('#dlg').focus();ajustaTodo();const li=num&&$(`#pend [data-hecha="${num}"]`)?.closest('li');if(li){li.scrollIntoView({block:'center'});li.classList.add('toca')}};
  if(!de||!document.startViewTransition||calma.matches)return va();de.style.viewTransitionName='carta';const t=document.startViewTransition(()=>{de.style.viewTransitionName='';va();$('#dlg').style.viewTransitionName='carta'});t.finished.finally(()=>$('#dlg').style.viewTransitionName='')}
let cumAb=false;
function listas(){const a=busca(abierta);if(!a||!$('#pend'))return;const q=DATOS.cola(a.id),H=a.h||[];cumAb=$('#cump details')?.open??false;
  $('#pend').innerHTML=a.p.length+q.length?`<h3>${cuenta(a.p.length+q.length,'idea en espera','ideas en espera')}</h3><ul class="notas">${q.map(x=>`<li><p>${h(x.t)}</p><small>Pendiente de enviar</small></li>`).join('')}${a.p.map(x=>`<li><p>${h(x.t)}</p><div class="fila"><small>${hace(x.f)}</small><button class="lleno rayo" data-trabaja="${x.num}" data-r="${h(x.r)}">Trabajar</button></div><div class="fila"><button data-no="${x.num}" data-r="${h(x.r)}">Descartar</button><button data-hecha="${x.num}" data-r="${h(x.r)}">${a.id==NUEVAS?'Ya existe':'Hecha'}</button></div></li>`).join('')}</ul>`:'';$('#pend').hidden=!(a.p.length+q.length);
  $('#cump').hidden=!H.length;$('#cump').innerHTML=H.length?`<details${cumAb?' open':''}><summary>${a.id==NUEVAS?cuenta(H.length,'idea que ya existe','ideas que ya existen'):cuenta(H.length,'idea cumplida','ideas cumplidas')}</summary><ul class="cumplidas">${H.map(x=>`<li><p>${h(x.t)}</p><small>${hace(x.f)}</small></li>`).join('')}</ul></details>`:'';
  $('#vers').hidden=a.id==NUEVAS;if(a.id!=NUEVAS)$('#vers').innerHTML=`<h3>Últimas versiones</h3><p>Último trabajo: ${larga(a.ult)}.${a.sin?' Hay cambios posteriores a la última versión anotada.':''}</p>${a.v.length?`<ul class="ver">${a.v.map(v=>`<li><small>${larga(v.f)}</small><b>${h(v.t)}</b>${v.c.length?`<ul>${v.c.map(c=>`<li>${h(c)}</li>`).join('')}</ul>`:''}</li>`).join('')}</ul>`:'<p>Este proyecto aún no anota sus novedades.</p>'}`}

document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.app)abre(d.app,b,+d.num);else if('siembra'in d){meta=NUEVAS;P('mia-meta',meta);lanzador();scrollTo({top:0,behavior:calma.matches?'auto':'smooth'});$('#txt0').focus({preventScroll:true})}else if('cierra'in d)$('#dlg').close();
  else if(d.meta){meta=d.meta;P('mia-meta',meta);$('#tira').dataset.m=meta;lanzador();b.scrollIntoView({inline:'center',block:'nearest',behavior:calma.matches?'auto':'smooth'})}
  else if(d.dia){dia=dia==d.dia?null:d.dia;pulso();document.querySelector(`[data-dia="${d.dia}"]`)?.focus({preventScroll:true})}
  else if('envia'in d)lanza(abierta,$('#txt'),b,()=>$('#dlg .dib,#dlg .let'),borr(abierta),d.envia=='ya');
  else if('dicta'in d)dicta(b,$('#txt'),borr(abierta));
  else if(d.trabaja){const x=busca(abierta).p.find(x=>x.num==d.trabaja&&x.r==d.r);if(x)trabaja(abierta,x.t)}
  else if(d.hecha||d.no){const no=!!d.no,x={r:d.r,num:+(d.hecha||d.no)};b.disabled=true;try{await DATOS.hecha(x,no);if(!no)navigator.vibrate?.(18);di(no?'Idea descartada.':'Idea cumplida.')}catch(x){b.disabled=false;di(x.message=='Failed to fetch'?'Sin conexión. Inténtelo más tarde.':x.message)}}});
for(const b of[$('#ya'),$('#yt')])b.onclick=()=>lanza(meta,$('#txt0'),b,()=>$('#tira [aria-pressed=true]'),'mia-borrador-inicio',b.id=='yt');
$('#reto').onclick=()=>{let n;const R=meta==NUEVAS?INVENTOS:RETOS;do n=R[Math.random()*R.length|0];while(n==reto);reto=n;lanzador();if(!calma.matches)$('#preg').animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:300,easing:'cubic-bezier(.2,.9,.25,1)'})};
$('#txt0').value=G('mia-borrador-inicio');$('#txt0').oninput=e=>P('mia-borrador-inicio',e.target.value);
$('#dlg').addEventListener('close',()=>{abierta=null;if(oye&&oye.boton!=$('#voz'))oye.para(undefined,true);if(history.state?.f)history.back()});addEventListener('popstate',()=>{if($('#dlg').open)$('#dlg').close()});
$('#act').onclick=async e=>{const b=e.currentTarget;b.disabled=true;b.textContent='Consultando…';await DATOS.trae(true);b.disabled=false;b.textContent='Actualizar';if(!DATOS.error())di('Actualizado.')};
$('#otros').addEventListener('toggle',ajustaTodo);addEventListener('resize',ajustaTodo);document.fonts?.ready.then(ajustaTodo);
DATOS.al(pinta);
(async()=>{conexion();pinta();const id=new URLSearchParams(location.search).get('app');if(id)history.replaceState(null,'',location.pathname);const ya=id&&busca(id);if(ya)abre(id);await DATOS.trae();if(id&&!ya)abre(id)})();
addEventListener('visibilitychange',()=>{if(document.visibilityState=='visible')DATOS.trae()});
if('serviceWorker'in navigator&&location.protocol=='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
