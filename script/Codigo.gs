/**
 * Mis aplicaciones: une GitHub con la aplicación (página en GitHub Pages) y con el widget.
 * Propiedades del script: GITHUB (llave de GitHub, la pone el propietario), CLAVE, VISTA y URL.
 * La llave no sale nunca de aquí. Permisos: leer código y crear o cerrar incidencias (issues). No puede cambiar código.
 * POST con CLAVE: leer todo, enviar una nota, marcarla como hecha. GET con VISTA: resumen para el widget, sin notas.
 */
const PAGINA = 'https://salvagzpr.github.io/mis-aplicaciones/';
const YO = 'salvagzpr', NOTAS = 'notas-aplicaciones', API = 'https://api.github.com';
const NUEVAS = 'nuevas-apps';   // ideas de aplicaciones que aún no existen: van al repositorio común
const IDOK = /^[\w.-]{1,60}$/;

/** Se ejecuta a mano al instalar. No cambia claves que ya existan. */
function preparar() {
  const p = PropertiesService.getScriptProperties(), nueva = () => (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
  ['CLAVE', 'VISTA'].forEach(k => { if (!p.getProperty(k)) p.setProperty(k, nueva()); });
  UrlFetchApp.getRequest(API);
}
/** Si se pierde el enlace personal: ejecutar y copiarlo del registro de ejecución. */
function verEnlace() {
  const p = PropertiesService.getScriptProperties(), u = p.getProperty('URL');
  console.log(u ? PAGINA + '#enlace=' + encodeURIComponent(u + '|' + p.getProperty('CLAVE')) : 'Falta guardar la dirección del script (propiedad URL).');
}

// ---------- GitHub ----------
function pet_(ruta, mas) {
  const k = PropertiesService.getScriptProperties().getProperty('GITHUB'); if (!k) throw new Error('Falta la llave de GitHub en las propiedades del script.');
  return Object.assign({ url: API + ruta, muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + k.trim(), Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' } }, mas || {});
}
function crudo_(ruta) { const p = pet_(ruta); p.headers.Accept = 'application/vnd.github.raw+json'; return p; }
function una_(p) { const q = Object.assign({}, p), u = q.url; delete q.url; return UrlFetchApp.fetch(u, q); }
function json_(r, vacio) {
  const c = r.getResponseCode();
  if (c === 401) throw new Error('La llave de GitHub ha caducado o no es válida.');
  if (c === 404 || c === 409) return vacio;
  if (c >= 300) throw new Error('GitHub ha respondido ' + c + '.');
  return JSON.parse(r.getContentText('UTF-8'));
}
/** Lee NOVEDADES.md: «## 26/12/2026 · Título» y debajo una lista. La más reciente, arriba. */
function novedades_(t) {
  const o = []; let a = null;
  String(t || '').split(/\r?\n/).forEach(l => {
    const m = /^##\s+(\d{1,2})\/(\d{1,2})\/(\d{4})\s*[·:.–-]?\s*(.*)$/.exec(l);
    if (m) { a = { f: m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2), t: m[4].trim().slice(0, 140), c: [] }; o.push(a); }
    else if (a && /^\s*[-*]\s+/.test(l) && a.c.length < 12) a.c.push(l.replace(/^\s*[-*]\s+/, '').replace(/[*`]/g, '').slice(0, 400));
  });
  return o.map((x, i) => [x, i]).sort((x, y) => x[0].f < y[0].f ? 1 : x[0].f > y[0].f ? -1 : x[1] - y[1]).map(x => x[0]).slice(0, 10);
}
const GENERICO = /^(add files via upload|initial commit|(update|create|delete|rename) \S+$|merge )/i, INTERNO = /^\[mantenimiento\]|\[skip ci\]/i, ROBOT = /\[bot\]|^github.actions|^bot$/i;
const dia_ = d => Utilities.formatDate(new Date(d), 'Europe/Madrid', 'yyyy-MM-dd');

/** Junta catálogo, repositorios, confirmaciones, novedades y notas. Un repositorio que no esté en el catálogo aparece solo. */
function reune_() {
  const ini = UrlFetchApp.fetchAll([pet_('/user/repos?affiliation=owner&sort=pushed&per_page=100'), crudo_('/repos/' + YO + '/' + NOTAS + '/contents/catalogo.json')]);
  const repos = {}; json_(ini[0], []).filter(r => r.owner.login === YO).forEach(r => repos[r.name] = r);
  const cat = json_(ini[1], { apps: [], ocultos: [] }), usados = {};
  let apps = (cat.apps || []).map(a => Object.assign({}, a, { repos: (a.repos || []).filter(r => repos[r]) })).filter(a => a.repos.length);
  apps.forEach(a => a.repos.forEach(r => usados[r] = 1)); (cat.ocultos || []).concat(NOTAS).forEach(r => usados[r] = 1);
  Object.keys(repos).filter(r => !usados[r] && !repos[r].archived && !repos[r].fork).forEach(r => apps.push({ id: r, n: r.replace(/[-_]/g, ' ').replace(/^./, c => c.toUpperCase()), tipo: 'Aplicación', repos: [r], nueva: true, url: repos[r].has_pages ? 'https://' + YO + '.github.io/' + r + '/' : '' }));
  // Una nota va siempre a un repositorio privado: el suyo, si lo es, o el común.
  apps.forEach(a => { const d = a.notas || a.repos[0]; a.notas = repos[d] && repos[d].private && repos[d].has_issues ? d : NOTAS; });
  const todos = apps.reduce((l, a) => l.concat(a.repos), []), conNotas = apps.map(a => a.notas).concat(NOTAS).filter((x, i, l) => l.indexOf(x) === i);
  const ps = todos.map(r => pet_('/repos/' + YO + '/' + r + '/commits?per_page=100')).concat(apps.map(a => crudo_('/repos/' + YO + '/' + a.repos[0] + '/contents/NOVEDADES.md')), conNotas.map(r => pet_('/repos/' + YO + '/' + r + '/issues?state=all&per_page=100')));
  const rs = UrlFetchApp.fetchAll(ps), com = {}, inc = {};
  todos.forEach((r, i) => com[r] = json_(rs[i], []).filter(c => !ROBOT.test((c.author || {}).login || '') && !ROBOT.test((c.commit.author || {}).name || '')).map(c => ({ f: c.commit.committer.date, m: c.commit.message.split('\n')[0].slice(0, 140) })));
  conNotas.forEach((r, i) => inc[r] = json_(rs[todos.length + apps.length + i], []).filter(x => !x.pull_request && x.user.login === YO));
  const cache = CacheService.getScriptCache(), cerrada = (r, x) => x.state === 'closed' || !!cache.get('x-' + r + '-' + x.number), hace30 = dia_(Date.now() - 31 * 864e5);
  apps = apps.map((a, i) => {
    const r = rs[todos.length + i], v = r.getResponseCode() === 200 ? novedades_(r.getContentText('UTF-8')) : [];
    const cs = a.repos.reduce((l, x) => l.concat(com[x]), []).filter(c => !INTERNO.test(c.m)).sort((x, y) => x.f < y.f ? 1 : -1);
    const ult = cs.length ? cs[0].f : repos[a.repos[0]].pushed_at;
    const vs = v.length ? v : cs.filter(c => !GENERICO.test(c.m)).slice(0, 8).map(c => ({ f: dia_(c.f), t: c.m, c: [] }));
    const pre = '[' + a.id + '] ', suyas = (inc[a.notas] || []).filter(x => a.notas !== NOTAS || x.title.indexOf(pre) === 0), pasa = (x, f) => ({ r: a.notas, num: x.number, t: limpia_(x.body) || x.title.replace(pre, ''), f });
    const ns = suyas.filter(x => !cerrada(a.notas, x)).map(x => pasa(x, x.created_at)), hs = suyas.filter(x => x.state === 'closed' && x.state_reason !== 'not_planned').map(x => pasa(x, x.closed_at)).sort((x, y) => x.f < y.f ? 1 : -1).slice(0, 30);
    const act = {}; cs.forEach(c => { const d = dia_(c.f); if (d >= hace30) act[d] = (act[d] || 0) + 1; });
    return { id: a.id, n: a.n, tipo: a.tipo || 'Aplicación', url: a.url || '', ico: a.ico || '', col: a.col || '', tin: a.tin || '', act, h: hs, repo: a.repos[0], notas: a.notas, ult, sin: !!(vs.length && v.length && dia_(ult) > v[0].f), v: vs, p: ns };
  }).sort((x, y) => x.ult < y.ult ? 1 : -1);
  const pn = '[' + NUEVAS + '] ', sn = inc[NOTAS].filter(x => x.title.indexOf(pn) === 0), idea = (x, f) => ({ r: NOTAS, num: x.number, t: limpia_(x.body) || x.title.replace(pn, ''), f });
  apps.push({ id: NUEVAS, n: 'Por inventar', tipo: 'Nuevas', url: '', ico: '', col: '', tin: '', act: {}, repo: NOTAS, notas: NOTAS, ult: '', sin: false, v: [], p: sn.filter(x => !cerrada(NOTAS, x)).map(x => idea(x, x.created_at)),
    h: sn.filter(x => x.state === 'closed' && x.state_reason !== 'not_planned').map(x => idea(x, x.closed_at)).sort((x, y) => x.f < y.f ? 1 : -1).slice(0, 30) });
  const h = ini[0].getHeaders(), kc = Object.keys(h).filter(k => k.toLowerCase() === 'github-authentication-token-expiration')[0];
  return { apps, cad: kc ? String(h[kc]).slice(0, 10) : '', al: new Date().toISOString() };
}
const PIE = '\n\n---\nEnviada desde «Mis aplicaciones».';
const limpia_ = t => String(t || '').split(PIE)[0].trim();

/** Caché de unos minutos, en trozos porque cada valor admite 100 KB. */
function todo_(fresco, seg) {
  const c = CacheService.getScriptCache();
  if (!fresco) { const n = +c.get('n'); if (n) { const l = Array.from({ length: n }, (_, i) => c.get('t' + i)); if (l.every(Boolean)) { const o = JSON.parse(l.join('')); if (Date.now() - new Date(o.al) < seg * 1000) return o; } } }
  return guarda_(reune_());
}
function guarda_(o) {
  const s = JSON.stringify(o), T = 30000, n = Math.ceil(s.length / T), m = { n: String(n) }; for (let i = 0; i < n; i++) m['t' + i] = s.slice(i * T, i * T + T);
  CacheService.getScriptCache().putAll(m, 3600); return o;
}
function nota_(q) {
  const t = String(q.t || '').trim().slice(0, 20000), c = CacheService.getScriptCache(); if (!t) throw new Error('La nota está vacía.');
  if (!IDOK.test(q.id || '')) throw new Error('Nota no válida.');
  const ya = c.get('id-' + q.id); if (ya) return JSON.parse(ya);   // el móvil la reenvía si no recibió la respuesta
  const T = todo_(false, 3600), a = T.apps.filter(x => x.id === q.app)[0]; if (!a) throw new Error('No encuentro esa aplicación.');
  const l = t.split('\n')[0].slice(0, 90), r = una_(pet_('/repos/' + YO + '/' + a.notas + '/issues', { method: 'post', contentType: 'application/json', payload: JSON.stringify({ title: (a.notas === NOTAS ? '[' + a.id + '] ' : '') + l, body: t + PIE }) }));
  if (r.getResponseCode() !== 201) { json_(r, null); throw new Error('GitHub no ha aceptado la nota (' + r.getResponseCode() + ').'); }
  const j = JSON.parse(r.getContentText('UTF-8')), o = { r: a.notas, num: j.number, t, f: j.created_at }; c.put('id-' + q.id, JSON.stringify(o).slice(0, 90000), 21600);
  a.p.unshift(o); guarda_(T); return o;   // GitHub tarda unos segundos en incluirla en su listado: se anota en la copia
}
function hecha_(q) {
  if (!IDOK.test(q.r || '') || !(+q.num > 0)) throw new Error('Nota no válida.');
  const T = todo_(false, 3600), ruta = '/repos/' + YO + '/' + q.r + '/issues/' + (+q.num); if (!T.apps.some(a => a.notas === q.r)) throw new Error('Nota no válida.');
  const x = json_(una_(pet_(ruta)), null); if (!x || x.user.login !== YO || x.pull_request) throw new Error('No encuentro esa nota.');
  const r = una_(pet_(ruta, { method: 'patch', contentType: 'application/json', payload: JSON.stringify({ state: 'closed', state_reason: q.no ? 'not_planned' : 'completed' }) }));
  if (r.getResponseCode() !== 200) { json_(r, null); throw new Error('GitHub no ha cerrado la nota.'); }
  CacheService.getScriptCache().put('x-' + q.r + '-' + (+q.num), '1', 600);   // hasta que GitHub la dé por cerrada en su listado
  T.apps.forEach(a => { const y = a.p.filter(y => y.r === q.r && y.num === +q.num)[0]; if (!y) return; a.p = a.p.filter(z => z !== y); if (!q.no) (a.h = a.h || []).unshift({ r: y.r, num: y.num, t: y.t, f: new Date().toISOString() }); });
  guarda_(T); return true;
}

// ---------- Entradas ----------
function igual_(a, b) { a = String(a || ''); if (!b || a.length !== b.length) return false; let r = 0; for (let i = 0; i < b.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; }
const dice_ = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
const prop_ = k => PropertiesService.getScriptProperties().getProperty(k);
function doGet(e) {
  if (!igual_(e && e.parameter && e.parameter.v, prop_('VISTA'))) return dice_({ ok: false, error: 'clave' });
  try { const o = todo_(false, 1500); return dice_({ ok: true, apps: o.apps.filter(a => a.tipo !== 'Proyecto' && a.id !== NUEVAS).map(a => ({ id: a.id, n: a.n, ult: a.ult, t: a.v[0] ? a.v[0].t : '', p: a.p.length, c: a.col, k: a.tin, i: a.ico.replace(/\.svg$/, '.png') })) }); }
  catch (x) { return dice_({ ok: false, error: String(x.message || x) }); }
}
function doPost(e) {
  let q; try { q = JSON.parse(e.postData.contents); } catch (x) { return dice_({ ok: false, error: 'petición no válida' }); }
  if (!q || !igual_(q.k, prop_('CLAVE'))) return dice_({ ok: false, error: 'clave' });
  const c = LockService.getScriptLock(); if (!c.tryLock(25000)) return dice_({ ok: false, error: 'ocupado' });
  try {
    if (q.op === 'todo') return dice_({ ok: true, r: todo_(!!q.fresco, 300) });
    if (q.op === 'nota') return dice_({ ok: true, r: nota_(q) });
    if (q.op === 'hecha') return dice_({ ok: true, r: hecha_(q) });
    return dice_({ ok: false, error: 'operación desconocida' });
  } catch (x) { return dice_({ ok: false, error: String(x.message || x) }); } finally { c.releaseLock(); }
}
