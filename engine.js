/* Algo Lab engine. Knows nothing about any one problem. See AUTHORING.md for the problem contract.
 *
 * A problem file calls AlgoLab.register({ id, category, title, subtitle, goal, complexity, idea, insight,
 *   code: { lang, lines }, inputs, presets, legend, answerHint, openAt, build(values, L) }).
 * build() runs the algorithm once and returns { phases, steps } made with AlgoLab.recorder()
 * (any data structure) or AlgoLab.tracer() (2-D DP tables).
 * Each step carries `views`: plain objects the engine draws (array, grid, tree, graph, vars).
 */
(function () {
  const registry = new Map();
  const CATEGORIES = ['Arrays & Hashing', 'Two Pointers', 'Sliding Window', 'Binary Search', 'Linked List', 'Stack', 'Trees', 'Tries', 'Backtracking', 'Heap / Priority Queue', 'Graphs', 'Advanced Graphs', '1-D DP', '2-D DP', 'Greedy', 'Intervals', 'Bit Manipulation', 'Math & Geometry', 'Segment Trees'];
  const ARROW = { diag: '↖', up: '↑', left: '←' };
  /* Per-language highlighting: comment marker and keywords. */
  const LANGS = {
    Python: { comment: '#', kw: /\b(def|class|for|in|if|elif|else|while|return|and|or|not|is|break|continue|pass|import|from|as|lambda|yield|nonlocal|global|with|try|except|raise|None|True|False|self|range|len|max|min|sum|abs|sorted|reversed|enumerate|zip|int|str|bool|float|list|dict|set|tuple|deque|defaultdict|Counter|heapq)\b/g },
    Java: { comment: '//', kw: /\b(static|final|void|int|long|boolean|char|new|for|if|else|while|do|return|break|continue|class|null|true|false|this|String|StringBuilder|Math|List|ArrayList|Map|HashMap|Set|HashSet|Deque|ArrayDeque|Queue|LinkedList|PriorityQueue|Arrays|Integer|Character)\b/g },
  };

  /* Two languages, Java and Python. Any text a problem shows may be written once (the same in both) or as
   * both(javaText, pythonText). tr() picks the one for the language in use, at any depth of a value. */
  let lang = 'Java';
  try { lang = localStorage.getItem('algolab-lang') === 'Python' ? 'Python' : 'Java'; } catch (e) { /* no storage: Java */ }
  const both = (java, python) => ({ Java: java, Python: python });
  const isBoth = x => x != null && typeof x === 'object' && !Array.isArray(x) && Object.keys(x).length === 2 && 'Java' in x && 'Python' in x;
  const tr = (x, l = lang) => isBoth(x) ? x[l] : Array.isArray(x) ? x.map(y => tr(y, l))
    : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, tr(v, l)])) : x;
  /* What build() gets as its second argument: L(javaValue, pythonValue) returns the one for this run; L.py is true for Python. */
  const picker = l => Object.assign((java, python) => (l === 'Python' ? python : java), { py: l === 'Python', lang: l });
  const TEXT = ['subtitle', 'goal', 'complexity', 'idea', 'insight', 'recurrence', 'answerHint', 'legend', 'inputs', 'presets'];
  /* Registered problems read in the language in use: p.idea, p.legend... resolve on every read, and
   * p.build(values) records the run for it (p.build(values, 'Python') forces one, for check.js). */
  function register(p) {
    const raw = { ...p };
    TEXT.forEach(k => { if (raw[k] != null) Object.defineProperty(p, k, { get: () => tr(raw[k]), enumerable: true }); });
    p.build = (values, l) => raw.build(values, picker(l || lang));
    registry.set(p.id, p);
  }

  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const quote = c => `<b>'${esc(c)}'</b>`;
  const matrix = (R, C, v) => Array.from({ length: R }, () => Array(C).fill(v));
  const tc = t => (t && /^[a-z]+$/.test(t) ? ' t-' + t : '');
  const has = (o, k) => o != null && Object.prototype.hasOwnProperty.call(o, k);

  /* ---------- recording a run ---------- */

  /* General recorder. Views are deep-copied at each step, so a problem can keep mutating its own state. */
  function recorder(phases) {
    const steps = [];
    return {
      step(o) {
        steps.push({
          phase: o.phase ?? (steps.length ? steps[steps.length - 1].phase : 0),
          lines: o.lines || [], html: o.html || '', done: !!o.done, routine: !!o.routine, recap: o.recap || '',
          own: !!o.own,                       /* a step only this language's run has (its library really does one more thing) */
          views: JSON.parse(JSON.stringify(o.views || [])),
          answer: o.answer ? JSON.parse(JSON.stringify(o.answer)) : undefined,
        });
      },
      get count() { return steps.length; },
      finish: () => ({ phases, steps }),
    };
  }

  /* 2-D DP table recorder: base(), write(), visit(), note(). Used by problems/lcs.js. */
  function tracer({ rows, cols, phases, label }) {
    const R = rows.length, C = cols.length;
    const values = matrix(R, C, null), arrows = matrix(R, C, ''), order = matrix(R, C, Infinity);
    const steps = [], path = [];
    let filled = 0;
    const push = (o, extra) => steps.push({
      phase: o.phase ?? (steps.length ? steps[steps.length - 1].phase : 0),
      lines: o.lines || [], html: o.html || '', reads: o.reads || [], hi: o.hi || {},
      answer: o.answer, done: !!o.done, routine: !!o.routine, recap: o.recap || '', cur: o.cur, walking: !!o.walking,
      filled, path: path.length, ...extra,
    });
    return {
      base(r, c, v) { values[r][c] = v; order[r][c] = 0; },
      note(o) { push(o, {}); },
      write(r, c, v, o) { values[r][c] = v; arrows[r][c] = o.from || ''; order[r][c] = ++filled; push(o, { cur: [r, c] }); },
      visit(r, c, o) { path.push([r, c, !!o.take]); push(o, { cur: [r, c], walking: true }); },
      get: (r, c) => values[r][c],
      finish() {
        const table = { rows, cols, values, arrows, order, path };
        steps.forEach(s => { s.views = [{ type: 'dptable', label: label || 'The table', table, s }]; });
        return { phases, steps };
      },
    };
  }

  /* ---------- views ---------- */

  function vArray(v) {
    const items = v.items || [], n = items.length, kind = v.kind || 'array', marks = v.marks || {};
    const ptr = {};
    Object.entries(v.pointers || {}).forEach(([name, i]) => { if (i != null) (ptr[i] = ptr[i] || []).push(name); });
    const ptrs = i => (ptr[i] || []).map(p => `<div class="ptr">${esc(p)}</div>`).join('');
    if (!n && kind !== 'linked') return `<div class="arr"><span class="none">${esc(v.emptyText || '(empty)')}</span>${ptrs(0)}</div>`;
    const max = Math.max(1, ...items.map(x => Math.abs(+x) || 0));
    const gap = i => {
      if (kind !== 'linked') return '';
      const d = (v.arrows || [])[i] || 'right';
      return `<div class="lnk">${d === 'left' ? '←' : d === 'none' ? '&nbsp;' : '→'}</div>`;
    };
    const ghost = (i, text) => `<div class="slotc"><div class="col"><div class="cell ghost">${text}</div>${ptrs(i)}</div></div>`;
    let h = '';
    if (kind === 'linked' && v.leadNull) h += ghost(-1, lang === 'Python' ? 'None' : 'null') + `<div class="lnk">${v.leadArrow === 'none' ? '&nbsp;' : '←'}</div>`;
    items.forEach((x, i) => {
      const win = v.window && i >= v.window[0] && i <= v.window[1];
      const tone = tc(marks[i]);
      const box = kind === 'bars'
        ? `<div class="barbox"><div class="bar${tone}" style="height:${14 + Math.round((Math.abs(+x) || 0) / max * 64)}px"></div></div><div class="bv">${esc(x)}</div>`
        : `<div class="cell${tone}">${x == null ? '' : esc(x)}</div>`;
      const ix = v.showIndex === false || kind === 'stack' || kind === 'linked' ? '' : `<div class="ix">${i}</div>`;
      let tags = '';
      if (kind === 'queue') tags = (i === 0 ? '<div class="ptr tag">front</div>' : '') + (i === n - 1 ? '<div class="ptr tag">back</div>' : '');
      if (kind === 'stack' && i === n - 1) tags = '<div class="ptr tag">top</div>';
      h += `<div class="slotc${win ? ' win' : ''}"><div class="col">${box}${ix}${tags}${ptrs(i)}</div></div>`;
      if (i < n - 1 || !v.noTailNull) h += gap(i);
    });
    if (kind === 'linked') { if (!v.noTailNull) h += ghost(n, lang === 'Python' ? 'None' : 'null'); }
    else if (ptr[n]) h += ghost(n, '');
    return `<div class="arr k-${kind}${v.pointers ? ' has-ptr' : ''}">${h}</div>`;
  }

  function vGrid(v) {
    const cells = v.cells || [], marks = v.marks || {};
    let h = '';
    if (v.colLabels) h += '<tr>' + (v.rowLabels ? '<th></th>' : '') + v.colLabels.map(c => `<th>${esc(c)}</th>`).join('') + '</tr>';
    cells.forEach((row, r) => {
      h += '<tr>' + (v.rowLabels ? `<th>${esc(v.rowLabels[r])}</th>` : '');
      row.forEach((x, c) => { h += `<td class="g${tc(marks[r + ',' + c])}">${x == null ? '' : esc(x)}</td>`; });
      h += '</tr>';
    });
    return `<div class="scroll"><table>${h}</table></div>`;
  }

  function vDpTable({ table, s }) {
    const { rows, cols, values, arrows, order, path } = table;
    const key = (r, c) => r + ',' + c;
    const reads = new Set(s.reads.map(p => key(p[0], p[1])));
    const onPath = new Map(path.slice(0, s.path).map(p => [key(p[0], p[1]), p[2]]));
    const tone = s.hi.tone === 'match' ? 'cmp eq' : 'cmp';
    const head = (h, on) => `<th class="${on ? tone : ''}">${esc(h.label)}${h.sub !== undefined ? `<small>${esc(h.sub)}</small>` : ''}</th>`;
    let h = '<tr><th></th>' + cols.map((c, j) => head(c, s.hi.col === j)).join('') + '</tr>';
    rows.forEach((row, r) => {
      h += '<tr>' + head(row, s.hi.row === r);
      cols.forEach((_, c) => {
        const shown = order[r][c] <= s.filled, k = key(r, c), cls = [];
        if (order[r][c] === 0) cls.push('base');
        if (!shown) cls.push('empty');
        if (reads.has(k)) cls.push('read');
        if (onPath.has(k)) cls.push('path', onPath.get(k) ? 'take' : '');
        if (s.cur && s.cur[0] === r && s.cur[1] === c) cls.push('cur', s.walking ? 'path' : '');
        const ar = shown && arrows[r][c] ? `<span class="ar">${ARROW[arrows[r][c]]}</span>` : '';
        h += `<td class="${cls.join(' ')}">${shown ? esc(values[r][c]) : ''}${ar}</td>`;
      });
      h += '</tr>';
    });
    return `<div class="scroll"><table>${h}</table></div>`;
  }

  const R = 15;
  function svgNode(x, y, label, tone, note, noteAbove) {
    const nt = note == null || note === '' ? '' : `<text class="note" x="${x}" y="${noteAbove ? y - R - 6 : y + R + 12}">${esc(note)}</text>`;
    return `<g class="n${tc(tone)}"><circle cx="${x}" cy="${y}" r="${R}"/><text x="${x}" y="${y}">${esc(label ?? '')}</text></g>${nt}`;
  }

  function vTree(v) {
    const map = new Map((v.nodes || []).map(n => [String(n.id), n]));
    const ok = k => k != null && map.has(String(k));
    if (!ok(v.root)) return `<div class="arr"><span class="none">${esc(v.emptyText || '(empty tree)')}</span></div>`;
    const pos = new Map(), marks = v.marks || {}, notes = v.notes || {}, em = v.edgeMarks || {};
    let leaf = 0, maxD = 0;
    (function place(id, d) {
      const n = map.get(String(id)), bin = !n.children;
      const kids = bin ? [n.left, n.right] : n.children;
      maxD = Math.max(maxD, d);
      pos.set(String(id), { x: 0, d });            /* guards against cycles */
      const xs = [];
      kids.forEach(k => {
        if (ok(k) && !pos.has(String(k))) { place(k, d + 1); xs.push(pos.get(String(k)).x); }
        else if (bin && kids.some(ok)) leaf += 0.5; /* keep an only child on its own side */
      });
      let x;
      if (!xs.length) x = leaf++;
      else {
        x = xs.reduce((a, b) => a + b, 0) / xs.length;
        if (bin && xs.length === 1) x += ok(n.left) ? 0.5 : -0.5;
      }
      pos.get(String(id)).x = x;
    })(v.root, 0);
    const wide = v.wide || Object.values(notes).some(t => String(t).length > 4);   /* long notes need wider spacing */
    const DX = wide ? 62 : 44, DY = wide ? 62 : 56, PAD = wide ? 34 : 26;
    const maxX = Math.max(...[...pos.values()].map(p => p.x));
    const W = Math.round(maxX * DX + PAD * 2), H = maxD * DY + PAD * 2 + 10;
    const X = p => PAD + p.x * DX, Y = p => PAD + p.d * DY;
    let edges = '', nodes = '';
    pos.forEach((p, id) => {
      const n = map.get(id);
      (n.children || [n.left, n.right]).forEach(k => {
        if (!ok(k)) return;
        const q = pos.get(String(k));
        if (q.d !== p.d + 1) return;
        edges += `<line class="e${tc(em[id + '>' + k])}" x1="${X(p)}" y1="${Y(p)}" x2="${X(q)}" y2="${Y(q)}"/>`;
      });
      nodes += svgNode(X(p), Y(p), n.label ?? n.id, marks[id], notes[id], false);
    });
    return `<div class="scroll"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${edges}${nodes}</svg></div>`;
  }

  function vGraph(v) {
    const W = 520, H = v.height || 300, P = 34;
    const pos = new Map((v.nodes || []).map(n => [String(n.id), { x: P + n.x / 100 * (W - 2 * P), y: P + n.y / 100 * (H - 2 * P) }]));
    const marks = v.marks || {}, notes = v.notes || {}, em = v.edgeMarks || {};
    let edges = '', nodes = '';
    (v.edges || []).forEach(e => {
      const a = pos.get(String(e.a)), b = pos.get(String(e.b));
      if (!a || !b) return;
      const tone = tc(em[e.a + '-' + e.b] || (e.directed ? '' : em[e.b + '-' + e.a]));
      const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
      const x1 = a.x + ux * R, y1 = a.y + uy * R, x2 = b.x - ux * R, y2 = b.y - uy * R;
      edges += `<line class="e${tone}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
      if (e.directed) {
        const bx = x2 - ux * 9, by = y2 - uy * 9;
        edges += `<polygon class="ah${tone}" points="${x2},${y2} ${bx - uy * 4.5},${by + ux * 4.5} ${bx + uy * 4.5},${by - ux * 4.5}"/>`;
      }
      if (e.w != null) edges += `<text class="w" x="${(a.x + b.x) / 2 - uy * 10}" y="${(a.y + b.y) / 2 + ux * 10}">${esc(e.w)}</text>`;
    });
    (v.nodes || []).forEach(n => {
      const p = pos.get(String(n.id));
      nodes += svgNode(p.x, p.y, n.label ?? n.id, marks[n.id], notes[n.id], true);
    });
    return `<div class="scroll"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${edges}${nodes}</svg></div>`;
  }

  function vVars(v) {
    const items = Array.isArray(v.items) ? v.items : Object.entries(v.items || {});
    const hot = new Set(v.hot || []);
    return `<div class="vars">${items.map(([k, x]) => `<span class="var${hot.has(k) ? ' hot' : ''}">${esc(k)} = <b>${esc(x)}</b></span>`).join('')}</div>`;
  }

  const VIEWS = { array: vArray, grid: vGrid, dptable: vDpTable, tree: vTree, graph: vGraph, vars: vVars };
  function renderView(v) {
    const fn = VIEWS[v.type];
    if (!fn) throw new Error('Unknown view type: ' + v.type);
    return `<div class="view">${v.label ? `<div class="vl">${esc(v.label)}</div>` : ''}${fn(v)}</div>`;
  }

  /* ---------- inputs ---------- */

  function parseInput(f, raw) {
    const type = f.type || 'text', name = f.label.replace(/\s*\(.*\)$/, '');
    raw = String(raw ?? '');
    if (type === 'text') {
      const s = [...raw.replace(/\s/g, '')].slice(0, f.max || 10).join('');
      if (s.length < (f.min || 0)) throw new Error(`${name}: enter at least ${f.min} character${f.min > 1 ? 's' : ''}.`);
      return s;
    }
    if (type === 'words') {
      const ws = raw.toLowerCase().split(/[\s,]+/).filter(Boolean);
      if (ws.some(w => !/^[a-z]+$/.test(w))) throw new Error(`${name}: use lowercase letters only.`);
      if (ws.length < (f.min ?? 1) || ws.length > (f.max || 6)) throw new Error(`${name}: enter ${f.min ?? 1} to ${f.max || 6} words.`);
      if (ws.some(w => w.length > (f.maxLen || 6))) throw new Error(`${name}: keep each word to ${f.maxLen || 6} letters.`);
      return ws;
    }
    const lo = f.lo ?? -99, hi = f.hi ?? 99;
    const num = t => {
      const x = Number(t);
      if (t === '' || !Number.isInteger(x)) throw new Error(`${name}: use whole numbers${type === 'ints' ? ' separated by commas' : ''}.`);
      if (x < lo || x > hi) throw new Error(`${name}: keep values between ${lo} and ${hi}.`);
      return x;
    };
    if (type === 'int') return num(raw.trim());
    const xs = raw.split(/[\s,]+/).filter(Boolean).map(num);
    if (xs.length < (f.min ?? 1) || xs.length > (f.max || 10)) throw new Error(`${name}: enter ${f.min ?? 1} to ${f.max || 10} numbers.`);
    return xs;
  }
  const show = x => Array.isArray(x) ? x.join(typeof x[0] === 'string' ? ' ' : ', ') : String(x);

  /* Values build() receives for a preset (or for the input defaults when k is undefined). */
  function valuesFor(p, k) {
    const preset = k == null ? {} : p.presets[k].values, values = {};
    Object.keys(preset).forEach(id => { values[id] = preset[id]; });
    (p.inputs || []).forEach(f => { values[f.id] = parseInput(f, show(has(preset, f.id) ? preset[f.id] : f.value)); });
    return values;
  }

  /* ---------- page ---------- */

  let problem, run, idx = 0, timer = null, extras = {}, preset = null;
  /* Steps a problem marks `routine` (a repeat of a move already shown in full) are skipped while
     "Skip repeats" is on. `vis` lists the step numbers currently shown; idx is a position in vis. */
  let vis = [], skipRepeats = true;
  function setVis(full) {
    const n = run.steps.length;
    vis = [];
    run.steps.forEach((s, i) => { if (!skipRepeats || !s.routine || i === 0 || i === n - 1) vis.push(i); });
    const k = vis.findIndex(i => i >= (full || 0));
    idx = k < 0 ? vis.length - 1 : k;
    const hidden = n - (skipRepeats ? vis.length : run.steps.filter((s, i) => !s.routine || i === 0 || i === n - 1).length);
    $('skipbox').hidden = !hidden;
    $('skip-l').textContent = `Skip ${hidden} repeated step${hidden === 1 ? '' : 's'}`;
  }

  /* What happened in the hidden steps [from, to): each contributes its one-clause `recap`; equal recaps are counted. */
  function skipNote(from, to) {
    const n = to - from, kinds = new Map();
    for (let i = from; i < to; i++) { const c = run.steps[i].recap; if (c) kinds.set(c, (kinds.get(c) || 0) + 1); }
    const items = [...kinds].map(([c, k]) => `<li>${c}${k > 1 ? ` <span class="x">× ${k}</span>` : ''}</li>`);
    const more = items.length - 6;
    return `<div class="skipnote"><span>${n} repeated step${n === 1 ? '' : 's'} skipped${items.length ? ', which did this' : ''}:</span>`
      + (items.length ? `<ul>${items.slice(0, 6).join('')}${more > 0 ? `<li>and ${more} more of the same kinds</li>` : ''}</ul>` : '')
      + `<span class="how">Untick "Skip repeated steps" to watch them one by one.</span></div>`;
  }

  function render() {
    const s = run.steps[vis[idx]], last = vis.length - 1;
    const skipped = idx > 0 ? vis[idx] - vis[idx - 1] - 1 : 0;
    const py = codeLang() === 'Python' ? window.AlgoLab.PYTHON[problem.id] : null;
    [...$('code').children].forEach((li, k) => li.classList.toggle('on', py ? py[k].slice(1).some(j => s.lines.includes(j)) : s.lines.includes(k + 1)));
    $('stage').innerHTML = s.views.map(renderView).join('');
    $('say-h').textContent = s.done ? 'Done' : run.phases[s.phase];
    $('say').innerHTML = (skipped ? skipNote(vis[idx - 1] + 1, vis[idx]) : '') + s.html;
    const a = s.answer;
    if (!a) $('answer').innerHTML = `<span class="lbl">${esc(problem.answerHint || '')}</span>`;
    else {
      const slots = a.slots ? `<div class="slots">${a.slots.map(c => `<span class="slot${c != null ? ' full' : ''}">${c != null ? esc(c) : ''}</span>`).join('') || '<span class="lbl">(empty)</span>'}</div>` : '';
      $('answer').innerHTML = `<span class="lbl">${esc(a.label || '')}</span>${slots}${a.text != null ? `<span class="atext">${esc(a.text)}</span>` : ''}${a.extra || ''}`;
    }
    $('answer').hidden = !a && !problem.answerHint;
    $('scrub').max = last;
    $('scrub').value = idx;
    $('count').textContent = `Step ${idx} of ${last}`;
    $('prev').disabled = $('first').disabled = idx === 0;
    $('next').disabled = $('last').disabled = idx === last;
    [...$('phases').children].forEach((b, k) => b.classList.toggle('on', k === s.phase));
    $('play').textContent = timer ? 'Pause' : idx === last ? 'Replay' : 'Play';
    hook('step', problem, vis[idx], idx === last, preset === 0 || !(problem.presets || []).length);
  }

  const stop = () => { clearInterval(timer); timer = null; };
  const go = k => { idx = Math.max(0, Math.min(vis.length - 1, k)); render(); };
  function play() {
    if (timer) { stop(); render(); return; }
    if (idx === vis.length - 1) idx = 0;
    timer = setInterval(() => {
      if (idx >= vis.length - 1) { stop(); render(); return; }
      go(idx + 1);
    }, +$('speed').value);
    render();
  }

  /* shared: when given, open at the shared-th step both languages have (used when the language changes) */
  function rebuild(start, shared) {
    stop();
    let next, values;
    try {
      values = { ...extras };
      (problem.inputs || []).forEach(f => { values[f.id] = parseInput(f, $('in-' + f.id).value); });
      next = problem.build(values);
      if (!next || !next.steps.length) throw new Error('Nothing to show for this input.');
    } catch (e) {
      $('err').textContent = e.message;
      if (!run) return;
      render();
      return;
    }
    $('err').textContent = '';
    run = next;
    $('thisrun').innerHTML = runSummary(values);
    $('phases').innerHTML = run.phases.length > 1 ? run.phases.map((p, k) => `<button class="phase" data-k="${k}">${k + 1} · ${esc(p)}</button>`).join('') : '';
    if (shared) { let n = 0; start = Math.max(0, run.steps.findIndex(s => !s.own && ++n === shared)); }
    setVis(start || 0);
    render();
  }

  /* "This run" line: the actual input, and the result the final step reports. */
  function runSummary(values) {
    const fmt = x => Array.isArray(x) ? '[' + x.join(', ') + ']' : typeof x === 'string' ? '"' + x + '"' : String(x);
    const ins = (problem.inputs || []).map(f => `${esc(f.id)} = ${esc(fmt(values[f.id]))}`);
    if (!ins.length && preset != null) ins.push(esc(problem.presets[preset].label));
    const a = run.steps[run.steps.length - 1].answer;
    const out = a ? (a.text != null ? String(a.text) : (a.slots || []).filter(c => c != null).join(' ')) : '';
    return ins.join(', ') + (a ? ` <span class="res">→ ${esc(a.label ? a.label + ': ' : '')}${esc(out)}</span>` : '');
  }

  function applyPreset(k) {
    extras = {};
    preset = k;
    const v = problem.presets[k].values;
    Object.keys(v).forEach(id => {
      const el = $('in-' + id);
      if (el) el.value = show(v[id]); else extras[id] = v[id];
    });
    [...$('presets').querySelectorAll('[data-k]')].forEach(b => b.classList.toggle('on', +b.dataset.k === k));
  }

  /* Difficulty tag from meta.js (AlgoLab.META[id].d = E | M | H). */
  const DIFF = { E: 'Easy', M: 'Medium', H: 'Hard' };
  const diffOf = p => ((window.AlgoLab.META || {})[p.id] || {}).d;
  const diffTag = p => { const d = diffOf(p); return d ? `<span class="df df-${d}" title="${DIFF[d]}">${DIFF[d]}</span>` : ''; };
  const diffDot = p => { const d = diffOf(p); return d ? `<i class="dd df-${d}" title="${DIFF[d]}"></i>` : ''; };

  /* learn.js plugs in here: AlgoLab.hooks = { route, step, menu, resume, status } (all optional). */
  const hook = (name, ...a) => { const h = (window.AlgoLab.hooks || {})[name]; return h ? h(...a) : undefined; };
  const slug = c => 'topic-' + c.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  function menu() {
    const all = [...registry.values()];
    /* learn.js may give the study order of topics and of problems inside a topic */
    const cats = hook('topics') || [...CATEGORIES, ...new Set(all.map(p => p.category).filter(c => !CATEGORIES.includes(c)))];
    const by = c => hook('inTopic', c) || all.filter(p => p.category === c);
    /* one collapsible group per category; the group holding the open problem starts open */
    $('menu').innerHTML = cats.filter(c => by(c).length).map(c =>
      `<details class="mgrp" data-cat="${esc(c)}"${problem && problem.category === c ? ' open' : ''}><summary class="mcat">${esc(c)} <span class="mn">${by(c).length}</span></summary>`
      + `<a class="mlink mtopic" href="#${slug(c)}">Topic overview</a>` + by(c).map(p =>
        `<a class="mlink${p === problem ? ' on' : ''} st-${hook('status', p.id) || 'new'}" data-id="${esc(p.id)}" href="#${esc(p.id)}">${diffDot(p)}${esc(p.title)}</a>`).join('') + '</details>').join('');
    hook('menu');
  }

  /* One line of code as HTML: keywords coloured, the trailing comment dimmed. */
  function hl(line, name) {
    const lang = LANGS[name || 'Java'] || { comment: '\u0000', kw: /$^/g };
    const h = line.indexOf(lang.comment), code = h >= 0 ? line.slice(0, h) : line, cm = h >= 0 ? line.slice(h) : '';
    return esc(code).replace(lang.kw, '<span class="kw">$1</span>') + (cm ? `<span class="cm">${esc(cm)}</span>` : '');
  }

  /* The code panel shows the problem's Java, or its Python from python.js when that is the language in use.
   * A Python line is [text, javaLine, ...]: it lights up when a step highlights one of those Java lines. */
  const pythonOf = p => (window.AlgoLab.PYTHON || {})[p.id];
  const codeLang = () => (lang === 'Python' && problem && pythonOf(problem) ? 'Python' : 'Java');
  const langSwitch = () => `<span class="langs" role="group" aria-label="Language">${['Java', 'Python'].map(l => `<button type="button" class="lang${l === lang ? ' on' : ''}" data-lang="${l}" aria-pressed="${l === lang}">${l}</button>`).join('')}</span>`;
  function paintCode() {
    const now = codeLang(), py = pythonOf(problem);
    $('code-h').innerHTML = 'Code' + langSwitch();
    const lines = now === 'Python' ? py.map(x => x[0]) : problem.code.lines;
    $('code').innerHTML = lines.map(line => `<li class="ln">${hl(line, now)}</li>`).join('');
  }
  /* Everything on a problem page that is text and does not depend on the step. */
  function paintText() {
    $('sub').textContent = problem.subtitle || '';
    $('goal').textContent = problem.goal || '';
    $('cx').textContent = problem.complexity || '';
    $('cx').hidden = !problem.complexity;
    $('idea').innerHTML = problem.idea || '';
    const insight = problem.insight || problem.recurrence;
    $('rec').innerHTML = insight || '';
    $('rec').hidden = !insight;
    $('legend').innerHTML = (problem.legend || []).map(l =>
      l.tone ? `<span><i class="lg${tc(l.tone)}"></i>${esc(l.label)}</span>` : `<span>${esc(l.label)}</span>`).join('');
    paintCode();
  }
  /* Change language: the whole page follows, in place. An open run is recorded again for the new language
   * and stays on the step it was on (both languages record the same steps). */
  function setLang(l) {
    if (l !== 'Java' && l !== 'Python' || l === lang) return;
    lang = l;
    try { localStorage.setItem('algolab-lang', l); } catch (e) { /* this visit only */ }
    if ($('langtop')) $('langtop').innerHTML = langSwitch();
    if (problem) {
      paintText();
      (problem.inputs || []).forEach(f => { const el = document.querySelector(`label[for="in-${f.id}"]`); if (el) el.textContent = f.label; });
      (problem.presets || []).forEach((p, k) => { const el = $('presets').querySelector(`[data-k="${k}"]`); if (el) el.textContent = p.label; });
      if (run) rebuild(0, run.steps.slice(0, vis[idx] + 1).filter(s => !s.own).length);
    }
    hook('lang', problem);
  }

  function open(id, first) {
    stop();
    problem = registry.get(id);
    run = null;
    menu();
    $('home').hidden = !!problem;
    $('lab').hidden = !problem;
    hook('route', id, problem);
    if (!problem) { if (!first) window.scrollTo(0, 0); return; }
    $('title').textContent = problem.title;
    $('df').innerHTML = diffTag(problem);
    paintText();
    const inputs = problem.inputs || [], presets = problem.presets || [];
    $('fields').innerHTML = inputs.map(f =>
      `<div class="field"><label for="in-${f.id}">${esc(f.label)}</label><input id="in-${f.id}" class="i-${f.type || 'text'}" type="text" value="${esc(show(f.value ?? ''))}" autocomplete="off" spellcheck="false"></div>`).join('');
    inputs.forEach(f => {
      $('in-' + f.id).oninput = () => {
        [...$('presets').querySelectorAll('.on')].forEach(b => b.classList.remove('on'));
        preset = null;
        rebuild(0);
      };
    });
    $('presets').innerHTML = presets.length ? '<span>Try</span>' + presets.map((p, k) => `<button class="chip" data-k="${k}">${esc(p.label)}</button>`).join('') : '';
    $('inputs').hidden = !inputs.length && !presets.length;
    extras = {};
    preset = null;
    if (presets.length) applyPreset(0);
    const resume = hook('resume', problem);
    rebuild(resume || (first ? problem.openAt : 0));
    if (!first) window.scrollTo(0, 0);
  }

  function start() {
    $('first').onclick = () => { stop(); go(0); };
    $('prev').onclick = () => { stop(); go(idx - 1); };
    $('next').onclick = () => { stop(); go(idx + 1); };
    $('last').onclick = () => { stop(); go(vis.length - 1); };
    $('skip').onchange = e => { stop(); skipRepeats = e.target.checked; setVis(vis[idx]); render(); };
    $('play').onclick = play;
    $('scrub').oninput = e => { stop(); go(+e.target.value); };
    $('speed').onchange = () => { if (timer) { stop(); play(); } };
    $('phases').onclick = e => {
      const b = e.target.closest('[data-k]');
      if (b) { stop(); go(vis.findIndex(i => run.steps[i].phase === +b.dataset.k)); }
    };
    $('presets').onclick = e => {
      const b = e.target.closest('[data-k]');
      if (b) { applyPreset(+b.dataset.k); rebuild(0); }
    };
    document.addEventListener('keydown', e => {
      const t = e.target.tagName;
      if (!problem || !run || (t === 'INPUT' && e.target.type === 'text')) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); stop(); go(idx + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); stop(); go(idx - 1); }
      else if (e.key === ' ' && t !== 'BUTTON' && t !== 'SELECT' && t !== 'A') { e.preventDefault(); play(); }
    });
    if ($('langtop')) $('langtop').innerHTML = langSwitch();
    document.addEventListener('click', e => { const b = e.target.closest('[data-lang]'); if (b) setLang(b.dataset.lang); });
    window.addEventListener('hashchange', () => open(location.hash.slice(1), false));
    open(location.hash.slice(1), true);
  }

  window.AlgoLab = window.DPLab = {
    register, both, tr, problems: () => [...registry.values()],
    recorder, tracer, esc, quote, start, renderView, valuesFor, CATEGORIES,
    slug, diffTag, hl, getLang: () => lang, setLang, langSwitch, refreshMenu: () => menu(), reroute: () => open(location.hash.slice(1), false),
  };
})();
