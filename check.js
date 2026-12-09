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
for (const p of AlgoLab.problems()) {
  for (const k of ['id', 'category', 'title', 'subtitle', 'goal', 'idea', 'code', 'build']) if (!p[k]) fail(p, `missing ${k}`);
  if (!/^[a-z0-9-]+$/.test(p.id)) fail(p, 'id must be lowercase letters, digits, hyphens');
  if (!AlgoLab.CATEGORIES.includes(p.category)) fail(p, `unknown category "${p.category}"`);
  if (p.code.lang !== 'Java') fail(p, 'code.lang must be Java');
  const runs = (p.presets && p.presets.length ? p.presets.map((_, k) => k) : [undefined]);
  const counts = [];
  for (const k of runs) {
    const name = k == null ? 'defaults' : `preset "${p.presets[k].label}"`;
    try {
      const run = p.build(AlgoLab.valuesFor(p, k));
      if (!run.steps.length) fail(p, `${name}: no steps`);
      if (run.steps.length > 220) fail(p, `${name}: ${run.steps.length} steps, keep under 220`);
      if (!run.steps[run.steps.length - 1].done) fail(p, `${name}: last step needs done: true`);
      const fa = run.steps[run.steps.length - 1].answer;
      if (!fa || !fa.label || (fa.text == null && !fa.slots)) fail(p, `${name}: last step needs answer { label, text or slots }`);
      run.steps.forEach((s, i) => {
        if (!s.html) fail(p, `${name} step ${i}: no html`);
        if (s.routine && !s.recap) fail(p, `${name} step ${i}: routine step needs a recap clause`);
        if (!s.lines.length) fail(p, `${name} step ${i}: no code lines`);
        s.lines.forEach(l => { if (!(l >= 1 && l <= p.code.lines.length) || !p.code.lines[l - 1].trim()) fail(p, `${name} step ${i}: line ${l} is out of range or blank`); });
        if (!(s.phase >= 0 && s.phase < run.phases.length)) fail(p, `${name} step ${i}: bad phase`);
        if (!s.views.length) fail(p, `${name} step ${i}: no views`);
        s.views.forEach(v => AlgoLab.renderView(v));
      });
      const key = run.steps.filter((s, i) => !s.routine || i === 0 || i === run.steps.length - 1).length;
      if (key > 45) fail(p, `${name}: ${key} key steps, mark repeats routine to get to 45 or fewer`);
      counts.push(`${run.steps.length} (${key} key)`);
    } catch (e) { fail(p, `${name}: ${e.stack.split('\n').slice(0, 3).join(' | ')}`); }
  }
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
    if (!Array.isArray(h) || h.length !== 3 || h.some(x => !x || x.split(/\s+/).length > 45)) say(`hints.js: ${p.id}: needs exactly 3 hints of at most 45 words`);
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
