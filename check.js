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
console.log(bad ? `\n${bad} problem(s) found` : '\nall good');
process.exit(bad ? 1 : 0);
