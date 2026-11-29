/* Crece Fit — lógica de la app */
(function () {
  var BRAND_SVG = "<svg class=\"bsvg\" viewBox=\"0 12 262 128\" aria-label=\"Mish Studio\"><g fill=\"none\" stroke=\"currentColor\" stroke-width=\"11\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M14 130V30L50 86 86 30V130\"/><path d=\"M118 76V130\"/><path d=\"M172 82C158 66 140 76 142 92C144 108 176 104 174 122C172 138 148 140 138 126\"/><path d=\"M204 22V130M204 92C206 66 246 62 246 96V130\"/></g><circle cx=\"118\" cy=\"48\" r=\"9\" fill=\"#ff8fa3\"/></svg>";
  var SPLASH_HTML = "<div id=\"splash\"><div class=\"sgl\"></div><div class=\"slogo\"><svg class=\"lgo\" viewBox=\"0 0 512 512\" aria-hidden=\"true\"><defs><linearGradient id=\"lbg\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" class=\"s0\"/><stop offset=\"1\" class=\"s1\"/></linearGradient><radialGradient id=\"lgl\" cx=\".28\" cy=\".18\" r=\".8\"><stop offset=\"0\" stop-color=\"#fff\" stop-opacity=\".22\"/><stop offset=\".6\" stop-color=\"#fff\" stop-opacity=\"0\"/></radialGradient><linearGradient id=\"lar\" gradientUnits=\"userSpaceOnUse\" x1=\"256\" y1=\"340\" x2=\"256\" y2=\"198\"><stop offset=\"0\" class=\"a0\"/><stop offset=\"1\" class=\"a1\"/></linearGradient></defs><rect width=\"512\" height=\"512\" rx=\"116\" fill=\"#0c1030\"/><rect width=\"512\" height=\"512\" rx=\"116\" fill=\"url(#lbg)\"/><rect width=\"512\" height=\"512\" rx=\"116\" fill=\"url(#lgl)\"/><rect class=\"rim\" x=\"3\" y=\"3\" width=\"506\" height=\"506\" rx=\"113\" fill=\"none\" stroke-width=\"6\"/><path class=\"rg\" pathLength=\"1\" d=\"M366.3,181.8 A140,140 0 1 0 366.3,354.2\" fill=\"none\" stroke-width=\"58\" stroke-linecap=\"round\"/><g class=\"ar\" fill=\"none\" stroke=\"url(#lar)\" stroke-width=\"44\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M256,336V206\"/><path d=\"M204,254L256,202L308,254\"/></g></svg></div><b class=\"sname\"><span>C</span><span>r</span><span>e</span><span>c</span><span>e</span><span class=\"sp\">&nbsp;</span><span>F</span><span>i</span><span>t</span></b><div class=\"stag\">Entrena · Crece · Sé constante</div><div class=\"sbrand\"><svg class=\"bsvg\" viewBox=\"-30 -22 332 172\" aria-label=\"Mish Studio\"><g fill=\"none\" stroke=\"currentColor\" stroke-width=\"9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><g transform=\"translate(0,0)\"><circle cx=\"34\" cy=\"70\" r=\"30\"/><path d=\"M64,0 V100\"/></g><g transform=\"translate(96,0)\"><circle cx=\"34\" cy=\"70\" r=\"30\"/><path d=\"M64,40 V100\"/></g><g transform=\"translate(197,0)\"><path d=\"M0,40 V100\"/></g><g transform=\"translate(252,0)\"><path d=\"M0,40 V108 A18,18 0 0 1 -18,126\"/></g></g><circle cx=\"197\" cy=\"14\" r=\"7.5\" fill=\"currentColor\"/><circle cx=\"252\" cy=\"14\" r=\"7.5\" fill=\"currentColor\"/></svg><small>studio</small></div></div>";
  'use strict';
  var KEY = 'crece.v1';
  var S = null, tab = 'home', calOff = 0, exCat = 'Todos', P = null, figs = [], AC = null;
  var DAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
  var MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  var ORDER = ['A', 'B', 'C', 'D'];
  var $ = function (s) { return document.querySelector(s); };
  var AND = function () { return window.Android || null; };

  /* ---------- utilidades ---------- */
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function dstr(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function today() { return dstr(new Date()); }
  /* días de entrenamiento elegidos (L=0 ... D=6). Sin elegir = todos los días */
  var DAYS3 = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'], DAYS_FULL = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
  function tdArr() { var t = S && S.settings && S.settings.tdays; return (t && t.length && t.length < 7) ? t : null; }
  function wdOf(n) { return (new Date(n * 86400000).getUTCDay() + 6) % 7; }
  function isRestN(n) { var t = tdArr(); return !!t && t.indexOf(wdOf(n)) < 0; }
  function tdaysText() { var t = tdArr(); return t ? t.slice().sort().map(function (i) { return DAYS_FULL[i]; }).join(', ') : 'todos los días'; }
  function tdMask() { var t = tdArr(), m = 0; if (t) t.forEach(function (i) { m |= (1 << i); }); return m; }
  function gapOk(a, b) { var i; for (i = a + 1; i < b; i++) if (!isRestN(i)) return false; return true; }
  function dnum(s) { var p = s.split('-'); return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 86400000); }
  function nstr(n) { var d = new Date(n * 86400000); return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); }
  function mmss(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + pad(s % 60); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function toast(m) { var t = $('#toast'); t.textContent = m; t.className = 'on'; clearTimeout(toast.h); toast.h = setTimeout(function () { t.className = ''; }, 2200); }

  /* ---------- estado ---------- */
  function fresh() {
    return { setup: false, name: '', settings: { rest: 40, sound: true, vib: true, voice: true, theme: 'blue', mode: 'dark', style: 'classic', fx: true, rem: false, rh: 19, rm: 0,
      goal: 3, warm: 'cardio', cool: 'all', nojump: false, risk: false, hands: false, pace: 2.5 }, recs: {}, exv: {}, profile: null,
      days: {}, chains: {}, total: 0, rot: 0, meas: [], log: [], last: null,
      xp: 0, freeze: { m: '', used: 0 }, habits: {}, custom: [], plan: null, planDone: false, exh: {}, goalsHit: {} };
  }
  function initChains(level) {
    level = level | 0;
    Object.keys(CHAINS).forEach(function (k) {
      var n = CHAINS[k].length, i = level === 0 ? 0 : Math.min(level, n - 1);
      if (level === 1 && k !== 'push' && n > 2) i = Math.min(1, n - 1);
      S.chains[k] = { i: i, v: CHAINS[k][i].s + (level > 0 ? CHAINS[k][i].st * 2 * level : 0) };
      if (S.chains[k].v > CHAINS[k][i].max) S.chains[k].v = CHAINS[k][i].max;
    });
    S.exv = {};
  }
  function load() {
    try { var r = localStorage.getItem(KEY); if (r) S = JSON.parse(r); } catch (e) { }
    if (!S) { S = fresh(); initChains(0); }
    Object.keys(CHAINS).forEach(function (k) { if (!S.chains[k]) S.chains[k] = { i: 0, v: CHAINS[k][0].s }; });
    var f0 = fresh(); ['recs', 'habits', 'exh', 'goalsHit'].forEach(function (k) { if (!S[k]) S[k] = {}; });
    if (!S.cloud) S.cloud = { code: '', auto: true, last: 0 };
    if (!S.chalDone) S.chalDone = []; hbInit(); if (!S.food) S.food = { sex: 'm', age: '', w: '', h: '', act: 2, goal: 'gain', log: {}, fav: {}, done: false }; if (!S.custom) S.custom = []; if (!S.exv) S.exv = {}; if (!S.freeze) S.freeze = f0.freeze; if (!S.xp) S.xp = 0;
    var f = fresh(); Object.keys(f.settings).forEach(function (k) { if (S.settings[k] == null) S.settings[k] = f.settings[k]; });
    S.settings.style = 'classic'; S.settings.fx = true;
  }
  var saveT = 0;
  function saveNow() { saveT = 0; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } try { syncWidget(); } catch (e) { } }
  function save() { if (!saveT) saveT = setTimeout(saveNow, 160); }
  window.addEventListener('pagehide', function () { if (saveT) { clearTimeout(saveT); saveNow(); } });
  document.addEventListener('visibilitychange', function () { if (document.hidden && saveT) { clearTimeout(saveT); saveNow(); } });

  function levelOf(xp) { return Math.floor(Math.sqrt(xp / 60)) + 1; }
  function xpAt(l) { return 60 * (l - 1) * (l - 1); }
  function lvlName(l) { return LEVEL_NAMES[Math.min(l - 1, LEVEL_NAMES.length - 1)]; }

  function stats() {
    var keys = Object.keys(S.days).sort(), best = 0, run = 0, prev = null, maxReps = 0, early = false;
    keys.forEach(function (k) {
      var n = dnum(k); run = (prev !== null && gapOk(prev, n)) ? run + 1 : 1; if (run > best) best = run; prev = n;
      if ((S.days[k].reps || 0) > maxReps) maxReps = S.days[k].reps; if (S.days[k].early) early = true;
    });
    var td = S.days[today()], t = dnum(today()), done = !!(td && td.w > 0), n = done ? t : t - 1, cur = 0;
    var guard = 0; for (;;) { if (S.days[nstr(n)]) { cur++; n--; } else if (isRestN(n) && guard++ < 400) { n--; } else break; }
    var mins = 0; keys.forEach(function (k) { mins += (S.days[k].sec || 0) / 60; });
    var hd = 0; Object.keys(S.habits).forEach(function (k) { if (S.habits[k].xp) hd++; });
    return { cur: cur, best: best, doneToday: done, total: S.total, mins: Math.round(mins), chains: S.chains, lvl: levelOf(S.xp),
      maxReps: maxReps, early: early, goalsHit: Object.keys(S.goalsHit).length, planDone: !!S.planDone, habitDays: hd };
  }
  /* insignias de racha: próxima meta y avisos al desbloquear */
  function nextStreak(st) {
    var cur = Math.max(st.cur, 0), i, nx = 0, prev = 0;
    for (i = 0; i < STREAK_STEPS.length; i++) { if (STREAK_STEPS[i] > cur) { nx = STREAK_STEPS[i]; break; } prev = STREAK_STEPS[i]; }
    return nx ? { n: nx, left: nx - cur, pct: Math.round((cur - prev) / (nx - prev) * 100), prev: prev } : null;
  }
  function streakBadgeCard(st) {
    var nx = nextStreak(st);
    if (!nx) return '<div class="card" style="text-align:center"><b>🏆 ¡Tienes todas las insignias de racha!</b></div>';
    return '<div class="card"><div class="row"><div class="sp"><b>Próxima insignia: ' + nx.n + ' días</b><div class="mut small">' + (nx.left === 1 ? 'Te falta 1 día' : 'Te faltan ' + nx.left + ' días') + ' · racha actual ' + st.cur + '</div></div><div style="font-size:30px">🔥</div></div><div class="pbar" style="margin:12px 0 0"><i style="width:' + nx.pct + '%"></i></div></div>';
  }
  function checkBadges(silent) {
    var st = stats(), seen = S.bseen || (S.bseen = {}), fresh = [], first = !S.bseenInit;
    BADGES.forEach(function (b) { if (b.f(st) && !seen[b.id]) { seen[b.id] = 1; if (!first) fresh.push(b); } });
    S.bseenInit = 1; if (!silent || fresh.length || first) save();
    return fresh;
  }
  /* semana actual (lunes a domingo): entrenamientos hechos */
  function weekKey() { var d = new Date(), wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd); return dstr(d); }
  function weekCount() {
    var d = new Date(), wd = (d.getDay() + 6) % 7, n = 0, i; d.setDate(d.getDate() - wd);
    for (i = 0; i < 7; i++) { var r = S.days[dstr(d)]; if (r && r.w > 0) n++; d.setDate(d.getDate() + 1); }
    return n;
  }
  /* congelamiento automático: si ayer faltaste y anteayer entrenaste, un congelamiento mantiene la racha (2 por mes) */
  function autoFreeze() {
    var t = dnum(today()), y = nstr(t - 1), pn = t - 2, mk = today().slice(0, 7); while (isRestN(pn) && t - pn < 8) pn--; var yy = nstr(pn);
    if (S.freeze.m !== mk) S.freeze = { m: mk, used: 0 };
    if (!S.days[y] && !isRestN(t - 1) && S.days[yy] && !S.days[yy].freeze && S.freeze.used < 2) {
      S.days[y] = { w: 0, sec: 0, sets: 0, freeze: true }; S.freeze.used++; save(); return true;
    }
    return false;
  }
  function cheer(cur) {
    var M = { 1: '¡Primer paso dado! Lo difícil es empezar 💙', 3: '¡3 días seguidos! Se está formando el hábito 🌱', 7: '¡Una semana completa! Eres imparable 🚀', 14: '¡Dos semanas! Tu cuerpo ya lo nota 💪', 21: '¡21 días! Esto ya es un hábito 🏅', 30: '¡UN MES! Eres una leyenda 👑' };
    if (M[cur]) return M[cur];
    var G = ['¡Buen trabajo! Cada día cuenta 💪', 'Constancia sobre intensidad. ¡Así se hace! 🔥', 'Tu yo de dentro de un mes te lo agradece 🙌', '¡Otro día más sumando! 🌟', 'Descansa, come bien y duerme: ahí crecen los músculos 😴'];
    return G[(S.total + cur) % G.length];
  }
  function addXP(n) { var a = levelOf(S.xp); S.xp += n; var b = levelOf(S.xp); return b > a ? b : 0; }
  function hab() { var d = today(); return S.habits[d] || (S.habits[d] = { w: 0, p: 0, s: 0, sl: 0 }); }
  function habCount(h) { return (h.w ? 1 : 0) + (h.p ? 1 : 0) + (h.s ? 1 : 0) + (h.sl >= 8 ? 1 : 0); }

  /* ---------- sonido / vibración / android ---------- */
  function unlockAudio() { try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { } }
  function beep(f, ms, vol) {
    if (!S.settings.sound || !AC) return;
    try {
      var o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime;
      o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(vol || 0.3, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
      o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + ms / 1000 + 0.03);
    } catch (e) { }
  }
  function vib(ms) {
    if (!S.settings.vib) return;
    try { if (AND() && AND().vibrate) AND().vibrate(ms); else if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { }
  }
  function keepAwake(on) { try { if (AND() && AND().keepAwake) AND().keepAwake(on); } catch (e) { } }
  /* recordatorio inteligente: aprende a qué hora entrenas y avisa un poco antes */
  function smartMin() {
    var h = (S.hrs || []).slice(-14);
    if (h.length < 3) return null;
    h = h.slice().sort(function (x, y) { return x - y; });
    var med = h[Math.floor(h.length / 2)];
    return Math.max(360, Math.min(1290, med - 20));
  }
  function remTime() {
    var sm = S.settings.smart ? smartMin() : null;
    return sm == null ? { h: S.settings.rh, m: S.settings.rm, smart: false } : { h: Math.floor(sm / 60), m: sm % 60, smart: true };
  }
  function syncReminder() {
    try {
      if (!AND() || !AND().setReminder) return;
      try { if (AND().setTrainDays) AND().setTrainDays(tdMask()); } catch (e) { }
      var st = stats(), msg = st.cur > 0 ? '¡Mantén tu racha de ' + st.cur + ' día' + (st.cur > 1 ? 's' : '') + '! 🔥 Hoy toca entrenar.' : '¡Es hora de entrenar! Empieza tu racha hoy 💪';
      var nb = nextStreak(st); if (nb && nb.left <= 3 && st.cur > 0) msg = '🔥 Racha de ' + st.cur + ' días: ' + (nb.left === 1 ? 'mañana' : 'en ' + nb.left + ' días') + ' ganas la insignia de ' + nb.n + '.';
      var last = Object.keys(S.days).sort().pop() || '', rt = remTime();
      AND().setReminder(!!S.settings.rem, rt.h, rt.m, msg, last);
    } catch (e) { }
    syncWidget();
  }
  var NOTIF_MSGS = ['¡Es hora de entrenar! 💪', 'Tu racha de {n} días te espera 🔥', 'Hoy bastan 15 minutos. ¡Tú puedes! 🙌', '¡Hoy toca crecer! 🌱',
    'Un día más suma. ¡Vamos! ⚡', 'Tu cuerpo te lo agradecerá 😎', 'No rompas tu racha de {n} días 🔥', 'Haz tu chequeo de postura de 2 minutos 🧍'];
  function lastKeys() {
    var ks = Object.keys(S.days).sort(), i, lw = '';
    for (i = ks.length - 1; i >= 0; i--) if (S.days[ks[i]].w > 0) { lw = ks[i]; break; }
    return { any: ks.length ? ks[ks.length - 1] : '', w: lw };
  }
  function todayRoutineId() { var tp = todayPlan(); return tp ? (tp.t === 'R' ? 'P' : tp.t) : nextId(); }
  function syncWidget() {
    try {
      var a = AND(); if (!a) return;
      var st = stats(), k = lastKeys();
      if (a.updateWidget) a.updateWidget(st.cur, k.any, k.w, rdef(todayRoutineId()).name);
      if (a.updateWidget2) {
        var ks = Object.keys(S.days).sort().slice(-62), dates = [], fz = [], lv = levelOf(S.xp || 0), x0 = xpAt(lv), x1 = xpAt(lv + 1), acc = '#4aa8ff';
        ks.forEach(function (d) { if (S.days[d].w > 0) dates.push(d); else if (S.days[d].freeze) fz.push(d); });
        try { var cs = getComputedStyle(document.documentElement).getPropertyValue('--acc').trim(); if (/^#[0-9a-f]{6}$/i.test(cs)) acc = cs; } catch (e) { }
        a.updateWidget2(JSON.stringify({ dates: dates, fz: fz, goal: S.settings.goal, wc: weekCount(), lvl: lv, xp: Math.round((S.xp - x0) / (x1 - x0) * 100), best: st.best, hbd: S.hb ? hbTodayDone() : 0, hbt: S.hb ? hbActive().length : 0, acc: acc, ln: lvlName(lv),
          ch: S.chal ? { n: CHALLENGES[S.chal.id].n.replace('Reto de ', '').replace('Reto ', ''), day: chalNext(), d: Object.keys(S.chal.done).filter(function (k) { return S.chal.done[k]; }).map(Number) } : null,
          hb: S.hb ? hbActive().slice(0, 4).map(function (id) { return { n: hbInfo(id).n, ok: hbDone(today(), id) ? 1 : 0 }; }) : [] }));
      }
      if (a.setReminderPlus) a.setReminderPlus(!!S.settings.risk, JSON.stringify(NOTIF_MSGS));
    } catch (e) { }
  }
  // botón "Empezar" de la notificación
  window.__startToday = function () {
    if (P || $('#ob')) return;
    sheetClose(); dialogClose(); startWorkout(todayRoutineId());
  };

  /* ---------- estadísticas anónimas (solo si el usuario acepta) ----------
     Se envía: un código aleatorio, versión de la app, tema, nivel, racha, nº de entrenamientos
     y cuántas veces hace cada rutina. NUNCA nombre, medidas, notas, fotos ni el código de la copia. */
  var stat = { last: 0, errs: 0, opened: 0 };
  function statsOn() { return !!(CLOUD_URL && S && S.settings.stats === true); }
  function rnd(n) { var al = 'abcdefghijklmnopqrstuvwxyz0123456789', a = new Uint8Array(n), o = '', i; (window.crypto || window.msCrypto).getRandomValues(a); for (i = 0; i < n; i++) o += al[a[i] % al.length]; return o; }
  function sid() { if (!S.sid) { S.sid = rnd(24); S.sfirst = Date.now(); save(); } return S.sid; }
  function androidVer() { var m = /Android (\d+)/.exec(navigator.userAgent || ''); return m ? +m[1] : 0; }
  function statsDoc() {
    var st = stats(), cnt = {};
    S.log.forEach(function (l) { var k = 'r_' + (/^U\d+/.test(l.id) ? 'U' : l.id); cnt[k] = (cnt[k] || 0) + 1; });
    var doc = { first: S.sfirst || Date.now(), last: Date.now(), apk: apkName(), apkc: apkCode(), web: window.APP_VERSION || 0, src: window.__src || '', and: androidVer(),
      theme: S.settings.theme, mode: S.settings.mode, lvl: st.lvl, tot: S.total, str: st.cur, best: st.best, cloud: !!(S.cloud && S.cloud.code), plan: !!S.plan, nj: !!S.settings.nojump, rem: !!S.settings.rem };
    Object.keys(cnt).forEach(function (k) { doc[k] = cnt[k]; });
    return doc;
  }
  function statsPing(force) {
    if (!statsOn()) return;
    if (!force && Date.now() - stat.last < 30 * 60 * 1000) return;
    stat.last = Date.now();
    try { fetch(CLOUD_URL + '/stats/installs/' + sid() + '.json', { method: 'PUT', body: JSON.stringify(statsDoc()), keepalive: true }); } catch (e) { }
  }
  function statEvent(k, x) {
    if (!statsOn()) return;
    var o = { t: Date.now(), k: k, i: sid().slice(0, 8), a: apkName(), w: window.APP_VERSION || 0 }, n;
    if (x) for (n in x) o[n] = (typeof x[n] === 'string') ? x[n].slice(0, 150) : x[n];
    try { fetch(CLOUD_URL + '/stats/events.json', { method: 'POST', body: JSON.stringify(o), keepalive: true }); } catch (e) { }
  }
  function statsDelete() { try { if (S.sid && CLOUD_URL) fetch(CLOUD_URL + '/stats/installs/' + S.sid + '.json', { method: 'DELETE' }); } catch (e) { } }
  function statsStart() {
    if (!statsOn()) return;
    statsPing(true);
    if (Date.now() - (S.sopen || 0) > 6 * 3600 * 1000) { S.sopen = Date.now(); save(); statEvent('open'); }
    if (S.updTry) {   // ¿se aplicó la actualización que se pidió?
      var u = S.updTry; S.updTry = null; save();
      if ((window.APP_VERSION || 0) > u.from) statEvent('upd_applied', { f: u.from, to: window.APP_VERSION });
      else if (Date.now() - u.t < 3 * 86400000) statEvent('upd_noapply', { f: u.from, src: window.__src || '' });
    }
  }
  window.addEventListener('error', function (e) {
    if (stat.errs++ < 5) statEvent('err', { m: String(e.message || e).slice(0, 140), l: (e.lineno || 0) });
  });
  function askStats(tries) {
    if (!CLOUD_URL || !S.setup || S.settings.stats !== undefined) return;
    if (P || $('#ob') || $('#modal').className === 'on' || $('#splash')) { if ((tries || 0) < 6) setTimeout(function () { askStats((tries || 0) + 1); }, 7000); return; }
    var m = $('#modal');
    m.innerHTML = '<div class="dlg"><h3>📊 Ayúdanos a mejorar</h3><p class="mut" style="line-height:1.5">¿Quieres enviar <b>estadísticas anónimas</b>? Solo se manda un código aleatorio, la versión de la app, tu nivel, racha y cuántos entrenamientos haces. <b>Nunca</b> tu nombre, medidas, notas ni datos personales. Puedes cambiarlo cuando quieras en Ajustes.</p>' +
      '<div class="row" style="margin-top:18px"><button class="btn ghost sm sp" data-a="statsno">No, gracias</button><button class="btn sm sp" data-a="statsyes">Permitir</button></div></div>';
    m.className = 'on';
  }

  /* ---------- efectos ---------- */
  var fx = { hab: null, tab: false };
  function countUp(el, to) {
    if (!el || to <= 0) return;
    var t0 = performance.now(), dur = 700;
    el.textContent = '0';
    (function step(now) {
      var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(to * e);
      if (k < 1 && document.body.contains(el)) requestAnimationFrame(step); else el.textContent = to;
    })(t0);
  }
  function confetti() {
    var o = $('#overlay'); if (!o || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    var box = document.createElement('div'); box.className = 'confetti';
    var cols = [accent(), window.FigColors.dark, '#ff8a3d', '#ffd166', '#c084fc', '#ff6fa8'], i;
    for (i = 0; i < 46; i++) {
      var p = document.createElement('i');
      p.style.left = Math.random() * 100 + '%';
      p.style.background = cols[i % cols.length];
      p.style.animationDelay = (Math.random() * 0.6) + 's';
      p.style.animationDuration = (1.8 + Math.random() * 1.6) + 's';
      p.style.transform = 'rotate(' + Math.round(Math.random() * 360) + 'deg)';
      p.style.width = (6 + Math.random() * 6) + 'px'; p.style.height = (9 + Math.random() * 8) + 'px';
      box.appendChild(p);
    }
    o.appendChild(box); setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 4200);
  }

  /* ---------- copia en la nube (Firebase Realtime Database) ----------
     Los datos se guardan cifrados con tu código; sin el código no se pueden leer. */
  function cloudCfg() { if (!S.cloud) S.cloud = { code: '', auto: true, last: 0 }; return S.cloud; }
  function cyrb(str, seed) {
    var h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed, i, ch;
    for (i = 0; i < str.length; i++) { ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return ('00000000' + (h2 >>> 0).toString(16)).slice(-8) + ('00000000' + (h1 >>> 0).toString(16)).slice(-8);
  }
  function cloudId(code) { var c = 'id:' + code; return cyrb(c, 1) + cyrb(c, 2) + cyrb(c, 3); }
  function genCode() {
    var al = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', a = new Uint8Array(16), o = '', i;
    (window.crypto || window.msCrypto).getRandomValues(a);
    for (i = 0; i < 16; i++) { o += al[a[i] % al.length]; if (i % 4 === 3 && i < 15) o += '-'; }
    return o;
  }
  function b64(buf) { var a = new Uint8Array(buf), s2 = '', i; for (i = 0; i < a.length; i++) s2 += String.fromCharCode(a[i]); return btoa(s2); }
  function unb64(str) { var s2 = atob(str), a = new Uint8Array(s2.length), i; for (i = 0; i < s2.length; i++) a[i] = s2.charCodeAt(i); return a; }
  function hasCrypto() { return !!(window.crypto && crypto.subtle && window.TextEncoder); }
  function cloudKey(code) {
    var te = new TextEncoder();
    return crypto.subtle.importKey('raw', te.encode(code), 'PBKDF2', false, ['deriveKey']).then(function (k) {
      return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: te.encode('crece-fit-v1'), iterations: 100000, hash: 'SHA-256' }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    });
  }
  function pack(json, code) {
    if (!hasCrypto()) return Promise.resolve({ v: 0, d: btoa(unescape(encodeURIComponent(json))), t: Date.now() });
    var iv = crypto.getRandomValues(new Uint8Array(12));
    return cloudKey(code).then(function (k) { return crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, k, new TextEncoder().encode(json)); })
      .then(function (ct) { return { v: 1, iv: b64(iv), d: b64(ct), t: Date.now() }; });
  }
  function unpack(o, code) {
    if (o.v === 0) return Promise.resolve(decodeURIComponent(escape(atob(o.d))));
    if (!hasCrypto()) return Promise.reject(new Error('Este teléfono no puede descifrar la copia'));
    return cloudKey(code).then(function (k) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(o.iv) }, k, unb64(o.d)); })
      .then(function (pt) { return new TextDecoder().decode(pt); }, function () { throw new Error('Código incorrecto'); });
  }
  function cloudSave(silent) {
    var c = cloudCfg();
    if (!CLOUD_URL || !c.code) return Promise.resolve(false);
    var snap = JSON.parse(JSON.stringify(S)); delete snap.cloud;
    return pack(JSON.stringify(snap), c.code).then(function (obj) {
      return fetch(CLOUD_URL + '/b/' + cloudId(c.code) + '.json', { method: 'PUT', body: JSON.stringify(obj) });
    }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      c.last = Date.now(); save(); if (!silent) toast('☁️ Copia guardada'); return true;
    }).catch(function (e) { if (!silent) toast('No se pudo guardar: ' + (e && e.message || e)); return false; });
  }
  function cloudOn() {
    if (!CLOUD_URL) return;
    var c = cloudCfg(); c.code = genCode(); c.auto = true; save();
    cloudSave(false).then(function (ok) { if (!ok) { c.code = ''; save(); } else statEvent('cloud_on'); render(); });
  }
  function cloudOff() {
    var c = cloudCfg(), id = cloudId(c.code);
    try { fetch(CLOUD_URL + '/b/' + id + '.json', { method: 'DELETE' }); } catch (e) { }
    c.code = ''; c.last = 0; save(); toast('Copia en la nube desactivada'); render();
  }
  function cloudFind(raw) {
    var code = raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (code.length !== 16) { toast('El código tiene 16 letras y números'); return; }
    code = code.replace(/(.{4})(?=.)/g, '$1-');
    toast('Buscando…');
    fetch(CLOUD_URL + '/b/' + cloudId(code) + '.json').then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (o) { if (!o) throw new Error('No hay ninguna copia con ese código'); return unpack(o, code); })
      .then(function (txt) {
        var data = JSON.parse(txt);
        if (!data || !data.settings || !data.days) throw new Error('La copia no es válida');
        var n = data.total || 0;
        sheetClose();
        dialog('Copia encontrada ☁️', 'Tiene ' + n + ' entrenamiento' + (n === 1 ? '' : 's') + ' y nivel ' + levelOf(data.xp || 0) + '. Al restaurar se <b>reemplazan los datos de este teléfono</b>. ¿Continuar?', 'Restaurar', function () {
          data.cloud = { code: code, auto: true, last: Date.now() }; data.sid = S.sid; data.sfirst = S.sfirst;
          S = data; save(); load(); save(); applyTheme(); toast('Datos restaurados ✅'); render(true); syncReminder();
        });
      }).catch(function (e) { toast(e && e.message || 'No se pudo restaurar'); });
  }
  function cloudAuto() {
    var c = cloudCfg();
    if (CLOUD_URL && c.code && c.auto && Date.now() - c.last > 20 * 3600 * 1000) cloudSave(true);
  }
  function cloudCard() {
    var c = cloudCfg(), h = '<div class="card"><b>☁️ Copia en la nube</b>';
    if (!CLOUD_URL) return h + '<p class="mut small" style="margin:6px 0 0;line-height:1.5">Aún no está configurada. Mientras tanto, usa la copia manual de abajo.</p></div>';
    if (!c.code) {
      return h + '<p class="mut small" style="margin:6px 0 12px;line-height:1.5">Guarda tu progreso en internet (cifrado) para recuperarlo si cambias de teléfono. Sin cuenta: solo necesitas un código.</p>' +
        '<div class="col"><button class="btn sm" data-a="cloudon">Activar</button><button class="btn sec sm" data-a="cloudrestore">Ya tengo un código</button></div></div>';
    }
    var d = c.last ? new Date(c.last) : null;
    return h + '<p class="mut small" style="margin:6px 0 8px">Tu código (guárdalo, lo necesitas en otro teléfono):</p>' +
      '<button class="codebox" data-a="cloudcopy">' + c.code + ' <span>📋</span></button>' +
      '<p class="mut small" style="margin:8px 0 12px">' + (d ? 'Última copia: ' + pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) : 'Aún sin copia') + '</p>' +
      '<div class="set" style="padding:6px 0"><div class="sp"><b>Guardar automáticamente</b><div class="mut small">Después de entrenar y una vez al día</div></div><div class="sw' + (c.auto ? ' on' : '') + '" data-a="cloudauto"></div></div>' +
      '<div class="col" style="margin-top:6px"><button class="btn sm" data-a="cloudsave">Guardar ahora</button><button class="btn sec sm" data-a="cloudrestore">Restaurar otro código</button><button class="btn ghost sm" data-a="cloudoff">Desactivar</button></div></div>';
  }

  /* ---------- tema y voz ---------- */
  function ensureBg() {
    var b = document.getElementById('bgfx');
    if (!b) { b = document.createElement('div'); b.id = 'bgfx'; b.innerHTML = '<i></i><i></i><i></i>'; document.body.insertBefore(b, document.body.firstChild); }
  }
  function applyTheme() {
    var st = S.settings, root = document.documentElement, mode = st.mode;
    if (mode === 'auto') mode = (window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches) ? 'light' : 'dark';
    root.setAttribute('data-mode', mode); root.setAttribute('data-theme', st.theme); root.setAttribute('data-style', st.style || 'classic'); root.setAttribute('data-fx', st.fx === false ? 'off' : 'on'); root.setAttribute('data-black', st.black ? 'on' : 'off');
    var weak = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) || (navigator.deviceMemory && navigator.deviceMemory <= 3); root.setAttribute('data-perf', st.perf === 'low' || (st.perf !== 'high' && weak) ? 'low' : 'high');
    ensureBg();
    var cs = getComputedStyle(root), a = cs.getPropertyValue('--acc').trim(), b = cs.getPropertyValue('--acc2').trim();
    var light = mode === 'light';
    window.FigColors = { near: a, dark: b, far: light ? '#9aa4d0' : '#6f7bb5', ground: light ? '#b8c1e6' : '#39406b',
      wall: light ? '#c9d1f0' : '#2a3158', wallLine: light ? '#98a3d4' : '#5d68a8', shadow: light ? 'rgba(0,0,0,.12)' : 'rgba(0,0,0,.28)' };
    try { if (AND() && AND().bars) AND().bars(light ? '#f1f4ff' : (st.black ? '#000000' : '#0e1120'), light); } catch (e) { }
  }
  function accent() { return window.FigColors.near; }
  function say(t) { if (!S.settings.voice) return; try { if (AND() && AND().speak) AND().speak(t); } catch (e) { } }

  /* ---------- figuras ---------- */
  function destroyFigs() { figs.forEach(function (f) { f.destroy(); }); figs = []; }
  function mountFig(el, exId, opt) {
    var a = ANIMS[EX[exId].anim];
    if (opt && opt.pose != null) { a = Object.assign({}, a, { poses: [a.poses[opt.pose]] }); }
    var f = new Fig(el, a, opt || {});
    if (!(opt && opt.still)) figs.push(f);
    return f;
  }

  /* ---------- objetivo, nivel y programa ---------- */
  var LEGACY = null;
  function defv(k) {
    var e = EX[k], lv = S.profile ? S.profile.level : 0, g = S.profile ? S.profile.goal : 'forma';
    if (e.type === 'time') {
      if (e.cat === 'Crecer' || e.cat === 'Movilidad') return [25, 35, 45][lv];
      return ({ musculo: [25, 35, 45], forma: [20, 30, 40], salud: [20, 25, 30], crecer: [25, 30, 40] }[g] || [20, 30, 40])[lv];
    }
    return ({ musculo: [8, 12, 15], forma: [10, 12, 15], salud: [8, 10, 12], crecer: [8, 10, 12] }[g] || [10, 12, 15])[lv];
  }
  function pickEx(cat, n, tag, lv, used, di) {
    var target = lv + 1, all = Object.keys(EX).filter(function (k) { return EX[k].cat === cat && !used[k]; });
    var pool = all.filter(function (k) { return EX[k].lv <= target; });
    if (pool.length < n) pool = all;
    function score(k) { var e = EX[k]; return Math.abs(e.lv - target) + (e.g.indexOf(tag) >= 0 ? 0 : 2) + (parseInt(cyrb(k + cat + di, 5).slice(0, 4), 16) / 65536) * 0.9; }
    pool.sort(function (a, b) { return score(a) - score(b); });
    return pool.slice(0, n);
  }
  function setsFor(goal, lv, cat) {
    if (cat === 'Crecer' || cat === 'Movilidad') return 1;
    return ({ musculo: [3, 3, 4], forma: [2, 3, 3], salud: [2, 2, 3], crecer: [2, 3, 3] }[goal] || [2, 3, 3])[lv];
  }
  function globalUsed(i) { return ''; }
  function applyProgram() {
    if (!LEGACY) LEGACY = clone(WORKOUTS);
    var p = S.profile;
    if (!p || !PROG_T[p.goal]) { ['A', 'B', 'C', 'D'].forEach(function (k) { WORKOUTS[k] = clone(LEGACY[k]); }); return; }
    var g = GOALS[p.goal], used;
    PROG_T[p.goal].forEach(function (day, i) {
      used = {}; var slots = [];
      day.picks.forEach(function (pk) {
        pickEx(pk[0], pk[1], g.tag, p.level, used, i + globalUsed(i)).forEach(function (k) { used[k] = 1; slots.push([k, setsFor(p.goal, p.level, pk[0])]); });
      });
      WORKOUTS['ABCD'[i]] = { name: day.name, emoji: day.emoji, desc: day.desc, slots: slots };
    });
  }
  function applyProfile(goal, level, resetLevels) {
    S.profile = { goal: goal, level: level };
    S.settings.rest = GOALS[goal].rest; S.settings.goal = GOALS[goal].days;
    if (resetLevels) initChains(level);
    S.rot = 0; applyProgram(); save();
  }

  /* ---------- rutinas ---------- */
  var CHAIN_KEYS = Object.keys(CHAINS);
  function curVar(key) {
    if (!CHAINS[key]) return { ex: key, val: (S.exv && S.exv[key]) || defv(key), type: EX[key].type };
    var c = S.chains[key], v = CHAINS[key][c.i]; return { ex: v.ex, val: c.v, type: EX[v.ex].type };
  }
  function targetTxt(ex, val, type) {
    type = type || EX[ex].type;
    return type === 'time' ? val + ' s' : val + ' rep' + (val > 1 ? 's' : '');
  }
  function quietSub(ex, val) {
    if (!S.settings.nojump || !NOISY[ex]) return { ex: ex, val: val };
    var m = NOISY[ex]; return { ex: m[0], val: Math.round(val * m[1]) };
  }
  function warmSet() { var w = S.settings.warm; if (S.settings.nojump && w === 'cardio') w = 'suave'; return WARM_SETS[w] || []; }
  function coolSet() { return COOL_SETS[S.settings.cool] || COOL_SETS.all; }
  function rdef(id) {
    var cd = chalDef(id); if (cd) return cd;
    if (WORKOUTS[id]) return WORKOUTS[id];
    if (QUICK[id]) return QUICK[id];
    if (id === 'S') return STRETCH_ROUTINE;
    if (id === 'P') return POSTURE_ROUTINE;
    for (var i = 0; i < S.custom.length; i++) {
      if (S.custom[i].id === id) return { name: S.custom[i].name, emoji: '🛠', desc: 'Rutina creada por ti.', slots: S.custom[i].slots, custom: true };
    }
    return WORKOUTS.A;
  }
  function isLight(id) { return id === 'S' || id === 'P'; }
  function stepOf(it, kind, label) {
    var q = quietSub(it.ex, it.val);
    return { k: 'ex', ex: q.ex, val: q.val, type: (q.ex === it.ex && it.type) ? it.type : EX[q.ex].type, kind: kind, label: label };
  }
  function build(id) {
    var steps = [], d = rdef(id), rest = d.rest || S.settings.rest;
    if (d.items) { d.items.forEach(function (it) { steps.push(stepOf(it, 'cool', d.label || 'Estiramiento')); }); return steps; }
    var warm = d.warm === false ? [] : (d.warm || warmSet()), cool = d.cool || coolSet();
    warm.forEach(function (it) { steps.push(stepOf(it, 'warm')); });
    if (warm.length) steps.push({ k: 'rest', secs: 15, title: 'Prepárate' });
    if (d.rounds) {
      d.rounds.forEach(function (r, i) {
        steps.push({ k: 'ex', ex: r.ex, val: r.val, type: EX[r.ex].type, kind: 'main', set: i + 1, sets: d.rounds.length, label: (d.rl || 'Round') + ' ' + (i + 1) + ' de ' + d.rounds.length });
        if (i < d.rounds.length - 1) steps.push({ k: 'rest', secs: d.rest || 20 });
      });
    }
    (d.slots || []).forEach(function (sl, si) {
      var cv = curVar(sl[0]), q = quietSub(cv.ex, cv.val), type = EX[q.ex].type;
      for (var n = 1; n <= sl[1]; n++) {
        steps.push({ k: 'ex', ex: q.ex, val: q.val, type: type, chain: CHAINS[sl[0]] ? sl[0] : null, key: sl[0], set: n, sets: sl[1], kind: 'main' });
        if (!(si === d.slots.length - 1 && n === sl[1])) steps.push({ k: 'rest', secs: rest });
      }
    });
    if (cool.length) {
      steps.push({ k: 'rest', secs: 20, title: 'Ahora, a estirar 🌱' });
      cool.forEach(function (it) { steps.push(stepOf(it, 'cool', 'Enfriamiento · Crecer')); });
    }
    return steps;
  }
  function estMin(steps) {
    var s = 0;
    steps.forEach(function (st) { if (st.k === 'rest') s += st.secs; else s += st.type === 'time' ? st.val + 4 : st.val * 3.5 + 6; });
    return Math.max(1, Math.round(s / 60));
  }
  function nextId() { return ORDER[S.rot % ORDER.length]; }
  function wInfo(id) { return rdef(id); }
  function mainList(id) {
    var d = rdef(id);
    if (d.items) return d.items.map(function (it) { var q = quietSub(it.ex, it.val); return { n: EX[q.ex].n, t: targetTxt(q.ex, q.val, (q.ex === it.ex && it.type) || null) }; });
    if (d.rounds) return d.rounds.map(function (r, i) { return { n: EX[r.ex].n, t: targetTxt(r.ex, r.val, EX[r.ex].type) }; });
    return d.slots.map(function (sl) { var cv = curVar(sl[0]), q = quietSub(cv.ex, cv.val); return { n: EX[q.ex].n, t: sl[1] + ' × ' + targetTxt(q.ex, q.val, EX[q.ex].type) }; });
  }
  /* plan de 4 semanas */
  function planIdx() { return S.plan ? dnum(today()) - dnum(S.plan.start) : -1; }
  function todayPlan() { var i = planIdx(); if (i < 0 || i >= 28) return null; return { i: i, t: PLAN_WEEK[i % 7] }; }

  function stepX(k) { return EX[k].type === 'time' ? 5 : 1; }
  function maxX(k) { return EX[k].type === 'time' ? 60 : 20; }
  function applyProgX(prev, done, mult) {
    var c = clone(prev);
    done.forEach(function (k) { var v = c[k] != null ? c[k] : defv(k); c[k] = Math.max(3, Math.min(maxX(k), v + Math.round(stepX(k) * mult))); });
    return c;
  }
  function applyProg(prev, done, mult) {
    var c = clone(prev);
    done.forEach(function (k) {
      var ch = CHAINS[k], st = c[k], v = ch[st.i];
      st.v += v.st * mult;
      if (st.v > v.max) {
        if (st.i < ch.length - 1) { st.i++; st.v = ch[st.i].s; } else st.v = v.max;
      }
    });
    return c;
  }

  /* ---------- pantallas principales ---------- */
  var TICON = {
    home: '<svg viewBox="0 0 24 24"><path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10.5V20h13v-9.5"/><path d="M10 20v-5h4v5"/></svg>',
    ex: '<svg viewBox="0 0 24 24"><path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/></svg>',
    food: '<svg viewBox="0 0 24 24"><path d="M7 3v8a2 2 0 0 0 2 2v8M11 3v8a2 2 0 0 1-2 2M9 3v6"/><path d="M17 21V3c-2.5 1.5-3.5 4.5-3.5 8H17"/></svg>',
    prog: '<svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/></svg>',
    set: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/></svg>'
  };
  function tabsHTML() {
    var T = [['home', '🏠', 'Inicio'], ['ex', '🏋️', 'Ejercicios'], ['food', '🍽', 'Comida'], ['prog', '📈', 'Progreso'], ['set', '⚙️', 'Ajustes']];
    return '<div class="tabs">' + T.map(function (t) {
      return '<button class="tab' + (tab === t[0] ? ' on' + (fx.tab ? ' pop' : '') : '') + '" data-a="tab" data-v="' + t[0] + '"><span class="i">' + (TICON[t[0]] || t[1]) + '</span>' + t[2] + '</button>';
    }).join('') + '</div>';
  }

  function weekStrip() {
    var d = new Date(), wd = (d.getDay() + 6) % 7, out = '', i;
    d.setDate(d.getDate() - wd);
    for (i = 0; i < 7; i++) {
      var k = dstr(d), r = S.days[k], done = !!(r && r.w > 0), fr = !!(r && r.freeze), isT = k === today(), rs = !done && isRestN(dnum(k));
      out += '<div class="wd' + (done ? ' done' : '') + (fr ? ' fz' : '') + (isT ? ' today' : '') + (rs ? ' rest' : '') + '">' + DAYS[i] + '<div class="dot">' + (done ? '✓' : fr ? '❄️' : '') + '</div></div>';
      d.setDate(d.getDate() + 1);
    }
    return '<div class="week">' + out + '</div>';
  }
  function miniRow(attrs, e, name, sub) { return '<button class="mini" ' + attrs + '><span class="e">' + e + '</span><span class="mt"><b>' + name + '</b><span>' + sub + '</span></span><i class="chev">›</i></button>'; }
  function mini(id, e, name, sub) { return miniRow('data-a="prev" data-v="' + id + '"', e, name, sub); }

  /* ---------- secciones con pestañas (se cambian tocando o deslizando) ---------- */
  var pst = { home: 'hoy', prog: 'resumen', ex: 'Piernas', food: 'plan' }, setSec = null;
  var PKEYS = { home: ['hoy', 'retos', 'avance', 'habitos', 'rutinas'], prog: ['resumen', 'calendario', 'medidas', 'nivel', 'logros'], ex: ['Piernas', 'Pecho y brazos', 'Core', 'Espalda', 'Cardio', 'Boxeo', 'Cara', 'Crecer', 'Movilidad'], food: ['plan', 'menu', 'rec', 'ali', 'tip'] };
  function segTabs(g, items) {
    return '<div class="seg2" data-g="' + g + '">' + items.map(function (it) {
      return '<button class="' + (pst[g] === it[0] ? 'on' : '') + '" data-a="pn" data-v="' + g + ':' + it[0] + '">' + it[1] + '</button>';
    }).join('') + '</div>';
  }
  function panelHTML(g) { return g === 'food' ? foodPanel(pst.food) : g === 'home' ? homePanel(pst.home) : g === 'prog' ? progPanel(pst.prog) : exPanel(pst.ex); }
  function mountThumbs() {
    var list = Array.prototype.slice.call(document.querySelectorAll('svg[data-fig]')), i = 0;
    function one(el) {
      if (!el.isConnected || el.firstChild) return;
      var a = ANIMS[EX[el.getAttribute('data-fig')].anim];
      new Fig(el, Object.assign({}, a, { poses: [a.poses[a.poses.length > 1 ? 1 : 0]] }), { still: true });
    }
    list.slice(0, 8).forEach(one); i = 8;
    (function chunk() { var n = 0; while (i < list.length && n < 4) { one(list[i++]); n++; } if (i < list.length) requestAnimationFrame(chunk); })();
  }
  function switchPanel(g, key) {
    var ks = PKEYS[g], from = ks.indexOf(pst[g]), to = ks.indexOf(key), el = $('#pnl');
    if (to < 0 || to === from) return;
    pst[g] = key;
    if (!el) { render(true); return; }
    var seg = document.querySelector('.seg2[data-g="' + g + '"]');
    if (seg) Array.prototype.forEach.call(seg.children, function (b) {
      var on = b.getAttribute('data-v') === g + ':' + key; b.classList.toggle('on', on);
      if (on) { try { seg.scrollTo({ left: b.offsetLeft - 20, behavior: 'smooth' }); } catch (e) { } }
    });
    destroyFigs();
    el.classList.remove('sl', 'sr'); el.innerHTML = panelHTML(g); void el.offsetWidth; el.classList.add(to >= from ? 'sl' : 'sr');
    $('#view').scrollTop = 0;
    mountThumbs();
    Array.prototype.forEach.call(document.querySelectorAll('.sumgrid b'), function (b) { if (/^\d+$/.test(b.textContent)) countUp(b, +b.textContent); });
  }

  /* ---------- INICIO ---------- */
  function homeCtx() {
    var tp = todayPlan();
    return { st: stats(), tp: tp, id: tp ? (tp.t === 'R' ? null : tp.t) : nextId(), left: S.freeze.m === today().slice(0, 7) ? 2 - S.freeze.used : 2 };
  }
  function homeV() {
    var c = homeCtx(), st = c.st, name = S.name ? ', ' + esc(S.name) : '';
    var msg = st.doneToday ? '¡Hoy ya cumpliste! 🎉' : (st.cur > 0 ? 'Entrena hoy para mantener tu racha' : 'Empieza tu racha hoy');
    var h = '';
    if (!S.profile) h += '<div class="card" style="border:1px solid var(--acc)"><b>🎯 Elige tu objetivo y nivel</b><p class="mut small" style="margin:4px 0 10px">Armamos tus rutinas según lo que quieras lograr: músculo, forma, salud o crecer.</p><button class="btn sm" data-a="profopen">Elegir ahora</button></div>';
    if (apkInfo && (apkReq || S.apkDismiss !== apkInfo.code)) {
      h += '<div class="card apkb"><div class="row"><div style="font-size:32px">📲</div><div class="sp"><b>' + (apkReq ? 'Necesitas instalar la nueva versión' : 'Nueva versión del APK: v' + esc(apkInfo.version)) + '</b><div class="mut small">' + esc(apkInfo.notes && apkInfo.notes[0] ? apkInfo.notes[0] : 'Descárgala desde la página y instálala encima. No pierdes tu progreso.') + '</div></div></div>' +
        '<div class="row" style="margin-top:12px">' + (apkReq ? '' : '<button class="btn ghost sm sp" data-a="apkno">Después</button>') + '<button class="btn sm sp" data-a="gosite">🌐 Ir a descargar</button></div></div>';
    }
    var hr = new Date().getHours(), gr = hr < 6 ? ['Buenas noches', '🌙'] : hr < 12 ? ['Buenos días', '☀️'] : hr < 19 ? ['Buenas tardes', '🌤'] : ['Buenas noches', '🌙'];
    var wc = weekCount(), wg = S.settings.goal, wp = Math.min(1, wc / wg), C = 2 * Math.PI * 26, lv = levelOf(S.xp || 0);
    h += '<div class="hero"><div class="hg"><div class="hs">' + gr[1] + ' ' + gr[0] + '</div><div class="title" style="margin-top:2px">¡Hola' + name + '!</div>' +
      '<div class="chips" style="margin-top:8px"><span class="chip on">⭐ Nivel ' + lv + '</span>' + (S.profile ? '<span class="chip">' + GOALS[S.profile.goal].e + ' ' + GOALS[S.profile.goal].n + '</span>' : '') + '</div></div>' +
      '<div class="hring"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" class="t"/><circle cx="32" cy="32" r="26" class="p" style="stroke-dasharray:' + C.toFixed(1) + ';stroke-dashoffset:' + (C * (1 - wp)).toFixed(1) + '"/></svg><div class="tx"><b>' + wc + '/' + wg + '</b><span>semana</span></div></div></div>';
    h += '<div class="card streak sm' + (st.cur ? '' : ' off') + '" style="margin-top:12px"><div class="row"><div class="flame">🔥</div><div class="num">' + st.cur + '</div>' +
      '<div class="sp"><b>' + (st.cur === 1 ? 'día seguido' : 'días seguidos') + '</b><div class="small" style="color:var(--st-t);font-weight:700">' + msg + '</div></div>' +
      '<div style="text-align:right"><div class="mut small">Mejor</div><b style="font-size:20px">' + st.best + '</b></div></div>' + weekStrip() + '</div>';
    h += segTabs('home', [['hoy', '⚡ Hoy'], ['retos', '🏆 Retos'], ['avance', '⭐ Avance'], ['habitos', '✅ Hábitos'], ['rutinas', '🏋️ Rutinas']]);
    return h + '<div class="pnl" id="pnl" data-g="home">' + homePanel(pst.home) + '</div>';
  }
  function homePanel(k) {
    var c = homeCtx(), st = c.st, tp = c.tp, id = c.id, h = '';
    if (k === 'hoy') {
      var planTag = tp ? '<span class="chip">📅 Plan · día ' + (tp.i + 1) + '/28</span>' : '';
      if (!st.doneToday && isRestN(dnum(today()))) h += '<div class="card" style="border:1px solid var(--acc)"><b>😴 Hoy es tu día de descanso</b><div class="mut small" style="margin-top:4px;line-height:1.45">Tus días de entrenamiento: <b style="color:var(--txt)">' + tdaysText() + '</b>. Si quieres, puedes entrenar igual: tu racha no se rompe ni por entrenar ni por descansar.</div></div>';
      if (st.doneToday) {
        h += '<div class="card wcard"><div style="font-size:19px;font-weight:900">Hoy ya entrenaste ✅</div><p class="mut small" style="margin:6px 0 12px">Descansa: los músculos crecen mientras duermes. Si quieres, haz algo suave para tu postura.</p>' +
          '<div class="col"><button class="btn sec" data-a="start" data-v="P">🧍 Postura (2 min)</button><button class="btn sec" data-a="start" data-v="S">🌱 Estirar (6 min)</button></div>' +
          '<div class="mut small" style="margin-top:12px">Siguiente rutina: <b style="color:var(--txt)">' + WORKOUTS[nextId()].name + '</b></div></div>';
      } else if (!id) {
        h += '<div class="card wcard"><div class="row"><div class="big">🛌</div><div><div class="mut small" style="font-weight:800">PLAN · DÍA ' + (tp.i + 1) + '/28</div><div style="font-size:21px;font-weight:900">Descanso activo</div></div></div>' +
          '<p class="mut small" style="margin:10px 0 12px">Hoy toca descansar los músculos. Haz un chequeo de postura de 2 minutos y mantienes tu racha.</p>' +
          '<div class="col"><button class="btn" data-a="start" data-v="P">🧍 Postura (2 min)</button><button class="btn sec" data-a="start" data-v="S">🌱 Estirar</button></div></div>';
      } else {
        var w = rdef(id), steps = build(id), cnt = w.items ? w.items.length : w.rounds ? w.rounds.length : w.slots.length;
        h += '<div class="card wcard"><div class="row"><div class="big">' + w.emoji + '</div><div><div class="mut small" style="font-weight:800">RUTINA DE HOY</div><div style="font-size:21px;font-weight:900">' + w.name + '</div></div></div>' +
          '<div class="row" style="margin:12px 0 4px;flex-wrap:wrap"><span class="chip">⏱ ~' + estMin(steps) + ' min</span><span class="chip">📋 ' + cnt + ' ejercicios</span>' + planTag + (S.settings.nojump ? '<span class="chip">🤫 Sin saltos</span>' : '') + '</div>' +
          '<div class="exl">' + mainList(id).map(function (x) { return '<div class="li"><b>' + x.n + '</b><span>' + x.t + '</span></div>'; }).join('') + '</div>' +
          '<div style="margin-top:14px"><button class="btn" data-a="start" data-v="' + id + '">▶ Empezar</button></div>' +
          '<div class="set" style="border:0;padding:12px 0 0"><div class="sp"><b>🙌 Modo manos libres</b><div class="mut small">La voz cuenta y avanza sola</div></div>' + sw('hands') + '</div></div>';
      }
    } else if (k === 'retos') {
      h += chalPanel();
    } else if (k === 'avance') {
      var lv = st.lvl, a = xpAt(lv), b = xpAt(lv + 1), wc = weekCount(), g = S.settings.goal;
      h += '<div class="card"><div class="row"><div class="lvl">⭐ ' + lv + '</div><div class="sp"><b>' + lvlName(lv) + '</b><div class="mut small">' + S.xp + ' / ' + b + ' XP</div></div></div>' +
        '<div class="xpbar"><i style="width:' + Math.round((S.xp - a) / (b - a) * 100) + '%"></i></div>' +
        '<div class="row" style="margin-top:16px"><b>🎯 Meta semanal</b><div class="sp"></div><b>' + Math.min(wc, g) + '/' + g + ' días</b></div>' +
        '<div class="xpbar"><i style="width:' + Math.min(100, Math.round(wc / g * 100)) + '%"></i></div>' +
        (wc >= g ? '<div class="small" style="margin-top:6px;color:var(--acc);font-weight:800">¡Meta cumplida esta semana! 🎉</div>' : '') + '</div>';
      h += '<div class="card"><div class="row"><div style="font-size:26px">❄️</div><div class="sp"><b>' + c.left + ' congelamiento' + (c.left === 1 ? '' : 's') + ' este mes</b><div class="mut small">Salvan tu racha si faltas un día.</div></div></div></div>';
      h += '<button class="mini" data-a="planopen" style="width:100%;margin-bottom:12px"><span class="e">📅</span><span class="mt"><b>Plan de 4 semanas</b><span>' + (tp ? 'Día ' + (tp.i + 1) + ' de 28' : 'Calendario listo para empezar') + '</span></span><i class="chev">›</i></button>';
      h += '<div class="card tip"><div class="mut small" style="font-weight:800;color:var(--acc)">💡 CONSEJO DEL DÍA</div><p style="margin-top:6px;line-height:1.45">' + TIPS[dnum(today()) % TIPS.length] + '</p></div>';
    } else if (k === 'habitos') {
      h += hbPanel();
    } else {
      h += '<div class="grid2">';
      ORDER.forEach(function (r) { h += mini(r, WORKOUTS[r].emoji, WORKOUTS[r].name, 'Rutina ' + r); });
      h += mini('Q5', '⏱', 'Rápida · 5 min', 'Poco tiempo') + mini('Q10', '⏲', 'Rápida · 10 min', 'Cardio + fuerza') +
        mini('P', '🧍', 'Postura', '2 min · racha') + mini('S', '🌱', 'Estiramientos', '6 min · racha') + '</div>';
      h += '<div class="h2">Clases de boxeo</div><div class="vlist">' + ['CL1', 'CL2', 'CL3', 'CL4', 'CL5'].map(qrow).join('') + '</div>';
      h += '<div class="h2">Cara y cuello</div><div class="vlist">' + ['F1', 'F2', 'F3'].map(qrow).join('') + '</div><button class="btn ghost" style="margin-top:10px" data-a="faceguide">Guía: qué sí funciona y qué no</button>';
      h += '<div class="h2">Mis rutinas</div><div class="grid2">' +
        S.custom.map(function (r) { return mini(r.id, '🛠', esc(r.name), r.slots.length + ' ejercicios'); }).join('') +
        miniRow('data-a="crnew"', '➕', 'Crear rutina', 'Elige ejercicios') + '</div>';
    }
    return h;
  }

  /* ---------- EJERCICIOS ---------- */
  var exQ = '';
  function norm(t) { return String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  var LVL_T = { 1: '🟢 Fácil', 2: '🟡 Medio', 3: '🔴 Difícil' };

  /* ---------- HÁBITOS ---------- */
  var hbView = 'hoy', hbCat = 'Cuerpo';
  function hbInit() {
    if (S.hb) return;
    var hb = { act: ['water', 'protein', 'sun', 'sleep'], custom: [], log: {} };
    Object.keys(S.habits || {}).forEach(function (d) {
      var o = S.habits[d], l = {}; if (o.w) l.water = 1; if (o.p) l.protein = 1; if (o.s) l.sun = 1; hb.log[d] = l;
    });
    S.hb = hb;
  }
  function hbInfo(id) {
    if (HABITS[id]) { var h = HABITS[id]; return { id: id, e: h[0], n: h[1], cat: h[2], why: h[3], how: h[4], sleep: h[5] === 's' }; }
    for (var i = 0; i < S.hb.custom.length; i++) if (S.hb.custom[i].id === id) { var c = S.hb.custom[i]; return { id: id, e: c.e, n: c.n, cat: c.cat || 'Disciplina', why: 'Un hábito creado por ti.', how: 'Hazlo siempre a la misma hora y en el mismo lugar.', custom: true }; }
    return null;
  }
  function hbDone(d, id) {
    if (id === 'sleep') return !!(S.habits[d] && S.habits[d].sl >= 8);
    return !!(S.hb.log[d] && S.hb.log[d][id]);
  }
  function hbActive() { return S.hb.act.filter(function (id) { return hbInfo(id); }); }
  function hbStreak(id) {
    var n = 0, k = dnum(today()); if (!hbDone(today(), id)) k--;
    while (hbDone(nstr(k), id) && n < 1000) { n++; k--; }
    return n;
  }
  function hbBest(id) {
    var best = 0, cur = 0, now = dnum(today()), i;
    for (i = 120; i >= 0; i--) { if (hbDone(nstr(now - i), id)) { cur++; if (cur > best) best = cur; } else cur = 0; }
    return best;
  }
  function hbRate(id, days) { var n = 0, i, now = dnum(today()); for (i = 0; i < days; i++) if (hbDone(nstr(now - i), id)) n++; return Math.round(n / days * 100); }
  function hbDayPct(d) { var a = hbActive(); if (!a.length) return 0; var n = 0; a.forEach(function (id) { if (hbDone(d, id)) n++; }); return n / a.length; }
  function hbTodayDone() { var a = hbActive(), n = 0; a.forEach(function (id) { if (hbDone(today(), id)) n++; }); return n; }
  function hbXP() {
    var a = hbActive(), h = hab();
    if (a.length >= 3 && hbTodayDone() === a.length && !h.xp) { h.xp = 1; var up = addXP(15); toast('✅ ¡Hábitos del día completos! +15 XP' + (up ? ' · ⭐ nivel ' + up : '')); }
  }
  function hbPerfect() { var n = 0, i, now = dnum(today()); for (i = 0; i < 28; i++) { var k = nstr(now - i), a = hbActive(); if (a.length && hbDayPct(k) === 1) n++; } return n; }
  function hbRecommended() {
    var g = S.profile ? S.profile.goal : 'forma', out = HPACKS.filter(function (p) { return p.goals.indexOf(g) >= 0; });
    return out.length ? out : [HPACKS[0]];
  }
  function hbRow(id) {
    var i = hbInfo(id), d = today(), done = hbDone(d, id), st = hbStreak(id);
    if (i.sleep) {
      var hs = (S.habits[d] && S.habits[d].sl) || 0;
      return '<div class="hbr' + (done ? ' on' : '') + '"><button class="hbi" data-a="hbi" data-v="' + id + '"><span class="e">' + i.e + '</span><span class="hbt"><b>' + i.n + '</b><span>' + (st ? '<i class="ic ic-flame"><svg viewBox="0 0 24 24"><path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.2 2-4.2.2 1.200.9 2 1.700 2.200C10.200 8.500 10.500 5.500 12 3z"/></svg></i> ' + st + ' días · ' : '') + 'Mínimo 8 h</span></span></button>' +
        '<button class="stp" data-a="slp" data-v="-1">−</button><b class="hbh">' + (hs ? hs + ' h' : '— h') + '</b><button class="stp" data-a="slp" data-v="1">+</button></div>';
    }
    return '<div class="hbr' + (done ? ' on' : '') + (fx.hab === id ? ' bn' : '') + '"><button class="hbi" data-a="hbi" data-v="' + id + '"><span class="e">' + i.e + '</span><span class="hbt"><b>' + i.n + '</b><span>' + (st ? '🔥 ' + st + (st === 1 ? ' día' : ' días') : i.cat) + '</span></span></button>' +
      '<button class="hbc" data-a="hbt" data-v="' + id + '" aria-label="Marcar"><i class="ck">✓</i></button></div>';
  }
  function hbPanel() {
    var h = '', V = [['hoy', 'Hoy'], ['exp', 'Explorar'], ['disc', 'Disciplina'], ['stat', 'Estadísticas']];
    h += '<div class="chips" style="margin-bottom:12px">' + V.map(function (v) { return '<button class="chip' + (hbView === v[0] ? ' on' : '') + '" data-a="hbv" data-v="' + v[0] + '">' + v[1] + '</button>'; }).join('') + '</div>';
    if (hbView === 'hoy') {
      var a = hbActive(), n = hbTodayDone(), pc = a.length ? n / a.length : 0, C = 2 * Math.PI * 26;
      if (!a.length) {
        h += '<div class="card"><b>Aún no tienes hábitos</b><p class="mut small" style="margin:4px 0 12px;line-height:1.5">Elige una de estas colecciones o explora la lista completa. Empieza con 2 o 3: menos es más.</p>' + hbPackCards(hbRecommended()) + '<button class="btn ghost sm" style="margin-top:8px" data-a="hbv" data-v="exp">Ver todos los hábitos</button></div>';
        return h;
      }
      h += '<div class="card wcard"><div class="row"><div class="hring"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" class="t"/><circle cx="32" cy="32" r="26" class="p" style="stroke-dasharray:' + C.toFixed(1) + ';stroke-dashoffset:' + (C * (1 - pc)).toFixed(1) + '"/></svg><div class="tx"><b>' + n + '/' + a.length + '</b><span>hoy</span></div></div>' +
        '<div class="sp"><b style="font-size:18px">' + (pc === 1 ? '¡Día perfecto!' : pc >= 0.5 ? 'Vas muy bien' : n ? 'Buen comienzo' : 'Empieza con uno pequeño') + '</b><div class="mut small" style="margin-top:3px;line-height:1.4">' + (pc === 1 ? 'Cumpliste todos tus hábitos de hoy. +15 XP' : 'Completa tus hábitos para ganar +15 XP.') + '</div></div></div></div>';
      h += '<div class="hblist">' + a.map(hbRow).join('') + '</div>';
      h += '<div class="row" style="margin-top:12px"><button class="btn sec sm sp" data-a="hbv" data-v="exp">Añadir hábitos</button><button class="btn ghost sm sp" data-a="hbnew">Crear el mío</button></div>';
      var hid = a[dnum(today()) % a.length], inf = hbInfo(hid);
      h += '<div class="card tip" style="margin-top:14px"><div class="mut small" style="font-weight:800;color:var(--acc)">💡 CÓMO LOGRARLO · ' + inf.n.toUpperCase() + '</div><p style="margin-top:6px;line-height:1.45">' + inf.how + '</p></div>';
      h += '<div class="card tip"><div class="mut small" style="font-weight:800;color:var(--acc)">🎯 RETO DE DISCIPLINA DE LA SEMANA</div><p style="margin-top:6px;line-height:1.45">' + DISC_WEEK[Math.floor(dnum(today()) / 7) % DISC_WEEK.length] + '</p></div>';
    } else if (hbView === 'exp') {
      var rec = hbRecommended();
      h += '<div class="h2">Recomendado para ti</div>' + hbPackCards(rec);
      h += '<div class="h2">Todas las colecciones</div>' + hbPackCards(HPACKS.filter(function (p) { return rec.indexOf(p) < 0; }));
      h += '<div class="h2">Biblioteca de hábitos</div><div class="chips" style="margin-bottom:10px">' + HCATS.map(function (c) { return '<button class="chip' + (hbCat === c ? ' on' : '') + '" data-a="hbcat" data-v="' + c + '">' + c + '</button>'; }).join('') + '</div>';
      h += Object.keys(HABITS).filter(function (id) { return HABITS[id][2] === hbCat; }).map(function (id) {
        var i = hbInfo(id), on = S.hb.act.indexOf(id) >= 0;
        return '<div class="hbx"><button class="hbi" data-a="hbi" data-v="' + id + '"><span class="e">' + i.e + '</span><span class="hbt"><b>' + i.n + '</b><span>' + i.why + '</span></span></button><button class="hba' + (on ? ' on' : '') + '" data-a="' + (on ? 'hbrm' : 'hbadd') + '" data-v="' + id + '" aria-label="' + (on ? 'Quitar' : 'Añadir') + '">' + (on ? '✓' : '+') + '</button></div>';
      }).join('');
      h += '<button class="btn ghost" style="margin-top:12px" data-a="hbnew">Crear un hábito propio</button>';
    } else if (hbView === 'disc') {
      h += '<div class="card wcard"><div class="mut small" style="font-weight:800">RETO DE LA SEMANA</div><div style="font-size:18px;font-weight:900;line-height:1.3;margin-top:6px">' + DISC_WEEK[Math.floor(dnum(today()) / 7) % DISC_WEEK.length] + '</div></div>';
      h += '<p class="mut small" style="margin:0 2px 10px;line-height:1.5">La disciplina se entrena como un músculo. Estas ideas funcionan de verdad:</p>';
      h += DISC.map(function (d) { return '<div class="card tipc" style="margin-bottom:10px"><div class="tipe">' + d[0] + '</div><div><b>' + d[1] + '</b><p class="mut small" style="margin:4px 0 8px;line-height:1.45">' + d[2] + '</p><div class="chip">Hazlo hoy: ' + d[3] + '</div></div></div>'; }).join('');
    } else {
      var a2 = hbActive(), now = dnum(today()), cells = '', i;
      if (!a2.length) return h + '<p class="mut">Añade hábitos para ver tus estadísticas.</p>';
      for (i = 27; i >= 0; i--) { var k = nstr(now - i), p = hbDayPct(k); cells += '<div class="hmc l' + (p === 0 ? 0 : p < 0.5 ? 1 : p < 1 ? 2 : 3) + (i === 0 ? ' td' : '') + '" title="' + k + '"></div>'; }
      var r7 = 0, r28 = 0; for (i = 0; i < 7; i++) r7 += hbDayPct(nstr(now - i)); for (i = 0; i < 28; i++) r28 += hbDayPct(nstr(now - i));
      h += '<div class="sumgrid"><div><b>' + hbPerfect() + '</b><span>Días perfectos (28 d)</span></div><div><b>' + Math.round(r7 / 7 * 100) + '%</b><span>Últimos 7 días</span></div><div><b>' + Math.round(r28 / 28 * 100) + '%</b><span>Últimos 28 días</span></div></div>';
      h += '<div class="h2">Últimos 28 días</div><div class="card"><div class="hmap">' + cells + '</div><div class="mut small" style="margin-top:10px">Más intenso = más hábitos cumplidos ese día.</div></div>';
      h += '<div class="h2">Por hábito</div><div class="card">' + a2.map(function (id) { var inf = hbInfo(id); return '<div class="li"><b>' + inf.e + ' ' + inf.n + '</b><span>racha ' + hbStreak(id) + ' · mejor ' + hbBest(id) + ' · ' + hbRate(id, 28) + '%</span></div>'; }).join('') + '</div>';
      var worst = a2.slice().sort(function (x, y) { return hbRate(x, 14) - hbRate(y, 14); })[0], wi = hbInfo(worst);
      h += '<div class="card tip"><div class="mut small" style="font-weight:800;color:var(--acc)">💡 RECOMENDACIÓN</div><p style="margin-top:6px;line-height:1.45">Tu hábito más difícil últimamente es <b>' + wi.n + '</b>. Hazlo más pequeño y ligado a algo que ya haces: ' + wi.how + '</p></div>';
    }
    return h;
  }
  function hbPackCards(list) {
    return list.map(function (p) {
      var have = p.ids.filter(function (id) { return S.hb.act.indexOf(id) >= 0; }).length, all = have === p.ids.length;
      return '<div class="card chc" style="--cc:74,168,255"><div class="row"><div class="chi">' + p.e + '</div><div class="sp"><b>' + p.n + '</b><div class="mut small" style="margin-top:2px">' + p.d + '</div></div></div><div class="chips" style="margin-top:10px">' + p.ids.map(function (id) { var i = HABITS[id]; return '<span class="chip">' + i[0] + ' ' + i[1] + '</span>'; }).join('') + '</div>' +
        '<button class="btn sm' + (all ? ' sec' : '') + '" style="margin-top:12px" data-a="hbpack" data-v="' + p.id + '">' + (all ? '✓ Ya los tienes' : 'Añadir colección') + '</button></div>';
    }).join('');
  }
  function hbSheet(id) {
    var i = hbInfo(id); if (!i) return;
    var on = S.hb.act.indexOf(id) >= 0, now = dnum(today()), dots = '', k;
    for (k = 13; k >= 0; k--) dots += '<span class="hbd' + (hbDone(nstr(now - k), id) ? ' on' : '') + '"></span>';
    sheet('<div class="rhead"><div class="rbig">' + i.e + '</div><div><div class="title" style="font-size:21px">' + i.n + '</div><div class="mut small">' + i.cat + '</div></div></div>' +
      '<div class="sumgrid" style="margin:12px 0"><div><b>' + hbStreak(id) + '</b><span>Racha</span></div><div><b>' + hbBest(id) + '</b><span>Mejor</span></div><div><b>' + hbRate(id, 28) + '%</b><span>Últimos 28 d</span></div></div>' +
      '<div class="hbdots">' + dots + '</div><div class="mut small" style="margin:4px 0 10px">Últimos 14 días</div>' +
      '<div class="h2">Por qué importa</div><p style="line-height:1.5;margin:0 0 10px">' + i.why + '</p><div class="h2">Cómo empezar</div><p style="line-height:1.5;margin:0 0 14px">' + i.how + '</p>' +
      '<div class="note">Truco: ' + (i.cat === 'Disciplina' ? 'cúmplelo aunque sea en versión mínima.' : 'ponle una hora y un lugar fijos.') + '</div>' +
      (on ? '<button class="btn ghost" style="margin-top:12px" data-a="hbrm" data-v="' + id + '">Quitar de mis hábitos</button>' : '<button class="btn" style="margin-top:12px" data-a="hbadd" data-v="' + id + '">Añadir a mis hábitos</button>'));
  }
  var HB_ICONS = ['🎯', '💪', '📖', '🧠', '💧', '🥩', '🧘', '🌱', '⚡', '🔥'];
  function hbNewSheet() {
    sheet('<div class="title">Crear hábito</div><label>Nombre</label><input type="text" id="hbn" maxlength="34" placeholder="Ej. Practicar guitarra 15 min"><label>Ícono</label><div class="chips" id="hbico" style="flex-wrap:wrap">' +
      HB_ICONS.map(function (e, i) { return '<button class="chip hic' + (i === 0 ? ' on' : '') + '" data-a="hbico" data-v="' + i + '">' + e + '</button>'; }).join('') + '</div><label>Categoría</label><div class="chips" style="flex-wrap:wrap">' +
      HCATS.map(function (c, i) { return '<button class="chip hcc' + (i === 3 ? ' on' : '') + '" data-a="hbcc" data-v="' + c + '">' + c + '</button>'; }).join('') + '</div><button class="btn" style="margin-top:16px" data-a="hbsave">Guardar</button>');
    hbNewSheet.ico = 0; hbNewSheet.cat = 'Disciplina';
  }

  /* ---------- retos de 30 días ---------- */
  var CHAL_ORDER = ['plank', 'push', 'squat', 'abs', 'box', 'face', 'grow'];
  window.CHAL_N = function () { return S && S.chalDone ? S.chalDone.length : 0; };
  function chalNext() { var c = S.chal; for (var d = 1; d <= 30; d++) if (!c.done[d]) return d; return 31; }
  function chalCount() { var n = 0; for (var d = 1; d <= 30; d++) if (S.chal.done[d]) n++; return n; }
  function chalFinish(id) {
    var m = /^CH:([a-z]+):(\d+)$/.exec(id), c = S.chal; if (!m || !c || c.id !== m[1]) return { xp: 0, msg: '' };
    var d = +m[2], first = !c.done[d], xp = 0, msg = '';
    if (first) { c.done[d] = today(); c.last = today(); xp = 25; msg = 'Reto · Día ' + d + ' de 30 completado (' + chalCount() + '/30)'; }
    else msg = 'Día ' + d + ' repetido';
    if (chalCount() >= 30 || (d === 30 && chalCount() >= 28)) {
      S.chalDone.push({ id: c.id, date: today() }); xp += 150; msg = '¡Reto de 30 días completado! ' + CHALLENGES[c.id].n + ' · +150 XP'; S.chal = null;
    }
    return { xp: xp, msg: msg };
  }
  function chalPanel() {
    var h = '', c = S.chal;
    if (!c) {
      h += '<p class="mut small" style="margin:0 2px 12px;line-height:1.5">Un reto, un objetivo: 30 días con una rutina corta cada día. Cada séptimo día es de descanso activo y el último día es la prueba final.</p>';
      h += CHAL_ORDER.map(function (k) {
        var C = CHALLENGES[k], won = S.chalDone.filter(function (x) { return x.id === k; }).length;
        return '<div class="card chc" style="--cc:' + C.c + '"><div class="row"><div class="chi">' + C.e + '</div><div class="sp"><b>' + C.n + '</b>' + (won ? ' <span class="tag">×' + won + ' ✓</span>' : '') + '<div class="mut small" style="margin-top:2px">' + C.d + '</div></div></div>' +
          '<div class="row" style="margin-top:10px"><span class="chip">🎯 ' + C.meta + '</span></div><button class="btn sm" style="margin-top:12px" data-a="chalstart" data-v="' + k + '">Empezar reto</button></div>';
      }).join('');
      return h;
    }
    var C = CHALLENGES[c.id], n = chalCount(), nx = chalNext(), id = 'CH:' + c.id + ':' + Math.min(nx, 30), def = chalDef(id), today1 = c.last === today();
    h += '<div class="card wcard chc" style="--cc:' + C.c + '"><div class="row"><div class="chi">' + C.e + '</div><div class="sp"><div class="mut small" style="font-weight:800">RETO DE 30 DÍAS</div><div style="font-size:20px;font-weight:900">' + C.n + '</div></div><div style="text-align:right"><b style="font-size:24px">' + n + '</b><span class="mut small">/30</span></div></div>' +
      '<div class="xpbar" style="margin-top:12px"><i style="width:' + Math.round(n / 30 * 100) + '%"></i></div></div>';
    h += '<div class="card"><div class="mut small" style="font-weight:800">' + (today1 ? 'HOY YA HICISTE TU DÍA · MAÑANA TOCA' : 'TOCA HOY') + '</div><div style="font-size:19px;font-weight:900;margin:2px 0 4px">' + def.name + '</div><div class="mut small" style="margin-bottom:12px">' + def.desc + '</div>' +
      '<div class="exl">' + mainList(id).slice(0, 6).map(function (x) { return '<div class="li"><b>' + x.n + '</b><span>' + x.t + '</span></div>'; }).join('') + (def.rounds.length > 6 ? '<div class="li"><b class="mut">+' + (def.rounds.length - 6) + ' más</b><span></span></div>' : '') + '</div>' +
      '<button class="btn" style="margin-top:14px" data-a="start" data-v="' + id + '">' + (today1 ? 'Adelantar el día ' + nx : 'Empezar día ' + nx) + '</button>' + (today1 ? '<p class="mut small" style="margin:8px 0 0;text-align:center">Mañana te toca el día ' + nx + '</p>' : '') + '</div>';
    var cells = '';
    for (var d = 1; d <= 30; d++) {
      var dn = !!c.done[d], rest = d % 7 === 0 && d < 30, cur = d === nx;
      cells += '<button class="chd' + (dn ? ' done' : '') + (cur ? ' cur' : '') + (rest ? ' rest' : '') + '" ' + (dn || cur ? 'data-a="prev" data-v="CH:' + c.id + ':' + d + '"' : 'disabled') + '>' + (dn ? '<i class="ic ic-check"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></i>' : d === 30 ? '<i class="ic ic-trophy"><svg viewBox="0 0 24 24"><path d="M8 4h8v5a4 4 0 0 1-8 0zM12 13v4M8.5 20.5h7"/></svg></i>' : d) + '</button>';
    }
    h += '<div class="h2">Tu calendario</div><div class="chgrid">' + cells + '</div><p class="mut small" style="margin:8px 2px 0">Los días rayados son de descanso activo. Si fallas un día, no pasa nada: sigues donde quedaste.</p>';
    h += '<button class="btn ghost" style="margin-top:16px" data-a="chalquit">Abandonar este reto</button>';
    return h;
  }
  function faceBanner() {
    return '<div class="card tipc"><div class="tipe">🧖</div><div><b>Ejercicios de cara y cuello</b><p class="mut small" style="margin:4px 0 8px;line-height:1.45">Dan tono a mejillas, mandíbula y cuello. Ojo: no se puede quemar grasa solo de la cara.</p><div class="row"><button class="btn sm sp" data-a="facerout">Rutinas de cara</button><button class="btn sec sm sp" data-a="faceguide">Guía y mitos</button></div></div></div>';
  }
  function qrow(id) {
    var d = QUICK[id], st = build(id);
    return miniRow('data-a="prev" data-v="' + id + '"', d.emoji, d.name, (d.level ? d.level + ' · ' : '') + '≈' + estMin(st) + ' min · ' + d.rounds.length + ' rounds');
  }
  function sheetClasses() { sheet('<div class="title">🥊 Clases de boxeo</div><p class="mut small" style="margin:4px 0 12px">Rounds guiados con calentamiento y estiramiento. No necesitas costal ni guantes.</p><div class="vlist">' + ['CL1', 'CL2', 'CL3', 'CL4', 'CL5'].map(qrow).join('') + '</div><div class="note">Calienta siempre y mantén la guardia alta. Si tienes lesión de muñeca, hombro o cuello, consulta antes a un médico.</div>'); }
  function sheetFaceRoutines() { sheet('<div class="title">🧖 Rutinas de cara</div><p class="mut small" style="margin:4px 0 12px">Hazlas frente al espejo, con la cara limpia y sin forzar. Con constancia: 5–6 días por semana.</p><div class="vlist">' + ['F1', 'F2', 'F3'].map(qrow).join('') + '</div><button class="btn ghost" style="margin-top:12px" data-a="faceguide">Guía: qué sí funciona y qué no</button>'); }
  function sheetFaceGuide() {
    sheet('<div class="title">🧖 Guía de la cara</div><p class="mut small" style="margin:4px 0 12px">Lo que sí funciona para verte con la cara más definida, sin mitos.</p>' +
      FACE_FACTS.map(function (f) { return '<div class="card tipc" style="margin-bottom:10px"><div class="tipe">' + (window.icon ? window.icon(f[0]) : '') + '</div><div><b>' + f[1] + '</b><p class="mut small" style="margin:4px 0 0;line-height:1.45">' + f[2] + '</p></div></div>'; }).join('') +
      '<button class="btn" data-a="facerout">Ver rutinas de cara</button>');
  }
  function exV() {
    return '<div class="title">Ejercicios</div><p class="mut small" style="margin:4px 0 10px">' + Object.keys(EX).length + ' ejercicios con tutorial animado. Desliza para cambiar de categoría.</p>' +
      '<input type="search" id="exq" data-set="exq" placeholder="🔍 Buscar ejercicio…" value="' + esc(exQ) + '" autocomplete="off">' +
      segTabs('ex', PKEYS.ex.map(function (c) { return [c, c]; })) + '<div class="pnl" id="pnl" data-g="ex">' + exPanel(pst.ex) + '</div>';
  }
  var CATC = { 'Piernas': '74,168,255', 'Pecho y brazos': '255,111,168', 'Core': '255,162,61', 'Espalda': '47,207,138', 'Cardio': '255,93,108', 'Crecer': '163,230,53', 'Movilidad': '167,139,250', 'Boxeo': '255,93,108', 'Cara': '255,190,120' };
  var FTC = { des: '255,190,80', alm: '255,120,90', cen: '140,120,255', snk: '120,220,150', bat: '90,200,255' };
  function exCard(k) {
    var e = EX[k];
    return '<button class="exc" style="--cc:' + (CATC[e.cat] || '74,168,255') + '" data-a="ex" data-v="' + k + '"><div class="fig"><svg data-fig="' + k + '"></svg></div><b>' + e.n + '</b><small>' + (e.type === 'time' ? '⏱ Tiempo' : '🔁 Reps') + ' · ' + (LVL_T[e.lv] || '') + (e.grow ? ' · 🌱' : '') + '</small></button>';
  }
  function exPanel(cat) {
    var h = '', n = 0, q = norm(exQ.trim());
    if (q) {
      h = '<div class="exg">';
      Object.keys(EX).forEach(function (k) { var e = EX[k]; if (norm(e.n).indexOf(q) >= 0 || norm(e.m).indexOf(q) >= 0 || norm(e.cat).indexOf(q) >= 0) { h += exCard(k); n++; } });
      return n ? h + '</div>' : '<p class="mut" style="text-align:center;margin-top:30px">No encontré ejercicios con “' + esc(exQ) + '”.</p>';
    }
    var intro = '';
    if (cat === 'Cara') intro = faceBanner();
    if (cat === 'Boxeo') intro = '<div class="card tipc"><div class="tipe">🥊</div><div><b>Clases de boxeo</b><p class="mut small" style="margin:4px 0 8px;line-height:1.45">Aprende cada golpe aquí y practica en clases guiadas por rounds.</p><button class="btn sm" data-a="boxclasses">Ver las clases</button></div></div>';
    h = '<div class="exg">';
    Object.keys(EX).forEach(function (k) { if (EX[k].cat === cat) { h += exCard(k); n++; } });
    return intro + '<div class="mut small" style="margin:0 2px 10px">' + n + ' ejercicios en esta categoría</div>' + h + '</div>';
  }

  var cal_sum = '';
  function calHTML() {
    var base = new Date(); base.setDate(1); base.setMonth(base.getMonth() + calOff);
    var y = base.getFullYear(), m = base.getMonth(), first = (new Date(y, m, 1).getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate(), i, c = '';
    DAYS.forEach(function (d) { c += '<div class="h">' + d + '</div>'; });
    for (i = 0; i < first; i++) c += '<div></div>';
    var mdone = 0, mbest = 0, mrun = 0;
    function isDone(dd) { var q = S.days[dd]; return !!(q && (q.w > 0 || q.freeze)); }
    for (i = 1; i <= n; i++) {
      var k = y + '-' + pad(m + 1) + '-' + pad(i), rr = S.days[k], dn = !!(rr && rr.w > 0), on = isDone(k), col = (first + i - 1) % 7, ky = new Date(y, m, i - 1), kn = new Date(y, m, i + 1);
      var pv = on && col > 0 && i > 1 && isDone(y + '-' + pad(m + 1) + '-' + pad(i - 1)), nx = on && col < 6 && i < n && isDone(y + '-' + pad(m + 1) + '-' + pad(i + 1));
      if (dn) { mdone++; mrun++; if (mrun > mbest) mbest = mrun; } else if (!on) mrun = 0;
      c += '<div class="d' + (dn ? ' done' : rr && rr.freeze ? ' freeze' : '') + (pv ? ' rl' : '') + (nx ? ' rr' : '') + (k === today() ? ' today' : '') + '">' + i + '</div>';
    }
    cal_sum = mdone + ' día' + (mdone === 1 ? '' : 's') + ' entrenado' + (mdone === 1 ? '' : 's') + ' este mes' + (mbest > 1 ? ' · mejor racha del mes: ' + mbest : '');
    return '<div class="row" style="margin-bottom:10px"><button class="btn sec sm" data-a="calp">‹</button><div class="sp" style="text-align:center;font-weight:800">' + MONTHS[m] + ' ' + y + '</div><button class="btn sec sm" data-a="caln">›</button></div><div class="cal">' + c + '</div><p class="mut small" style="text-align:center;margin:10px 0 0;font-weight:700">' + cal_sum + '</p>';
  }

  function lineChart(pts) {
    var W = 300, H = 120, vs = pts.map(function (p) { return p.v; }), mn = Math.min.apply(0, vs), mx = Math.max.apply(0, vs), pd = Math.max(1, (mx - mn) * 0.1);
    mn -= pd; mx += pd;
    var xy = pts.map(function (p, i) { return [14 + i * (W - 28) / (pts.length - 1), H - 22 - (p.v - mn) / (mx - mn) * (H - 44)]; });
    return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '"><polyline fill="none" style="stroke:var(--acc)" stroke-width="3" stroke-linejoin="round" points="' + xy.map(function (a) { return a[0].toFixed(1) + ',' + a[1].toFixed(1); }).join(' ') + '"/>' +
      xy.map(function (a, i) { return '<circle cx="' + a[0].toFixed(1) + '" cy="' + a[1].toFixed(1) + '" r="4" style="fill:var(--acc)"/><text x="' + a[0].toFixed(1) + '" y="' + (a[1] - 8).toFixed(1) + '" style="fill:var(--mut)" font-size="9" text-anchor="middle">' + pts[i].v + '</text>'; }).join('') + '</svg>';
  }
  function chartHTML() {
    var pts = S.meas.filter(function (x) { return x.h; }).slice(-12).map(function (x) { return { v: x.h }; });
    if (pts.length < 2) return '<p class="mut small" style="margin-top:10px">Guarda al menos dos medidas para ver tu gráfica de estatura.</p>';
    return lineChart(pts);
  }
  var progEx = null;
  function evoHTML() {
    var ks = Object.keys(S.exh).filter(function (k) { return EX[k] && S.exh[k].length; });
    if (!ks.length) return '<p class="mut small">Cuando completes entrenamientos verás aquí cómo suben tus repeticiones.</p>';
    if (!progEx || ks.indexOf(progEx) < 0) progEx = ks[0];
    var arr = S.exh[progEx].slice(-12);
    return '<div class="chips" style="margin-top:0">' + ks.map(function (k) { return '<button class="chip' + (k === progEx ? ' on' : '') + '" data-a="evx" data-v="' + k + '">' + EX[k].n + '</button>'; }).join('') + '</div>' +
      (arr.length > 1 ? lineChart(arr.map(function (x) { return { v: x.v }; })) + '<div class="mut small" style="text-align:center">' + (EX[progEx].type === 'time' ? 'segundos' : 'repeticiones') + ' por sesión</div>' : '<p class="mut small">Haz este ejercicio otra vez para ver la gráfica. Último: ' + targetTxt(progEx, arr[0].v) + '</p>');
  }
  function sleepHTML() {
    var out = [], i, any = false, now = dnum(today());
    for (i = 13; i >= 0; i--) { var k = nstr(now - i), v = (S.habits[k] && S.habits[k].sl) || 0; if (v) any = true; out.push({ v: v, l: k.slice(8) }); }
    if (!any) return '<p class="mut small">Apunta cuántas horas duermes en Inicio → Hábitos. Dormir 8–10 horas ayuda a crecer.</p>';
    return '<div class="rbar">' + out.map(function (o) { return '<div' + (o.v >= 8 ? ' class="cur"' : '') + '>' + (o.v || '') + '<i style="height:' + Math.round(o.v / 12 * 78) + 'px;' + (o.v && o.v < 8 ? 'opacity:.5' : '') + '"></i>' + o.l + '</div>'; }).join('') + '</div><div class="mut small" style="text-align:center;margin-top:4px">Horas de sueño (borde = 8 h o más)</div>';
  }

  function weeklyHTML() {
    var now = new Date(), wd = (now.getDay() + 6) % 7, mon = new Date(now.getFullYear(), now.getMonth(), now.getDate() - wd), out = [], i, mx = 1;
    for (i = 7; i >= 0; i--) {
      var a = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() - i * 7), n = 0, k;
      for (k = 0; k < 7; k++) { var d = new Date(a.getFullYear(), a.getMonth(), a.getDate() + k); var r = S.days[dstr(d)]; if (r && r.w > 0) n += r.w; }
      out.push({ n: n, l: pad(a.getDate()) + '/' + pad(a.getMonth() + 1), cur: i === 0 }); if (n > mx) mx = n;
    }
    return '<div class="rbar">' + out.map(function (o) { return '<div' + (o.cur ? ' class="cur"' : '') + '>' + (o.n || '') + '<i style="height:' + Math.round(o.n / mx * 78) + 'px"></i>' + o.l + '</div>'; }).join('') + '</div>';
  }
  function recsHTML() {
    var ks = Object.keys(S.recs).filter(function (k) { return EX[k]; }).sort(function (a, b) { return a < b ? -1 : 1; });
    if (!ks.length) return '<p class="mut small">Aún no hay récords. ¡Completa tu primer entrenamiento!</p>';
    return ks.map(function (k) { return '<div class="li" style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--bd)"><b style="font-size:14px">' + EX[k].n + '</b><span class="mut small">🏅 ' + targetTxt(k, S.recs[k]) + '</span></div>'; }).join('');
  }
  function notesHTML() {
    var ks = Object.keys(S.days).filter(function (k) { return S.days[k].note; }).sort().reverse().slice(0, 5);
    if (!ks.length) return '';
    return '<div class="h2">Mis notas</div><div class="card">' + ks.map(function (k) { return '<div style="padding:8px 0;border-bottom:1px solid var(--bd)"><div class="mut small" style="font-weight:800">' + k + '</div><div style="font-size:14px;margin-top:2px">' + esc(S.days[k].note) + '</div></div>'; }).join('') + '</div>';
  }
  /* ---------- PROGRESO ---------- */
  function progV() {
    return '<div class="title">Tu progreso</div>' + segTabs('prog', [['resumen', '📊 Resumen'], ['calendario', '📅 Calendario'], ['medidas', '📏 Medidas'], ['nivel', '💪 Nivel'], ['logros', '🏆 Logros']]) +
      '<div class="pnl" id="pnl" data-g="prog">' + progPanel(pst.prog) + '</div>';
  }
  function progPanel(k) {
    var st = stats(), h = '';
    if (k === 'resumen') {
      h += '<div class="stats">' +
        '<div class="stat"><b>🔥 ' + st.cur + '</b><span>Racha actual</span></div><div class="stat"><b>🏆 ' + st.best + '</b><span>Mejor racha</span></div>' +
        '<div class="stat"><b>' + st.total + '</b><span>Entrenamientos</span></div><div class="stat"><b>' + st.mins + '</b><span>Minutos activos</span></div></div>';
      h += '<div class="h2">Entrenamientos por semana</div><div class="card">' + weeklyHTML() + '</div>';
      h += '<div class="h2">Mi evolución</div><div class="card">' + evoHTML() + '</div>';
    } else if (k === 'calendario') {
      h += '<div class="card">' + calHTML() + '</div>';
      h += '<div class="h2">Mi sueño</div><div class="card">' + sleepHTML() + '</div>';
      h += notesHTML();
    } else if (k === 'medidas') {
      h += '<div class="card"><div class="row"><div class="sp"><label style="margin-top:0">Estatura (cm)</label><input type="number" id="mh" inputmode="decimal" placeholder="170"></div><div class="sp"><label style="margin-top:0">Peso (kg)</label><input type="number" id="mw" inputmode="decimal" placeholder="60"></div></div>' +
        '<button class="btn sec" style="margin-top:12px" data-a="meas">Guardar medida</button>' + chartHTML();
      var last = S.meas.slice(-3).reverse();
      if (last.length) h += '<div class="exl" style="margin-top:10px">' + last.map(function (m) { return '<div class="li"><b>' + m.d + '</b><span>' + (m.h ? m.h + ' cm ' : '') + (m.w ? m.w + ' kg' : '') + '</span></div>'; }).join('') + '</div>';
      h += '<div class="note">💡 Mide siempre a la misma hora (mejor por la mañana). La estatura depende mucho de la genética: entrenar, dormir bien, comer proteína y mantener buena postura te ayudan a alcanzar tu máximo.</div></div>';
    } else if (k === 'logros') {
      h += streakBadgeCard(st) + '<div class="badges" style="margin-top:12px">' + BADGES.map(function (b) { var ok = b.f(st); return '<div class="badge' + (ok ? '' : ' lock') + '"><span class="e">' + b.e + '</span>' + b.n + '</div>'; }).join('') + '</div>';
    } else {
      h += '<div class="card"><b>🏅 Mis récords</b><div style="margin-top:8px">' + recsHTML() + '</div></div>';
      h += '<div class="h2">Nivel de tus ejercicios</div><div class="card">' + Object.keys(CHAINS).map(function (c) {
        var cc = S.chains[c], v = CHAINS[c][cc.i], e = EX[v.ex];
        return '<div class="li" style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--bd)"><b style="font-size:14px">' + e.n + '</b><span class="mut small">' + targetTxt(v.ex, cc.v) + (CHAINS[c].length > 1 ? ' · nivel ' + (cc.i + 1) + '/' + CHAINS[c].length : '') + '</span></div>';
      }).join('') + '<p class="mut small" style="margin-top:10px">Sube sola cuando terminas tus rutinas.</p></div>';
    }
    return h;
  }

  function seg(key, opts, cur) {
    return '<div class="seg">' + opts.map(function (o) { return '<button class="' + (String(cur) === String(o[0]) ? 'on' : '') + '" data-a="opt" data-v="' + key + ':' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>';
  }
  function setTDays() { var t = tdArr(); if (t) S.settings.goal = t.length; save(); syncReminder(); }
  function nativeOk(fn) { try { return !!(AND() && AND()[fn]); } catch (e) { return false; } }
  function statsCard() {
    if (!CLOUD_URL) return '';
    return '<div class="card"><div class="set" style="border:0;padding:0"><div class="sp"><b>📊 Estadísticas anónimas</b><div class="mut small" style="line-height:1.45;margin-top:4px">Ayudan a mejorar la app. Se envía un código aleatorio, la versión, tu nivel, racha y nº de entrenamientos. Nunca tu nombre, medidas ni notas. Al apagarlo se borra lo enviado.</div></div>' + sw('stats') + '</div></div>';
  }
  function widgetCard() {
    var ok = nativeOk('pinWidget2');
    var W = [['streak', '🔥', 'Racha', 'Fondo negro, llama y tu racha en grande'], ['week', '📅', 'Mi semana', 'Los 7 días y tu meta semanal'], ['today', '🏋️', 'Entrenar hoy', 'Tu rutina y un botón para empezar'],
      ['goal', '🎯', 'Meta semanal', 'Anillo con tus entrenos de la semana'], ['level', '⭐', 'Nivel y XP', 'Tu nivel y lo que falta para el siguiente'], ['habits', '✅', 'Hábitos de hoy', 'Anillo y lista de tus hábitos'],
      ['month', '🗓', 'Calendario', 'Los días que entrenaste este mes'], ['challenge', '🏆', 'Reto de 30 días', 'Tu avance en el reto activo']];
    return '<div class="card"><b>🧩 Widgets</b><p class="mut small" style="margin:6px 0 4px;line-height:1.5">Ponlos en la pantalla de inicio o búscalos en el apartado de widgets de tu teléfono: mantén pulsado un espacio vacío → Widgets → Crece Fit.</p>' +
      (ok ? W.map(function (w) { return '<div class="set"><div class="sp"><b>' + w[1] + ' ' + w[2] + '</b><div class="mut small">' + w[3] + '</div></div><button class="btn sec sm" style="width:auto;padding:10px 14px" data-a="pinw" data-v="' + w[0] + '">Añadir</button></div>'; }).join('') : '<p class="mut small" style="margin:8px 0 0">Necesitan la última versión del APK.</p>') + '</div>';
  }
  function sw(name) { return '<div class="sw' + (S.settings[name] ? ' on' : '') + '" data-a="tog" data-v="' + name + '"></div>'; }
  /* ---------- AJUSTES: menú con secciones ---------- */
  function setV() { return setSec ? setSection(setSec) : setMenu(); }
  var THEMES = [['black', '#2a2d36', 'Negro'], ['blue', '#4aa8ff', 'Azul'], ['cyan', '#22d3ee', 'Cian'], ['teal', '#2dd4bf', 'Turquesa'], ['green', '#2fcf8a', 'Verde'], ['lime', '#a3e635', 'Lima'], ['yellow', '#facc15', 'Amarillo'], ['gold', '#f5b942', 'Dorado'], ['orange', '#ffa23d', 'Naranja'], ['red', '#ff5d6c', 'Rojo'], ['pink', '#ff6fa8', 'Rosa'], ['magenta', '#e879f9', 'Magenta'], ['purple', '#a78bfa', 'Morado'], ['indigo', '#818cf8', 'Índigo'], ['mint', '#6ee7b7', 'Menta']],
    THEME_N = (function () { var o = {}; THEMES.forEach(function (t) { o[t[0]] = t[2]; }); return o; })(), MODE_N = { dark: 'Oscuro', light: 'Claro', auto: 'Automático' };
  function setMenu() {
    var s = S.settings, c = cloudCfg();
    var rows = [
      ['prof', '🎯', 'Mi objetivo y nivel', S.profile ? GOALS[S.profile.goal].n + ' · ' + LEVELS[S.profile.level].n : 'Elige tu objetivo'],
      ['train', '🏋️', 'Entrenamiento', 'Meta ' + s.goal + ' días · descanso ' + s.rest + ' s'],
      ['look', '🎨', 'Apariencia', (THEME_N[s.theme] || '') + ' · ' + (MODE_N[s.mode] || '')],
      ['sound', '🔔', 'Sonido y avisos', (s.sound ? 'Sonido' : 'Sin sonido') + (s.voice ? ' · voz' : '') + (s.rem ? ' · recordatorio ' + pad(remTime().h) + ':' + pad(remTime().m) : '')],
      ['cloud', '☁️', 'Nube y copia de seguridad', !CLOUD_URL ? 'Copia manual' : (c.code ? 'Copia en la nube activa' : 'Sin activar')],
      ['upd', '🔄', 'Actualizaciones', 'Contenido v' + (window.APP_VERSION || '?') + ' · APK v' + apkName()]
    ];
    if (CLOUD_URL) rows.push(['priv', '📊', 'Privacidad y estadísticas', s.stats === true ? 'Estadísticas anónimas activadas' : 'Estadísticas apagadas']);
    rows.push(['about', '🌱', 'Acerca de crecer', 'Cómo te ayuda la app']);
    return '<div class="title">Ajustes</div><div class="vlist" style="margin-top:14px">' + rows.map(function (r) { return miniRow('data-a="sec" data-v="' + r[0] + '"', r[1], r[2], r[3]); }).join('') + '</div>' +
      '<button class="btn warn" style="margin-top:22px" data-a="reset">Borrar todos mis datos</button><p class="mut small" style="text-align:center;margin-top:14px">Crece Fit</p>';
  }
  function setSection(k) {
    var s = S.settings, T = { prof: 'Mi objetivo', train: 'Entrenamiento', look: 'Apariencia', sound: 'Sonido y avisos', cloud: 'Nube y copia', upd: 'Actualizaciones', priv: 'Privacidad', about: 'Acerca de crecer' };
    var h = '<button class="back" data-a="secback">‹ Ajustes</button><div class="title">' + T[k] + '</div><div style="margin-top:14px"></div>';
    if (k === 'prof') {
      var pp = S.profile;
      h += '<div class="card"><div style="font-size:20px;font-weight:900">' + (pp ? GOALS[pp.goal].e + ' ' + GOALS[pp.goal].n : 'Sin objetivo') + '</div><div class="mut" style="margin-top:4px">' + (pp ? LEVELS[pp.level].e + ' ' + LEVELS[pp.level].n : '') + '</div></div><button class="btn" data-a="profopen">Cambiar objetivo o nivel</button>' + (pp ? '<div class="mut small" style="margin:14px 0 6px;font-weight:800">TUS 4 RUTINAS</div>' + ORDER.map(function (r) { return '<div class="card"><b>' + WORKOUTS[r].emoji + ' ' + WORKOUTS[r].name + '</b><div class="mut small" style="margin-top:4px">' + WORKOUTS[r].slots.map(function (sl) { return EX[curVar(sl[0]).ex].n; }).join(' · ') + '</div></div>'; }).join('') : '');
    } else if (k === 'train') {
      h += '<div class="card"><label style="margin-top:0">Tu nombre</label><input type="text" id="nm" data-set="name" value="' + esc(S.name) + '" placeholder="Opcional" maxlength="20">' +
        '<label>Descanso entre series: <b id="rv" style="color:var(--acc)">' + s.rest + ' s</b></label><input type="range" min="15" max="90" step="5" value="' + s.rest + '" data-set="rest"></div>' +
        '<div class="card"><label style="margin-top:0">Días de entrenamiento</label><div class="mut small" style="margin:4px 0 10px;line-height:1.45">Elige qué días entrenas: puede ser uno solo o los que quieras. Los demás son descanso y no rompen tu racha.</div><div class="seg" style="gap:5px">' + DAYS3.map(function (d, i) { var on = !tdArr() || tdArr().indexOf(i) >= 0; return '<button class="' + (on ? 'on' : '') + '" style="padding:11px 0;font-size:12px" data-a="tday" data-v="' + i + '">' + d + '</button>'; }).join('') + '</div><div class="row" style="margin-top:10px"><div class="mut small sp">Entrenas: <b style="color:var(--txt)">' + tdaysText() + '</b></div><button class="btn ghost sm" data-a="tdall" style="width:auto;padding:8px 14px">Todos</button></div></div>' +
        (tdArr() ? '<div class="card"><b>🎯 Meta semanal: ' + tdArr().length + (tdArr().length === 1 ? ' día' : ' días') + '</b><div class="mut small" style="margin-top:4px">Sigue los días que elegiste arriba.</div>' : '<div class="card"><label style="margin-top:0">Meta semanal (días por semana)</label>' + seg('goal', [[1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, '6']], s.goal)) +
        '<label>Calentamiento</label>' + seg('warm', [['cardio', '🏃 Cardio'], ['suave', '🧘 Suave'], ['none', 'Ninguno']], s.warm) +
        '<label>Estiramiento final</label>' + seg('cool', [['all', 'Todo'], ['legs', 'Piernas'], ['back', 'Espalda'], ['upper', 'Brazos'], ['none', 'Ninguno']], s.cool) + '</div>' +
        '<div class="card"><div class="set"><div class="sp"><b>🙌 Modo manos libres</b><div class="mut small">Cuenta las repeticiones con voz y avanza solo. Ideal con el teléfono apoyado.</div></div>' + sw('hands') + '</div>' +
        '<label>Velocidad al contar</label>' + seg('pace', [[2, '⚡ Rápido (2 s)'], [2.5, '👍 Normal (2,5 s)'], [3.5, '🐢 Lento (3,5 s)']], s.pace) +
        '<div class="set" style="border:0;margin-top:8px"><div class="sp"><b>🤫 Modo sin saltos</b><div class="mut small">Cambia saltos por ejercicios silenciosos</div></div>' + sw('nojump') + '</div></div>';
    } else if (k === 'look') {
      h += '<div class="card"><b>Color de la app</b><div class="swg">' + THEMES.map(function (c) { return '<button class="sw2' + (s.theme === c[0] ? ' on' : '') + '" data-a="theme" data-v="' + c[0] + '"><i style="background:' + c[1] + '"></i><span>' + c[2] + '</span></button>'; }).join('') +
        '</div></div><div class="card"><b>Modo</b><div class="seg" style="margin-top:10px">' + [['dark', '🌙 Oscuro'], ['light', '☀️ Claro'], ['auto', '📱 Auto']].map(function (m) { return '<button class="' + (s.mode === m[0] ? 'on' : '') + '" data-a="mode" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div></div>' +
        '<div class="card">' +
        '<div class="set" style="border:0;margin-top:0"><div class="sp"><b>⚫ Negro puro (OLED)</b><div class="mut small">Fondo negro total en modo oscuro: ahorra batería</div></div>' + sw('black') + '</div>' +
        '<label>Rendimiento</label>' + seg('perf', [['auto', '🤖 Auto'], ['high', '🚀 Máximo'], ['low', '🔋 Ahorro']], s.perf || 'auto') + '</div>';
    } else if (k === 'sound') {
      h += '<div class="card"><div class="set"><div class="sp"><b>🔊 Sonidos</b><div class="mut small">Pitidos al terminar</div></div>' + sw('sound') + '</div>' +
        '<div class="set"><div class="sp"><b>🗣 Voz</b><div class="mut small">Dice el ejercicio y cuenta contigo</div></div>' + sw('voice') + '</div>' +
        '<div class="set" style="border:0"><div class="sp"><b>📳 Vibración</b><div class="mut small">Avisos con vibración</div></div>' + sw('vib') + '</div></div>' +
        '<div class="card"><div class="set"><div class="sp"><b>⏰ Recordatorio diario</b><div class="mut small">Con botones “Empezar” y “En 1 hora”</div></div>' + sw('rem') + '</div>' +
        (s.rem ? (function () { var rt = remTime(), sm = smartMin(); return '<div style="padding:4px 0 6px"><input type="time" id="rt" data-set="rtime" value="' + pad(rt.h) + ':' + pad(rt.m) + '"' + (rt.smart ? ' disabled style="opacity:.55"' : '') + '></div>' +
          '<div class="set"><div class="sp"><b>Hora inteligente</b><div class="mut small">' + (s.smart ? (sm == null ? 'Aprende tu horario tras 3 entrenamientos' : 'Avisa 20 min antes de tu hora habitual') : 'Aprende a qué hora entrenas') + '</div></div>' + sw('smart') + '</div>'; })() : '') +
        '<div class="set" style="border-bottom:0"><div class="sp"><b>🔥 Aviso de racha en peligro</b><div class="mut small">A las 9 pm, solo si aún no entrenaste</div></div>' + sw('risk') + '</div>' +
        (nativeOk('setReminderPlus') ? '' : '<p class="mut small" style="margin:0">Los botones y este aviso necesitan la última versión del APK.</p>') + '</div>' + widgetCard();
    } else if (k === 'cloud') {
      h += cloudCard() + '<div class="card"><b>💾 Copia manual</b><p class="mut small" style="margin:4px 0 12px">Guarda tu progreso como texto por si cambias de teléfono.</p><div class="col"><button class="btn sec sm" data-a="backup">Exportar</button><button class="btn sec sm" data-a="restore">Importar</button></div></div>';
    } else if (k === 'upd') {
      h += '<div class="card"><p class="mut small" style="margin:0 0 12px;line-height:1.6">Contenido: <b style="color:var(--txt)">v' + (window.APP_VERSION || '?') + '</b>' + (window.__src === 'ota' ? ' (descargado)' : window.__src === 'apk' ? ' (del APK)' : '') + '<br>APK: <b style="color:var(--txt)">v' + esc(apkName()) + '</b><br>' + esc(updStatusText()) + '</p>' +
        '<div class="col"><button class="btn sec sm" data-a="updcheck">🔄 Buscar actualizaciones</button><button class="btn sec sm" data-a="gosite">🌐 Página de descargas</button></div></div>';
    } else if (k === 'priv') {
      h += statsCard();
    } else {
      h += '<div class="card"><p class="mut small" style="margin:0;line-height:1.6">Tu altura final depende sobre todo de la genética. Esta app te ayuda a dar lo mejor de ti: fortalece músculos y huesos, mejora tu postura y movilidad de columna, y te recuerda lo básico: dormir 8–10 h, comer bien y moverte a diario. Ningún ejercicio “estira” los huesos por arte de magia, ¡pero sí puedes verte y sentirte más alto y fuerte!</p></div>' +
        '<button class="btn sec" style="margin-top:12px" data-a="tutopen">▶ Ver el tutorial</button>' +
        '<div class="brandline"><img class="dlogo" alt="Mish Studio" src="data:image/png;base64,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" style="height:78px;width:auto"></div><button class="btn ghost sm" style="margin-top:10px" data-a="studio">Conocer daij studio</button>';
    }
    return h;
  }

  function vt(fn) {
    try { if (document.startViewTransition && !(S && S.settings.fx === false) && document.documentElement.getAttribute('data-perf') !== 'low' && !document.hidden) { document.startViewTransition(fn); return; } } catch (e) { }
    fn();
  }
  function render(anim) {
    var old = $('#view'), top = old ? old.scrollTop : 0;
    destroyFigs();
    var v = tab === 'home' ? homeV() : tab === 'ex' ? exV() : tab === 'food' ? foodV() : tab === 'prog' ? progV() : setV();
    var bar = document.querySelector('.tabs');
    if (bar) {
      var vw = old; if (!vw) { vw = document.createElement('div'); vw.id = 'view'; $('#app').insertBefore(vw, bar); }
      vw.className = 'view' + (anim ? ' anim' : ''); vw.innerHTML = v;
      Array.prototype.forEach.call(bar.querySelectorAll('.tab'), function (b) { var on = b.getAttribute('data-v') === tab; if (on !== b.classList.contains('on')) { b.classList.toggle('on', on); if (on && fx.tab) { var ic = b.querySelector('.i'); if (ic) { ic.style.animation = 'none'; void ic.offsetWidth; ic.style.animation = ''; } } } });
    } else $('#app').innerHTML = '<div class="view' + (anim ? ' anim' : '') + '" id="view">' + v + '</div>' + tabsHTML();
    $('#view').scrollTop = anim ? 0 : top;
    if (anim && tab === 'home') { var sn = document.querySelector('.streak .num'); if (sn) countUp(sn, +sn.textContent); }
    mountThumbs();
  }


  /* ---------- COMIDA ---------- */
  var fQ = '', fType = 'all', fDay = (new Date().getDay() + 6) % 7, fOnly = '';
  var DAYN = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  function foodRead() {
    var a = $('#fa'), w = $('#fw'), h = $('#fh');
    if (a) S.food.age = parseFloat(a.value) || ''; if (w) S.food.w = parseFloat(w.value) || ''; if (h) S.food.h = parseFloat(h.value) || '';
  }
  function switchPanelRefresh2() { var pn = $('#pnl'); if (pn) { destroyFigs(); pn.innerHTML = homePanel(pst.home); } }
  function switchPanelRefresh() { var pn = $('#pnl'); if (pn) { destroyFigs(); pn.innerHTML = foodPanel(pst.food); } }
  function foodV() {
    return '<div class="title">Comida</div><p class="mut small" style="margin:2px 0 10px">Come bien para crecer, ganar peso o mantenerte.</p>' +
      segTabs('food', [['plan', '🎯 Mi plan'], ['menu', '📅 Menú'], ['rec', '🍳 Recetas'], ['ali', '🥑 Alimentos'], ['tip', '💡 Consejos']]) +
      '<div class="pnl" id="pnl" data-g="food">' + foodPanel(pst.food) + '</div>';
  }
  function fLog() { var d = today(); return S.food.log[d] || (S.food.log[d] = []); }
  function fTot() { var k = 0, p = 0; (S.food.log[today()] || []).forEach(function (x) { k += x.k; p += x.p; }); return { k: k, p: p }; }
  function fTarget() { return foodCalc(S.food); }
  function bar(v, max, lbl, col) {
    var pc = Math.max(0, Math.min(100, max ? v / max * 100 : 0));
    return '<div class="fbar"><div class="fbl"><b>' + lbl + '</b><span>' + Math.round(v) + ' / ' + Math.round(max) + '</span></div><div class="fbt"><i style="width:' + pc + '%;' + (col ? 'background:' + col : '') + '"></i></div></div>';
  }
  function fTags(t) { return (t.indexOf('E') >= 0 ? '<span class="chip">💰 Económica</span>' : '') + (t.indexOf('R') >= 0 ? '<span class="chip">⚡ Rápida</span>' : '') + (t.indexOf('V') >= 0 ? '<span class="chip">🌿 Vegetariana</span>' : '') + (t.indexOf('S') >= 0 ? '<span class="chip">🧊 Sin cocinar</span>' : ''); }
  function rCard(id) {
    var r = RECIPES[id];
    return '<button class="rcard" style="--cc:' + (FTC[r[2]] || '74,168,255') + '" data-a="fview" data-v="' + id + '"><span class="re">' + r[0] + '</span><span class="rt"><b>' + r[1] + '</b><span>' + r[3] + ' kcal · ' + r[4] + ' g prot · ' + r[5] + ' min' + (S.food.fav[id] ? ' · ❤️' : '') + '</span></span><i class="chev">›</i></button>';
  }
  function foodPanel(k) {
    var f = S.food, h = '';
    if (k === 'plan') {
      var c = f.done ? foodCalc(f) : null;
      if (!c) {
        var lm = S.meas.length ? S.meas[S.meas.length - 1] : {}, lw = 0, lh = 0; S.meas.forEach(function (m) { if (m.w) lw = m.w; if (m.h) lh = m.h; });
        h += '<div class="card"><b style="font-size:17px">Calcula lo que necesitas comer</b><p class="mut small" style="margin:4px 0 0">Con tus datos calculamos tus calorías, proteína y agua. Es una estimación.</p>' +
          '<label>Sexo</label><div class="seg">' + [['m', 'Hombre'], ['f', 'Mujer']].map(function (o) { return '<button class="' + (f.sex === o[0] ? 'on' : '') + '" data-a="fset" data-v="sex:' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>' +
          '<div class="row"><div class="sp"><label>Edad</label><input type="number" id="fa" inputmode="numeric" placeholder="17" value="' + (f.age || '') + '"></div><div class="sp"><label>Peso (kg)</label><input type="number" id="fw" inputmode="decimal" placeholder="55" value="' + (f.w || lw || '') + '"></div><div class="sp"><label>Estatura (cm)</label><input type="number" id="fh" inputmode="decimal" placeholder="168" value="' + (f.h || lh || '') + '"></div></div>' +
          '<label>Actividad física</label>' + ACTIVITY.map(function (a, i) { return '<button class="opt' + (f.act === i ? ' on' : '') + '" data-a="fset" data-v="act:' + i + '"><b>' + a[1] + '</b><span>' + a[2] + '</span></button>'; }).join('') +
          '<label>Mi meta</label>' + Object.keys(FGOALS).map(function (g) { return '<button class="opt' + (f.goal === g ? ' on' : '') + '" data-a="fset" data-v="goal:' + g + '"><b>' + FGOALS[g].e + ' ' + FGOALS[g].n + '</b></button>'; }).join('') +
          '<button class="btn" style="margin-top:14px" data-a="fcalc">Calcular mi plan</button></div>';
        return h;
      }
      var t = fTot(), g = FGOALS[f.goal];
      h += '<div class="card wcard"><div class="mut small" style="font-weight:800">' + g.e + ' ' + g.n.toUpperCase() + '</div><div style="font-size:40px;font-weight:900;line-height:1.1;margin-top:4px">' + c.kcal + ' <span style="font-size:16px;font-weight:700">kcal al día</span></div>' +
        '<div class="chips" style="margin-top:10px"><span class="chip on">🍗 ' + c.prot + ' g proteína</span><span class="chip">🍚 ' + c.carb + ' g carbos</span><span class="chip">🥑 ' + c.fat + ' g grasa</span><span class="chip">💧 ' + c.water + ' L agua</span></div>' +
        '<p class="mut small" style="margin:10px 0 0">Tu cuerpo gasta ~' + c.tdee + ' kcal al día. ' + (f.goal === 'gain' ? 'Comes +400 para subir ~0.3 kg por semana.' : f.goal === 'soft' ? 'Comes +250 para ganar músculo con poca grasa.' : f.goal === 'lose' ? 'Comes 400 menos para bajar poco a poco.' : 'Comes lo que gastas para mantenerte.') + ' IMC: ' + c.bmi + (c.bmi < 18.5 ? ' (bajo peso)' : c.bmi < 25 ? ' (normal)' : c.bmi < 30 ? ' (sobrepeso)' : ' (alto)') + '.</p></div>';
      h += '<div class="h2">Hoy</div><div class="card">' + bar(t.k, c.kcal, '🔥 Calorías') + bar(t.p, c.prot, '🍗 Proteína (g)', 'var(--ok,#34d399)');
      var lg = S.food.log[today()] || [];
      h += (lg.length ? '<div class="exl" style="margin-top:10px">' + lg.map(function (x, i) { return '<div class="li"><b>' + x.n + '</b><span>' + x.k + ' kcal · ' + x.p + ' g <button class="xbtn" data-a="fdel" data-v="' + i + '" aria-label="Quitar">✕</button></span></div>'; }).join('') + '</div>' : '<p class="mut small" style="margin:10px 0 0">Aún no registras comidas hoy.</p>') +
        '<div class="row" style="margin-top:12px"><button class="btn sec sm sp" data-a="fpick">➕ Añadir comida</button><button class="btn ghost sm sp" data-a="fcust">✍️ Manual</button></div>' +
        (t.k >= c.kcal ? '<div class="note shine" style="margin-top:10px">🎉 ¡Meta de calorías del día cumplida!</div>' : (c.kcal - t.k < 500 && lg.length ? '<div class="note" style="margin-top:10px">Te faltan ' + (c.kcal - t.k) + ' kcal: un batido o un sándwich con mantequilla de maní lo resuelve.</div>' : '')) + '</div>';
      h += '<div class="h2">Mi peso</div><div class="card"><div class="row"><div class="sp"><input type="number" id="fwt" inputmode="decimal" placeholder="Peso de hoy (kg)"></div><button class="btn sec sm" data-a="fwt">Guardar</button></div>' + wtHTML() + '</div>';
      h += '<button class="btn ghost" style="margin-top:14px" data-a="fedit">✏️ Cambiar mis datos o meta</button>';
      h += '<div class="note">⚠️ Es una estimación general. Si tienes una condición médica, estás en crecimiento o tomas medicación, consulta a un médico o nutricionista.</div>';
    } else if (k === 'menu') {
      var c2 = f.done ? foodCalc(f) : null, mode = (f.goal === 'gain' || f.goal === 'soft') ? 'gain' : 'keep', day = menuDay(fDay, mode), tt = menuTotals(day);
      h += '<div class="chips" style="margin-bottom:12px">' + DAYN.map(function (d, i) { return '<button class="chip' + (fDay === i ? ' on' : '') + '" data-a="fdayset" data-v="' + i + '">' + d + '</button>'; }).join('') + '</div>';
      h += '<div class="card"><div class="row"><div class="sp"><b>' + tt.kcal + ' kcal · ' + tt.prot + ' g proteína</b><div class="mut small">' + (c2 ? 'Tu meta: ' + c2.kcal + ' kcal' + (tt.kcal < c2.kcal - 150 ? ' · añade ' + (c2.kcal - tt.kcal) + ' kcal (más porción, aguacate, aceite o mantequilla de maní)' : tt.kcal > c2.kcal + 250 ? ' · puedes reducir un poco las porciones' : ' ✓ bien ajustado') : 'Calcula tu plan para comparar con tu meta') + '</div></div></div></div>';
      day.forEach(function (s2) { var r = RECIPES[s2[1]]; h += '<div class="mslot"><div class="mut small" style="font-weight:800;margin:10px 0 4px">' + s2[0].toUpperCase() + '</div>' + rCard(s2[1]) + '</div>'; });
      h += '<div class="row" style="margin-top:14px"><button class="btn sec sm sp" data-a="fall">✓ Registrar todo el día</button><button class="btn ghost sm sp" data-a="fshop">🛒 Lista de compras</button></div>';
      h += '<div class="note">' + (mode === 'gain' ? 'Este menú incluye batido y snacks extra para subir de peso. ' : 'Menú equilibrado sin extras. ') + 'Ajusta porciones según tu hambre y tu meta.</div>';
    } else if (k === 'rec') {
      var ids = Object.keys(RECIPES).filter(function (id) {
        var r = RECIPES[id]; if (fType !== 'all' && r[2] !== fType) return false;
        if (fOnly && r[6].indexOf(fOnly) < 0) return false;
        if (fQ) { var q = norm(fQ); if (norm(r[1]).indexOf(q) < 0 && !r[7].some(function (x) { return norm(x).indexOf(q) >= 0; })) return false; }
        return true;
      });
      h += '<input type="search" id="fq" data-set="fq" placeholder="Buscar receta o ingrediente…" value="' + esc(fQ) + '" autocomplete="off">' +
        '<div class="chips" style="margin:10px 0">' + [['all', 'Todas']].concat(Object.keys(FOOD_TYPES).map(function (t2) { return [t2, FOOD_TYPES[t2]]; })).map(function (o) { return '<button class="chip' + (fType === o[0] ? ' on' : '') + '" data-a="ftype" data-v="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>' +
        '<div class="chips" style="margin-bottom:10px">' + [['', 'Todas'], ['E', '💰 Económicas'], ['R', '⚡ Rápidas'], ['V', '🌿 Vegetarianas'], ['S', '🧊 Sin cocinar']].map(function (o) { return '<button class="chip' + (fOnly === o[0] ? ' on' : '') + '" data-a="fonly" data-v="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>';
      h += '<div class="mut small" style="margin-bottom:6px">' + ids.length + ' receta' + (ids.length === 1 ? '' : 's') + '</div>' + (ids.length ? ids.map(rCard).join('') : '<div class="card mut" style="text-align:center">No hay recetas con ese filtro.</div>');
    } else if (k === 'ali') {
      h += '<p class="mut small" style="margin:0 0 8px">Valores por 100 g. Para ganar peso prioriza alimentos con más calorías por porción.</p>';
      Object.keys(FOODS).forEach(function (cat) {
        h += '<div class="h2">' + cat + '</div><div class="card" style="padding:4px 14px">' + FOODS[cat].map(function (x) { return '<div class="frow"><span class="fe">' + x[0] + '</span><div class="ft"><b>' + x[1] + '</b><span>' + x[4] + '</span></div><div class="fn"><b>' + x[2] + '</b><span>kcal · ' + x[3] + ' g P</span></div></div>'; }).join('') + '</div>';
      });
    } else {
      h += FOOD_TIPS.map(function (t3) { return '<div class="card tipc"><div class="tipe">' + t3[0] + '</div><div><b>' + t3[1] + '</b><p class="mut small" style="margin:4px 0 0;line-height:1.45">' + t3[2] + '</p></div></div>'; }).join('');
      h += '<div class="h2">Súbele calorías a lo que ya comes</div><div class="card">' + [['1 cda de mantequilla de maní', '+95'], ['½ aguacate', '+120'], ['1 cda de aceite de oliva', '+120'], ['1 vaso de leche entera', '+150'], ['30 g de nueces o almendras', '+190'], ['1 cda de miel', '+60'], ['1 banano', '+105'], ['1 huevo extra', '+70'], ['30 g de queso', '+110'], ['½ taza de arroz extra', '+100']].map(function (x) { return '<div class="li"><b>' + x[0] + '</b><span style="color:var(--acc);font-weight:800">' + x[1] + ' kcal</span></div>'; }).join('') + '</div>';
    }
    return h;
  }
  function wtHTML() {
    var pts = S.meas.filter(function (x) { return x.w; }).slice(-8);
    if (pts.length < 1) return '<p class="mut small" style="margin:8px 0 0">Anota tu peso una vez por semana para ver tu avance.</p>';
    var first = pts[0].w, last = pts[pts.length - 1].w, d = Math.round((last - first) * 10) / 10;
    return '<div class="exl" style="margin-top:10px">' + pts.slice(-4).reverse().map(function (m) { return '<div class="li"><b>' + m.d + '</b><span>' + m.w + ' kg</span></div>'; }).join('') + '</div>' +
      (pts.length > 1 ? '<p class="mut small" style="margin:8px 0 0">Cambio desde el primer registro: <b style="color:var(--txt)">' + (d > 0 ? '+' : '') + d + ' kg</b></p>' : '');
  }
  function recipeSheet(id) {
    var r = RECIPES[id];
    sheet('<div class="rhead"><div class="rbig">' + r[0] + '</div><div><div class="title" style="font-size:22px">' + r[1] + '</div><div class="mut small">' + FOOD_TYPES[r[2]] + ' · ' + r[5] + ' min</div></div></div>' +
      '<div class="sumgrid" style="margin:12px 0"><div><b>' + r[3] + '</b><span>kcal</span></div><div><b>' + r[4] + ' g</b><span>Proteína</span></div><div><b>' + r[5] + '</b><span>Minutos</span></div></div>' +
      '<div class="chips" style="margin-bottom:8px">' + fTags(r[6]) + '</div>' +
      '<div class="h2" style="margin-top:6px">Ingredientes</div><ul class="ing">' + r[7].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' +
      '<div class="h2">Preparación</div><ol class="ing">' + r[8].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>' +
      '<p class="mut small">Valores aproximados por ración.</p>' +
      '<div class="row" style="margin-top:12px"><button class="btn sec sm sp" data-a="fadd" data-v="' + id + '">✓ Comí esto</button><button class="btn ghost sm" data-a="ffav" data-v="' + id + '">' + (S.food.fav[id] ? '❤️' : '🤍') + '</button></div>');
  }
  function foodPick() {
    var h = '<div class="title">Añadir comida</div><div class="chips" style="margin:10px 0">' + Object.keys(FOOD_TYPES).map(function (t) { return '<button class="chip' + (fType === t ? ' on' : '') + '" data-a="fpickt" data-v="' + t + '">' + FOOD_TYPES[t] + '</button>'; }).join('') + '</div>';
    var t0 = fType === 'all' ? 'des' : fType;
    h += Object.keys(RECIPES).filter(function (id) { return RECIPES[id][2] === t0; }).map(function (id) { var r = RECIPES[id]; return '<button class="rcard" data-a="fadd" data-v="' + id + '"><span class="re">' + r[0] + '</span><span class="rt"><b>' + r[1] + '</b><span>' + r[3] + ' kcal · ' + r[4] + ' g</span></span><i class="chev">＋</i></button>'; }).join('');
    sheet(h);
  }
  function foodAdd(id) {
    var r = RECIPES[id]; fLog().push({ id: id, n: r[1], k: r[3], p: r[4] }); save();
    toast('✅ Añadido: ' + r[3] + ' kcal');
  }
  function shopSheet() {
    var day = menuDay(fDay, (S.food.goal === 'gain' || S.food.goal === 'soft') ? 'gain' : 'keep'), seen = {}, rows = '';
    day.forEach(function (s2) { RECIPES[s2[1]][7].forEach(function (x) { if (!seen[x]) { seen[x] = 1; rows += '<label class="chk"><input type="checkbox"><span>' + x + '</span></label>'; } }); });
    sheet('<div class="title">🛒 Compras · ' + DAYN[fDay] + '</div><p class="mut small" style="margin:4px 0 10px">Ingredientes del menú de este día (por persona).</p>' + rows);
  }

  /* ---------- hojas y diálogos ---------- */
  function sheet(html) { var s = $('#sheet'); clearTimeout(shT); s.innerHTML = '<div class="sheet"><div class="grab"></div>' + html + '</div>'; s.className = 'on'; s.scrollTop = 0; }
  var shT = 0;
  function sheetClose() {
    destroySheetFig(); var el = $('#sheet'); if (el.className !== 'on') return;
    if (S && S.settings.fx === false) { el.className = ''; el.innerHTML = ''; return; }
    el.className = 'on out'; clearTimeout(shT); shT = setTimeout(function () { if (el.className === 'on out') { el.className = ''; el.innerHTML = ''; } }, 200);
  }
  var sheetFig = null;
  function destroySheetFig() { if (sheetFig) { sheetFig.destroy(); sheetFig = null; } }
  function dialog(title, text, okLabel, fn, danger) {
    var m = $('#modal');
    m.innerHTML = '<div class="dlg"><h3>' + title + '</h3><p class="mut" style="line-height:1.4">' + text + '</p><div class="row" style="margin-top:18px"><button class="btn ghost sm sp" data-a="mno">Cancelar</button><button class="btn' + (danger ? ' warn' : '') + ' sm sp" data-a="myes">' + okLabel + '</button></div></div>';
    m.className = 'on'; dialog.fn = fn;
  }
  function dialogClose() { $('#modal').className = ''; $('#modal').innerHTML = ''; dialog.fn = null; }

  function openEx(id) {
    var e = EX[id];
    sheet('<div class="figbox"><svg id="sfig"></svg></div><div class="title" style="font-size:24px;margin-top:14px">' + e.n + '</div>' +
      '<div class="row" style="margin:8px 0 2px;flex-wrap:wrap"><span class="chip">' + e.cat + '</span><span class="chip">' + (e.type === 'time' ? '⏱ Por tiempo' : '🔁 Repeticiones') + '</span><span class="chip">' + (LVL_T[e.lv] || '') + '</span><span class="chip">💪 ' + e.m + '</span></div>' +
      e.steps.map(function (s, i) { return '<div class="step"><i>' + (i + 1) + '</i><div>' + s + '</div></div>'; }).join('') +
      '<div class="note">⚠️ ' + e.tip + '</div><button class="btn sec" style="margin-top:16px" data-a="closeSheet">Cerrar</button>');
    destroySheetFig();
    sheetFig = new Fig($('#sfig'), ANIMS[e.anim]);
  }

  function openPrev(id) {
    var steps = build(id), w = wInfo(id);
    sheet('<div class="row"><div style="font-size:40px">' + w.emoji + '</div><div><div class="title" style="font-size:22px">' + esc(w.name) + '</div><div class="mut small">~' + estMin(steps) + ' min</div></div></div>' +
      '<p class="mut small" style="margin:10px 0">' + w.desc + '</p><div class="exl">' + mainList(id).map(function (x) { return '<div class="li"><b>' + x.n + '</b><span>' + x.t + '</span></div>'; }).join('') + '</div>' +
      (!w.items ? '<p class="mut small" style="margin-top:10px">Calentamiento y estiramiento según tus ajustes.</p>' : '') +
      '<button class="btn" style="margin-top:16px" data-a="start" data-v="' + id + '">▶ Empezar</button>' +
      (w.custom ? '<div class="row" style="margin-top:10px"><button class="btn sec sm sp" data-a="cred" data-v="' + id + '">✏️ Editar</button><button class="btn ghost sm sp" data-a="crdel" data-v="' + id + '">🗑 Eliminar</button></div>' : ''));
  }

  /* ---------- plan de 4 semanas ---------- */
  function openPlan() {
    var i = planIdx(), h = '<div class="title" style="font-size:22px">📅 Plan de 4 semanas</div>';
    if (!S.plan || i < 0 || i >= 28) {
      h += '<p class="mut" style="margin:10px 0;line-height:1.5">' + (S.plan && i >= 28 ? '🎉 ¡Terminaste tu plan! Puedes empezar otro cuando quieras.' : 'Un calendario listo: cada semana tiene 4 días de entrenamiento, 1 de estiramientos y 2 de descanso activo. La dificultad sube sola.') + '</p>' +
        '<div class="row" style="flex-wrap:wrap">' + ['A', 'B', 'C', 'D', 'S', 'R'].map(function (k) { return '<span class="chip">' + PLAN_ICON[k] + ' ' + ({ A: 'Piernas', B: 'Pecho/espalda', C: 'Cuerpo completo', D: 'Core', S: 'Estirar', R: 'Descanso activo' })[k] + '</span>'; }).join('') + '</div>' +
        '<button class="btn" style="margin-top:16px" data-a="planstart">▶ Empezar hoy</button>';
    } else {
      var base = dnum(S.plan.start), w, k;
      for (w = 0; w < 4; w++) {
        h += '<div class="mut small" style="font-weight:800;margin:14px 0 6px">SEMANA ' + (w + 1) + '</div><div class="planrow">';
        for (k = 0; k < 7; k++) {
          var idx = w * 7 + k, ds = nstr(base + idx), r = S.days[ds], dn = r && r.w > 0, t = PLAN_WEEK[k], dd = ds.split('-'), wd = (new Date(+dd[0], +dd[1] - 1, +dd[2]).getDay() + 6) % 7;
          h += '<div class="pc' + (dn ? ' done' : '') + (idx === i ? ' today' : '') + (idx < i && !dn && t !== 'R' ? ' miss' : '') + '"><small>' + DAYS[wd] + '</small><span>' + PLAN_ICON[t] + '</span><i>' + (dn ? '✓' : '') + '</i></div>';
        }
        h += '</div>';
      }
      h += '<p class="mut small" style="margin-top:12px">Hoy: día ' + (i + 1) + ' de 28. 🦵 piernas · 💪 pecho/espalda · ⚡ cuerpo completo · 🎯 core · 🌱 estirar · 🛌 descanso activo (haz el chequeo de postura para mantener la racha).</p>' +
        '<button class="btn ghost" style="margin-top:12px" data-a="planstop">Dejar el plan</button>';
    }
    sheet(h + '<button class="btn sec" style="margin-top:10px" data-a="closeSheet">Cerrar</button>');
  }

  /* ---------- crear rutina propia ---------- */
  var cr = null;
  function openBuilder(id) {
    var c = null, i;
    for (i = 0; i < S.custom.length; i++) if (S.custom[i].id === id) c = S.custom[i];
    cr = { id: c ? c.id : null, name: c ? c.name : '', sets: {} };
    CHAIN_KEYS.forEach(function (k) { cr.sets[k] = 0; });
    if (c) c.slots.forEach(function (sl) { cr.sets[sl[0]] = sl[1]; });
    renderBuilder(0);
  }
  function renderBuilder(scr) {
    var rows = CHAIN_KEYS.map(function (k) {
      var cv = curVar(k), e = EX[cv.ex], n = cr.sets[k];
      return '<div class="crrow"><div class="sp"><b style="font-size:14px">' + e.n + '</b><div class="mut small">' + e.cat + ' · ' + targetTxt(cv.ex, cv.val, cv.type) + '</div></div>' +
        '<button class="stp" data-a="crd" data-v="' + k + '">−</button><b style="min-width:22px;text-align:center">' + n + '</b><button class="stp" data-a="cru" data-v="' + k + '">+</button></div>';
    }).join('');
    sheet('<div class="title" style="font-size:22px">' + (cr.id ? 'Editar' : 'Crear') + ' rutina</div><label>Nombre</label><input type="text" id="crname" data-set="crname" maxlength="24" value="' + esc(cr.name) + '" placeholder="Ej. Mi rutina de piernas">' +
      '<div class="mut small" style="margin:12px 0 2px">Elige cuántas series de cada ejercicio (0 = no incluir). La dificultad sube sola.</div>' + rows +
      '<button class="btn" style="margin-top:16px" data-a="crsave">Guardar rutina</button>');
    var sh = $('#sheet .sheet'); if (sh) sh.scrollTop = scr || 0;
  }

  /* ---------- reproductor ---------- */
  function clearTimer() { if (P && P.timer) { clearInterval(P.timer); P.timer = null; } if (P && P.autoT) { clearTimeout(P.autoT); P.autoT = null; } }
  function startTimer(secs, onTick, onEnd) {
    P.total = secs; P.end = Date.now() + secs * 1000; P.onTick = onTick; P.onEnd = onEnd; P.lastSec = null;
    clearTimer(); P.timer = setInterval(tick, 100); tick();
  }
  function tick() {
    if (!P) return;
    var rem = Math.max(0, P.end - Date.now()), s = Math.ceil(rem / 1000);
    P.rem = rem;
    if (P.onTick) P.onTick(rem, s);
    if (s !== P.lastSec) { P.lastSec = s; var rw = document.querySelector('.ringwrap'); if (rw) { rw.classList.remove('pulse'); void rw.offsetWidth; rw.classList.add('pulse'); } if (s > 0 && s <= 3 && P.beepTick) { beep(700, 90); vib(25); if (P.sayTick) say(String(s)); } }
    if (rem <= 0) { var f = P.onEnd; clearTimer(); if (f) f(); }
  }
  function pauseToggle() {
    if (!P) return;
    var b = $('#pp');
    if (P.auto) { P.autoPaused = !P.autoPaused; if (b) b.innerHTML = P.autoPaused ? '▶ Seguir' : '⏸ Pausa'; return; }
    if (P.timer) { P.remPaused = P.rem; clearTimer(); P.paused = true; if (b) b.innerHTML = '▶ Seguir'; }
    else if (P.paused) { P.paused = false; P.end = Date.now() + P.remPaused; P.timer = setInterval(tick, 100); if (b) b.innerHTML = '⏸ Pausa'; }
  }
  var RING = 2 * Math.PI * 76;
  function ring(frac) { return '<svg viewBox="0 0 170 170"><circle cx="85" cy="85" r="76" fill="none" style="stroke:var(--card2)" stroke-width="12"/><circle id="rc" cx="85" cy="85" r="76" fill="none" stroke="'+accent()+'" stroke-width="12" stroke-linecap="round" stroke-dasharray="' + RING.toFixed(1) + '" stroke-dashoffset="' + (RING * (1 - frac)).toFixed(1) + '"/></svg>'; }
  function setRing(frac, color) { var c = $('#rc'); if (c) { c.setAttribute('stroke-dashoffset', (RING * (1 - Math.max(0, Math.min(1, frac)))).toFixed(1)); if (color) c.setAttribute('stroke', color); } }

  function header() {
    var pct = Math.round(P.i / P.steps.length * 100);
    return '<div class="ph"><button class="x" data-a="quit">✕</button><div class="bar"><i style="width:' + pct + '%"></i></div><span class="mut small" style="font-weight:800">' + (S.settings.hands ? '🙌 ' : '') + pct + '%</span></div>';
  }
  function ov(html) { var o = $('#overlay'); o.innerHTML = html; o.className = 'on'; }

  function startWorkout(id) {
    unlockAudio(); sheetClose();
    P = { id: id, steps: build(id), i: 0, t0: Date.now(), sets: 0, exs: 0, chains: {}, exk: {}, done: [], adj: {}, timer: null };
    keepAwake(true); showStep();
  }

  var ADJ = '<div class="adj"><button data-a="adj" data-v="-1">😅 Muy difícil</button><button data-a="adj" data-v="1">💪 Muy fácil</button></div>';
  /* manos libres: cuenta las repeticiones solo, con voz y pitidos, y avanza al terminar */
  function autoReps(st) {
    var n = 0, pace = (S.settings.pace || 2.5) * 1000;
    function tickRep() {
      if (!P || P.steps[P.i] !== st) return;
      if (P.autoPaused) { P.autoT = setTimeout(tickRep, 300); return; }
      n++; P.count = n;
      var cn = $('#cn'); if (cn) cn.textContent = n;
      var c = $('#cnt'); if (c) { c.classList.remove('hit'); void c.offsetWidth; c.classList.add('hit'); }
      beep(900, 50, 0.15); vib(15);
      say(n === st.val ? 'Última' : String(n));
      if (n >= st.val) {
        if (c) c.classList.add('full'); beep(1200, 250, 0.3); vib(120);
        P.autoT = setTimeout(function () { if (P && P.steps[P.i] === st) completeStep(); }, 1500);
      } else P.autoT = setTimeout(tickRep, pace);
    }
    P.autoT = setTimeout(tickRep, 3800);   // tiempo para que la voz anuncie el ejercicio
  }
  function showStep() {
    clearTimer(); destroyFigs();
    var st = P.steps[P.i];
    if (!st) return finish();
    P.paused = false; P.count = 0; P.beepTick = false; P.sayTick = false;
    if (st.k === 'rest') return showRest(st);
    try { $('#overlay').style.setProperty('--cc', CATC[EX[st.ex].cat] || '74,168,255'); } catch (e) { }
    var e = EX[st.ex], isTime = st.type === 'time';
    var kind = st.kind === 'main' && st.label ? st.label : st.kind === 'warm' ? 'Calentamiento' : st.kind === 'cool' ? (st.label || 'Estiramiento') : 'Serie ' + st.set + ' de ' + st.sets;
    var html = header() + '<div class="pbody"><div class="kind">' + kind + '</div><div class="pname">' + e.n + '</div>' +
      '<div class="figbox"><svg id="pfig"></svg></div>';
    if (isTime) {
      html += '<div class="ringwrap">' + ring(1) + '<div class="tx"><b id="rn">3</b><span id="rl">¡Prepárate!</span></div></div>';
    } else {
      html += '<div class="target">Haz <b id="tv">' + st.val + '</b> repeticiones</div><button class="counter" id="cnt" data-a="cnt"><b id="cn">0</b><span>' + (S.settings.hands ? '🙌 contando solo' : 'toca para contar') + '</span></button>';
      if (st.kind === 'main' && st.chain) html += ADJ;
    }
    html += '<div class="cue">' + e.steps.map(function (s, i) { return (i + 1) + '. ' + s; }).join('<br>') + '</div></div>';
    html += '<div class="pfoot"><button class="rb" data-a="pprev">‹</button>' +
      ((isTime || S.settings.hands) ? '<button class="btn sec" id="pp" data-a="pp">⏸ Pausa</button>' : '<button class="btn" data-a="done">¡Listo! ✓</button>') +
      '<button class="rb" data-a="pnext">›</button></div>';
    ov(html);
    mountFig($('#pfig'), st.ex);
    say(e.n + (isTime ? '. ' + st.val + ' segundos' : '. ' + st.val + ' repeticiones'));
    P.auto = !!(S.settings.hands && !isTime); P.autoPaused = false;
    if (P.auto) autoReps(st);
    if (isTime) {
      P.beepTick = true;
      startTimer(3, function (rem, s) { var n = $('#rn'); if (n) n.textContent = Math.max(1, s); setRing(rem / 3000, '#c084fc'); }, function () {
        beep(880, 160); vib(60);
        var l = $('#rl'); if (l) l.textContent = 'segundos';
        P.beepTick = true; P.sayTick = true; P.half = false;
        startTimer(st.val, function (rem, s) {
          if (!P.half && st.val >= 20 && rem <= st.val * 500) { P.half = true; say('Mitad'); } var n = $('#rn'); if (n) n.textContent = s; setRing(rem / (st.val * 1000), accent()); }, function () {
          beep(1200, 450, 0.4); vib(250); completeStep();
        });
      });
    }
  }

  function showRest(st) {
    var nx = null, j;
    for (j = P.i + 1; j < P.steps.length; j++) if (P.steps[j].k === 'ex') { nx = P.steps[j]; break; }
    var html = header() + '<div class="pbody rest"><div class="kind" style="color:var(--blue)">' + (st.title || 'Descanso') + '</div>' +
      '<div class="ringwrap" style="margin-top:14px">' + ring(1) + '<div class="tx"><b id="rn">' + st.secs + '</b><span>segundos</span></div></div>';
    if (nx) {
      var e = EX[nx.ex];
      html += '<div class="mut small" style="margin-top:14px;font-weight:800">A CONTINUACIÓN</div><div class="up"><div class="figbox"><svg id="pfig"></svg></div><div><b style="font-size:18px">' + e.n + '</b><div class="mut small" style="margin-top:4px">' +
        (nx.kind === 'main' ? 'Serie ' + nx.set + '/' + nx.sets + ' · ' : '') + '<span id="upv">' + targetTxt(nx.ex, nx.val, nx.type) + '</span></div>' + (nx.kind === 'main' && nx.chain ? ADJ : '') + '</div></div>';
    }
    html += '</div><div class="pfoot"><button class="btn sec sm" style="width:auto" data-a="plus">+15 s</button><button class="btn" data-a="pnext">Saltar descanso ›</button></div>';
    ov(html);
    if (nx) mountFig($('#pfig'), nx.ex);
    P.beepTick = true; P.sayTick = true;
    say((st.title ? st.title.replace(/[^\wáéíóúñ ]/gi, '') : 'Descanso') + (nx ? '. Siguiente: ' + EX[nx.ex].n : ''));
    startTimer(st.secs, function (rem, s) { var n = $('#rn'); if (n) n.textContent = s; setRing(rem / (P.total * 1000), '#c084fc'); }, function () { beep(1000, 300, 0.35); vib(150); next(); });
  }

  /* ajuste rápido de dificultad en pleno entrenamiento */
  function adjust(dir) {
    var idx = P.i, st = P.steps[idx], j;
    if (st.k === 'rest') { idx = -1; for (j = P.i + 1; j < P.steps.length; j++) if (P.steps[j].k === 'ex') { idx = j; break; } if (idx < 0) return; st = P.steps[idx]; }
    if (st.kind !== 'main' || !(st.chain || st.key)) { toast('Solo en las series de la rutina'); return; }
    var v = st.chain ? CHAINS[st.chain][S.chains[st.chain].i] : { st: stepX(st.key), max: maxX(st.key) }, delta = v.st * 2, lo = st.type === 'time' ? 5 : 3, hi = v.max + v.st * 2, gk = st.chain || st.key;
    var nv = Math.max(lo, Math.min(hi, st.val + dir * delta));
    if (nv === st.val) { toast(dir > 0 ? 'Ya estás en el máximo' : 'Ya está en el mínimo'); return; }
    for (j = idx; j < P.steps.length; j++) { var q = P.steps[j]; if (q.k === 'ex' && q.kind === 'main' && (q.chain || q.key) === gk) q.val = nv; }
    if (!S.settings.nojump) P.adj[gk] = nv;
    toast((dir > 0 ? '💪 ' : '😅 ') + 'Ahora: ' + targetTxt(st.ex, nv, st.type));
    var tv = $('#tv'); if (tv) tv.textContent = nv;
    var uv = $('#upv'); if (uv) uv.textContent = targetTxt(st.ex, nv, st.type);
    say('Ahora ' + nv);
  }

  function completeStep() {
    var st = P.steps[P.i];
    if (st && st.kind === 'main') { P.sets++; if (st.chain) P.chains[st.chain] = 1; else if (st.key) P.exk[st.key] = st.val; P.done.push({ ex: st.ex, val: st.val }); }
    if (st && st.k === 'ex') P.exs++;
    next();
  }
  function next() { clearTimer(); P.i++; showStep(); }
  function prev() {
    var j = P.i - 1;
    while (j >= 0 && P.steps[j].k !== 'ex') j--;
    if (j >= 0) { P.i = j; showStep(); }
  }

  function finish() {
    clearTimer(); destroyFigs(); keepAwake(false);
    var secs = Math.round((Date.now() - P.t0) / 1000), d = today(), id = P.id, light = isLight(id), isQuick = !!QUICK[id] || /^CH:/.test(id);
    var day = S.days[d] || (S.days[d] = { w: 0, sec: 0, sets: 0 });
    day.w++; day.sec += secs; day.sets += P.sets; delete day.freeze;
    var reps = 0, best = {};
    P.done.forEach(function (x) {
      if (!S.recs[x.ex] || x.val > S.recs[x.ex]) S.recs[x.ex] = x.val;
      if (EX[x.ex].type === 'reps') reps += x.val;
      if (!best[x.ex] || x.val > best[x.ex]) best[x.ex] = x.val;
    });
    Object.keys(best).forEach(function (k) {
      var a = S.exh[k] || (S.exh[k] = []), last = a[a.length - 1];
      if (last && last.d === d) last.v = Math.max(last.v, best[k]); else a.push({ d: d, v: best[k] });
      if (a.length > 40) a.shift();
    });
    day.reps = (day.reps || 0) + reps;
    if (new Date().getHours() < 8) day.early = 1;
    // ajustes rápidos hechos durante la sesión
    Object.keys(P.adj).forEach(function (k) { if (CHAINS[k]) S.chains[k].v = Math.min(CHAINS[k][S.chains[k].i].max, P.adj[k]); else P.exk[k] = P.adj[k]; });
    var nw = new Date(); (S.hrs || (S.hrs = [])).push(nw.getHours() * 60 + nw.getMinutes()); if (S.hrs.length > 30) S.hrs.shift();
    S.total++; S.log.push({ d: d, id: id, sec: secs }); if (S.log.length > 300) S.log.shift();
    var done = Object.keys(P.chains);
    if (!light) {
      if (ORDER.indexOf(id) >= 0) S.rot = (ORDER.indexOf(id) + 1) % ORDER.length;
      var donex = Object.keys(P.exk);
      S.last = { prev: clone(S.chains), done: done, mult: 1, prevx: clone(S.exv), donex: donex };
      S.chains = applyProg(S.last.prev, done, 1);
      donex.forEach(function (k) { S.exv[k] = P.exk[k]; });
      S.exv = applyProgX(S.exv, donex, 1);
    } else S.last = null;
    // XP, meta semanal y plan
    var gain = light ? 15 : 20 + P.sets * 6 + (isQuick ? 0 : 20), wk = weekKey(), tp = todayPlan();
    P.goalHit = false; P.planDay = false; P.chalMsg = '';
    if (/^CH:/.test(id)) { var cm = chalFinish(id); gain += cm.xp; P.chalMsg = cm.msg; }
    if (weekCount() >= S.settings.goal && !S.goalsHit[wk]) { S.goalsHit[wk] = 1; gain += 50; P.goalHit = true; }
    if (tp && tp.t !== 'R') { gain += 10; P.planDay = true; }
    if (tp && tp.i >= 27) S.planDone = true;
    var up = addXP(gain); P.xp = { gain: gain, up: up };
    save(); P.newBadges = checkBadges(false);
    save(); syncReminder(); cloudAuto();
    statEvent('workout', { r: /^U\d+/.test(id) ? 'U' : /^CH:/.test(id) ? 'CH' : id, s: secs, n: P.sets }); statsPing(true);
    beep(1000, 200); setTimeout(function () { beep(1400, 400); }, 220); vib(400); say('Entrenamiento completado. ¡Buen trabajo!');
    summary(secs, light);
  }

  function changesHTML() {
    if (!S.last || (!S.last.done.length && !(S.last.donex || []).length)) return '';
    var outx = (S.last.donex || []).map(function (k) { var a = (S.last.prevx || {})[k]; if (a == null) a = defv(k); return EX[k].n + ': ' + targetTxt(k, a) + ' → <b>' + targetTxt(k, S.exv[k]) + '</b>'; });
    var out = S.last.done.map(function (k) {
      var a = S.last.prev[k], b = S.chains[k], eb = CHAINS[k][b.i];
      if (a.i !== b.i) return '🎉 <b>¡Subes de nivel!</b> ' + EX[eb.ex].n + ' · ' + targetTxt(eb.ex, b.v);
      return EX[eb.ex].n + ': ' + targetTxt(eb.ex, a.v) + ' → <b>' + targetTxt(eb.ex, b.v) + '</b>';
    }).concat(outx);
    return '<div class="card" style="margin-top:14px"><div class="mut small" style="font-weight:800;margin-bottom:6px">PRÓXIMA VEZ</div>' + out.map(function (x) { return '<div style="padding:4px 0;font-size:14px">' + x + '</div>'; }).join('') + '</div>';
  }
  function summary(secs, light) {
    var st = stats(), x = P.xp;
    var html = '<div class="pbody" style="padding-top:calc(var(--safe-t) + 20px)"><div class="trophy">🏆</div><div class="title" style="text-align:center;margin-top:6px">¡Entrenamiento completado!</div>' +
      '<p style="text-align:center;margin:8px 0 0;color:var(--mut);line-height:1.4">' + cheer(st.cur) + '</p>' +
      '<div class="card streak" style="margin-top:16px;text-align:center"><div class="flame" style="font-size:44px">🔥</div><div class="num">' + st.cur + '</div><div style="font-weight:800">' + (st.cur === 1 ? 'día de racha' : 'días de racha') + '</div></div>' +
      '<div class="row" style="justify-content:center;flex-wrap:wrap;margin-bottom:6px"><span class="chip on">+' + x.gain + ' XP</span>' + (P.goalHit ? '<span class="chip">🎯 ¡Meta semanal cumplida! +50</span>' : '') + (P.planDay ? '<span class="chip">📅 Día del plan ✓</span>' : '') + '</div>' +
      (P.chalMsg ? '<div class="note shine" style="text-align:center;font-weight:800">' + P.chalMsg + '</div>' : '') +
      (P.newBadges && P.newBadges.length ? '<div class="note shine" style="text-align:center;font-weight:800">' + P.newBadges.map(function (b) { return b.e + ' ¡Nueva insignia: ' + b.n + '!'; }).join('<br>') + '</div>' : '') +
      (x.up ? '<div class="note shine" style="text-align:center;font-weight:800">⭐ ¡Subiste al nivel ' + x.up + ': ' + lvlName(x.up) + '!</div>' : '') +
      '<div class="sumgrid"><div><b>' + mmss(secs) + '</b><span>Tiempo</span></div><div><b>' + P.sets + '</b><span>Series</span></div><div><b>' + P.exs + '</b><span>Ejercicios</span></div></div>';
    if (!light && S.last && (S.last.done.length || (S.last.donex || []).length)) {
      html += '<div class="mut small" style="font-weight:800;margin-bottom:8px">¿CÓMO TE SENTISTE?</div><div class="fb"><button data-a="fb" data-v="2">😄 Fácil</button><button class="on" data-a="fb" data-v="1">👍 Justo</button><button data-a="fb" data-v="0">😓 Difícil</button></div><div id="chg">' + changesHTML() + '</div>';
    }
    html += '<textarea class="note2" id="note" maxlength="200" placeholder="📝 Nota del día (opcional): ¿cómo te sentiste?"></textarea>';
    html += '</div><div class="pfoot"><button class="btn" data-a="close">Terminar</button></div>';
    ov(html);
    confetti();
  }
  function closeOverlay() {
    var nt = $('#note'); if (nt && nt.value.trim()) { var dd = S.days[today()]; if (dd) { dd.note = nt.value.trim(); save(); } }
    $('#overlay').className = ''; $('#overlay').innerHTML = ''; P = null; tab = 'home'; render();
    runWaiting(); }

  function quit() {
    dialog('¿Salir del entrenamiento?', 'Se perderá el avance de esta sesión.', 'Salir', function () { clearTimer(); destroyFigs(); keepAwake(false); closeOverlay(); }, true);
  }

  /* ---------- tutorial inicial (también en Ajustes → Acerca de) ---------- */
  var tutI = 0, tutFig = null;
  var TUT = [
    { fig: 'squat', t: '¡Bienvenido a Crece Fit!', d: 'Rutinas sin equipo para principiantes. Entrenas en casa, a tu ritmo y sin complicarte.' },
    { fig: 'jacks', t: 'Un muñequito te enseña', d: 'Cada ejercicio tiene su animación y sus pasos. Mira todos en la pestaña Ejercicios antes de empezar.' },
    { emoji: '🔥', t: 'Mantén tu racha', d: 'Entrena un poco cada día. Suma XP, sube de nivel, cumple tu meta semanal y desbloquea logros. Si faltas un día, un congelamiento salva tu racha.' },
    { emoji: '👆', t: 'Todo por secciones', d: 'Cambia de sección tocando o deslizando hacia los lados. En Ajustes activas el modo manos libres, la voz, el widget y la copia en la nube.' }
  ];
  function tutDraw() {
    var el = $('#tut'); if (!el) return;
    var t = TUT[tutI], last = tutI === TUT.length - 1;
    if (tutFig) { tutFig.destroy(); tutFig = null; }
    el.innerHTML = '<button class="tskip" data-a="tutskip">' + (last ? '' : 'Saltar') + '</button><div class="tbody"><div class="tvis">' + (t.fig ? '<div class="figbox"><svg id="tfig"></svg></div>' : '<div class="temo">' + t.emoji + '</div>') + '</div><h2 class="tt">' + t.t + '</h2><p class="td">' + t.d + '</p></div>' +
      '<div class="tdots">' + TUT.map(function (_, k) { return '<i class="' + (k === tutI ? 'on' : '') + '"></i>'; }).join('') + '</div>' +
      '<div class="tfoot"><button class="btn" data-a="tutnext">' + (last ? '¡Empezar! 💪' : 'Siguiente') + '</button></div>';
    if (t.fig) tutFig = new Fig($('#tfig'), ANIMS[t.fig]);
  }
  function showTutorial() {
    if ($('#tut')) return;
    var el = document.createElement('div'); el.className = 'tut'; el.id = 'tut'; document.body.appendChild(el);
    var x0 = 0;
    el.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    el.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 60) { if (dx < 0 && tutI < TUT.length - 1) { tutI++; tutDraw(); } else if (dx > 0 && tutI > 0) { tutI--; tutDraw(); } }
    }, { passive: true });
    tutI = 0; tutDraw();
  }
  function tutClose() {
    var el = $('#tut'); if (tutFig) { tutFig.destroy(); tutFig = null; }
    if (el && el.parentNode) el.parentNode.removeChild(el);
    S.tutDone = true; save();
  }

  /* ---------- onboarding ---------- */
  var obLvl = 0, obGoal = 'forma';
  function goalOpts() { return Object.keys(GOALS).map(function (k) { return '<button class="opt gopt' + (obGoal === k ? ' on' : '') + '" data-a="obgoal" data-v="' + k + '"><b>' + GOALS[k].e + ' ' + GOALS[k].n + '</b><span>' + GOALS[k].d + '</span></button>'; }).join(''); }
  function lvlOpts() { return LEVELS.map(function (l, i) { return '<button class="opt lopt' + (obLvl === i ? ' on' : '') + '" data-a="oblvl" data-v="' + i + '"><b>' + l.e + ' ' + l.n + '</b><span>' + l.d + '</span></button>'; }).join(''); }
  function profileSheet() {
    var p = S.profile || { goal: 'forma', level: 0 }; obGoal = p.goal; obLvl = p.level;
    sheet('<div class="title">Tu objetivo</div><p class="mut small" style="margin:6px 0 12px">Con esto armamos tus rutinas y los ejercicios.</p><label>¿Qué quieres lograr?</label>' + goalOpts() + '<label>Tu nivel</label>' + lvlOpts() +
      '<div class="note">Se reemplazan tus 4 rutinas por las de tu objetivo. Tu racha y tus récords no se pierden.</div><button class="btn" style="margin-top:14px" data-a="profsave">Guardar y armar mi programa</button>');
  }
  function onboarding() {
    var o = document.createElement('div'); o.className = 'ob'; o.id = 'ob';
    o.innerHTML = '<div class="oblogo">' + (SPLASH_HTML.match(/<svg[\s\S]*?<\/svg>/) || [''])[0].replace('class="lgo"', 'class="lgo" width="84" height="84"') + '</div><div class="title" style="text-align:center;margin:6px 0 4px">Crece Fit</div>' +
      '<p class="mut" style="text-align:center;line-height:1.45;margin-bottom:18px">Rutinas sin equipo, con tutoriales animados, temporizadores y tu racha diaria.</p>' +
      '<label>¿Cómo te llamas? (opcional)</label><input type="text" id="obn" maxlength="20" placeholder="Tu nombre">' +
      '<label>Tu estatura actual en cm (opcional)</label><input type="number" id="obh" inputmode="decimal" placeholder="Ej. 168">' +
      '<label>¿Qué quieres lograr?</label>' + goalOpts() + '<label>Tu nivel</label>' + lvlOpts() +
      '<div class="note">🌱 Sobre la altura: depende mucho de la genética, pero dormir, comer bien, buena postura y ejercicio te ayudan a llegar a tu máximo.</div>' +
      '<button class="btn" style="margin-top:20px" data-a="obstart">¡Empezar!</button>';
    document.body.appendChild(o);
  }

  /* hábitos completos = +15 XP (una vez por día) */


  /* ---------- acciones ---------- */
  function setBool(k) { S.settings[k] = !S.settings[k]; save(); }
  document.addEventListener('pointerdown', function (ev) {
    if (S && S.settings.fx === false) return;
    var t = ev.target.closest && ev.target.closest('.btn,.tab,.mini,.rcard,.exc,.chip,.opt,.seg button,.seg2 button,.sw2'); if (!t) return;
    var r = t.getBoundingClientRect(), d = Math.max(r.width, r.height) * 1.6, e = document.createElement('span');
    e.className = 'rip'; e.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + (ev.clientX - r.left - d / 2) + 'px;top:' + (ev.clientY - r.top - d / 2) + 'px';
    t.classList.add('rp'); t.appendChild(e); setTimeout(function () { if (e.parentNode) e.parentNode.removeChild(e); }, 650);
  }, { passive: true });
  document.addEventListener('click', function (ev) {
    if (ev.target.id === 'sheet') { sheetClose(); return; }
    var t = ev.target.closest('[data-a]'); if (!t) return;
    var a = t.getAttribute('data-a'), v = t.getAttribute('data-v');
    switch (a) {
      case 'tab': if (v === tab) break; if (v === 'set' && tab !== 'set') setSec = null; tab = v; fx.tab = true; vib(6);
        vt(function () { render(true); }); fx.tab = false; break;
      case 'tutnext': if (tutI < TUT.length - 1) { tutI++; tutDraw(); } else tutClose(); break;
      case 'tutskip': tutClose(); break;
      case 'tutopen': showTutorial(); break;
      case 'pn': var pq = v.split(':'); switchPanel(pq[0], pq.slice(1).join(':')); break;
      case 'sec': setSec = v; render(true); break;
      case 'secback': setSec = null; render(true); break;
      case 'start': startWorkout(v); break;
      case 'prev': openPrev(v); break;
      case 'ex': openEx(v); break;
      case 'cat': exCat = v; render(); break;
      case 'closeSheet': sheetClose(); break;
      case 'calp': calOff--; render(); break;
      case 'caln': calOff++; render(); break;
      case 'meas':
        var h = parseFloat($('#mh').value), w = parseFloat($('#mw').value);
        if (!h && !w) { toast('Escribe tu estatura o peso'); break; }
        if (h && (h < 80 || h > 250)) { toast('Revisa la estatura (cm)'); break; }
        S.meas.push({ d: today(), h: h || 0, w: w || 0 }); save(); toast('Medida guardada ✅'); render(); break;
      case 'tday': var ix = +v, cur = (tdArr() || [0, 1, 2, 3, 4, 5, 6]).slice(), pos = cur.indexOf(ix);
        if (pos >= 0) { if (cur.length === 1) { toast('Deja al menos un día'); break; } cur.splice(pos, 1); } else cur.push(ix);
        cur.sort(function (a, b) { return a - b; }); S.settings.tdays = cur.length === 7 ? null : cur; setTDays(); render(); break;
      case 'tdall': S.settings.tdays = null; setTDays(); render(); break;
      case 'theme': S.settings.theme = v; save(); applyTheme(); render(); break;
      case 'style': S.settings.style = v; save(); applyTheme(); render(); break;
      case 'mode': S.settings.mode = v; save(); applyTheme(); render(); break;
      case 'tog':
        setBool(v); if (v === 'fx' || v === 'black') applyTheme();
        if (v === 'voice' && S.settings.voice) say('Voz activada');
        if (v === 'stats') { if (S.settings.stats) { statsPing(true); } else statsDelete(); }
        if (v === 'smart') syncReminder();
        if (v === 'rem' || v === 'risk') { if ((S.settings.rem || S.settings.risk) && AND() && AND().requestNotif) { try { AND().requestNotif(); } catch (e) { } } syncReminder(); }
        render(); break;
      case 'backup': var js = JSON.stringify(S);
        sheet('<div class="title" style="font-size:22px">Copia de seguridad</div><p class="mut small" style="margin:8px 0">Copia este texto y guárdalo (notas, mensaje a ti mismo…). Para restaurar, pégalo en “Importar”.</p><textarea id="bk" rows="7" readonly>' + esc(js) + '</textarea><div class="row" style="margin-top:12px"><button class="btn sm sp" data-a="copybk">Copiar</button><button class="btn sec sm sp" data-a="sharebk">Compartir</button></div>'); break;
      case 'copybk':
        var ta = $('#bk'); ta.select();
        try { if (AND() && AND().copy) AND().copy(ta.value); else document.execCommand('copy'); toast('Copiado ✅'); } catch (e) { toast('Selecciona y copia el texto'); } break;
      case 'sharebk': try { if (AND() && AND().share) AND().share($('#bk').value); else toast('Usa Copiar'); } catch (e) { } break;
      case 'restore':
        sheet('<div class="title" style="font-size:22px">Importar copia</div><p class="mut small" style="margin:8px 0">Pega aquí tu copia de seguridad. Esto reemplaza tus datos actuales.</p><textarea id="rs" rows="7" placeholder="Pega aquí…" style="-webkit-user-select:text"></textarea><button class="btn" style="margin-top:12px" data-a="dorestore">Restaurar</button>'); break;
      case 'dorestore':
        try { var o = JSON.parse($('#rs').value); if (!o || !o.settings || !o.days) throw 0; S = o; save(); load(); save(); sheetClose(); toast('Datos restaurados ✅'); render(); syncReminder(); }
        catch (e) { toast('Texto no válido'); } break;
      case 'reset':
        dialog('¿Borrar todo?', 'Se eliminarán tu racha, historial y progreso. No se puede deshacer.', 'Borrar', function () { statsDelete(); try { localStorage.removeItem(KEY); } catch (e) { } S = null; load(); save(); applyTheme(); onboarding(); render(true); syncReminder(); }, true); break;
      case 'opt': var kv = v.split(':'); S.settings[kv[0]] = isNaN(kv[1]) ? kv[1] : +kv[1]; save(); if (kv[0] === 'perf') applyTheme(); render(); break;
      case 'hbv': hbView = v; switchPanelRefresh2(); break;
      case 'hbcat': hbCat = v; switchPanelRefresh2(); break;
      case 'hbt': var dd0 = today(); S.hb.log[dd0] = S.hb.log[dd0] || {}; S.hb.log[dd0][v] = S.hb.log[dd0][v] ? 0 : 1; fx.hab = v; save(); hbXP(); switchPanelRefresh2(); fx.hab = null; break;
      case 'hbi': hbSheet(v); break;
      case 'hbadd': if (S.hb.act.indexOf(v) < 0) S.hb.act.push(v); save(); toast('Hábito añadido'); sheetClose(); switchPanelRefresh2(); break;
      case 'hbrm': S.hb.act = S.hb.act.filter(function (x) { return x !== v; }); save(); sheetClose(); switchPanelRefresh2(); break;
      case 'hbpack': HPACKS.forEach(function (p) { if (p.id === v) p.ids.forEach(function (id) { if (S.hb.act.indexOf(id) < 0) S.hb.act.push(id); }); }); save(); toast('Colección añadida'); hbView = 'hoy'; switchPanelRefresh2(); break;
      case 'hbnew': hbNewSheet(); break;
      case 'hbico': hbNewSheet.ico = +v; Array.prototype.forEach.call(document.querySelectorAll('.hic'), function (b) { b.classList.toggle('on', b.getAttribute('data-v') === v); }); break;
      case 'hbcc': hbNewSheet.cat = v; Array.prototype.forEach.call(document.querySelectorAll('.hcc'), function (b) { b.classList.toggle('on', b.getAttribute('data-v') === v); }); break;
      case 'hbsave':
        var hn = ($('#hbn').value || '').trim(); if (!hn) { toast('Escribe un nombre'); break; }
        var hid2 = 'c_' + Date.now(); S.hb.custom.push({ id: hid2, n: hn, e: HB_ICONS[hbNewSheet.ico || 0], cat: hbNewSheet.cat || 'Disciplina' }); S.hb.act.push(hid2); save(); sheetClose(); hbView = 'hoy'; switchPanelRefresh2(); toast('Hábito creado'); break;
      case 'slp':
        var hs = hab(); hs.sl = Math.max(3, Math.min(12, (hs.sl || 7.5) + 0.5 * (+v))); save(); hbXP(); if (tab === 'home') switchPanelRefresh2(); else render(); break;
      case 'evx': progEx = v; render(); break;
      case 'planopen': openPlan(); break;
      case 'planstart': S.plan = { start: today() }; S.planDone = false; save(); sheetClose(); toast('📅 ¡Plan iniciado! Hoy es el día 1'); render(); break;
      case 'planstop': dialog('¿Dejar el plan?', 'Tu progreso y tu racha no se pierden. Volverás a las rutinas en rotación.', 'Dejar plan', function () { S.plan = null; save(); sheetClose(); render(); }, true); break;
      case 'crnew': openBuilder(null); break;
      case 'cred': openBuilder(v); break;
      case 'crdel': dialog('¿Eliminar rutina?', 'Esta rutina se borrará. No se puede deshacer.', 'Eliminar', function () { S.custom = S.custom.filter(function (c) { return c.id !== v; }); save(); sheetClose(); render(); }, true); break;
      case 'cru': case 'crd':
        var sh = $('#sheet .sheet'), sc = sh ? sh.scrollTop : 0;
        cr.sets[v] = Math.max(0, Math.min(5, cr.sets[v] + (a === 'cru' ? 1 : -1))); renderBuilder(sc); break;
      case 'crsave':
        var slots = []; CHAIN_KEYS.forEach(function (k) { if (cr.sets[k] > 0) slots.push([k, cr.sets[k]]); });
        if (!slots.length) { toast('Elige al menos un ejercicio'); break; }
        var nm = (cr.name || '').trim() || 'Mi rutina';
        if (cr.id) { S.custom.forEach(function (c) { if (c.id === cr.id) { c.name = nm; c.slots = slots; } }); }
        else S.custom.push({ id: 'U' + Date.now(), name: nm, slots: slots });
        save(); sheetClose(); toast('Rutina guardada ✅'); render(); break;
      case 'adj': adjust(+v); break;
      case 'statsyes': S.settings.stats = true; save(); dialogClose(); statsPing(true); statEvent('consent', { v: 1 }); toast('¡Gracias! 💙'); break;
      case 'statsno': S.settings.stats = false; save(); dialogClose(); break;
      case 'pinw':
        try { if ((AND().pinWidget2 ? AND().pinWidget2(v || 'streak') : AND().pinWidget())) toast('Elige dónde poner el widget 👆'); else toast('Mantén pulsado un espacio vacío de tu pantalla → Widgets → Crece Fit'); } catch (e) { }
        break;
      case 'cloudon': cloudOn(); break;
      case 'cloudsave': cloudSave(false).then(function () { render(); }); break;
      case 'cloudauto': cloudCfg().auto = !cloudCfg().auto; save(); render(); break;
      case 'cloudcopy': try { if (AND() && AND().copy) AND().copy(cloudCfg().code); toast('Código copiado 📋'); } catch (e) { } break;
      case 'cloudrestore':
        sheet('<div class="title" style="font-size:22px">☁️ Restaurar desde la nube</div><p class="mut small" style="margin:8px 0">Escribe el código de tu copia (lo ves en Ajustes del otro teléfono).</p><input type="text" id="ccode" maxlength="19" placeholder="XXXX-XXXX-XXXX-XXXX" style="text-transform:uppercase;letter-spacing:1px"><button class="btn" style="margin-top:12px" data-a="cloudfind">Buscar copia</button>'); break;
      case 'cloudfind': cloudFind(($('#ccode').value || '')); break;
      case 'cloudoff':
        dialog('¿Desactivar la copia?', 'Se borrará la copia guardada en la nube y este teléfono dejará de subirla. Tus datos locales no se tocan.', 'Desactivar', function () { cloudOff(); }, true); break;
      case 'gosite': dialogClose(); openSite(); break;
      case 'apkno': if (apkInfo) { S.apkDismiss = apkInfo.code; save(); } render(); break;
      case 'updcheck':
        upd.shown = false; upd.apkShown = false; toast('Buscando…');
        try { if (AND() && AND().checkNow) AND().checkNow(); } catch (e) { }
        jsCheck(true); break;
      case 'updno': dialogClose(); break;
      case 'updgo':
        upd.busy = true; S.updTry = { from: window.APP_VERSION || 0, t: Date.now() }; save();
        $('#upd').innerHTML = '<h3 id="uph">Actualizando…</h3><svg id="uprk" width="190" height="190" style="display:block;margin:6px auto 0"></svg><div class="upct" id="upt" style="font-size:30px">0%</div><p class="mut small" id="upn" style="text-align:center;margin-top:6px">No cierres la app</p>'; startRocket($('#uprk'));
        try { if (AND() && AND().startUpdate) AND().startUpdate(); else { upd.busy = false; dialogClose(); location.reload(); } } catch (e) { window.__updateError(); }
        break;
      case 'mno': dialogClose(); break;
      case 'myes': var f = dialog.fn; dialogClose(); if (f) f(); break;
      case 'oblvl': obLvl = +v; Array.prototype.forEach.call(document.querySelectorAll('.lopt'), function (b) { b.classList.toggle('on', b.getAttribute('data-v') === v); }); break;
      case 'obgoal': obGoal = v; Array.prototype.forEach.call(document.querySelectorAll('.gopt'), function (b) { b.classList.toggle('on', b.getAttribute('data-v') === v); }); break;
      case 'profopen': profileSheet(); break;
      case 'studio': try { var su = 'https://daijstudio.daijstudio.workers.dev/studio/'; if (AND() && AND().openUrl) AND().openUrl(su); else if (AND() && AND().copy) { AND().copy(su); toast('Enlace copiado'); } else window.open(su, '_blank'); } catch (e) { } break;
      case 'boxclasses': sheetClasses(); break;
      case 'chalstart': S.chal = { id: v, start: today(), done: {}, last: '' }; save(); toast('Reto iniciado: ' + CHALLENGES[v].n); switchPanelRefresh2(); break;
      case 'chalquit': dialog('¿Abandonar el reto?', 'Perderás el progreso de este reto. Tu racha y demás datos no se tocan.', 'Abandonar', function () { S.chal = null; save(); switchPanelRefresh2(); }, true); break;
      case 'facerout': sheetFaceRoutines(); break;
      case 'faceguide': sheetFaceGuide(); break;
      case 'fset': foodRead(); var kv = v.split(':'); S.food[kv[0]] = kv[0] === 'act' ? +kv[1] : kv[1]; save(); S.food.done = false; var pn1 = $('#pnl'); if (pn1) pn1.innerHTML = foodPanel('plan'); break;
      case 'fcalc':
        foodRead(); if (!foodCalc(S.food)) { toast('Completa edad, peso y estatura'); break; }
        S.food.done = true; save(); render(); break;
      case 'fedit': S.food.done = false; save(); render(); break;
      case 'fdayset': fDay = +v; switchPanelRefresh(); break;
      case 'fview': recipeSheet(v); break;
      case 'fadd': foodAdd(v); sheetClose(); if (pst.food === 'plan') switchPanelRefresh(); break;
      case 'fdel': fLog().splice(+v, 1); save(); switchPanelRefresh(); break;
      case 'fpick': foodPick(); break;
      case 'fpickt': fType = v; foodPick(); break;
      case 'fcust':
        sheet('<div class="title">Comida manual</div><label>¿Qué comiste?</label><input type="text" id="cfn" maxlength="30" placeholder="Ej. Arroz con pollo"><div class="row"><div class="sp"><label>Calorías</label><input type="number" id="cfk" inputmode="numeric" placeholder="500"></div><div class="sp"><label>Proteína (g)</label><input type="number" id="cfp" inputmode="numeric" placeholder="25"></div></div><button class="btn" style="margin-top:14px" data-a="fcsave">Guardar</button>'); break;
      case 'fcsave':
        var ck = parseInt($('#cfk').value, 10); if (!(ck > 0)) { toast('Escribe las calorías'); break; }
        fLog().push({ n: ($('#cfn').value || 'Comida').trim() || 'Comida', k: ck, p: parseInt($('#cfp').value, 10) || 0 }); save(); sheetClose(); switchPanelRefresh(); break;
      case 'fall':
        var dd = menuDay(fDay, (S.food.goal === 'gain' || S.food.goal === 'soft') ? 'gain' : 'keep'); dd.forEach(function (s2) { var r = RECIPES[s2[1]]; fLog().push({ id: s2[1], n: r[1], k: r[3], p: r[4] }); }); save(); toast('✅ Día registrado'); break;
      case 'fshop': shopSheet(); break;
      case 'ftype': fType = v; switchPanelRefresh(); break;
      case 'fonly': fOnly = v; switchPanelRefresh(); break;
      case 'ffav': if (S.food.fav[v]) delete S.food.fav[v]; else S.food.fav[v] = 1; save(); recipeSheet(v); break;
      case 'fwt':
        var wv = parseFloat($('#fwt').value); if (!(wv >= 20 && wv <= 300)) { toast('Escribe un peso válido'); break; }
        var lh2 = 0; S.meas.forEach(function (m) { if (m.h) lh2 = m.h; });
        S.meas.push({ d: today(), h: 0, w: wv }); S.food.w = wv; save(); toast('Peso guardado ✅'); render(); break;
      case 'profsave': sheetClose(); applyProfile(obGoal, obLvl, true); toast('✅ Programa listo: ' + GOALS[obGoal].n + ' · ' + LEVELS[obLvl].n); render(true); break;
      case 'obstart':
        S = fresh(); S.setup = true; S.name = ($('#obn').value || '').trim(); applyProfile(obGoal, obLvl, true);
        var hh = parseFloat($('#obh').value); if (hh >= 80 && hh <= 250) S.meas.push({ d: today(), h: hh, w: 0 });
        save(); document.body.removeChild($('#ob')); render(); showTutorial(); break;
      // reproductor
      case 'quit': quit(); break;
      case 'pp': pauseToggle(); break;
      case 'cnt':
        if (S.settings.hands) break;
        P.count++; var st = P.steps[P.i], c = $('#cnt');
        $('#cn').textContent = P.count; vib(15); beep(900, 50, 0.15); say(String(P.count));
        c.classList.remove('hit'); void c.offsetWidth; c.classList.add('hit');
        if (P.count >= st.val) { c.classList.add('full'); var db = document.querySelector('[data-a=done]'); if (db) db.classList.add('glow'); if (P.count === st.val) { beep(1200, 250, 0.3); vib(120); } }
        break;
      case 'done': completeStep(); break;
      case 'pnext': next(); break;
      case 'pprev': prev(); break;
      case 'plus': P.end += 15000; P.total += 15; break;
      case 'fb':
        var m = +v; S.last.mult = m; S.chains = applyProg(S.last.prev, S.last.done, m);
        if (S.last.donex) { var bx = clone(S.last.prevx || {}); S.last.donex.forEach(function (k) { if (bx[k] == null) bx[k] = defv(k); }); S.exv = applyProgX(bx, S.last.donex, m); }
        save();
        Array.prototype.forEach.call(document.querySelectorAll('.fb button'), function (b) { b.classList.toggle('on', b.getAttribute('data-v') === v); });
        $('#chg').innerHTML = changesHTML(); break;
      case 'close': closeOverlay(); break;
    }
  });
  var tx = 0, ty = 0, tOK = false;
  document.addEventListener('touchstart', function (e) {
    var t = e.touches[0]; tx = t.clientX; ty = t.clientY;
    tOK = !!(e.target.closest && e.target.closest('.pnl') && !e.target.closest('input,textarea,.noswipe'));
  }, { passive: true });
  document.addEventListener('touchend', function (e) {
    if (!tOK) return; tOK = false;
    var t = e.changedTouches[0], dx = t.clientX - tx, dy = t.clientY - ty;
    if (Math.abs(dx) < 60 || Math.abs(dy) > 50 || Math.abs(dx) < Math.abs(dy) * 1.8) return;
    var pnl = $('#pnl'); if (!pnl) return;
    var g = pnl.getAttribute('data-g'), ks = PKEYS[g], i = ks.indexOf(pst[g]), j = dx < 0 ? i + 1 : i - 1;
    if (j >= 0 && j < ks.length) switchPanel(g, ks[j]);
  }, { passive: true });
  document.addEventListener('input', function (ev) {
    var t = ev.target, k = t.getAttribute && t.getAttribute('data-set'); if (!k) return;
    if (k === 'fq') { fQ = t.value; var pf = $('#pnl'); if (pf) pf.innerHTML = foodPanel('rec'); var qi = $('#fq'); if (qi) { qi.focus(); try { qi.setSelectionRange(fQ.length, fQ.length); } catch (e) { } } return; }
    if (k === 'exq') { exQ = t.value; var pn = $('#pnl'); if (pn) { destroyFigs(); pn.innerHTML = exPanel(pst.ex); mountThumbs(); } return; }
    if (k === 'name') { S.name = t.value.trim(); save(); }
    else if (k === 'rest') { S.settings.rest = +t.value; var r = $('#rv'); if (r) r.textContent = t.value + ' s'; save(); }
    else if (k === 'crname') { if (cr) cr.name = t.value; }
    else if (k === 'rtime') { var p = t.value.split(':'); if (p.length === 2) { S.settings.rh = +p[0]; S.settings.rm = +p[1]; save(); syncReminder(); } }
  });

  // botón atrás de Android
  window.__back = function () {
    if (upd.busy) return true;
    if ($('#tut')) { tutClose(); return true; }
    if ($('#modal').className === 'on') { dialogClose(); return true; }
    if ($('#sheet').className === 'on') { sheetClose(); return true; }
    if ($('#overlay').className === 'on') { if (P && P.steps[P.i]) quit(); else closeOverlay(); return true; }
    if ($('#ob')) return false;
    if (tab === 'set' && setSec) { setSec = null; render(true); return true; }
    if (tab !== 'home') { tab = 'home'; render(); return true; }
    return false;
  };

  /* ---------- actualizaciones: dos tipos ----------
     1) De contenido (sin instalar): botón Actualizar con porcentaje y la app se cierra.
     2) De APK (hay que instalar): aviso con botón que lleva a la página de descargas. */
  var SITE = 'https://daijstudio.daijstudio.workers.dev/descargar/';
  var REMOTE = 'https://raw.githubusercontent.com/Anthonyxddddd/crece-fit-web/main/';
  var upd = { v: 0, busy: false, shown: false, apkShown: false, waitFn: null };
  var jsStat = '', natStat = '', apkInfo = null, apkReq = false;
  var APK_NAMES = { 1: '1.0', 2: '1.1', 3: '1.2', 4: '1.3', 5: '1.4', 6: '1.5' };

  function apkCode() {
    var a = AND(); if (!a) return 0;
    try { if (a.apkCode) return a.apkCode(); } catch (e) { }
    if (a.checkNow) return 5; if (a.startUpdate) return 4; if (a.speak) return 3; if (a.setReminder) return 2; return 1;
  }
  function apkName() {
    try { if (AND() && AND().apkName) return AND().apkName(); } catch (e) { }
    return APK_NAMES[apkCode()] || '?';
  }
  function openSite() {
    try {
      if (AND() && AND().openUrl) AND().openUrl(SITE);
      else if (AND() && AND().copy) { AND().copy(SITE); toast('Enlace copiado: pégalo en tu navegador 🌐'); }
      else window.open(SITE, '_blank');
    } catch (e) { }
  }
  function deferOrShow(fn) { if (P || $('#ob')) { upd.waitFn = fn; return; } fn(); }
  function runWaiting() { if (upd.waitFn) { var f = upd.waitFn; upd.waitFn = null; f(); } }


  /* ---------- Animación de actualización: cohete de líneas -> check ---------- */
  var RK = { N: 220, SRC: null, TGT: null };
  function rkSamp(d, n) { var p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); var L = p.getTotalLength(), r = [], i, q; for (i = 0; i < n; i++) { q = p.getPointAtLength(L * i / (n - 1)); r.push([q.x, q.y]); } return r; }
  function rkEase(t) { t = Math.max(0, Math.min(1, t)); return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function rkRnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function startRocket(svg) {
    var A = getComputedStyle(document.documentElement).getPropertyValue('--acc').trim() || '#4aa8ff', MUT = (window.FigColors && window.FigColors.ground) || '#39406b';
    var RKD = 'M85 82 L85 72 L74 56 L75.5 56 C76 44 72 28 60 14 C48 28 44 44 44.5 56 L46 56 L35 72 L35 82 L46 74 L74 74 Z';
    if (!RK.SRC) {
      RK.SRC = rkSamp('M24 108 L96 108 L85 82 L85 72 L74 56 L75.5 56 C76 44 72 28 60 14 C48 28 44 44 44.5 56 L46 56 L35 72 L35 82 L46 74 L74 74 L85 82', RK.N);
      RK.TGT = rkSamp('M38 62 L54 77 L84 44', RK.N);
    }
    svg.setAttribute('viewBox', '0 0 120 120');
    var st = { shown: 0, target: 0, t0: performance.now(), tf: -1, raf: 0 };
    upd.rk = st;
    function flame(t) { var k = .7 + .3 * Math.sin(t * 38), k2 = .7 + .3 * Math.sin(t * 31 + 1.7); return '<g fill="none" stroke="' + A + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M55 80 Q60 ' + (88 + 18 * k) + ' 65 80"/><path d="M60 86 L60 ' + (92 + 12 * k2) + '" opacity=".7"/></g>'; }
    function speed(t, fade) { var o = '', i; for (i = 0; i < 9; i++) { var x = 14 + rkRnd(i) * 92, sp = 1.1 + rkRnd(i + 9) * .9, y = ((t * sp * 140 + rkRnd(i + 20) * 160) % 160) - 20, len = 10 + rkRnd(i + 5) * 14; if (Math.abs(x - 60) < 22) continue; o += '<line x1="' + x.toFixed(1) + '" y1="' + y.toFixed(1) + '" x2="' + x.toFixed(1) + '" y2="' + (y - len).toFixed(1) + '" stroke="' + A + '" stroke-width="2" stroke-linecap="round" opacity="' + ((.18 + .3 * rkRnd(i + 3)) * fade).toFixed(2) + '"/>'; } return o; }
    function frame(now) {
      if (!svg.isConnected) return;
      var dt = (now - (st.last || now)) / 1000; st.last = now;
      var t = (now - st.t0) / 1000, o = '';
      // la barra alcanza al avance real (rápido) para que la animación se vea aunque la descarga sea corta
      if (st.shown < st.target) st.shown = Math.min(st.target, st.shown + Math.max(dt * 260, (st.target - st.shown) * dt * 6));
      var p = st.shown / 100, BX0 = 24, BX1 = 96, BY = 108;
      if (st.tf < 0 && st.shown >= 100) st.tf = t;
      if (st.tf < 0) {
        var shake = Math.sin(t * 60) * .7 + Math.sin(t * 47) * .5, bob = Math.sin(t * 3) * 2.5;
        o += speed(t, 1) + '<g transform="translate(' + shake.toFixed(2) + ',' + (bob - 6).toFixed(2) + ')">' + flame(t) + '<g fill="none" stroke="' + A + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="' + RKD + '"/><circle cx="60" cy="42" r="7"/></g></g>';
        o += '<line x1="' + BX0 + '" y1="' + BY + '" x2="' + BX1 + '" y2="' + BY + '" stroke="' + MUT + '" stroke-width="3" stroke-linecap="round"/><line x1="' + BX0 + '" y1="' + BY + '" x2="' + (BX0 + (BX1 - BX0) * p).toFixed(1) + '" y2="' + BY + '" stroke="' + A + '" stroke-width="3.4" stroke-linecap="round"/>';
      } else {
        var u = t - st.tf, PA = .26, PM = .6;
        o += speed(t, Math.max(0, 1 - u / .2));
        if (u < PA) {
          var q = rkEase(u / PA);
          if (u < .12) o += '<g transform="translate(0,-6)" opacity="' + (1 - u / .12).toFixed(2) + '">' + flame(t) + '</g>';
          o += '<g transform="translate(0,' + (-6 * (1 - q)).toFixed(2) + ')" fill="none" stroke="' + A + '" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="' + RKD + '"/><circle cx="60" cy="42" r="' + (7 * (1 - q)).toFixed(2) + '" opacity="' + (1 - q).toFixed(2) + '"/></g>';
          o += '<line x1="' + BX0 + '" y1="' + BY + '" x2="' + BX1 + '" y2="' + BY + '" stroke="' + A + '" stroke-width="3.2" stroke-linecap="round"/>';
          o += '<path d="M96 108 L85 82" fill="none" stroke="' + A + '" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="28" stroke-dashoffset="' + (28 * (1 - q)).toFixed(1) + '"/>';
        } else {
          var m = rkEase(Math.min(1, (u - PA) / PM)), d = '', i;
          for (i = 0; i < RK.N; i++) { d += (i ? ' L' : 'M') + (RK.SRC[i][0] + (RK.TGT[i][0] - RK.SRC[i][0]) * m).toFixed(2) + ' ' + (RK.SRC[i][1] + (RK.TGT[i][1] - RK.SRC[i][1]) * m).toFixed(2); }
          var cu = rkEase(Math.max(0, Math.min(1, (u - PA - PM * .25) / (PM * .8)))), CC = 2 * Math.PI * 44, pul = 1 + Math.sin(Math.max(0, Math.min(1, (u - PA - PM * .85) / .4)) * Math.PI) * .06;
          o += '<g transform="translate(60,60) scale(' + pul.toFixed(3) + ') translate(-60,-60)"><circle cx="60" cy="60" r="44" fill="none" stroke="' + A + '" stroke-width="3.6" stroke-linecap="round" stroke-dasharray="' + CC.toFixed(1) + '" stroke-dashoffset="' + (CC * (1 - cu)).toFixed(1) + '" transform="rotate(-90 60 60)"/>';
          o += '<path d="' + d + '" fill="none" stroke="' + A + '" stroke-width="' + (3.2 + m * 2.2).toFixed(2) + '" stroke-linecap="round" stroke-linejoin="round"/></g>';
          var wv = (u - PA - PM * .9) / .6; if (wv > 0 && wv < 1) o += '<circle cx="60" cy="60" r="' + (46 + wv * 20).toFixed(1) + '" fill="none" stroke="' + A + '" stroke-width="2" opacity="' + (.5 * (1 - wv)).toFixed(2) + '"/>';
        }
      }
      svg.innerHTML = o;
      st.raf = requestAnimationFrame(frame);
    }
    st.raf = requestAnimationFrame(frame);
  }
  function showUpd() {
    var m = $('#modal');
    m.innerHTML = '<div class="dlg" id="upd"><h3>🚀 Actualización disponible</h3><p class="mut" style="line-height:1.45">Hay mejoras nuevas y <b>no necesitas instalar nada</b>. Se descargan ahora: la app se cerrará sola y, al abrirla de nuevo, ya estará actualizada.</p>' +
      '<div class="row" style="margin-top:18px"><button class="btn ghost sm sp" data-a="updno">Más tarde</button><button class="btn sm sp" data-a="updgo">Actualizar</button></div></div>';
    m.className = 'on';
  }
  function notesList(info) {
    return (info && info.notes && info.notes.length) ? '<ul class="mut small" style="margin:10px 0 0;padding-left:18px;line-height:1.5">' + info.notes.slice(0, 3).map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>' : '';
  }
  function showApkDlg(info, required) {
    var m = $('#modal'), v = info && info.version ? info.version : '?';
    m.innerHTML = '<div class="dlg"><h3>📲 ' + (required ? 'Necesitas la nueva versión' : 'Nueva versión disponible') + '</h3><p class="mut" style="line-height:1.45">' +
      (required ? 'Esta actualización necesita instalar un APK nuevo (v' + esc(v) + '). ' : 'Hay un APK nuevo (v' + esc(v) + ') con mejoras. ') +
      'Descárgalo desde la página, ábrelo e instálalo encima: <b>no pierdes tu progreso ni tu racha</b>.</p>' + notesList(info) +
      '<div class="row" style="margin-top:18px"><button class="btn ghost sm sp" data-a="updno">Más tarde</button><button class="btn sm sp" data-a="gosite">🌐 Ir a descargar</button></div></div>';
    m.className = 'on';
  }
  function updStatusText() {
    try { if (AND() && AND().updateStatus) natStat = AND().updateStatus(); } catch (e) { }
    return (natStat || 'La app busca actualizaciones al abrirse.') + (jsStat ? ' · ' + jsStat : '');
  }

  /* trae version.json (contenido) y descargar/apk.json (APK) */
  function loadMeta(cb) {
    var out = { web: null, apk: null }, n = 0;
    function fin() { if (++n === 2) cb(out); }
    function get(path, key) {
      try { fetch(REMOTE + path + '?t=' + Date.now()).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (o) { out[key] = o; fin(); }, function () { fin(); }); }
      catch (e) { fin(); }
    }
    get('version.json', 'web'); get('descargar/apk.json', 'apk');
  }
  /* decide qué avisar: APK obligatorio > actualización de contenido > APK opcional */
  function decide(out, nativeV, manual) {
    if (!AND()) return;   // en un navegador (sin la app) no hay nada que actualizar
    var code = apkCode(), web = out.web, apk = out.apk, canOta = !!(AND() && AND().startUpdate);
    apkInfo = (apk && apk.code > code) ? apk : null;
    apkReq = !!(web && (web.minApk || 0) > code);
    var webNew = canOta && !!(nativeV || (web && web.version > (window.APP_VERSION || 0)));
    if (!web && !apk) { if (nativeV) deferOrShow(showUpd); else if (manual) toast('No se pudo consultar. Revisa tu internet.'); return; }
    if (apkReq) {
      if (manual || !upd.apkShown) { upd.apkShown = true; deferOrShow(function () { showApkDlg(apk, true); }); }
    } else if (webNew) {
      if (manual) upd.shown = false;
      if (!upd.shown) { upd.shown = true; upd.v = nativeV || (web && web.version); deferOrShow(showUpd); }
    } else if (manual) {
      toast(apkInfo ? 'Hay una versión nueva del APK 📲' : 'Ya tienes lo último ✅');
      if (apkInfo) deferOrShow(function () { showApkDlg(apk, false); });
    }
    if (tab === 'home' && !P && !upd.busy) render();
    if (tab === 'set' && !P && !upd.busy) render();
  }
  function jsCheck(manual) {
    loadMeta(function (out) {
      jsStat = out.web ? 'Web: v' + out.web.version : 'Sin conexión con la web';
      decide(out, 0, manual);
    });
  }
  // avisos que manda la app nativa
  window.__updateAvailable = function (v) {
    if (upd.busy) return;
    loadMeta(function (out) { decide(out, v, false); });
  };
  window.__updateStatus = function (m, manual) {
    natStat = m;
    if (manual) toast(m);
    if (tab === 'set' && !upd.busy && !P) render();
  };
  window.__updateProgress = function (p) {
    var i = $('#upi'), t = $('#upt'), h = $('#uph');
    if (i) i.style.width = p + '%';
    if (upd.rk) upd.rk.target = p;
    if (t) t.textContent = p + '%';
    if (p >= 100 && h) { h.textContent = '¡Listo! Cerrando la app…'; var n = $('#upn'); if (n) n.textContent = 'La próxima vez que entres ya estará actualizada'; }
  };
  window.__updateError = function (m) {
    statEvent('upd_err', { m: String(m || '').slice(0, 120) });
    upd.busy = false; dialogClose(); natStat = m || natStat;
    dialog('No se pudo actualizar', esc(m || 'Revisa tu internet e inténtalo de nuevo.'), 'Entendido', function () { }, false);
    if (tab === 'set') render();
  };
  // compatibilidad con versiones anteriores de la app (descargaban en silencio)
  window.__updateReady = function () {
    if (!P && !$('#ob')) dialog('Actualización lista ✨', 'Hay una versión nueva de la app.', 'Actualizar', function () { location.reload(); });
    else toast('Actualización lista: se aplicará al reabrir la app');
  };

  document.addEventListener('visibilitychange', function () { if (!document.hidden && !P) { autoFreezeMsg(); render(); } });
  function autoFreezeMsg() { if (S.setup && autoFreeze()) toast('❄️ Usamos un congelamiento: ¡tu racha sigue viva!'); }
  load(); checkBadges(true); applyProgram(); autoFreezeMsg(); applyTheme(); render(true); syncReminder();
/* animación de descarga: un círculo que se llena como agua y termina con una palomita y confeti */
function startFill(svg){
 var A=getComputedStyle(document.documentElement).getPropertyValue('--acc').trim()||'#4aa8ff',T='rgba(128,140,180,.28)',C=2*Math.PI*52;
 svg.setAttribute('viewBox','0 0 120 120');
 var st={shown:0,target:0,t0:performance.now(),tf:-1,raf:0,last:0};if(typeof upd!=='undefined')upd.rk=st;
 var id='fl'+Math.floor(Math.random()*1e6),q=function(s){return svg.querySelector('#'+id+s)};
 svg.innerHTML='<defs><clipPath id="'+id+'c"><circle cx="60" cy="60" r="43"/></clipPath><linearGradient id="'+id+'g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+A+'" stop-opacity=".95"/><stop offset="1" stop-color="'+A+'" stop-opacity=".5"/></linearGradient></defs>'+
  '<circle id="'+id+'s" cx="60" cy="60" r="52" fill="none" stroke="'+A+'" stroke-width="2" opacity="0"/>'+
  '<circle cx="60" cy="60" r="52" fill="none" stroke="'+T+'" stroke-width="4"/>'+
  '<circle id="'+id+'r" cx="60" cy="60" r="52" fill="none" stroke="'+A+'" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="'+C.toFixed(1)+'" stroke-dashoffset="'+C.toFixed(1)+'" transform="rotate(-90 60 60)"/>'+
  '<circle cx="60" cy="60" r="43" fill="rgba(128,140,180,.12)"/>'+
  '<g clip-path="url(#'+id+'c)"><path id="'+id+'b" fill="'+A+'" opacity=".35"/><path id="'+id+'w" fill="url(#'+id+'g)"/><g id="'+id+'p" fill="#fff"></g></g>'+
  '<g id="'+id+'a" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M60 34v31M46 52l14 14 14-14"/><path d="M44 80h32"/></g>'+
  '<path id="'+id+'k" d="M40 62l14 14 27-30" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="70" stroke-dashoffset="70" opacity="0"/>'+
  '<g id="'+id+'x"></g>';
 var ring=q('r'),wB=q('b'),wF=q('w'),bub=q('p'),arr=q('a'),chk=q('k'),shock=q('s'),conf=q('x'),COL=[A,'#ffb04a','#ffd166','#fff','#c084fc','#ff6fa8'];
 function ease(t){t=Math.max(0,Math.min(1,t));return 1-Math.pow(1-t,3)}
 function wave(lv,amp,ph,t){var d='M8,'+(lv+amp*Math.sin(8*.11+t*ph)).toFixed(1),x;for(x=14;x<=112;x+=6)d+=' L'+x+','+(lv+amp*Math.sin(x*.11+t*ph)).toFixed(1);return d+' L112,124 L8,124Z'}
 function frame(now){
  if(!svg.isConnected)return;
  var dt=Math.min(.1,(now-(st.last||now))/1000);st.last=now;var t=(now-st.t0)/1000;
  if(st.shown<st.target)st.shown=Math.min(st.target,st.shown+Math.max(dt*55,(st.target-st.shown)*dt*5));
  var p=st.shown/100,done=st.tf>=0;if(!done&&st.shown>=100)st.tf=t,done=true;
  var u=done?t-st.tf:0,lv=103-86*p-(done?ease(u/.5)*8:0),amp=done?Math.max(0,3.4*(1-u/.5)):3.4*(1-p*.35);
  ring.setAttribute('stroke-dashoffset',(C*(1-p)).toFixed(1));
  wB.setAttribute('d',wave(lv-1.5,amp*1.2,2.1,t+1.3));wF.setAttribute('d',wave(lv,amp,3.2,t));
  var b='',i;if(!done&&p>.03)for(i=0;i<6;i++){var span=Math.max(10,103-lv-8),y=100-((t*(9+i*3.2)+i*23)%span);if(y>lv+4){b+='<circle cx="'+(30+i*12+4*Math.sin(t*1.7+i)).toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(1.2+i%3*.5)+'" opacity=".45"/>'}}
  bub.innerHTML=b;
  if(!done){arr.setAttribute('transform','translate(0,'+(2.2*Math.sin(t*4.2)).toFixed(2)+')');arr.setAttribute('opacity','1');chk.setAttribute('opacity','0')}
  else{arr.setAttribute('opacity',Math.max(0,1-u/.18).toFixed(2));var k=ease((u-.12)/.45);chk.setAttribute('opacity',k>0?'1':'0');chk.setAttribute('stroke-dashoffset',(70*(1-k)).toFixed(1));
   shock.setAttribute('r',(52+u*34).toFixed(1));shock.setAttribute('opacity',Math.max(0,.7-u/.9).toFixed(2));
   var c='',n;if(u<1.2)for(n=0;n<14;n++){var a=n*(Math.PI*2/14)+(n%2?.2:0),d=22+ease(u/1.0)*(34+(n%3)*9);c+='<circle cx="'+(60+Math.cos(a)*d).toFixed(1)+'" cy="'+(60+Math.sin(a)*d+u*u*10).toFixed(1)+'" r="'+(2.6-(n%3)*.5).toFixed(1)+'" fill="'+COL[n%COL.length]+'" opacity="'+Math.max(0,1-u/1.2).toFixed(2)+'"/>'}conf.innerHTML=c}
  st.raf=requestAnimationFrame(frame)}
 st.raf=requestAnimationFrame(frame);return st}

  var lastChk = Date.now();
  function resumeCheck() { if (document.hidden || upd.busy || P || $('#upd') || $('#ob')) return; if (Date.now() - lastChk < 240000) return; lastChk = Date.now(); upd.shown = false; upd.apkShown = false; jsCheck(false); }
  document.addEventListener('visibilitychange', resumeCheck); window.addEventListener('focus', resumeCheck); setInterval(resumeCheck, 600000);
  startRocket = function (svg) { return startFill(svg); };
  setTimeout(function () { jsCheck(false); }, 2500);
  setTimeout(cloudAuto, 6000);
  setTimeout(statsStart, 4500);
  setTimeout(askStats, 9000);
  if (!S.setup) onboarding();
  (function () {
    var sp = $('#splash'), swapped = false;
    if (sp && !sp.querySelector('.sbrand')) sp.insertAdjacentHTML('beforeend', '<div class="sbrand"><img class="dlogo" alt="Mish Studio" src="data:image/png;base64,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" style="height:58px;width:auto"></div>');
    if (sp && !sp.querySelector('.s0')) { var t = document.createElement('div'); t.innerHTML = SPLASH_HTML; sp.parentNode.replaceChild(t.firstChild, sp); swapped = true; }
    // la animación dura ~1,9 s desde que se ve el logo: no se corta aunque la app cargue rápido
    var begin = swapped ? performance.now() : Math.min(performance.now(), 250), wait = Math.max(500, begin + 2000 - performance.now());
    setTimeout(function () {
      // dos frames de espera: la app ya está pintada debajo y la salida no compite con nada
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        var e = $('#splash'); document.body.classList.add('entered');
        if (e) { e.classList.add('out'); setTimeout(function () { if (e.parentNode) e.remove(); }, 460); }
        setTimeout(function () { document.body.classList.remove('entered'); }, 1100);
      }); });
    }, wait);
  })();
})();
