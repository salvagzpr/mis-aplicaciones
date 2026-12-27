// Mis aplicaciones: una banda por aplicación, con su color y su dibujo. Tocar una abre su ficha para escribir una idea.
const FEED = "DIRECCION_DEL_SCRIPT?v=CLAVE_VISTA", APP = "https://salvagzpr.github.io/mis-aplicaciones/";
const M = Modifier, P = ColorProvider, { Normal, SemiBold, Bold } = FontWeight, mid = Alignment.CenterVertically;
const edge = ctx => (ctx.width < 150 || ctx.height < 130 ? 16 : 20);
const say = (text, size, weight, color, m = M, more) => Text(String(text), m, { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 1, overflow: TextOverflow.Ellipsis, ...(more?.maxLines > 1 && size < 20 ? { lineHeight: size * 1.3 } : {}), ...more });
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };   // each format is made 1 time: to make one is slow
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };   // weekday: 0 is Sunday
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));   // the weekday and the date from 1 number: "Sat, Nov 14"
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const dayOf = (when, zone) => {   // NaN when there is no date: null, "", a text that is no date. Guard it, and show a dash
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;   // a day already
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};   // 1e9 to 4e9 are the seconds of 2001 to 2096. As ms they would be 5 weeks of 1970
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
// Líneas que ocupa un texto, palabra a palabra.
const lines = (t, size, room, f) => t.split(" ").reduce(([n, x], w) => { const c = (w.length + 1) * size * 0.56 * f; return x && x + c > room + size * 0.5 ? [n + 1, c] : [n, x + c]; }, [1, 0])[0];
// Hoy, Ayer, 3 días o la fecha corta.
const when = (iso, ctx) => { const d = dayOf(iso, ctx.timeZone), n = dayOf(ctx.now, ctx.timeZone) - d; return !(n >= 0) ? "" : n === 0 ? "Hoy" : n === 1 ? "Ayer" : n < 7 ? "Hace " + n + " días" : sayDay(d, "es-ES", { day: "numeric", month: "short" }); };
const HEX = /^#[0-9a-f]{6}$/i, SPARE = [["#5B2BD6", "#F4EDFF"], ["#006B5C", "#D5FFF2"], ["#B3261E", "#FFE9E0"], ["#00529B", "#E2F3FF"]];
const OWN = ["#3B3548", "#FFFFFF"], FIRE = "#FF5A2B";
const tone = a => (HEX.test(a.c) && HEX.test(a.k) ? [a.c, a.k] : SPARE[[...a.id].reduce((s, c) => s + c.charCodeAt(0), 0) % 4]);

widget = {
  initialState: { apps: null }, refreshMinutes: 60,
  async load(ctx) {
    const r = await fetch(FEED); if (!r.ok) throw new Error("respuesta " + r.status);
    const o = await r.json(); if (!o.ok || !Array.isArray(o.apps)) throw new Error(o.error || "respuesta no válida");
    ctx.state.apps = o.apps.filter(a => a && a.id && a.n).slice(0, 60).map(a => ({ id: String(a.id), n: String(a.n).slice(0, 60), ult: String(a.ult), t: String(a.t || "").slice(0, 140), p: Number(a.p) || 0, c: String(a.c || ""), k: String(a.k || ""), i: /^https:\/\/salvagzpr\.github\.io\/[\w./-]+\.png$/.test(a.i || "") ? a.i : "" }));
  },
  actions: { async refresh(ctx) { await widget.load(ctx); } },
  timeline(ctx) { return midnights(ctx.now); },
  leftOut: { small: ["refresh"] },
  render(ctx) {
    const W = ctx.width, H = ctx.height, E = edge(ctx), all = ctx.state.apps ?? [], flat = H < 160, narrow = W < 250, f = ctx.fontScale, small = ctx.size === "small", [G0, G1] = OWN;
    const art = (a, z, i) => i < 8 && a.i ? Image(a.i, M.size(z).clip(RoundedCornerShape(z * 0.28)), { contentScale: ContentScale.Crop }) : Box(M.size(z).background(tone(a)[1], RoundedCornerShape(z * 0.28)), { contentAlignment: Alignment.Center }, say(a.n[0], 20, Bold, tone(a)[0]));
    const ideas = n => n + (n === 1 ? " idea" : " ideas");
    // Cabecera oscura, para que resalten las bandas: a la izquierda el nombre; a la derecha, anotar y actualizar.
    const bar = flat || small ? null : Row(M.fillMaxWidth().height(ctx.size === "wide" ? 52 : 56).padding({ start: E, end: W < 150 ? 12 : 16 }), { verticalAlignment: mid, horizontalArrangement: Arrangement.spacedBy(W < 150 ? 4 : 8) }, say(narrow ? "Apps" : W < 330 ? "Mis apps" : "Mis aplicaciones", W < 150 ? 17 : 20, Bold, G1, M.weight(1)),
      IconButton(M.size(20).requiredSize(32), { onClick: action("refresh") }, Icon("arrowClockwise", M.size(20), { tint: G1, contentDescription: "Actualizar" })),
      W < 150 ? null : narrow ? FilledIconButton(M.size(36), { onClick: openUrl(APP), colors: IconButtonDefaults.filledIconButtonColors({ containerColor: FIRE, contentColor: "#1B0D06" }) }, Icon("edit", M.size(20), { bold: true, contentDescription: "Anotar una idea" }))
        : Button(M.height(36), { onClick: openUrl(APP), shape: CircleShape, colors: ButtonDefaults.buttonColors({ containerColor: FIRE, contentColor: "#1B0D06" }), contentPadding: PaddingValues({ horizontal: 14 }) }, say("Idea", 15, Bold)));
    const mid1 = ctx.size === "wide" && !flat, top = mid1 ? 52 : 56, z = narrow ? (small ? (H >= 196 && W >= 170 ? 72 : 40) : 32) : 48, tw = W - E - 16 - (narrow ? 0 : z + 14);
    const sub = a => [when(a.ult, ctx), a.p ? ideas(a.p) : "", mid1 ? a.t : ""].filter(Boolean).join(" · ");
    const text = a => Column(narrow ? M.fillMaxWidth() : M.weight(1), { verticalArrangement: Arrangement.spacedBy(3) }, say(a.n, narrow ? 17 : 20, Bold, tone(a)[1], M, { maxLines: 3 }), a.t && !small && !flat && !mid1 ? say(a.t, 13, Normal, tone(a)[1], M, { maxLines: 4 }) : null, say(sub(a), 13, SemiBold, tone(a)[1], M, { maxLines: 3 }));
    const band = (i, a) => narrow ? Column(M.fillMaxWidth(), { verticalArrangement: Arrangement.spacedBy(8) }, art(a, z, i), text(a)) : Row(M.fillMaxWidth(), { verticalAlignment: mid, horizontalArrangement: Arrangement.spacedBy(14) }, text(a), art(a, z, i));
    const high = a => (mid1 ? 10 : 18) + (narrow ? z + 8 : 0) + Math.max(narrow ? 0 : z, lines(a.n, narrow ? 17 : 20, tw, f) * (narrow ? 22 : 24) + (a.t && !small && !flat && !mid1 ? lines(a.t, 13, tw, f) * 17 + 3 : 0) + lines(sub(a), 13, tw, f) * 17 + 3);
    const k = Math.max(1, Math.min(all.length || 1, Math.floor((H - (bar ? top : 0)) / (Math.max(56, ...all.map(high)) * Math.min(f, 1.3)))));
    const list = LazyColumn(M.weight(1).fillMaxWidth(), itemsIndexed(all, { key: (i, a) => a.id }, (i, a) =>
      Box(M.fillMaxWidth().fillParentMaxHeight(1 / k).background(tone(a)[0]).clickable(openUrl(APP + "?app=" + encodeURIComponent(a.id))).padding({ start: E, end: 16 }), { contentAlignment: Alignment.CenterStart }, band(i, a))));
    const wait = Box(M.weight(1).fillMaxWidth().padding({ horizontal: E }), { contentAlignment: Alignment.CenterStart }, say(ctx.loadError ? "Sin datos ahora" : ctx.state.apps ? "Sin aplicaciones" : "Un momento", 20, Bold, G1, M, { maxLines: 2 }));
    return Surface({ color: G0, contentColor: G1 }, Column(M.fillMaxSize(), bar, all.length ? list : wait));
  },
};
