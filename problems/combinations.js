/* Combinations: choose k of the numbers 1..n by backtracking, always moving forward, pruning when too few numbers are left. */
(function () {
  const { recorder, both } = AlgoLab;

  const CODE = [
    'static List<List<Integer>> res = new ArrayList<>();',
    'static List<Integer> cur = new ArrayList<>();',
    '',
    'static List<List<Integer>> combine(int n, int k) {',
    '    dfs(n, k, 1);',
    '    return res;',
    '}',
    '',
    'static void dfs(int n, int k, int start) {',
    '    if (cur.size() == k) {',
    '        res.add(new ArrayList<>(cur));   // save a copy',
    '        return;',
    '    }',
    '    int need = k - cur.size();',
    '    if (n - start + 1 < need) return;    // too few left: prune',
    '    for (int i = start; i <= n; i++) {',
    '        cur.add(i);                      // choose',
    '        dfs(n, k, i + 1);                // explore',
    '        cur.remove(cur.size() - 1);      // undo',
    '    }',
    '}',
  ];
  const LN = s => CODE.findIndex(l => l.includes(s)) + 1;
  const fmt = a => (a.length ? '[' + a.join(', ') + ']' : '[] (empty)');
  const tight = a => '[' + a.join(',') + ']';

  function build({ n, k }, L) {
    const SIZE = L('cur.size()', 'len(cur)');
    if (n < 1 || n > 4) throw new Error('n must be between 1 and 4, so the tree fits on the page.');
    if (k < 1 || k > n) throw new Error('k must be between 1 and n.');
    const r = recorder(['Backtrack']);
    const pool = Array.from({ length: n }, (_, j) => j + 1);

    const nodes = [{ id: 0, label: '•', children: [] }];
    const state = {}, notes = {};
    const stack = [0];
    const cur = [], res = [];
    const add = (parent, label) => {
      const id = nodes.length;
      nodes.push({ id, label: String(label), children: [] });
      nodes[parent].children.push(id);
      return id;
    };

    /* i = the number the loop is at (null hides the pointer) */
    const views = (i, hot) => {
      const marks = { ...state }, edgeMarks = {};
      stack.forEach((id, d) => {
        const top = d === stack.length - 1;
        if (!(top && (state[id] === 'match' || state[id] === 'bad'))) marks[id] = top ? 'cur' : 'path';
        if (d) edgeMarks[stack[d - 1] + '>' + id] = top ? (state[id] === 'bad' ? 'bad' : 'cur') : 'path';
      });
      const topTone = stack.length && ['match', 'bad'].includes(state[stack[stack.length - 1]]) ? state[stack[stack.length - 1]] : 'cur';
      const poolMarks = {}, curMarks = {};
      cur.forEach((v, d) => {
        const tone = d === cur.length - 1 ? topTone : 'path';
        poolMarks[v - 1] = tone; curMarks[d] = tone;
      });
      return [
        { type: 'tree', wide: true, label: 'decision tree: each node is one number added to cur', root: 0, nodes, marks, notes, edgeMarks },
        { type: 'array', label: `the numbers 1 to ${n}`, items: pool, marks: poolMarks, pointers: { i: i == null ? null : i - 1 }, showIndex: false },
        { type: 'array', label: 'cur (the combination being built)', items: cur, marks: curMarks, showIndex: false, emptyText: '[ ]  (empty)' },
        { type: 'array', label: 'res (combinations saved so far)', items: res.map(tight), marks: Object.fromEntries(res.map((_, d) => [d, 'match'])), showIndex: false, emptyText: '(none yet)' },
        { type: 'vars', items: { k, [SIZE]: cur.length, need: k - cur.length }, hot: hot || [] },
      ];
    };
    const ans = () => ({ label: 'Combinations saved', text: res.length ? res.map(tight).join(' ') : 'none yet' });

    r.step({
      lines: [LN('combine(int n'), LN('dfs(n, k, 1)')], views: views(null), answer: ans(),
      html: `<p>Goal: list every way to pick <b>${k}</b> of the numbers 1 to ${n}. The order inside a pick does not matter, so [1, 2] and [2, 1] are the same combination and must appear once.</p>`
        + `<p>Plan: build a combination one number at a time. <b>Choose</b> a number, <b>explore</b> what can follow it, then <b>undo</b> the choice and try the next number. This choose, explore, undo pattern is called backtracking. Trying every ordered list of ${k} numbers would produce each combination many times; the trick is to only ever add a number bigger than the last one, so each combination is built in one order only.</p>`,
    });
    r.step({
      lines: [LN('combine(int n'), LN('dfs(n, k, 1)')], views: views(null), answer: ans(),
      html: `<p>Reading the picture: the <b>decision tree</b> grows as the code runs. The dot is the start, with nothing chosen, and every other node is one number added. The row <b>1 to ${n}</b> shows the numbers to pick from, where the pointer <code>i</code> is the one the loop is trying. <b>cur</b> is the one list the code adds to and removes from, and <b>res</b> collects a copy of cur each time it holds ${k} number${k > 1 ? 's' : ''}. The chip <code>need</code> is how many more numbers cur still has to get.</p>`,
    });

    const seen = {};
    const rep = (kind, keep) => (seen[kind] = (seen[kind] || 0) + 1) > keep;
    let seenEnd = false;
    let firstChoose = true, firstMatch = true, firstPrune = true, firstUndo = true, firstForward = true;

    /* returns why the call ended: 'match', 'pruned' or 'end' */
    function dfs(id, start) {
      if (cur.length === k) {
        state[id] = 'match';
        notes[id] = tight(cur);
        res.push(cur.slice());
        r.step({
          lines: [LN('cur.size() == k'), LN('save a copy'), LN('        return;')], views: views(cur[cur.length - 1], [SIZE]), answer: ans(),
          html: firstMatch
            ? `<p><code>${SIZE} = ${k}</code> equals <code>k</code>: the combination is complete, so there is nothing left to choose. This stopping point of a recursion is called the <b>base case</b>.</p><p><span class="eq">Save a copy of cur = ${fmt(cur)} in res.</span> ${L('', '<code>cur[:]</code> makes that copy. ')}A copy, because cur keeps changing afterwards; storing cur itself would leave res pointing at a list that is later emptied. Then return to the caller.</p>`
            : `<p><code>${SIZE} = ${k}</code>: <span class="eq">cur = ${fmt(cur)} is complete.</span> Save a copy in res and return.</p>`,
        });
        firstMatch = false;
        return 'match';
      }
      const need = k - cur.length, left = n - start + 1;
      if (left < need) {
        state[id] = 'bad';
        notes[id] = 'too few left';
        const routine = rep('prune', 2);
        const leftText = left > 0 ? `only ${left} number${left > 1 ? 's are' : ' is'} left (${pool.slice(start - 1).join(', ')})` : `no numbers are left after ${n}`;
        r.step({
          routine, recap: `${fmt(cur)} needs ${need} more but ${left > 0 ? `only ${left} ${left > 1 ? 'are' : 'is'}` : 'none are'} left: pruned`,
          lines: [LN('int need'), LN('too few left: prune')], views: views(cur[cur.length - 1], ['need']), answer: ans(),
          html: firstPrune
            ? `<p>cur = ${fmt(cur)} still needs ${need} more number${need > 1 ? 's' : ''}, but ${leftText}.</p><div class="calc">n - start + 1 = ${n} - ${start} + 1 = ${left} <span class="no">&lt; need = ${need}</span></div><p><span class="no">Pruned.</span> No matter what is tried from here, cur can never reach ${k} numbers, so the call returns at once instead of exploring. The red node is a branch cut off early.</p>`
            : `<p>cur = ${fmt(cur)} still needs ${need} more, but ${leftText}. <span class="no">Pruned:</span> return without exploring.</p><div class="calc">${n} - ${start} + 1 = ${left} <span class="no">&lt; need = ${need}</span></div>`,
        });
        firstPrune = false;
        return 'pruned';
      }
      for (let i = start; i <= n; i++) {
        const before = fmt(cur);
        const child = add(id, i);
        stack.push(child); cur.push(i);
        let extra = '';
        if (firstChoose) {
          extra = `<p><b>Explore.</b> <code>${L(`dfs(n, k, ${i + 1})`, `dfs(${i + 1})`)}</code>: the ${L('method', 'function')} calls itself to pick the next number. That is recursion: a ${L('method', 'function')} calling itself, and when the inner call finishes, the code comes back to this exact line and carries on.</p>`;
        } else if (firstForward && cur.length > 1) {
          firstForward = false;
          extra = `<p>This loop began at <code>start = ${start}</code>, one past the number chosen above. Numbers are only ever added in increasing order, which is why ${fmt(cur)} can appear but ${fmt(cur.slice().reverse())} cannot.</p>`;
        }
        r.step({
          lines: [LN('for (int i = start'), LN('// choose'), LN('// explore')], views: views(i, [SIZE, 'need']), answer: ans(),
          html: (firstChoose
            ? `<p><b>Choose.</b> The loop starts at <code>i = ${i}</code>. Add it: cur = ${fmt(cur)}, and a node "${i}" appears in the tree.</p>`
            : `<p>With cur = ${before}, the loop is at <code>i = ${i}</code>. Choose it: cur = ${fmt(cur)}.</p>`) + extra,
        });
        firstChoose = false;
        const why = dfs(child, i + 1);
        stack.pop(); cur.pop();
        state[child] = state[child] || 'done';
        const last = i === n;
        const newEnd = why === 'end' && !seenEnd;
        if (why === 'end') seenEnd = true;
        const routine = rep('undo', 3) && !newEnd;
        const tried = fmt(cur.concat(i));
        const reason = why === 'match' ? `${tried} was saved.` : why === 'pruned' ? `${tried} was pruned.` : `Every number after ${tried} has been tried.`;
        r.step({
          routine, recap: `removed ${i}, cur back to ${fmt(cur)}`,
          lines: [LN('// undo')], views: views(i, [SIZE, 'need']), answer: ans(),
          html: firstUndo
            ? `<p>${reason} The inner call has returned, and the code is back in the call where cur was ${fmt(cur)}.</p><p><b>Undo.</b> <code>${L('cur.remove(cur.size() - 1)', 'cur.pop()')}</code> removes the last element, ${i}, so cur is ${fmt(cur)} again, exactly as it was before the choice. cur is one shared list, so without this line the ${i} would wrongly stay in everything tried next.</p>`
            : `<p>${reason} <b>Undo</b>: remove ${i}, so cur is back to ${fmt(cur)}. ${last ? `${i} was the last number, so this call is finished too.` : `The loop moves on to <code>i = ${i + 1}</code>.`}</p>`,
        });
        firstUndo = false;
      }
      return 'end';
    }
    dfs(0, 1);

    state[0] = 'done';
    stack.length = 0;
    r.step({
      lines: [LN('return res')], views: views(null, []), done: true,
      answer: { label: 'Combinations', text: res.map(tight).join(' ') },
      html: `<p>The loop at the start has finished, so every branch has been explored or pruned.</p><p><span class="eq">There ${res.length > 1 ? `are ${res.length} ways` : 'is 1 way'} to pick ${k} of the numbers 1 to ${n}.</span> None is missed, because a branch is only cut when it cannot reach ${k} numbers, and none is repeated, because numbers are only added in increasing order, so each combination can be built in exactly one way.</p>`,
    });
    return r.finish();
  }

  const insight = (full, call) => `${full}          <span class="k">→ save a copy of cur</span>
n - start + 1 &lt; need     <span class="k">→ return (too few numbers left)</span>
${call}         <span class="k">→ only bigger numbers may follow i</span>`;

  AlgoLab.register({
    id: 'combinations',
    category: 'Backtracking',
    title: 'Combinations',
    subtitle: 'Pick k of 1..n, always moving forward',
    goal: 'List every way to pick k numbers out of 1 to n, where the order of the picks does not matter.',
    complexity: 'O(k · C(n, k)) time · O(k) space',
    idea: 'List all ways to choose k numbers from 1 to n. Trying every ordered list of k numbers repeats each combination many times, once per ordering. Add numbers in increasing order only, so each combination is built exactly once, and give up on a branch as soon as too few numbers are left to finish it.',
    insight: both(insight('cur.size() == k', 'dfs(n, k, i + 1)'), insight('len(cur) == k  ', 'dfs(i + 1)      ')),
    code: { lang: 'Java', lines: CODE },
    inputs: [
      { id: 'n', label: 'n (1 to 4)', type: 'int', lo: 1, hi: 4, value: 4 },
      { id: 'k', label: 'k (1 to n)', type: 'int', lo: 1, hi: 4, value: 2 },
    ],
    presets: [
      { label: 'n = 4, k = 2', values: { n: 4, k: 2 } },
      { label: 'n = 4, k = 3', values: { n: 4, k: 3 } },
      { label: 'k = n (one way)', values: { n: 3, k: 3 } },
      { label: 'k = 1', values: { n: 3, k: 1 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the number just chosen' },
      { tone: 'match', label: 'accepted: cur holds k numbers, saved in res' },
      { tone: 'bad', label: 'rejected: too few numbers left to finish, branch pruned' },
      { tone: 'path', label: 'kept aside: numbers chosen earlier, waiting for the calls below them' },
      { tone: 'done', label: 'finished: branch fully explored and undone' },
      { label: 'text under a green leaf = the combination it saved' },
    ],
    answerHint: 'Combinations appear as branches reach k numbers',
    openAt: 4,
    build,
  });
})();
