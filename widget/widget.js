// Mis aplicaciones: lista con la fecha del último trabajo y el último cambio. Tocar una abre su ficha para escribir una nota.
const FEED = "DIRECCION_DEL_SCRIPT?v=CLAVE_VISTA", APP = "https://salvagzpr.github.io/mis-aplicaciones/";
const M = Modifier, P = ColorProvider, { Normal, SemiBold, Bold } = FontWeight, mid = Alignment.CenterVertically;
const K = { ground: P("#12655A", "#12423C"), ink: P("#FFFFFF", "#FFFFFF"), soft: P("#CFE3DF", "#BCD0CB"), accent: P("#D9F27E", "#D9F27E"), onAccent: P("#12423C", "#12423C"), track: P("#3A8176", "#36615A") };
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
const when = (iso, ctx) => { const d = dayOf(iso, ctx.timeZone), n = dayOf(ctx.now, ctx.timeZone) - d; return !(n >= 0) ? "" : n === 0 ? "Hoy" : n === 1 ? "Ayer" : n < 7 ? n + " días" : sayDay(d, "es-ES", { day: "numeric", month: "short" }); };

widget = {
  initialState: { apps: null }, refreshMinutes: 60,
  async load(ctx) {
    const r = await fetch(FEED); if (!r.ok) throw new Error("respuesta " + r.status);
    const o = await r.json(); if (!o.ok || !Array.isArray(o.apps)) throw new Error(o.error || "respuesta no válida");
    ctx.state.apps = o.apps.filter(a => a && a.id && a.n).slice(0, 60).map(a => ({ id: String(a.id), n: String(a.n).slice(0, 60), ult: String(a.ult), t: String(a.t || "").slice(0, 140), p: Number(a.p) || 0 }));
  },
  actions: { async refresh(ctx) { await widget.load(ctx); } },
  timeline(ctx) { return midnights(ctx.now); },
  leftOut: { small: ["refresh"] },
  render(ctx) {
    const W = ctx.width, H = ctx.height, E = edge(ctx), all = ctx.state.apps ?? [], flat = H < 160, narrow = W < 250;
    const tallT = H >= 280, big = ctx.size === "large" && H >= 340 && all.length > 0;
    // En grande: cuántas aplicaciones tienen su último trabajo en cada uno de los 14 días.
    const today = dayOf(ctx.now, ctx.timeZone), per = Array.from({ length: 14 }, (_, i) => all.filter(a => dayOf(a.ult, ctx.timeZone) === today - 13 + i).length), top = Math.max(1, ...per);
    const strip = big ? Column(M.fillMaxWidth().padding({ start: E, end: E, bottom: 10 }).semantics({ contentDescription: "Último trabajo en los 14 días pasados" }), { verticalArrangement: Arrangement.spacedBy(6) },
      Row(M.fillMaxWidth().height(44), { verticalAlignment: Alignment.Bottom, horizontalArrangement: Arrangement.SpaceBetween }, per.map((n, i) => Box(M.size(12, Math.max(12, n / top * 44)).background(n ? K.accent : K.track, CircleShape)))),
      Row(M.fillMaxWidth(), { horizontalArrangement: Arrangement.SpaceBetween }, say("Último trabajo, 14 días", 13, Normal, K.soft), say("Hoy", 13, Normal, K.soft))) : null;
    const head = Row(M.fillMaxWidth().height(40), { verticalAlignment: mid }, say(narrow ? "Mis apps" : "Mis aplicaciones", 17, Bold, K.ink, M.weight(1)),
      ctx.size === "small" ? null : IconButton(M.size(20).requiredSize(32), { onClick: action("refresh") }, Icon("arrowClockwise", M.size(20), { tint: K.soft, contentDescription: "Actualizar" })));
    const badge = a => a.p ? Box(M.height(22).background(K.accent, CircleShape).padding({ horizontal: 8 }), { contentAlignment: Alignment.Center }, say(a.p + (a.p === 1 ? " nota" : " notas"), 13, SemiBold, K.onAccent)) : null;
    // Ancho: nombre y fecha en una línea; debajo, el cambio. Estrecho: nombre entero y debajo la fecha.
    const row = a => narrow
      ? Column(M.fillMaxWidth(), { verticalArrangement: Arrangement.spacedBy(4) }, say(a.n, 15, SemiBold, K.ink, M, { maxLines: 3 }), say(when(a.ult, ctx) + (a.p ? " · " + a.p + (a.p === 1 ? " nota" : " notas") : ""), 13, Normal, a.p ? K.accent : K.soft), tallT && a.t ? say(a.t, 13, Normal, K.soft, M, { maxLines: 5 }) : null)
      : Column(M.fillMaxWidth(), { verticalArrangement: Arrangement.spacedBy(4) }, Row(M.fillMaxWidth(), { verticalAlignment: mid, horizontalArrangement: Arrangement.spacedBy(10) }, say(a.n, 15, SemiBold, K.ink, M.weight(1), { maxLines: 2 }), badge(a), say(when(a.ult, ctx), 13, Normal, K.soft)), a.t ? say(a.t, 13, Normal, K.soft, M, { maxLines: 3 }) : null);
    const room = H - (flat ? 16 : E - 8 + 40 + 12 + (big ? 78 : 0)), f = ctx.fontScale, w = W - 2 * E;
    const high = a => 14 + 4 + (narrow ? lines(a.n, 15, w, f) * 19.5 + 17 + (tallT && a.t ? 4 + lines(a.t, 13, w, f) * 17 : 0) : lines(a.n, 15, w - (a.p ? 128 : 56) * f, f) * 19.5 + (a.t ? lines(a.t, 13, w, f) * 17 : 0));
    const k = Math.max(1, Math.min(all.length || 1, Math.floor(room / (Math.max(40, ...all.map(high)) * Math.min(f, 1.3)))));
    const list = LazyColumn(M.weight(1).padding({ bottom: flat ? 8 : 12, top: flat ? 8 : 0 }), itemsIndexed(all, { key: (i, a) => a.id }, (i, a) =>
      Column(M.fillParentMaxHeight(1 / k).clickable(openUrl(APP + "?app=" + encodeURIComponent(a.id))), i ? HorizontalDivider(M.padding({ horizontal: E }), { color: K.track }) : null,
        Box(M.weight(1).fillMaxWidth().padding({ horizontal: E }), { contentAlignment: Alignment.CenterStart }, row(a)))));
    const wait = Box(M.weight(1).fillMaxWidth().padding({ horizontal: E }), { contentAlignment: Alignment.CenterStart }, say(ctx.loadError ? "Sin datos ahora" : ctx.state.apps ? "Sin aplicaciones" : "Un momento", 20, Bold, K.ink, M, { maxLines: 2 }));
    return Surface({ color: K.ground, contentColor: K.ink }, Column(M.fillMaxSize().padding({ top: flat ? 0 : E - 8 }), flat ? null : Box(M.padding({ horizontal: E }), head), strip, all.length ? list : wait));
  },
};
