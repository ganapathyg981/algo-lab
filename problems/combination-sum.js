/* Combination Sum: backtracking over sorted candidates, each may be reused; stop a branch as soon as a number is too big. */
(function () {
  const { recorder, both } = AlgoLab;

  const CODE = [
    'static List<List<Integer>> res = new ArrayList<>();',
    'static List<Integer> cur = new ArrayList<>();',
    '',
    'static List<List<Integer>> combinationSum(',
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
    '        if (c[i] > remain) break;        // too big: prune',
    '        cur.add(c[i]);                   // choose',
    '        dfs(c, i, remain - c[i]);        // explore',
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
    if (new Set(c).size !== n) throw new Error('The candidates must all be different.');
    if (c[0] < 2) throw new Error('Each candidate must be at least 2.');
    if (target < 1 || target > 9) throw new Error('target must be between 1 and 9, so the tree fits on the page.');
    const r = recorder(['Backtrack']);

    const nodes = [{ id: 0, label: '•', children: [] }];
    const state = {}, notes = { 0: String(target) }, edgeState = {};
    const stack = [0];
    const cur = [], res = [];
    const add = (parent, label) => {
      const id = nodes.length;
      nodes.push({ id, label: String(label), children: [] });
      nodes[parent].children.push(id);
      return id;
    };

    /* i = index the loop is at (null hides it), tone = how candidates[i] is shown */
    const views = (i, tone, remain, hot) => {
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
        { type: 'array', label: 'candidates (sorted)', items: c, marks: i != null && tone ? { [i]: tone } : {}, pointers: { i } },
        { type: 'array', label: 'cur (the combination being built)', items: cur, marks: curMarks, showIndex: false, emptyText: '[ ]  (empty)' },
        { type: 'array', label: 'res (combinations saved so far)', items: res.map(tight), marks: Object.fromEntries(res.map((_, k) => [k, 'match'])), showIndex: false, emptyText: '(none yet)' },
        { type: 'vars', items: { target, 'sum of cur': target - remain, remain }, hot: hot || [] },
      ];
    };
    const ans = () => ({ label: 'Combinations saved', text: res.length ? res.map(tight).join(' ') : 'none yet' });

    const sortedNote = candidates.some((x, k) => x !== c[k]) ? ` The code sorts them first, so ${fmt(candidates)} becomes ${fmt(c)}.` : '';
    r.step({
      lines: [LN('combinationSum('), LN('int[] c, int target'), LN('Arrays.sort'), LN('dfs(c, 0, target)')], views: views(null, null, target), answer: ans(),
      html: `<p>Goal: find every combination of numbers from ${fmt(candidates)} that adds up to <b>${target}</b>. A number may be used as many times as you like, and the order does not matter${n > 1 ? `, so ${fmt([c[0], c[1]])} and ${fmt([c[1], c[0]])} count as one` : ''}.</p>`
        + `<p>Plan: build a combination one number at a time. <b>Choose</b> a number, <b>explore</b> what can follow it, then <b>undo</b> the choice and try the next number. This choose, explore, undo pattern is called backtracking. Trying every possible list blindly would never end, since numbers can repeat; the trick is to stop a branch the moment its sum would pass ${target}.</p>`,
    });
    r.step({
      lines: [LN('combinationSum('), LN('int[] c, int target'), LN('Arrays.sort'), LN('dfs(c, 0, target)')], views: views(null, null, target), answer: ans(),
      html: `<p>Reading the picture: the <b>decision tree</b> grows as the code runs. The dot is the start, with nothing chosen. Every other node is one number added, and the small number under a node is <code>remain</code>: how much is still missing to reach ${target}.${sortedNote}</p><p><b>candidates</b> is the sorted list, where the pointer <code>i</code> shows which one the loop is trying. <b>cur</b> is the one list the code adds to and removes from, and <b>res</b> collects a copy of cur each time it adds up to ${target}.</p>`,
    });

    const seen = {};
    const rep = (kind, keep) => (seen[kind] = (seen[kind] || 0) + 1) > keep;
    let seenEnd = false;
    let firstChoose = true, firstMatch = true, firstPrune = true, firstUndo = true, firstReuse = true, firstStart = true;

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
        if (v > remain) {
          const b = add(id, v);
          state[b] = 'bad'; notes[b] = `> ${remain}`; edgeState[id + '>' + b] = 'bad';
          const routine = rep('prune', 3);
          r.step({
            routine, recap: `${v} is more than the ${remain} still missing after ${fmt(cur)}: pruned`,
            lines: [LN('for (int i = start'), LN('too big: prune')], views: views(i, 'bad', remain, []), answer: ans(),
            html: firstPrune
              ? `<p>With cur = ${fmt(cur)}, ${remain} is still missing. Try <code>c[${i}] = ${v}</code>.</p><div class="calc"><span class="no">${v} &gt; ${remain}</span> → the sum would pass ${target}</div><p><span class="no">Pruned.</span> The red node is a branch that is cut off before it is explored. The candidates are sorted, so every later one is at least as big and would fail too: <code>break</code> leaves the loop at once. This is why the code sorts first.</p>`
              : `<p>With cur = ${fmt(cur)}, ${remain} is still missing. Try <code>c[${i}] = ${v}</code>. <span class="no">${v} &gt; ${remain}, pruned.</span> Later candidates are bigger still, so <code>break</code>: nothing more can follow ${fmt(cur)}.</p>`,
          });
          firstPrune = false;
          return 'break';
        }
        const before = fmt(cur);
        const child = add(id, v);
        notes[child] = String(remain - v);
        stack.push(child); cur.push(v);
        let extra = '';
        if (firstChoose) {
          extra = `<p><b>Explore.</b> <code>${L(`dfs(c, ${i}, ${remain - v})`, `dfs(${i}, ${remain - v})`)}</code>: the ${L('method', 'function')} calls itself to pick the next number. That is recursion: a ${L('method', 'function')} calling itself, and when the inner call finishes, the code comes back to this exact line and carries on.</p>`;
        } else if (firstReuse && i === start && cur.length > 1 && cur[cur.length - 2] === v) {
          firstReuse = false;
          extra = `<p>${v} again: the inner call was started with <code>start = i = ${i}</code>, not <code>i + 1</code>, which is what lets a number be reused.</p>`;
        } else if (firstStart && id !== 0 && i > 0 && i === start) {
          firstStart = false;
          extra = `<p>The loop here begins at <code>start = ${start}</code>, so it never goes back to ${c.slice(0, start).join(' or ')}. A combination is always built smallest number first, which is why [${c[0]}, ${v}] can appear but [${v}, ${c[0]}] cannot, and no combination is found twice.</p>`;
        }
        r.step({
          lines: [LN('for (int i = start'), LN('// choose'), LN('// explore')], views: views(i, 'cur', remain - v, ['remain']), answer: ans(),
          html: (firstChoose
            ? `<p><b>Choose.</b> The loop starts at <code>c[${i}] = ${v}</code>. It is not bigger than the ${remain} still missing, so add it: cur = ${fmt(cur)}, and a node "${v}" appears in the tree.</p>`
            : `<p>With cur = ${before}, ${remain} is still missing. Try <code>c[${i}] = ${v}</code>: it fits, so choose it. cur = ${fmt(cur)}.</p>`)
            + `<div class="calc">remain = ${remain} - ${v} = <b>${remain - v}</b></div>` + extra,
        });
        firstChoose = false;
        const why = dfs(child, i, remain - v);
        stack.pop(); cur.pop();
        state[child] = state[child] || 'done';
        const last = i + 1 === n;
        const newEnd = why === 'end' && !seenEnd;
        if (why === 'end') seenEnd = true;
        const routine = rep('undo', 3) && !newEnd;
        const reason = why === 'match' ? `${fmt(cur.concat(v))} was saved.`
          : why === 'break' ? `Nothing more fits after ${fmt(cur.concat(v))}.`
            : `Every candidate after ${fmt(cur.concat(v))} has been tried.`;
        r.step({
          routine, recap: `removed ${v}, cur back to ${fmt(cur)}`,
          lines: [LN('// undo')], views: views(i, null, remain, []), answer: ans(),
          html: firstUndo
            ? `<p>${reason} The inner call has returned, and the code is back in the call where cur was ${fmt(cur)}.</p><p><b>Undo.</b> <code>${L('cur.remove(cur.size() - 1)', 'cur.pop()')}</code> removes the last element, ${v}, so cur is ${fmt(cur)} again, exactly as it was before the choice. cur is one shared list, so without this line the ${v} would wrongly stay in everything tried next. The grey node is a branch that is finished.</p>`
            : `<p>${reason} <b>Undo</b>: remove ${v}, so cur is back to ${fmt(cur)} with ${remain} missing. ${last ? `${v} was the last candidate, so this call is finished too.` : `The loop moves on to <code>c[${i + 1}] = ${c[i + 1]}</code>.`}</p>`,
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
        ? `<p>The loop at the start has finished, so every branch has been explored or pruned.</p><p><span class="eq">${res.length} combination${res.length > 1 ? 's add' : ' adds'} up to ${target}: ${res.map(fmt).join(' and ')}.</span> Nothing is missed, because a branch is only cut when its sum would pass ${target}, and nothing is repeated, because each combination is built smallest number first in exactly one way.</p>`
        : `<p>The loop at the start has finished, so every branch has been explored or pruned.</p><p><span class="no">No combination adds up to ${target}.</span> That is certain because a branch is only cut when its sum would pass ${target}, and no branch landed on ${target} exactly.</p>`,
    });
    return r.finish();
  }

  const insight = call => `remain = target - sum of cur
remain == 0      <span class="k">→ save a copy of cur</span>
c[i] &gt; remain    <span class="k">→ break (sorted: the rest are bigger too)</span>
${call}   <span class="k">→ i, not i + 1: the same number may be used again</span>`;

  AlgoLab.register({
    id: 'combination-sum',
    category: 'Backtracking',
    title: 'Combination Sum',
    subtitle: 'Reuse numbers, prune when the sum would pass the target',
    goal: 'Find every way to reach a target by adding numbers from a list, using each as often as you like.',
    complexity: 'O(2ᵗ) time · O(t) space, t = target / smallest',
    idea: 'Find all combinations of the candidates that add up to the target; a candidate may be used any number of times. Trying every possible list never ends, because numbers can repeat. Build the combination one number at a time instead, cut a branch the moment the next number is bigger than what is still missing, and never go back to an earlier candidate so that each combination is found once.',
    insight: both(insight('dfs(c, i, ...)'), insight('dfs(i, ...)   ')),
    code: { lang: 'Java', lines: CODE },
    inputs: [
      { id: 'candidates', label: 'candidates (1 to 4 different numbers, 2 to 9)', type: 'ints', max: 4, min: 1, lo: 2, hi: 9, value: [2, 3, 6, 7] },
      { id: 'target', label: 'target (1 to 9)', type: 'int', lo: 1, hi: 9, value: 7 },
    ],
    presets: [
      { label: '[2, 3, 6, 7] → 7', values: { candidates: [2, 3, 6, 7], target: 7 } },
      { label: '[3, 4, 5] → 8', values: { candidates: [3, 4, 5], target: 8 } },
      { label: 'unsorted input', values: { candidates: [5, 2, 4], target: 6 } },
      { label: 'no combination', values: { candidates: [4, 6], target: 9 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the number just chosen' },
      { tone: 'match', label: 'accepted: cur adds up to the target, saved in res' },
      { tone: 'bad', label: 'rejected: a number bigger than what is still missing, branch pruned' },
      { tone: 'path', label: 'kept aside: numbers chosen earlier, waiting for the calls below them' },
      { tone: 'done', label: 'finished: branch fully explored and undone' },
      { label: 'under a node: remain, what is still missing' },
    ],
    answerHint: 'Combinations appear as branches hit the target exactly',
    openAt: 5,
    build,
  });
})();
