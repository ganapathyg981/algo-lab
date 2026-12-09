/* Learning layer on top of engine.js: sign-in, per-person progress, the topic-first home, topic pages with
 * subtopics, search and filters, and prev / next on a problem page.
 *
 * Where the site is deployed with its /api/sync function (see api/sync.js) people create an account with a
 * username and a password of their own; the browser keeps only the session token it gets back, and each
 * person's progress and settings are kept in the cloud as well as in localStorage, so signing in on
 * another device brings them back. Without that function (a plain static host, or the file opened from
 * disk) there is nothing to check a password against: a name alone opens a profile kept in this browser. */
(function () {
  const A = window.AlgoLab, { esc, slug, diffTag } = A;
  const $ = id => document.getElementById(id);
  const KEY = 'algolab.v1', AUTH = 'algolab.auth', MIN_PASS = 6, NAME = /^[a-z0-9][a-z0-9_.-]{1,19}$/;
  const DAY = 86400000;

  /* The learning path: topics in the order to study them. */
  const LEVELS = [
    { name: 'Foundations', note: 'Arrays, strings and the first patterns every other topic leans on.',
      topics: ['Arrays & Hashing', 'Two Pointers', 'Sliding Window', 'Stack', 'Binary Search', 'Linked List'] },
    { name: 'Core patterns', note: 'Trees, heaps and the search-everything patterns interviews ask most.',
      topics: ['Trees', 'Heap / Priority Queue', 'Backtracking', 'Tries', 'Intervals', 'Greedy'] },
    { name: 'Graphs and dynamic programming', note: 'The two families that decide most hard rounds.',
      topics: ['Graphs', '1-D DP', '2-D DP', 'Bit Manipulation', 'Math & Geometry'] },
    { name: 'Advanced', note: 'Weighted graphs and range queries, for the last stretch.',
      topics: ['Advanced Graphs', 'Segment Trees'] },
  ];
  const ORDER = LEVELS.flatMap(l => l.topics);
  const levelOf = c => (LEVELS.find(l => l.topics.includes(c)) || {}).name || '';

  /* ---------- storage ---------- */

  let state = { current: null, users: {} };
  let cloudOff = location.protocol === 'file:', cloudOn = false, cloudTimer = null, cloudBusy = false, cloudDirty = false;
  let tokens = {};   /* username -> session token, for the accounts signed in on this device */
  try { const t = JSON.parse(localStorage.getItem(AUTH)); if (t && typeof t === 'object') tokens = t; } catch (e) { /* none */ }
  const saveTokens = () => { try { localStorage.setItem(AUTH, JSON.stringify(tokens)); } catch (e) { /* in memory only */ } };
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && typeof s === 'object') state = clean(s); } catch (e) { /* no storage: keep it in memory */ }

  /* Keep only well-formed data: names that pass NAME, numbers where numbers belong. */
  function clean(s) {
    const out = { current: null, users: {} };
    Object.keys(s.users || {}).forEach(n => {
      if (!NAME.test(n)) return;
      const u = s.users[n] || {}, v = { since: +u.since || Date.now(), last: null, done: {}, seen: {}, days: {} };
      Object.keys(u.done || {}).forEach(id => { if (+u.done[id]) v.done[id] = +u.done[id]; });
      Object.keys(u.seen || {}).forEach(id => { const x = u.seen[id] || {}; if (+x.t) v.seen[id] = { t: +x.t, s: Math.max(0, +x.s || 0), h: Math.min(3, Math.max(0, +x.h || 0)), r: x.r ? 1 : 0 }; });
      Object.keys(u.days || {}).forEach(d => { if (/^\d{4}-\d\d-\d\d$/.test(d)) v.days[d] = 1; });
      if (typeof u.last === 'string' && /^[a-z0-9-]+$/.test(u.last)) v.last = u.last;
      if (u.theme === 'light' || u.theme === 'dark') { v.theme = u.theme; v.themeAt = +u.themeAt || 0; }
      out.users[n] = v;
    });
    if (typeof s.current === 'string' && out.users[s.current]) out.current = s.current;
    return out;
  }
  /* Two copies of the same person's progress: the newer entry wins, problem by problem.
     done[id] is a time; a negative time means "unmarked at that time". */
  function merge(a, b) {
    const out = clean(a);
    Object.keys(b.users).forEach(n => {
      const y = b.users[n], x = out.users[n];
      if (!x) { out.users[n] = y; return; }
      x.since = Math.min(x.since, y.since);
      Object.keys(y.done).forEach(id => { if (Math.abs(y.done[id]) > Math.abs(x.done[id] || 0)) x.done[id] = y.done[id]; });
      Object.keys(y.seen).forEach(id => { if (y.seen[id].t > ((x.seen[id] || {}).t || 0)) x.seen[id] = y.seen[id]; });
      Object.assign(x.days, y.days);
      if (y.last && (y.seen[y.last] || {}).t > ((x.seen[x.last] || {}).t || 0)) x.last = y.last;
      if (y.theme && (y.themeAt || 0) >= (x.themeAt || 0)) { x.theme = y.theme; x.themeAt = y.themeAt || 0; }
    });
    out.current = a.current || (b.current && out.users[b.current] ? b.current : null);
    return out;
  }
  const shot = location.protocol === 'file:' && location.search === '?shot';
  let saveTimer = null;
  let save = function () {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* in memory only */ } }, 300);
    if (cloudOff || !state.current) return;
    cloudDirty = true;
    clearTimeout(cloudTimer);
    cloudTimer = setTimeout(push, 3000);
  };

  /* ---------- cloud copy: one record per username behind /api/sync ---------- */

  async function call(method, name, data, last) {
    const r = await fetch('/api/sync', {
      method, keepalive: !!last,
      headers: { 'content-type': 'application/json', 'x-user': name, 'x-token': tokens[name] || '' },
      body: data ? JSON.stringify(method === 'POST' ? data : { data }) : undefined,
    });
    if (r.status === 404 || r.status === 405 || r.status === 501) cloudOff = true;   /* this host has no sync */
    if (r.status === 401) expired(name);
    if (!r.ok) throw new Error('sync ' + r.status);
    return r.json();
  }
  async function push(last) {
    const n = state.current;
    if (cloudOff || cloudBusy || !cloudDirty || !n) return;
    clearTimeout(cloudTimer);
    cloudBusy = true; cloudDirty = false;
    try { await call('PUT', n, state.users[n], last); cloudOn = true; } catch (e) { cloudOn = false; }
    cloudBusy = false;
    who();
    if (cloudDirty && !cloudOff) cloudTimer = setTimeout(push, 3000);
  }
  /* The server no longer knows this session: forget it and ask for the password again. */
  function expired(name) {
    delete tokens[name]; saveTokens();
    if (state.current !== name) return;
    state.current = null; cloudOn = false; save();
    gate('Please sign in again.');
  }
  /* Fetch this person's cloud record and fold it into the local one, newest entry winning. */
  async function pull() {
    const n = state.current;
    if (cloudOff || !n) return;
    try {
      const got = await call('GET', n);
      cloudOn = true;
      if (state.current !== n) return;
      if (got && got.data) {
        const before = JSON.stringify(state.users[n]);
        state = merge(state, clean({ users: { [n]: got.data } }));
        const after = JSON.stringify(state.users[n]);
        if (after !== before) { save(); refresh(); } else who();
        if (after !== JSON.stringify(clean({ users: { [n]: got.data } }).users[n])) save();
      } else { save(); who(); }
    } catch (e) { cloudOn = false; who(); }
  }

  /* ---------- the signed-in person ---------- */

  const me = () => (state.current ? state.users[state.current] : null);
  const today = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const isDone = id => { const u = me(); return !!u && u.done[id] > 0; };
  const status = id => { const u = me(); return !u ? '' : u.done[id] > 0 ? 'done' : u.seen[id] ? 'seen' : ''; };
  function streak() {
    const u = me(); if (!u) return 0;
    let t = Date.now(), n = 0;
    if (!u.days[today(t)]) t -= DAY;
    while (u.days[today(t)]) { n++; t -= DAY; }
    return n;
  }
  function visit() { const u = me(); if (u && !u.days[today()]) { u.days[today()] = 1; save(); } }

  /* ---------- topics, subtopics and the path through them ---------- */

  const all = () => A.problems();
  const meta = id => (A.META || {})[id] || {};
  const topicsInUse = () => { const have = new Set(all().map(p => p.category)); return [...ORDER, ...A.CATEGORIES.filter(c => !ORDER.includes(c))].filter(c => have.has(c)); };
  const guide = c => A.tr((A.TOPICS || {})[c] || {});
  /* Subtopics of a topic: the guide's groups, limited to problems that exist; anything unlisted goes last. */
  function groups(c) {
    const mine = all().filter(p => p.category === c), by = new Map(mine.map(p => [p.id, p])), used = new Set(), out = [];
    (guide(c).groups || []).forEach(g => {
      const ps = (g.ids || []).filter(id => by.has(id) && !used.has(id)).map(id => (used.add(id), by.get(id)));
      if (ps.length) out.push({ name: g.name, note: g.note || '', problems: ps });
    });
    const rest = mine.filter(p => !used.has(p.id));
    if (rest.length) out.push({ name: out.length ? 'More practice' : 'All problems', note: '', problems: rest });
    return out;
  }
  let pathCache = null;
  function path() {
    if (!pathCache) pathCache = topicsInUse().flatMap(c => groups(c).flatMap((g, gi, gs) => g.problems.map((p, k) => ({ p, cat: c, group: g.name, k, of: g.problems.length, single: gs.length === 1 }))));
    return pathCache;
  }
  const count = ps => ({ done: ps.filter(p => isDone(p.id)).length, total: ps.length });
  const pct = c => (c.total ? Math.round(100 * c.done / c.total) : 0);
  const bar = (c, cls = '') => `<span class="pbar ${cls}" role="img" aria-label="${c.done} of ${c.total} done"><i style="width:${pct(c)}%"></i></span>`;

  const mark = id => { const s = status(id); return `<i class="mk mk-${s || 'new'}" title="${s === 'done' ? 'Done' : s === 'seen' ? 'Started' : 'Not started'}"></i>`; };
  const row = (p, extra = '') => `<a class="prow" href="#${esc(p.id)}">${mark(p.id)}<span class="pmain"><span class="pt">${esc(p.title)}</span><span class="ps">${esc(p.subtitle || '')}</span></span>${extra}${meta(p.id).nc ? '<span class="nc" title="In the NeetCode 250 list">NeetCode 250</span>' : ''}${diffTag(p)}</a>`;
  const stageOf = c => { const i = LEVELS.findIndex(l => l.topics.includes(c)); return i < 0 ? 4 : i + 1; };
  const tone = c => `style="--tone: var(--s${stageOf(c)})"`;

  /* ---------- home ---------- */

  const filt = { q: '', d: '', st: '', nc: false, open: false };
  const filtering = () => !!(filt.open || filt.q.trim() || filt.d || filt.st || filt.nc);
  function clearFilters() { Object.assign(filt, { q: '', d: '', st: '', nc: false, open: false }); $('q').value = ''; }

  function ring(c) {
    const len = 2 * Math.PI * 42, part = c.total ? c.done / c.total : 0;
    return `<svg class="ring" viewBox="0 0 100 100" width="112" height="112" role="img" aria-label="${c.done} of ${c.total} problems done"><circle class="rt" cx="50" cy="50" r="42"/>`
      + (part ? `<circle class="rv" cx="50" cy="50" r="42" stroke-dasharray="${(len * part).toFixed(1)} ${len.toFixed(1)}" transform="rotate(-90 50 50)"/>` : '')
      + `<text class="rn" x="50" y="52">${c.done}</text><text class="rl" x="50" y="68">of ${c.total} done</text></svg>`;
  }

  function home() {
    if (filtering()) { results(); return; }
    const u = me(), ps = all(), c = count(ps), started = ps.filter(p => status(p.id) === 'seen').length;
    const first = !Object.keys(u.seen).length && !c.done;
    const order = path(), last = order.find(x => x.p.id === u.last);
    const from = last ? order.indexOf(last) : -1;
    const next = order.slice(from + 1).concat(order.slice(0, from + 1)).find(x => !isDone(x.p.id) && x !== last);
    const cont = last && !isDone(last.p.id) ? last : null;
    const step = cont && (u.seen[cont.p.id] || {}).s;
    const go = (x, k, s, main) => `<a class="gocard${main ? ' main' : ''}" href="#${esc(x.p.id)}"><span class="gm"><span class="gk">${k}</span><span class="gt">${esc(x.p.title)}</span><span class="gs">${esc(x.cat)}${x.single ? '' : ' · ' + esc(x.group)}${s ? ' · ' + s : ''}</span></span><span class="arrow">→</span></a>`;
    const names = { E: 'Easy', M: 'Medium', H: 'Hard' };
    $('home').innerHTML = `
      <div class="hero">
        <div class="hello"><h1>${first ? 'Welcome' : 'Welcome back'}, ${esc(state.current)}</h1>
          <p>${first ? 'Start at the top of the path and work down. Every problem asks you to think first, then plays its solution step by step, in Java or Python.' : c.done === c.total ? 'Every problem is done. Pick any topic to revise.' : `${started ? started + ' in progress. ' : ''}Pick up where you stopped, or choose a topic below.`}</p></div>
        <div class="score">${ring(c)}<div class="bydiff">${['E', 'M', 'H'].map(d => { const x = count(ps.filter(p => meta(p.id).d === d)); return `<span class="df-${d}">${names[d]}</span><span class="pbar" style="--tone: var(--${{ E: 'match', M: 'read', H: 'bad' }[d]})"><i style="width:${pct(x)}%"></i></span><span class="n">${x.done} / ${x.total}</span>`; }).join('')}</div></div>
      </div>
      <div class="gorow">${cont ? go(cont, 'Continue', step ? 'at step ' + step : '', true) : ''}${next ? go(next, cont ? 'Then' : first ? 'Start here' : 'Next up', '', !cont) : ''}</div>
      <div class="pathtop"><h2>Your learning path</h2><button class="link" id="openall">Filter all ${ps.length} problems by difficulty or status</button></div>
      ${pathHtml()}`;
    $('home').onclick = e => { if (e.target.closest('#openall')) { filt.open = true; home(); window.scrollTo(0, 0); } };
  }

  /* Search and filters: shown in place of the path while a search or a filter is on. */
  const pats = id => { const t = A.tr((A.PATTERNS || {})[id]); return t ? [t.pattern, ...(t.also || [])].join(' ') : ''; };
  function results() {
    const chip = (f, label, on) => `<button class="fchip${on ? ' on' : ''}" data-f="${f}" aria-pressed="${on}">${label}</button>`;
    const words = filt.q.toLowerCase().split(/\s+/).filter(Boolean);
    const hits = path().filter(x => {
      const p = x.p, text = (p.title + ' ' + (p.subtitle || '') + ' ' + x.cat + ' ' + x.group + ' ' + pats(p.id)).toLowerCase();
      return words.every(w => text.includes(w)) && (!filt.d || meta(p.id).d === filt.d) && (!filt.st || (status(p.id) || 'new') === filt.st) && (!filt.nc || meta(p.id).nc);
    });
    $('home').innerHTML = `
      <div class="rhead"><h1>${words.length ? 'Results for “' + esc(filt.q.trim()) + '”' : 'All problems'}</h1><button class="btn" data-f="x">Back to the learning path</button></div>
      <div class="fset">${chip('d:E', 'Easy', filt.d === 'E') + chip('d:M', 'Medium', filt.d === 'M') + chip('d:H', 'Hard', filt.d === 'H')
        + '<i class="fsep"></i>' + chip('st:new', 'Not started', filt.st === 'new') + chip('st:seen', 'In progress', filt.st === 'seen') + chip('st:done', 'Done', filt.st === 'done')
        + '<i class="fsep"></i>' + chip('nc', 'NeetCode 250', filt.nc)}</div>
      <div class="fhead">${hits.length} problem${hits.length === 1 ? '' : 's'}${hits.length > 60 ? ', showing the first 60' : ''}</div>
      ${hits.length ? `<div class="panel"><div class="rows">${hits.slice(0, 60).map(x => row(x.p, `<span class="pc">${esc(x.cat)}</span>`)).join('')}</div></div>` : '<p class="none">Nothing matches. Try fewer words or switch off a filter.</p>'}`;
    $('home').onclick = e => {
      const b = e.target.closest('[data-f]'); if (!b) return;
      const [k, v] = b.dataset.f.split(':');
      if (k === 'x') clearFilters(); else { filt.open = true; if (k === 'nc') filt.nc = !filt.nc; else filt[k] = filt[k] === v ? '' : v; }
      home();
    };
  }

  function pathHtml() {
    let n = 0;
    const extra = topicsInUse().filter(c => !ORDER.includes(c));
    return LEVELS.concat(extra.length ? [{ name: 'More', note: '', topics: extra }] : []).map((l, li) => {
      const ts = l.topics.filter(c => topicsInUse().includes(c));
      if (!ts.length) return '';
      const lc = count(all().filter(p => ts.includes(p.category)));
      return `<section class="level" style="--tone: var(--s${Math.min(li + 1, 4)})"><div class="lhead"><span class="lno">Stage ${li + 1}</span><h2>${esc(l.name)}</h2><span class="lnote">${esc(l.note)}</span><span class="lc">${lc.done} / ${lc.total} done</span></div>
        <div class="tgrid">${ts.map(c => {
          const gs = groups(c), c2 = count(gs.flatMap(g => g.problems));
          const at = gs.find(g => g.problems.some(p => !isDone(p.id)));
          return `<a class="tcard${c2.done === c2.total ? ' full' : ''}" href="#${slug(c)}"><span class="th"><span class="tno">${String(++n).padStart(2, '0')}</span><span class="tn">${esc(c)}</span><span class="tcnt">${c2.done} / ${c2.total}</span></span>${bar(c2)}
            <span class="tsub">${c2.done === c2.total ? 'All done ✓' : `${c2.done ? 'Now' : 'Starts with'}: ${esc(at.name)}`}</span></a>`;
        }).join('')}</div></section>`;
    }).join('');
  }

  /* ---------- a topic page: one header, four tabs ---------- */

  let tt = { c: null, tab: 'problems', g: null };
  function topic(c) {
    if (tt.c !== c) tt = { c, tab: 'problems', g: null };
    const g = guide(c), s = g.guide || {}, gs = groups(c), c2 = count(gs.flatMap(x => x.problems)), ts = topicsInUse(), k = ts.indexOf(c);
    const nextUp = gs.flatMap(x => x.problems).find(p => !isDone(p.id));
    const names = gs.map(x => x.name);
    const tabs = [['problems', 'Problems', c2.total], ['spot', 'Spot the pattern', 0], ['code', 'Code templates', (s.templates || []).length], ['slips', 'Mistakes and tips', (s.mistakes || []).length]]
      .filter(t => t[0] === 'problems' || t[0] === 'spot' || t[2]);
    const list = (h, xs) => (xs && xs.length ? `<div class="panel card"><h3>${h}</h3><ul>${xs.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : '');
    let body = '';
    if (tt.tab === 'problems') {
      const openAt = tt.g != null ? tt.g : Math.max(0, gs.findIndex(x => x.problems.some(p => !isDone(p.id))));
      body = gs.map((x, i) => { const gc = count(x.problems); return `<details class="grp" id="grp-${i}"${i === openAt ? ' open' : ''}><summary><span class="gno">${i + 1}</span><span class="gn">${esc(x.name)}</span><span class="gc">${gc.done} / ${gc.total}</span><span class="gnote">${esc(x.note)}</span></summary><div class="rows">${x.problems.map(p => row(p)).join('')}</div></details>`; }).join('');
    } else if (tt.tab === 'spot') {
      const choose = (s.choose || []).filter(x => names.includes(x.then));
      body = (g.analogy ? `<div class="panel card"><h3>Picture it</h3><p class="ana">${esc(g.analogy)}</p></div>` : '')
        + `<div class="cards">${list('Reach for it when', g.signals)}${list('Probably not when', g.avoid)}</div>`
        + (choose.length ? `<div class="panel card"><h3>Which sub-pattern is it?</h3><div class="choose">${choose.map(x => `<div class="crow"><span>${esc(x.if)}</span><button class="link" data-g="${names.indexOf(x.then)}">${esc(x.then)}</button></div>`).join('')}</div></div>` : '');
    } else if (tt.tab === 'code') {
      /* each template is shown in the language picked on any code panel (Java unless it has a Python version) */
      body = (s.templates || []).map(t => {
        const now = A.getLang() === 'Python' && t.python ? 'Python' : 'Java';
        const sw = t.python ? A.langSwitch() : '';
        return `<div class="panel card"><div class="tplh"><h2>${esc(t.name)}</h2><span class="cx">${esc(t.cost || '')}</span>${sw}</div><p class="tplu">${esc(t.use || '')}</p><pre class="tplc">${(now === 'Python' ? t.python : t.java || []).map(x => A.hl(x, now)).join('\n')}</pre></div>`;
      }).join('');
    } else {
      const rel = (s.related || []).filter(r => topicsInUse().includes(r.topic));
      body = `<div class="panel card"><h3>Common mistakes</h3><ul class="slips">${(s.mistakes || []).map(m => `<li><span class="bad">${esc(m.slip)}</span><span>${esc(m.fix)}</span></li>`).join('')}</ul></div>`
        + list('Interview tips', s.tips)
        + (rel.length ? `<div class="panel card"><h3>Related topics</h3><div class="rel">${rel.map(r => `<a href="#${slug(r.topic)}">${esc(r.topic)}</a><span>${esc(r.why)}</span>`).join('')}</div></div>` : '');
    }
    $('home').innerHTML = `
      <nav class="crumb"><a href="#">Learning path</a><span class="sep">/</span><span>Stage ${stageOf(c)} · ${esc(levelOf(c) || 'More')}</span></nav>
      <div class="thead" ${tone(c)}>
        <div class="tinfo"><h1>${esc(c)}</h1>${g.blurb ? `<p class="tblurb">${esc(g.blurb)}</p>` : ''}
          <div class="tprog">${bar(c2)}<span>${c2.done} of ${c2.total} done</span></div></div>
        ${nextUp ? `<a class="btn primary big" href="#${esc(nextUp.id)}">${c2.done ? 'Continue' : 'Start'}: ${esc(nextUp.title)}</a>` : ''}
      </div>
      <div class="tabs" role="tablist">${tabs.map(t => `<button class="tab" role="tab" data-tab="${t[0]}" aria-selected="${tt.tab === t[0]}">${t[1]}${t[2] ? `<span class="tn">${t[2]}</span>` : ''}</button>`).join('')}</div>
      <div class="tbody" ${tone(c)}>${body}</div>
      <nav class="tnav">${k > 0 ? `<a href="#${slug(ts[k - 1])}">← ${esc(ts[k - 1])}</a>` : '<span></span>'}${k < ts.length - 1 ? `<a href="#${slug(ts[k + 1])}">${esc(ts[k + 1])} →</a>` : ''}</nav>`;
    $('home').onclick = e => {
      const t = e.target.closest('[data-tab]'), b = e.target.closest('[data-g]');
      if (t) { tt.tab = t.dataset.tab; tt.g = null; topic(c); }
      else if (b) { tt.tab = 'problems'; tt.g = +b.dataset.g; topic(c); const el = $('grp-' + tt.g); if (el) el.scrollIntoView({ block: 'start' }); }
    };
  }

  /* ---------- a problem page: where it sits, prev / next, mark as done ---------- */

  let openId = null, atEnd = false, labTab = 'idea';
  function crumb() {
    const order = path(), i = order.findIndex(x => x.p.id === openId);
    if (i < 0) { $('crumb').innerHTML = ''; return; }
    const x = order[i], prev = order[i - 1], next = order[i + 1], done = isDone(openId);
    const link = (y, t) => (y ? `<a class="btn" href="#${esc(y.p.id)}" title="${esc(y.p.title)}">${t}</a>` : '');
    $('crumb').innerHTML = `<a href="#">Learning path</a><span class="sep">/</span><a href="#${slug(x.cat)}">${esc(x.cat)}</a>${x.single ? '' : `<span class="sep">/</span><span>${esc(x.group)}</span>`}<span class="pos">${x.k + 1} of ${x.of}</span>
      <span class="grow"></span>${link(prev, '← Previous')}${link(next, 'Next →')}
      <button id="donebtn" class="btn${done ? ' isdone' : atEnd ? ' primary' : ''}" aria-pressed="${done}">${done ? 'Done ✓' : 'Mark as done'}</button>`;
    $('donebtn').onclick = () => {
      const u = me(); if (!u) return;
      u.done[openId] = isDone(openId) ? -Date.now() : Date.now();
      save(); crumb(); paintMenu(); tryPanel();
    };
  }

  /* Try it first: the goal, then hints one at a time, then the solution in two tabs (the idea, the run). */
  function tryPanel() {
    const u = me(), x = u && u.seen[openId], lab = $('lab');
    if (!x) return;
    const hints = A.tr((A.HINTS || {})[openId] || []).slice(0, 3), open = isDone(openId) || !!x.r;
    const shown = open ? hints.length : Math.min(x.h || 0, hints.length);
    const kinds = ['A nudge', 'The tool', 'The key step'];
    const items = hints.slice(0, shown).map((h, i) => `<li><span class="gk">Hint ${i + 1} · ${kinds[i]}</span><span>${esc(h)}</span></li>`).join('');
    lab.classList.toggle('trying', !open);
    lab.classList.toggle('tab-idea', open && labTab === 'idea');
    lab.classList.toggle('tab-run', open && labTab === 'run');
    $('ltabs').querySelectorAll('.tab').forEach(b => b.setAttribute('aria-selected', b.dataset.t === labTab));
    $('try').hidden = false;
    if (open) {
      const pat = A.tr((A.PATTERNS || {})[openId]);
      $('try').innerHTML = (pat ? `<div class="patcard"><div><span class="gk">Pattern</span><p><b>${esc(pat.pattern)}</b>${(pat.also || []).length ? `<span class="also"> · also uses ${pat.also.map(esc).join(', ')}</span>` : ''}</p></div><div><span class="gk">How to spot it next time</span><p>${esc(pat.spot)}</p></div></div>` : '')
        + (hints.length ? `<details><summary>Hints for this problem (${hints.length})</summary><ol class="hints">${items}</ol></details>` : '')
        + `<div class="trybtns"><button class="btn primary big" id="gorun">Step through the code →</button></div>`;
      $('gorun').onclick = () => { labTab = 'run'; tryPanel(); window.scrollTo(0, 0); };
      return;
    }
    $('try').innerHTML = `<div class="tryhead"><h2>Try it yourself first</h2><span>Work out how you would solve it${hints.length ? ', and open a hint only when you are stuck' : ''}. The solution stays hidden until you ask for it.</span></div>
      ${items ? `<ol class="hints">${items}</ol>` : ''}
      <div class="trybtns">${shown < hints.length ? `<button class="btn${shown ? '' : ' primary'}" id="hintbtn">Show hint ${shown + 1} of ${hints.length}</button>` : ''}<button class="btn${shown >= hints.length ? ' primary' : ''}" id="solbtn">Show the solution</button></div>`;
    if ($('hintbtn')) $('hintbtn').onclick = () => { x.h = shown + 1; x.t = Date.now(); save(); tryPanel(); };
    $('solbtn').onclick = () => { x.r = 1; x.t = Date.now(); labTab = 'idea'; save(); tryPanel(); };
  }

  /* ---------- the drawer with every problem ---------- */

  function paintMenu() {
    document.querySelectorAll('#menu .mlink[data-id]').forEach(a => {
      const s = status(a.dataset.id) || 'new';
      a.classList.remove('st-new', 'st-seen', 'st-done'); a.classList.add('st-' + s);
    });
    document.querySelectorAll('#menu .mgrp').forEach(d => {
      const c = count(all().filter(p => p.category === d.dataset.cat)), n = d.querySelector('.mn');
      if (n) n.textContent = `${c.done} / ${c.total}`;
    });
    sideFilter();
  }
  function sideFilter() {
    const q = ($('mq').value || '').toLowerCase().trim();
    document.querySelectorAll('#menu .mgrp').forEach(d => {
      let any = false;
      d.querySelectorAll('.mlink').forEach(a => {
        const hit = !q || (a.dataset.id && a.textContent.toLowerCase().includes(q));
        a.hidden = !hit; any = any || (hit && !!a.dataset.id);
      });
      d.hidden = !!q && !any;
      if (q && any) d.open = true;
    });
  }
  function drawer(on) { $('drawer').hidden = $('scrim').hidden = !on; if (on) $('mq').focus(); }

  /* Light or dark: the viewer's own setting unless they picked one here. */
  const hostTheme = document.documentElement.dataset.theme || '';
  function theme() {
    const u = me(), pick = (u && u.theme) || hostTheme;
    if (pick) document.documentElement.dataset.theme = pick; else delete document.documentElement.dataset.theme;
    const dark = pick ? pick === 'dark' : !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    $('theme').textContent = dark ? 'Light mode' : 'Dark mode';
    $('theme').onclick = () => { if (u) { u.theme = dark ? 'light' : 'dark'; u.themeAt = Date.now(); save(); } theme(); };
  }

  function who() {
    const u = me(), days = streak();
    $('who').hidden = !u;
    $('streak').hidden = !u || !days;
    if (!u) return;
    $('streak').textContent = `${days} day streak`;
    $('who').innerHTML = `<span class="avatar" aria-hidden="true">${esc(state.current[0])}</span><span class="wn">${esc(state.current)}</span><button id="out" class="link">Sign out</button>`;
    $('foot').textContent = cloudOn ? 'Your progress is saved to the cloud and follows you to any device.' : 'Your progress is saved in this browser only.';
    theme();
    $('out').onclick = async () => {
      const n = state.current;
      await push();
      if (tokens[n]) { try { await call('POST', n, { action: 'logout' }); } catch (e) { /* the token just stays unused */ } }
      delete tokens[n]; saveTokens();
      state.current = null; cloudOn = false; save(); gate();
    };
  }

  /* ---------- sign in ---------- */

  let mode = 'in';   /* 'in' = sign in, 'up' = create an account */
  function gate(message) {
    const names = Object.keys(state.users);
    $('gate').hidden = false;
    document.body.classList.add('gated');
    $('gknown').innerHTML = names.length ? '<span>On this device</span>' + names.map(n => `<button type="button" class="fchip" data-n="${esc(n)}">${esc(n)}</button>`).join('') : '';
    $('gu').value = ''; $('gp').value = ''; $('gp2').value = '';
    setMode(mode);
    $('gerr').textContent = message || '';
    setTimeout(() => $('gu').focus(), 0);
  }
  function setMode(m) {
    mode = m;
    const up = mode === 'up';
    document.querySelectorAll('.gpw').forEach(el => { el.hidden = cloudOff; });
    document.querySelectorAll('.gpw2').forEach(el => { el.hidden = cloudOff || !up; });
    $('gp').autocomplete = up ? 'new-password' : 'current-password';
    $('ggo').textContent = cloudOff ? 'Continue' : up ? 'Create account' : 'Sign in';
    $('gask').parentElement.hidden = cloudOff;
    $('gask').textContent = up ? 'Already have an account?' : 'New here?';
    $('gmode').textContent = up ? 'Sign in' : 'Create an account';
    $('gerr').textContent = '';
    hint();
  }
  const typed = () => $('gu').value.trim().toLowerCase();
  function hint() {
    const n = typed(), here = NAME.test(n) && state.users[n] && !tokens[n];
    const text = cloudOff ? 'This copy has no server behind it, so there is no password. Pick a name; progress stays in this browser.'
      : mode === 'up' ? `Pick a username and a password of at least ${MIN_PASS} characters. There is no password reset, so choose one you will remember.${here ? ' The progress already on this device will be added to the account.' : ''}`
      : '';
    $('ghint').textContent = text;
    $('ghint').hidden = !text;
  }
  function enter(n) {
    if (!state.users[n]) state.users[n] = { since: Date.now(), last: null, done: {}, seen: {}, days: {} };
    state.current = n;
    mode = 'in';   /* next time the form opens, it is for signing in */
    visit(); save();
    refresh();
    pull();
  }
  let signing = false;
  async function signIn(e) {
    e.preventDefault();
    if (signing) return;
    const n = typed(), p = $('gp').value, err = t => { $('gerr').textContent = t; };
    if (!NAME.test(n)) return err('Use 2 to 20 letters, digits, dots, dashes or underscores, starting with a letter or digit.');
    if (!cloudOff) {
      if (p.length < MIN_PASS) return err(`The password must be at least ${MIN_PASS} characters.`);
      if (mode === 'up' && p !== $('gp2').value) return err('The two passwords do not match.');
      signing = true; $('ggo').disabled = true; err('');
      try {
        const r = await fetch('/api/sync', {
          method: 'POST', headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ action: mode === 'up' ? 'signup' : 'login', name: n, password: p }),
        });
        if (r.status === 404 || r.status === 405 || r.status === 501) cloudOff = true;   /* no server here: local profile */
        else {
          const j = await r.json().catch(() => ({}));
          if (!r.ok || !j.token) return err(j.error || 'Could not sign in. Try again.');
          tokens[n] = j.token; saveTokens();
        }
      } catch (e2) { return err('No connection. Check the network and try again.'); }
      finally { signing = false; $('ggo').disabled = false; }
    }
    enter(n);
  }

  /* Redraw whatever is on screen after the signed-in person or their progress changed. */
  function refresh() {
    if (!me()) { gate(); return; }
    $('gate').hidden = true;
    document.body.classList.remove('gated');
    who();
    if (openId && me().seen[openId]) { crumb(); paintMenu(); tryPanel(); } else A.reroute();
  }

  /* ---------- wiring ---------- */

  A.hooks = {
    status,
    menu: paintMenu,
    topics: topicsInUse,
    inTopic: c => groups(c).flatMap(g => g.problems),
    route(id, problem) {
      openId = problem ? problem.id : null;
      atEnd = false;
      drawer(false);
      const u = me();
      if (!u) return;
      visit();
      if (problem) {
        u.last = problem.id;
        if (!u.seen[problem.id]) u.seen[problem.id] = { t: Date.now(), s: 0, h: 0, r: 0 };
        if (shot) u.seen[problem.id].r = 1;
        labTab = shot || u.seen[problem.id].s > 0 ? 'run' : 'idea';
        save(); crumb(); tryPanel();
        return;
      }
      const c = topicsInUse().find(t => slug(t) === id);
      document.title = c ? c + ' · Algo Lab' : 'Algo Lab';
      if (c) topic(c); else home();
    },
    /* the language changed: redraw what this file draws, where it is */
    lang(problem) {
      if (!me()) return;
      if (problem) { crumb(); tryPanel(); return; }
      const c = topicsInUse().find(t => slug(t) === location.hash.slice(1));
      if (c) topic(c); else home();
    },
    resume(problem) { const u = me(), x = u && u.seen[problem.id]; return x && x.s > 0 ? x.s : 0; },
    step(problem, full, last, defaults) {
      const u = me(); if (!u || !problem) return;
      document.title = problem.title + ' · Algo Lab';
      const x = u.seen[problem.id] || (u.seen[problem.id] = { t: 0, s: 0, h: 0, r: 0 });
      const s = defaults ? (last ? 0 : full) : x.s;
      if (s !== x.s || Date.now() - x.t > 60000) { x.s = s; x.t = Date.now(); save(); }
      if (last !== atEnd) { atEnd = last; crumb(); }
    },
  };

  A.learn = function () {
    $('gform').onsubmit = signIn;
    $('gu').oninput = () => { $('gerr').textContent = ''; hint(); };
    $('gmode').onclick = () => { setMode(mode === 'up' ? 'in' : 'up'); $('gu').focus(); };
    /* a name used on this device: straight in if its session is still here, otherwise ask for the password */
    $('gknown').onclick = e => {
      const b = e.target.closest('[data-n]');
      if (!b) return;
      if (cloudOff || tokens[b.dataset.n]) { enter(b.dataset.n); return; }
      $('gu').value = b.dataset.n; hint(); $('gp').focus();
    };
    $('mq').oninput = sideFilter;
    $('browse').onclick = () => drawer(true);
    $('dclose').onclick = $('scrim').onclick = () => drawer(false);
    $('ltabs').onclick = e => { const b = e.target.closest('[data-t]'); if (b) { labTab = b.dataset.t; tryPanel(); } };
    /* the search box in the top bar: results replace the home view */
    $('q').oninput = e => {
      filt.q = e.target.value;
      if (location.hash.length > 1) location.hash = ''; else if (me()) home();
    };
    /* any link back to the learning path also clears the search */
    document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href="#"]'); if (a && filtering()) { clearFilters(); if (location.hash.length <= 1 && me()) home(); } });
    /* while the run is not on screen, the playback keys must not move it */
    document.addEventListener('keydown', e => {
      const l = $('lab').classList;
      if ((l.contains('trying') || l.contains('tab-idea')) && ['ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.stopImmediatePropagation();
    }, true);
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') { drawer(false); return; }
      if (e.key !== '/' || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || !me()) return;
      e.preventDefault();
      $('q').focus();
    });
    /* a profile from before accounts existed has no session: it signs in (or signs up) once, then carries on */
    if (me() && !cloudOff && !tokens[state.current]) state.current = null;
    /* shot.sh opens index.html?shot from disk: skip the gate and show the solution, for screenshots only */
    if (shot) { state = { current: 'shot', users: { shot: { since: Date.now(), last: null, done: {}, seen: {}, days: {} } } }; save = () => {}; }
    if (me()) { visit(); who(); pull(); } else gate();
    /* leaving the page: send what has not been sent yet */
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') push(true); });
  };
})();
