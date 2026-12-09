/* Combination Sum II: each number used at most once; sorted, so equal values sit together and a repeat at the same depth is skipped. */
(function () {
  const { recorder, both } = AlgoLab;

  const CODE = [
    'static List<List<Integer>> res = new ArrayList<>();',
    'static List<Integer> cur = new ArrayList<>();',
    '',
    'static List<List<Integer>> combinationSum2(',
    '        int[] c, int target) {',
    '    Arrays.sort(c);',
    '    dfs(c, 0, target);',
    '    return res;',
    '}',
    '',
    'static void dfs(int[] c, int start, int remain) {',
    '    if (remain == 0) {',
    '        res.add(new ArrayList<>(cur));   // save a copy',
    '        return;',
    '    }',
    '    for (int i = start; i < c.length; i++) {',
    '        if (i > start && c[i] == c[i - 1]) continue;',
    '        if (c[i] > remain) break;        // too big: prune',
    '        cur.add(c[i]);                   // choose',
    '        dfs(c, i + 1, remain - c[i]);    // explore',
    '        cur.remove(cur.size() - 1);      // undo',
    '    }',
    '}',
  ];
  const LN = s => CODE.findIndex(l => l.includes(s)) + 1;
  const fmt = a => (a.length ? '[' + a.join(', ') + ']' : '[] (empty)');
  const tight = a => '[' + a.join(',') + ']';

  function build({ candidates, target }, L) {
    const c = candidates.slice().sort((x, y) => x - y);
    const n = c.length;
    if (n < 1 || n > 4) throw new Error('Give 1 to 4 candidates.');
    if (c[0] < 1) throw new Error('Each candidate must be at least 1.');
    if (target < 1 || target > 9) throw new Error('target must be between 1 and 9, so the tree fits on the page.');
    const r = recorder(['Backtrack']);

    const nodes = [{ id: 0, label: '•', children: [] }];
    const state = {}, notes = { 0: String(target) }, edgeState = {};
    const stack = [0], used = [];          /* used = candidate indices on the current path */
    const cur = [], res = [];
    const add = (parent, label) => {
      const id = nodes.length;
      nodes.push({ id, label: String(label), children: [] });
      nodes[parent].children.push(id);
      return id;
    };

    /* i = index the loop is at (null hides it), tone = how candidates[i] is shown */
    const views = (i, tone, remain, hot, extra) => {
      const marks = { ...state }, edgeMarks = { ...edgeState };
      stack.forEach((id, k) => {
        const top = k === stack.length - 1;
        if (!(top && state[id] === 'match')) marks[id] = top ? 'cur' : 'path';
        if (k) edgeMarks[stack[k - 1] + '>' + id] = top ? 'cur' : 'path';
      });
      const topTone = stack.length && ['match', 'bad'].includes(state[stack[stack.length - 1]]) ? state[stack[stack.length - 1]] : 'cur';
      const curMarks = {};
      cur.forEach((_, k) => { curMarks[k] = k === cur.length - 1 ? topTone : 'path'; });
      return [
        { type: 'tree', wide: true, label: 'decision tree: each node is one number added to cur; under it is what is still missing', root: 0, nodes, marks, notes, edgeMarks },
        { type: 'array', label: 'candidates (sorted)', items: c, marks: { ...Object.fromEntries(used.map((u, k) => [u, k === used.length - 1 ? topTone : 'path'])), ...(i != null && tone ? { [i]: tone } : {}), ...extra }, pointers: { i } },
        { type: 'array', label: 'cur (the combination being built)', items: cur, marks: curMarks, showIndex: false, emptyText: '[ ]  (empty)' },
        { type: 'array', label: 'res (combinations saved so far)', items: res.map(tight), marks: Object.fromEntries(res.map((_, k) => [k, 'match'])), showIndex: false, emptyText: '(none yet)' },
        { type: 'vars', items: { target, 'sum of cur': target - remain, remain }, hot: hot || [] },
      ];
    };
    const ans = () => ({ label: 'Combinations saved', text: res.length ? res.map(tight).join(' ') : 'none yet' });

    const sortedNote = candidates.some((x, k) => x !== c[k]) ? ` The code sorts them first, so ${fmt(candidates)} becomes ${fmt(c)}.` : '';
    const hasDup = c.some((x, k) => k && x === c[k - 1]);
    r.step({
      lines: [LN('combinationSum2('), LN('int[] c, int target'), LN('Arrays.sort'), LN('dfs(c, 0, target)')], views: views(null, null, target), answer: ans(),
      html: `<p>Goal: find every combination of numbers from ${fmt(candidates)} that adds up to <b>${target}</b>. Each number in the list may be used at most once${hasDup ? ', the list itself contains equal numbers,' : ''} and the same combination must not be reported twice.</p>`
        + `<p>Plan: build a combination one number at a time. <b>Choose</b> a number, <b>explore</b> what can follow it, then <b>undo</b> the choice and try the next number. This choose, explore, undo pattern is called backtracking. Listing every subset and removing the repeats afterwards works but wastes most of the effort; the trick is to sort, so equal numbers sit side by side, and never start two branches from the same place with the same value.</p>`,
    });
    r.step({
      lines: [LN('combinationSum2('), LN('int[] c, int target'), LN('Arrays.sort'), LN('dfs(c, 0, target)')], views: views(null, null, target), answer: ans(),
      html: `<p>Reading the picture: the <b>decision tree</b> grows as the code runs. The dot is the start, with nothing chosen. Every other node is one number added, and the small number under a node is <code>remain</code>: how much is still missing to reach ${target}.${sortedNote}</p><p><b>candidates</b> is the sorted list, where the pointer <code>i</code> shows which one the loop is trying and purple marks the ones already in cur. <b>cur</b> is the one list the code adds to and removes from, and <b>res</b> collects a copy of cur each time it adds up to ${target}.</p>`,
    });

    const seen = {};
    const rep = (kind, keep) => (seen[kind] = (seen[kind] || 0) + 1) > keep;
    let seenEnd = false;
    let firstChoose = true, firstMatch = true, firstPrune = true, firstUndo = true, firstDup = true, firstBelow = true;

    /* returns why the call ended: 'match', 'break' (a candidate was too big) or 'end' (ran out of candidates) */
    function dfs(id, start, remain) {
      if (remain === 0) {
        state[id] = 'match';
        res.push(cur.slice());
        r.step({
          lines: [LN('remain == 0'), LN('save a copy'), LN('        return;')], views: views(null, null, remain, ['remain']), answer: ans(),
          html: firstMatch
            ? `<p><code>remain = 0</code>: nothing is missing, so cur = ${fmt(cur)} adds up to exactly ${target}. This stopping point of a recursion is called a <b>base case</b>.</p><div class="calc">${cur.join(' + ')} = <b>${target}</b></div><p><span class="eq">Save a copy of cur in res.</span> ${L('', '<code>cur[:]</code> makes that copy. ')}A copy, because cur keeps changing afterwards; storing cur itself would leave res pointing at a list that is later emptied. Then return to the caller.</p>`
            : `<p><code>remain = 0</code>: <span class="eq">cur = ${fmt(cur)} adds up to ${target}.</span> Save a copy in res and return.</p><div class="calc">${cur.join(' + ')} = <b>${target}</b></div>`,
        });
        firstMatch = false;
        return 'match';
      }
      for (let i = start; i < n; i++) {
        const v = c[i];
        if (i > start && v === c[i - 1]) {
          const d = add(id, v);
          state[d] = 'dim'; notes[d] = 'repeat'; edgeState[id + '>' + d] = 'dim';
          const routine = rep('dup', 2);
          r.step({
            routine, recap: `a second branch starting with ${v} after ${fmt(cur)}: skipped as a repeat`,
            lines: [LN('for (int i = start'), LN('c[i] == c[i - 1]')], views: views(i, 'dim', remain, [], { [i - 1]: 'read' }), answer: ans(),
            html: firstDup
              ? `<p>With cur = ${fmt(cur)}, the loop reaches <code>c[${i}] = ${v}</code>. It equals <code>c[${i - 1}] = ${v}</code>, the value this same loop tried just before.</p><div class="calc">i = ${i} &gt; start = ${start} and c[${i}] == c[${i - 1}] → <span class="no">skip</span></div><p><b>Why skipping is safe:</b> the branch that began with the earlier ${v} was free to use every number after it, this ${v} included. So it already found every combination that starts ${fmt(cur.concat(v))}. A second branch starting with ${v} has even fewer numbers to work with, so it could only find some of those same combinations again. <code>continue</code> jumps to the next <code>i</code>, and the faded node is the branch that was never opened.</p>`
              : `<p>With cur = ${fmt(cur)}, the loop reaches <code>c[${i}] = ${v}</code>, equal to <code>c[${i - 1}]</code> which this loop already tried (<code>i = ${i} &gt; start = ${start}</code>). <span class="no">Skip it:</span> everything starting ${fmt(cur.concat(v))} was already explored.</p>`,
          });
          firstDup = false;
          continue;
        }
        if (v > remain) {
          const b = add(id, v);
          state[b] = 'bad'; notes[b] = `> ${remain}`; edgeState[id + '>' + b] = 'bad';
          const routine = rep('prune', 3);
          r.step({
            routine, recap: `${v} is more than the ${remain} still missing after ${fmt(cur)}: pruned`,
            lines: [LN('for (int i = start'), LN('too big: prune')], views: views(i, 'bad', remain, []), answer: ans(),
            html: firstPrune
              ? `<p>With cur = ${fmt(cur)}, ${remain} is still missing. Try <code>c[${i}] = ${v}</code>.</p><div class="calc"><span class="no">${v} &gt; ${remain}</span> → the sum would pass ${target}</div><p><span class="no">Pruned.</span> The red node is a branch that is cut off before it is explored. The candidates are sorted, so every later one is at least as big and would fail too: <code>break</code> leaves the loop at once.</p>`
              : `<p>With cur = ${fmt(cur)}, ${remain} is still missing. Try <code>c[${i}] = ${v}</code>. <span class="no">${v} &gt; ${remain}, pruned.</span> Later candidates are bigger still, so <code>break</code>: nothing more can follow ${fmt(cur)}.</p>`,
          });
          firstPrune = false;
          return 'break';
        }
        const before = fmt(cur);
        const child = add(id, v);
        notes[child] = String(remain - v);
        stack.push(child); cur.push(v); used.push(i);
        let extra = '';
        if (firstChoose) {
          extra = `<p><b>Explore.</b> <code>${L(`dfs(c, ${i + 1}, ${remain - v})`, `dfs(${i + 1}, ${remain - v})`)}</code>: the ${L('method', 'function')} calls itself to pick the next number. That is recursion: a ${L('method', 'function')} calling itself, and when the inner call finishes, the code comes back to this exact line and carries on. It passes <code>i + 1</code>, so the inner call can only use the numbers after this one: each number is used at most once.</p>`;
        } else if (firstBelow && i === start && i > 0 && v === c[i - 1]) {
          firstBelow = false;
          extra = `<p>This ${v} equals the ${v} before it, and it is still allowed: <code>i = ${i}</code> equals <code>start</code>, so it is the first number this loop tries. Two equal numbers one <b>below</b> the other is fine, since ${fmt(cur)} really does use both. Only two equal numbers <b>side by side</b>, as branches of the same node, would repeat work.</p>`;
        }
        r.step({
          lines: [LN('for (int i = start'), LN('// choose'), LN('// explore')], views: views(i, 'cur', remain - v, ['remain']), answer: ans(),
          html: (firstChoose
            ? `<p><b>Choose.</b> The loop starts at <code>c[${i}] = ${v}</code>. It is not bigger than the ${remain} still missing, so add it: cur = ${fmt(cur)}, and a node "${v}" appears in the tree.</p>`
            : `<p>With cur = ${before}, ${remain} is still missing. Try <code>c[${i}] = ${v}</code>: it fits, so choose it. cur = ${fmt(cur)}.</p>`)
            + `<div class="calc">remain = ${remain} - ${v} = <b>${remain - v}</b></div>` + extra,
        });
        firstChoose = false;
        const why = dfs(child, i + 1, remain - v);
        stack.pop(); cur.pop(); used.pop();
        state[child] = state[child] || 'done';
        const last = i + 1 === n;
        const newEnd = why === 'end' && !seenEnd;
        if (why === 'end') seenEnd = true;
        const routine = rep('undo', 3) && !newEnd;
        const reason = why === 'match' ? `${fmt(cur.concat(v))} was saved.`
          : why === 'break' ? `Nothing more fits after ${fmt(cur.concat(v))}.`
            : last ? `No numbers are left after ${fmt(cur.concat(v))} and ${remain - v} is still missing: a dead end.`
              : `Every number after ${fmt(cur.concat(v))} has been tried.`;
        r.step({
          routine, recap: `removed ${v}, cur back to ${fmt(cur)}`,
          lines: [LN('// undo')], views: views(i, null, remain, []), answer: ans(),
          html: firstUndo
            ? `<p>${reason} The inner call has returned, and the code is back in the call where cur was ${fmt(cur)}.</p><p><b>Undo.</b> <code>${L('cur.remove(cur.size() - 1)', 'cur.pop()')}</code> removes the last element, ${v}, so cur is ${fmt(cur)} again, exactly as it was before the choice. cur is one shared list, so without this line the ${v} would wrongly stay in everything tried next. The grey node is a branch that is finished.</p>`
            : `<p>${reason} <b>Undo</b>: remove ${v}, so cur is back to ${fmt(cur)} with ${remain} missing. ${last ? `That was the last number in the list, so this call is finished too.` : `The loop moves on to <code>c[${i + 1}] = ${c[i + 1]}</code>.`}</p>`,
        });
        firstUndo = false;
      }
      return 'end';
    }
    dfs(0, 0, target);

    state[0] = 'done';
    stack.length = 0;
    r.step({
      lines: [LN('return res')], views: views(null, null, target, []), done: true,
      answer: { label: 'Combinations', text: res.length ? res.map(tight).join(' ') : 'none' },
      html: res.length
        ? `<p>The loop at the start has finished, so every branch has been explored or pruned.</p><p><span class="eq">${res.length} combination${res.length > 1 ? 's add' : ' adds'} up to ${target}: ${res.map(fmt).join(' and ')}.</span> Nothing is missed, because a branch is only cut when its sum would pass ${target} or when an equal branch beside it already covered it, and nothing is repeated, because no node ever opens two branches with the same value.</p>`
        : `<p>The loop at the start has finished, so every branch has been explored or pruned.</p><p><span class="no">No combination adds up to ${target}.</span> That is certain because a branch is only cut when its sum would pass ${target} or when an equal branch beside it already covered it, and no branch landed on ${target} exactly.</p>`,
    });
    return r.finish();
  }

  const insight = (call, and) => `${call}   <span class="k">→ only later numbers: each used once</span>
i &gt; start ${and} c[i] == c[i - 1]   <span class="k">→ continue</span>
<span class="k">same value side by side (same depth) = repeated work: skip</span>
<span class="k">same value one below the other (i == start) = allowed</span>
c[i] &gt; remain   <span class="k">→ break (sorted: the rest are bigger too)</span>`;

  AlgoLab.register({
    id: 'combination-sum-ii',
    category: 'Backtracking',
    title: 'Combination Sum II',
    subtitle: 'Use each number once, skip equal values at the same depth',
    goal: 'Find every different way to reach a target by adding numbers from a list, using each list entry at most once.',
    complexity: 'O(n · 2ⁿ) time · O(n) space',
    idea: 'Find all different combinations that add up to the target, where each entry of the list is used at most once and the list may hold equal numbers. Building every subset and throwing away the repeats wastes most of the work. Sort first so equal numbers sit together; then, inside one loop, never start a second branch with a value that loop has already tried.',
    insight: both(insight('dfs(c, i + 1, ...)', '&amp;&amp;'), insight('dfs(i + 1, ...)   ', 'and')),

    code: { lang: 'Java', lines: CODE },
    inputs: [
      { id: 'candidates', label: 'candidates (1 to 4 numbers, 1 to 9, repeats allowed)', type: 'ints', max: 4, min: 1, lo: 1, hi: 9, value: [2, 1, 3, 1] },
      { id: 'target', label: 'target (1 to 9)', type: 'int', lo: 1, hi: 9, value: 4 },
    ],
    presets: [
      { label: '[2, 1, 3, 1] → 4', values: { candidates: [2, 1, 3, 1], target: 4 } },
      { label: 'three equal numbers', values: { candidates: [2, 2, 2], target: 4 } },
      { label: 'no repeats in the list', values: { candidates: [1, 2, 5, 3], target: 6 } },
      { label: 'no combination', values: { candidates: [3, 3, 5], target: 7 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the number just chosen' },
      { tone: 'read', label: 'comparing: the equal number just before, already tried by this loop' },
      { tone: 'match', label: 'accepted: cur adds up to the target, saved in res' },
      { tone: 'bad', label: 'rejected: a number bigger than what is still missing, branch pruned' },
      { tone: 'path', label: 'kept aside: numbers chosen earlier, waiting for the calls below them' },
      { tone: 'done', label: 'finished: branch fully explored and undone' },
      { tone: 'dim', label: 'ruled out: a repeat of the value beside it, branch never opened' },
      { label: 'under a node: remain, what is still missing' },
    ],
    answerHint: 'Combinations appear as branches hit the target exactly',
    openAt: 16,
    build,
  });
})();
