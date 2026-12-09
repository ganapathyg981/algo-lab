/* Validate problem files without a browser:  node check.js [problems/foo.js ...]
 * Builds every preset, renders every view of every step, and checks the step contract. */
const fs = require('fs'), path = require('path');
global.window = {}; global.document = { getElementById: () => ({}) };
require('./engine.js');
global.AlgoLab = global.DPLab = window.AlgoLab;
const files = process.argv.slice(2).length ? process.argv.slice(2)
  : fs.readdirSync(path.join(__dirname, 'problems')).filter(f => f.endsWith('.js')).map(f => 'problems/' + f);
files.forEach(f => require(path.resolve(__dirname, f)));

let bad = 0;
const fail = (p, msg) => { bad++; console.log(`  FAIL ${p.id}: ${msg}`); };
const pysrc = require('./pysrc.js');

/* ---- wording lint: text shown with Python selected must not speak Java, and the other way round ---- */
const plain = h => String(h).replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const codeBits = h => [...String(h).matchAll(/<code>([\s\S]*?)<\/code>|<div class="calc">([\s\S]*?)<\/div>/g)].map(m => plain(m[1] || m[2]));
/* anywhere in Python-mode text, prose included */
const JAVA_ANY = /\b(containsKey|getOrDefault|putIfAbsent|computeIfAbsent|charAt|StringBuilder|toCharArray|HashMap|HashSet|ArrayDeque|PriorityQueue|TreeMap|TreeSet|ArrayList|LinkedList|LinkedHashSet|LinkedHashMap|Java)\b|\.substring\(|\.equals\(|\.put\(|\.size\(\)|\w\.length\b|\.isEmpty\(\)|\.(poll|offer|peek)(First|Last)?\(|\.(add|remove|get)(First|Last)\(|\.push\(|\.contains\(|\bMath\.\w|\b(Integer|Long|Character|Arrays|Collections)\.\w|\bnew [A-Z]\w*[(\[<]|\bnew (int|long|boolean|char)\b|\b(int|long|char|boolean)\[\]|&&|\|\||\w\+\+|\+\+\w/;
/* only inside code: <code>, .calc lines, variable chips, pointer names, answers */
const JAVA_CODE = /\b(null|true|false|static|void|boolean|final|String)\b|\bthis\.|\belse if\b|\bint [a-zA-Z]|![a-zA-Z(]|;\s*$|\w--|--\w/;
const PY_ANY = /\b(heapq|heappush|heappop|defaultdict|bisect_left|bisect_right|Python)\b|\bdict\b/;
const PY_CODE = /\b(None|True|False|elif)\b|\bself\.|\blen\(|\/\/ ?\d|\bdef /;
const JAVA_WORDS = new Set('static final void int long boolean char double new for if else while do return break continue class null true false this String private public import of in is as to or and not with all any on at by the'.split(' '));
/* names the Java code uses and the Python code does not (twoSum, sum when Python says total, tmp...) */
function goneNames(p, py) {
  /* a name after a dot is a method or field of something else (s.length, q.size): the API patterns cover those */
  const words = (src, own) => new Set((own ? src.replace(/\.\s*[A-Za-z_]\w*/g, ' ') : src).match(/[A-Za-z_]\w*/g) || []);
  const jw = words(p.code.lines.join('\n').replace(/\/\/.*$/gm, '')), pw = words(py.map(x => x[0]).join('\n').replace(/#.*$/gm, ''));
  const jOwn = words(p.code.lines.join('\n').replace(/\/\/.*$/gm, ''), true), pOwn = words(py.map(x => x[0]).join('\n').replace(/#.*$/gm, ''), true);
  const gone = n => [...(n[0] === jw ? jOwn : pOwn)].filter(w => w.length > 1 && !n[1].has(w) && !JAVA_WORDS.has(w));
  return { defs: [...py.map(x => x[0]).join('\n').matchAll(/\bdef (\w+)/g)].map(m => m[1]), java: gone([jw, pw]), py: gone([pw, jw]).filter(w => !/^(def|in|and|or|not|is|None|True|False|self|elif|pass|import|from|as|lambda|range|len|list|dict|set|tuple|str|enumerate|zip|sorted|reversed|sum|min|max|abs|float|inf|bool|nonlocal|global|with|del|yield|any|all|ord|chr|divmod|deque|heapq|defaultdict|Counter|bisect|collections|math|append|pop|popleft|appendleft|get|items|keys|values|add|remove|join|sort|extend|insert|heappush|heappop|heapify|setdefault|discard|isdigit|isalpha|isalnum|lower|upper|split|strip|index|count|copy|update|clear|reverse|init__|__init__|object)$/.test(w)) };
}
function lintRun(p, name, l, run, gone) {
  const other = l === 'Python' ? 'Java' : 'Python', ANY = l === 'Python' ? JAVA_ANY : PY_ANY, CODE = l === 'Python' ? JAVA_CODE : PY_CODE;
  const names = l === 'Python' ? gone.java : gone.py, nameRe = names.length ? new RegExp('(^|[^\\w.])(' + names.join('|') + ')(?![\\w])') : null;
  const seen = new Set();
  /* a method the Python file itself defines (def peek, def isEmpty) is Python, whatever it looks like */
  const own = new Set(l === 'Python' ? (gone.defs || []) : []);
  const say = (where, what, text) => { if (own.has((String(what).match(/[A-Za-z_]\w*/) || [''])[0])) return; say0(where, what, text); };
  const say0 = (where, what, text) => { const k = what + '|' + where.replace(/\d+/g, 'N'); if (seen.has(k) || seen.size >= 8) return; seen.add(k); fail(p, `${name} [${l}] ${where}: ${other}-only wording "${what}" in: ${String(text).trim().slice(0, 90)}`); };
  const prose = h => plain(String(h).replace(/<code>[\s\S]*?<\/code>|<div class="calc">[\s\S]*?<\/div>/g, ' … '));   /* code is checked on its own */
  const anyText = (where, t) => { const x = prose(t), m = x.match(ANY); if (m) say(where, m[0], x.slice(Math.max(0, m.index - 30))); };
  const codeText = (where, t) => {
    t = String(t); let m = t.match(ANY) || t.match(CODE); if (m) say(where, m[0], t);
    else if (nameRe && (m = t.match(nameRe))) say(where, m[2] + ` (a name only the ${other} code uses)`, t);
  };
  run.steps.forEach((s, i) => {
    const at = 'step ' + i;
    anyText(at + ' text', s.html); codeBits(s.html).forEach(b => codeText(at + ' code in text', b));
    if (s.recap) { anyText(at + ' recap', s.recap); codeBits(s.recap).forEach(b => codeText(at + ' recap', b)); }
    if (s.answer) [s.answer.label, s.answer.text, ...(s.answer.slots || [])].filter(x => typeof x === 'string').forEach(x => { anyText(at + ' answer', x); if (CODE.test(x) && /^(null|true|false|None|True|False)\b/.test(x.trim())) say(at + ' answer', x.trim().split(/\s/)[0], x); });
    s.views.forEach(v => {
      if (v.label) { anyText(at + ' view label', v.label); codeBits(v.label).forEach(b => codeText(at + ' view label', b)); }
      if (v.type === 'vars') Object.entries(v.items || {}).forEach(([k, x]) => { if (/^[\w.\[\]()]+$/.test(k)) codeText(at + ' chip name', k); else anyText(at + ' chip name', k);   /* a chip named in plain words is prose */ if (typeof x === 'string') codeText(at + ' chip value', x); });
      Object.keys(v.pointers || {}).forEach(k => codeText(at + ' pointer name', k));
      [...(v.rowLabels || []), ...(v.colLabels || [])].filter(x => typeof x === 'string').forEach(x => anyText(at + ' grid label', x));
      const cells = v.type === 'grid' ? (v.cells || []).flat() : v.type === 'tree' || v.type === 'graph' ? [...(v.nodes || []).map(n => n.label), ...Object.values(v.notes || {})] : (v.items || []);
      (Array.isArray(cells) ? cells : []).filter(x => typeof x === 'string').forEach(x => { anyText(at + ' picture', x); if (/^(null|true|false|None|True|False)$/.test(x.trim()) && CODE.test(x)) say(at + ' picture', x.trim(), x); });
    });
  });
}
function lintStatic(p, l) {
  const ANY = l === 'Python' ? JAVA_ANY : PY_ANY, other = l === 'Python' ? 'Java' : 'Python';
  const t = { subtitle: p.subtitle, goal: p.goal, complexity: p.complexity, idea: p.idea, insight: p.insight, answerHint: p.answerHint,
    legend: (p.legend || []).map(x => x.label).join(' · '), inputs: (p.inputs || []).map(x => x.label).join(' · '), presets: (p.presets || []).map(x => x.label).join(' · ') };
  for (const [k, v] of Object.entries(t)) {
    if (!v) continue;
    const slip = String(v).match(/\$\{[^}]*\}|\bundefined\b|\[object Object\]/);
    if (slip) fail(p, `[${l}] ${k}: unfilled text "${slip[0]}"`);
    const m = plain(v).match(ANY);
    if (m) fail(p, `[${l}] ${k}: ${other}-only wording "${m[0]}" in: ${plain(v).slice(Math.max(0, m.index - 30), m.index + 60).replace(/\s+/g, ' ')}`);
  }
}

for (const p of AlgoLab.problems()) {
  for (const k of ['id', 'category', 'title', 'subtitle', 'goal', 'idea', 'code', 'build']) if (!p[k]) fail(p, `missing ${k}`);
  if (!/^[a-z0-9-]+$/.test(p.id)) fail(p, 'id must be lowercase letters, digits, hyphens');
  if (!AlgoLab.CATEGORIES.includes(p.category)) fail(p, `unknown category "${p.category}"`);
  if (p.code.lang !== 'Java') fail(p, 'code.lang must be Java');
  const py = pysrc.read(p.id);
  if (!py) fail(p, `python/${p.id}.py is missing`);
  const gone = py ? goneNames(p, py) : { java: [], py: [] };
  const runs = (p.presets && p.presets.length ? p.presets.map((_, k) => k) : [undefined]);
  const counts = [];
  for (const k of runs) {
    const name = k == null ? 'defaults' : `preset "${p.presets[k].label}"`;
    const got = {};
    for (const l of ['Java', 'Python']) {
      try {
        const run = got[l] = p.build(AlgoLab.valuesFor(p, k), l);
        if (!run.steps.length) fail(p, `${name} [${l}]: no steps`);
        if (run.steps.length > 220) fail(p, `${name} [${l}]: ${run.steps.length} steps, keep under 220`);
        if (!run.steps[run.steps.length - 1].done) fail(p, `${name} [${l}]: last step needs done: true`);
        const fa = run.steps[run.steps.length - 1].answer;
        if (!fa || !fa.label || (fa.text == null && !fa.slots)) fail(p, `${name} [${l}]: last step needs answer { label, text or slots }`);
        run.steps.forEach((s, i) => {
          if (!s.html) fail(p, `${name} [${l}] step ${i}: no html`);
          if (s.routine && !s.recap) fail(p, `${name} [${l}] step ${i}: routine step needs a recap clause`);
          if (!s.lines.length) fail(p, `${name} [${l}] step ${i}: no code lines`);
          s.lines.forEach(n => { if (!(n >= 1 && n <= p.code.lines.length) || !p.code.lines[n - 1].trim()) fail(p, `${name} [${l}] step ${i}: line ${n} is out of range or blank`); });
          if (!(s.phase >= 0 && s.phase < run.phases.length)) fail(p, `${name} [${l}] step ${i}: bad phase`);
          if (!s.views.length) fail(p, `${name} [${l}] step ${i}: no views`);
          AlgoLab.setLang(l);
          s.views.forEach(v => AlgoLab.renderView(v));
        });
        /* text that was meant to be filled in but was not: "${x}" left in a plain string, or a value that printed as undefined */
        const raw = run.steps.map(x => [x.html, x.recap || '', JSON.stringify(x.answer || ''), (x.views || []).map(v => { try { return JSON.stringify(v); } catch (e) { return v.label || ''; } }).join(' ')].join(' ')).join(' '), slip = raw.match(/\$\{[^}]*\}|\bundefined\b|\[object Object\]|\bNaN\b/);
        if (slip) fail(p, `${name} [${l}]: unfilled text "${slip[0]}" near: ${raw.slice(Math.max(0, slip.index - 60), slip.index + 40)}`);
        if (py) lintRun(p, name, l, run, gone);
        {
          const key = run.steps.filter((s, i) => !s.routine || i === 0 || i === run.steps.length - 1).length;
          if (key > 45) fail(p, `${name} [${l}]: ${key} key steps, mark repeats routine to get to 45 or fewer`);
          if (l === 'Java') counts.push(`${run.steps.length} (${key} key)`);
        }
      } catch (e) { fail(p, `${name} [${l}]: ${e.stack.split('\n').slice(0, 3).join(' | ')}`); }
    }
    /* the two languages tell the same run: same steps, same lines, so a learner can switch at any step */
    /* a step marked own exists in one language only (its library really does one more thing); the rest must pair up */
    const shared = g => g && { phases: g.phases, steps: g.steps.filter(s => !s.own) };
    const J = shared(got.Java), P = shared(got.Python);
    if (J && P) {
      if (J.steps.length !== P.steps.length || J.phases.length !== P.phases.length) fail(p, `${name}: Java records ${J.steps.length} shared steps and Python ${P.steps.length}; they must match`);
      else {
        const d = J.steps.findIndex((s, i) => { const t = P.steps[i]; return s.lines.join() !== t.lines.join() || s.phase !== t.phase || !!s.routine !== !!t.routine || !!s.done !== !!t.done || s.views.length !== t.views.length || s.views.some((v, n) => v.type !== t.views[n].type); });
        if (d >= 0) fail(p, `${name} step ${d}: Java and Python differ in lines, phase, routine, done or the kinds of views; only wording and drawn values may differ`);
      }
    }
  }
  for (const l of ['Java', 'Python']) { AlgoLab.setLang(l); lintStatic(p, l); }
  AlgoLab.setLang('Java');
  console.log(`${p.id} [${p.category}] steps per preset: ${counts.join(', ')}`);
}

/* With no file arguments, also check the content around the problems: every problem needs a script tag, a
 * difficulty, three hints, a pattern card and exactly one place in its topic's subtopics. */
if (!process.argv.slice(2).length) {
  for (const f of ['meta.js', 'topics.js', 'hints.js', 'patterns.js', 'python.js']) require('./' + f);
  const A = AlgoLab, html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  const say = msg => { bad++; console.log('  FAIL ' + msg); };
  const ids = new Set(A.problems().map(p => p.id)), place = {};
  for (const f of files) if (!html.includes(`<script src="${f}"></script>`)) say(`${f}: no <script> tag in index.html`);
  for (const [topic, t] of Object.entries(A.TOPICS)) {
    if (!A.CATEGORIES.includes(topic)) say(`topics.js: unknown topic "${topic}"`);
    const names = t.groups.map(g => g.name);
    for (const g of t.groups) {
      if (!g.name || !g.note || !g.ids.length) say(`topics.js: ${topic} / ${g.name}: needs a name, a note and at least one id`);
      for (const id of g.ids) {
        if (!ids.has(id)) say(`topics.js: ${topic} / ${g.name}: "${id}" is not a problem`);
        if (place[id]) say(`topics.js: "${id}" is listed twice`);
        place[id] = topic;
      }
    }
    for (const g of names) if (!t.guide.choose.some(r => r.then.includes(g))) say(`topics.js: ${topic}: no "Spot the pattern" row (guide.choose) leads to subtopic "${g}"`);
    for (const x of t.guide.templates || []) if (!(x.java || []).length || !(x.python || []).length) say(`topics.js: ${topic}: template "${x.name}" needs both java and python lines`);
    for (const r of t.guide.related || []) if (!A.TOPICS[r.topic]) say(`topics.js: ${topic}: related topic "${r.topic}" does not exist`);
  }
  const used = {};
  Object.values(A.PATTERNS).forEach(x => [x.pattern, ...(x.also || [])].forEach(n => { used[n] = (used[n] || 0) + 1; }));
  for (const p of A.problems()) {
    const h = A.HINTS[p.id], pat = A.PATTERNS[p.id], m = A.META[p.id];
    if (!m || !['E', 'M', 'H'].includes(m.d)) say(`meta.js: ${p.id}: needs { d: 'E' | 'M' | 'H' }`);
    if (!Array.isArray(h) || h.length !== 3 || h.some(x => !x || (typeof x === 'string' ? [x] : [x.Java, x.Python]).some(t => typeof t !== 'string' || !t || t.split(/\s+/).length > 45))) say(`hints.js: ${p.id}: needs exactly 3 hints of at most 45 words`);
    if (!pat || !pat.pattern || !pat.spot || (pat.also || []).length > 2) say(`patterns.js: ${p.id}: needs { pattern, also (0-2), spot }`);
    else if (used[pat.pattern] === 1) console.log(`  note  patterns.js: ${p.id}: "${pat.pattern}" is used by no other problem; reuse an existing name if one fits`);
    const py = A.PYTHON[p.id];
    if (!Array.isArray(py) || !py.length) say(`python.js: ${p.id}: no Python solution; add python/${p.id}.py and run node build-python.js`);
    else if (fs.readFileSync(path.join(__dirname, 'python', p.id + '.py'), 'utf8').split('\n').slice(0, py.length).some((l, k) => !l.startsWith(py[k][0]))) say(`python.js: ${p.id}: out of date with python/${p.id}.py; run node build-python.js`);
    if (place[p.id] !== p.category) say(`topics.js: ${p.id}: is in category "${p.category}" but ${place[p.id] ? 'listed under "' + place[p.id] + '"' : 'not listed in any subtopic'}`);
  }
  for (const [name, o] of [['meta.js', A.META], ['hints.js', A.HINTS], ['patterns.js', A.PATTERNS], ['python.js', A.PYTHON]])
    for (const id of Object.keys(o)) if (!ids.has(id)) say(`${name}: "${id}" is not a problem`);
}
console.log(bad ? `\n${bad} problem(s) found` : '\nall good');
process.exit(bad ? 1 : 0);
