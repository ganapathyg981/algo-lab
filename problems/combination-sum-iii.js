/* Combination Sum III: pick exactly k different digits from 1..9 that add up to n. Backtracking in increasing order. */
(function () {
  const { recorder, both } = AlgoLab;

  const CODE = [
    'static List<List<Integer>> res = new ArrayList<>();',
    'static List<Integer> cur = new ArrayList<>();',
    '',
    'static List<List<Integer>> combinationSum3(int k, int n) {',
    '    dfs(1, k, n);',
    '    return res;',
    '}',
    '',
    'static void dfs(int start, int k, int remain) {',
    '    if (cur.size() == k) {               // k digits chosen',
    '        if (remain == 0)',
    '            res.add(new ArrayList<>(cur));   // save a copy',
    '        return;',
    '    }',
    '    for (int d = start; d <= 9; d++) {',
    '        if (d > remain) break;           // too big: prune',
    '        cur.add(d);                      // choose',
    '        dfs(d + 1, k, remain - d);       // explore',
    '        cur.remove(cur.size() - 1);      // undo',
    '    }',
    '}',
  ];
  const LN = s => CODE.findIndex(l => l.includes(s)) + 1;
  const fmt = a => (a.length ? '[' + a.join(', ') + ']' : '[] (empty)');
  const tight = a => '[' + a.join(',') + ']';
  const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

  function build({ k, n }, L) {
    const SIZE = L('cur.size()', 'len(cur)');
    if (k < 1 || k > 4) throw new Error('k must be between 1 and 4.');
    if (n < 1 || n > 12) throw new Error('n must be between 1 and 12, so the tree fits on the page.');
    const r = recorder(['Backtrack']);

    const nodes = [{ id: 0, label: '•', children: [] }];
    const state = {}, notes = { 0: String(n) }, edgeState = {};
    const stack = [0];
    const cur = [], res = [];
    const add = (parent, label) => {
      const id = nodes.length;
      nodes.push({ id, label: String(label), children: [] });
      nodes[parent].children.push(id);
      return id;
    };

    /* d = digit the loop is at (null hides the pointer), tone = how that digit is shown */
    const views = (d, tone, remain, hot) => {
      const marks = { ...state }, edgeMarks = { ...edgeState };
      stack.forEach((id, i) => {
        const top = i === stack.length - 1;
        if (!(top && (state[id] === 'match' || state[id] === 'bad'))) marks[id] = top ? 'cur' : 'path';
        if (i) edgeMarks[stack[i - 1] + '>' + id] = top ? 'cur' : 'path';
      });
      const topState = state[stack[stack.length - 1]];
      const topTone = topState === 'match' || topState === 'bad' ? topState : 'cur';
      const curMarks = {}, dMarks = {};
      cur.forEach((v, i) => { curMarks[i] = dMarks[v - 1] = i === cur.length - 1 ? topTone : 'path'; });
      if (d != null && tone) dMarks[d - 1] = tone;
      return [
        { type: 'tree', wide: true, label: 'decision tree: each node is one digit added to cur; under it is what is still missing', root: 0, nodes, marks, notes, edgeMarks },
        { type: 'array', label: 'the digits 1 to 9', items: DIGITS, marks: dMarks, pointers: { d: d == null ? null : d - 1 }, showIndex: false },
        { type: 'array', label: `cur (the combination being built, needs ${k} digit${k > 1 ? 's' : ''})`, items: cur, marks: curMarks, showIndex: false, emptyText: '[ ]  (empty)' },
        { type: 'array', label: 'res (combinations saved so far)', items: res.map(tight), marks: Object.fromEntries(res.map((_, i) => [i, 'match'])), showIndex: false, emptyText: '(none yet)' },
        { type: 'vars', items: { k, n, [SIZE]: cur.length, remain }, hot: hot || [] },
      ];
    };
    const ans = () => ({ label: 'Combinations saved', text: res.length ? res.map(tight).join(' ') : 'none yet' });
    const setup = [LN('combinationSum3('), LN('dfs(1, k, n)')];
    const kd = `${k} different digit${k > 1 ? 's' : ''}`;

    r.step({
      lines: setup, views: views(null, null, n), answer: ans(),
      html: `<p><b>Goal:</b> find every set of <b>${kd}</b> from 1 to 9 that add${k > 1 ? '' : 's'} up to <b>${n}</b>. A digit may be used only once, and the order does not matter${k > 1 ? ', so [1, 2] and [2, 1] count as one' : ''}.</p>`
        + `<p><b>The plan:</b> build a combination one digit at a time. <b>Choose</b> a digit, <b>explore</b> what can follow it, then <b>undo</b> the choice and try the next digit. This choose, explore, undo pattern is called backtracking. Listing all 9 × 8 × 7 ... ordered picks and testing each sum would repeat the same set many times; the trick is to pick digits in increasing order only, and to stop a branch the moment a digit is bigger than what is still missing.</p>`,
    });
    r.step({
      lines: setup, views: views(null, null, n), answer: ans(),
      html: `<p><b>Reading the picture:</b> the <b>decision tree</b> grows as the code runs. The dot is the start, with nothing chosen. Every other node is one digit added, and the small number under a node is <code>remain</code>: how much is still missing to reach ${n}.</p><p>The row <b>1 to 9</b> shows the digits, where the pointer <code>d</code> marks the one the loop is trying. <b>cur</b> is the one list the code adds to and removes from, and <b>res</b> collects a copy of cur each time it has ${k} digit${k > 1 ? 's' : ''} that sum to ${n}. The chips show <code>k</code>, <code>n</code>, how many digits cur holds and <code>remain</code>.</p>`,
    });

    const seen = {};
    const rep = (kind, keep) => (seen[kind] = (seen[kind] || 0) + 1) > keep;
    const whySeen = {};
    let firstChoose = true, firstMatch = true, firstShort = true, firstPrune = true, firstUndo = true, firstNext = true, firstZero = true;

    /* returns why the call ended: 'match', 'short' (k digits, wrong sum), 'break' (a digit was too big) or 'end' (no digit left) */
    function dfs(id, start, remain) {
      if (cur.length === k) {
        if (remain === 0) {
          state[id] = 'match';
          res.push(cur.slice());
          r.step({
            lines: [LN('cur.size() == k'), LN('remain == 0'), LN('save a copy'), LN('        return;')], views: views(null, null, remain, [SIZE, 'remain']), answer: ans(),
            html: firstMatch
              ? `<p>cur = ${fmt(cur)} now holds ${k} digit${k > 1 ? 's' : ''}, so no more may be added. This stopping point of a recursion is called a <b>base case</b>. <code>remain = 0</code>: nothing is missing.</p><div class="calc">${cur.join(' + ')} = <b>${n}</b></div><p><span class="eq">Save a copy of cur in res.</span> ${L('', '<code>cur[:]</code> makes that copy. ')}A copy, because cur keeps changing afterwards; storing cur itself would leave res pointing at a list that is later emptied. Then return to the caller.</p>`
              : `<p>cur = ${fmt(cur)} holds ${k} digit${k > 1 ? 's' : ''} and <code>remain = 0</code>. <span class="eq">It adds up to ${n}: save a copy in res</span> and return.</p><div class="calc">${cur.join(' + ')} = <b>${n}</b></div>`,
          });
          firstMatch = false;
          return 'match';
        }
        state[id] = 'bad';
        const routine = rep('short', 2);
        r.step({
          routine, recap: `${fmt(cur)} has ${k} digits but sums to ${n - remain}, not ${n}: not saved`,
          lines: [LN('cur.size() == k'), LN('remain == 0'), LN('        return;')], views: views(null, null, remain, [SIZE, 'remain']), answer: ans(),
          html: (firstShort
            ? `<p>cur = ${fmt(cur)} holds ${k} digit${k > 1 ? 's' : ''}, so no more may be added${firstMatch ? '. This stopping point of a recursion is called a <b>base case</b>' : ''}. But <code>remain = ${remain}</code>, not 0.</p>`
            : `<p>cur = ${fmt(cur)} holds ${k} digit${k > 1 ? 's' : ''}, but <code>remain = ${remain}</code>, not 0.</p>`)
            + `<div class="calc">${cur.join(' + ')} = ${n - remain}, <span class="no">${remain} short of ${n}</span></div><p><span class="no">Not a combination.</span> Nothing is saved; return to the caller, which will try a bigger last digit.</p>`,
        });
        firstShort = false;
        return 'short';
      }
      for (let d = start; d <= 9; d++) {
        if (d > remain) {
          const b = add(id, d);
          state[b] = 'bad'; notes[b] = `> ${remain}`; edgeState[id + '>' + b] = 'bad';
          const zero = remain === 0 && firstZero;
          if (zero) firstZero = false;
          const routine = rep('prune', 3) && !zero;
          r.step({
            routine, recap: `${d} is more than the ${remain} still missing after ${fmt(cur)}: pruned`,
            lines: [LN('for (int d = start'), LN('too big: prune')], views: views(d, 'bad', remain, []), answer: ans(),
            html: (firstPrune
              ? `<p>With cur = ${fmt(cur)}, ${remain} is still missing. Try digit ${d}.</p><div class="calc"><span class="no">${d} &gt; ${remain}</span> → the sum would pass ${n}</div><p><span class="no">Pruned.</span> The red node is a branch that is cut off before it is explored. The loop goes upwards, so every later digit is bigger still and would fail too: <code>break</code> leaves the loop at once.</p>`
              : `<p>With cur = ${fmt(cur)}, ${remain} is still missing. Try digit ${d}. <span class="no">${d} &gt; ${remain}, pruned.</span> Later digits are bigger still, so <code>break</code>: ${cur.length ? `nothing more can follow ${fmt(cur)}` : `no digit from ${d} up can start a combination`}.</p>`)
              + (zero ? `<p>Here the sum is already ${n}, but cur has only ${cur.length} of the ${k} digits it needs, so it was not saved, and any further digit overshoots.</p>` : ''),
          });
          firstPrune = false;
          return 'break';
        }
        const before = fmt(cur);
        const child = add(id, d);
        notes[child] = String(remain - d);
        stack.push(child); cur.push(d);
        let extra = '';
        if (firstChoose) {
          extra = `<p><b>Explore.</b> <code>${L(`dfs(${d + 1}, ${k}, ${remain - d})`, `dfs(${d + 1}, ${remain - d})`)}</code>: the ${L('method', 'function')} calls itself to pick the next digit. That is recursion: a ${L('method', 'function')} calling itself, and when the inner call finishes, the code comes back to this exact line and carries on.</p>`;
        } else if (firstNext && cur.length > 1) {
          firstNext = false;
          extra = `<p>This call was started with <code>start = ${start}</code>, one more than the digit before it. So a digit is never used twice, and a combination is always built smallest digit first: [${cur[0]}, ${d}] can appear but [${d}, ${cur[0]}] cannot, which means no set is found twice.</p>`;
        }
        const routine = rep('choose', 4) && cur.length > 1;
        r.step({
          routine, recap: `chose ${d}: cur = ${fmt(cur)}, ${remain - d} still missing`,
          lines: [LN('for (int d = start'), LN('// choose'), LN('// explore')], views: views(d, 'cur', remain - d, ['remain']), answer: ans(),
          html: (firstChoose
            ? `<p><b>Choose.</b> The loop starts at digit ${d}. It is not bigger than the ${remain} still missing, so add it: cur = ${fmt(cur)}, and a node "${d}" appears in the tree.</p>`
            : `<p>With cur = ${before}, ${remain} is still missing. Try digit ${d}: it fits, so choose it. cur = ${fmt(cur)}.</p>`)
            + `<div class="calc">remain = ${remain} - ${d} = <b>${remain - d}</b></div>` + extra,
        });
        firstChoose = false;
        const why = dfs(child, d + 1, remain - d);
        const full = fmt(cur);
        stack.pop(); cur.pop();
        state[child] = state[child] || 'done';
        const newWhy = !whySeen[why];
        whySeen[why] = true;
        const routineU = rep('undo', 3) && !newWhy && cur.length > 0;
        const reason = why === 'match' ? `${full} was saved.`
          : why === 'short' ? `${full} had ${k} digits but the wrong sum.`
            : why === 'break' ? `Nothing more fits after ${full}.`
              : `No digit is left to try after ${full}.`;
        r.step({
          routine: routineU, recap: `removed ${d}, cur back to ${fmt(cur)}`,
          lines: [LN('// undo')], views: views(d, null, remain, []), answer: ans(),
          html: firstUndo
            ? `<p>${reason} The inner call has returned, and the code is back in the call where cur was ${fmt(cur)}.</p><p><b>Undo.</b> <code>${L('cur.remove(cur.size() - 1)', 'cur.pop()')}</code> removes the last element, ${d}, so cur is ${fmt(cur)} again, exactly as it was before the choice. cur is one shared list, so without this line the ${d} would wrongly stay in everything tried next. ${state[child] === 'done' ? 'The grey node is a branch that is finished.' : 'The loop moves on to the next digit.'}</p>`
            : `<p>${reason} <b>Undo</b>: remove ${d}, so cur is back to ${fmt(cur)} with ${remain} missing. ${d === 9 ? '9 was the last digit, so this call is finished too.' : `The loop moves on to digit ${d + 1}.`}</p>`,
        });
        firstUndo = false;
      }
      return 'end';
    }
    dfs(0, 1, n);

    state[0] = 'done';
    stack.length = 0;
    r.step({
      lines: [LN('return res')], views: views(null, null, n, []), done: true,
      answer: { label: 'Combinations', text: res.length ? res.map(tight).join(' ') : 'none' },
      html: res.length
        ? `<p>The loop at the start has finished, so every branch has been explored or pruned.</p><p><span class="eq">${res.length} set${res.length > 1 ? 's' : ''} of ${kd} add${res.length > 1 ? '' : 's'} up to ${n}: ${res.map(fmt).join(', ')}.</span> Nothing is missed, because a branch is only cut when its sum would pass ${n}, and nothing is repeated, because each set is built smallest digit first in exactly one way.</p>`
        : `<p>The loop at the start has finished, so every branch has been explored or pruned.</p><p><span class="no">No set of ${kd} adds up to ${n}.</span> That is certain because a branch is only cut when its sum would pass ${n}, and no branch reached ${n} with exactly ${k} digit${k > 1 ? 's' : ''}.</p>`,
    });
    return r.finish();
  }

  const insight = full => `remain = n - sum of cur
${full}   <span class="k">→ stop; save a copy only if remain == 0</span>
d &gt; remain        <span class="k">→ break (later digits are bigger too)</span>
dfs(d + 1, ...)   <span class="k">→ next digit must be larger: no reuse, no repeats</span>`;

  AlgoLab.register({
    id: 'combination-sum-iii',
    category: 'Backtracking',
    title: 'Combination Sum III',
    subtitle: 'Exactly k different digits from 1 to 9 that add up to n',
    goal: 'Find every set of k different digits from 1 to 9 that adds up to n.',
    complexity: 'O(C(9, k) · k) time · O(k) space',
    idea: 'Find all sets of exactly k different digits, taken from 1 to 9, whose sum is n. Trying every ordered pick of k digits tests the same set many times over. Build the set one digit at a time in increasing order instead, so each set appears once, and cut a branch the moment the next digit is bigger than what is still missing.',
    insight: both(insight('cur.size() == k'), insight('len(cur) == k  ')),
    code: { lang: 'Java', lines: CODE },
    inputs: [
      { id: 'k', label: 'k, how many digits (1 to 4)', type: 'int', lo: 1, hi: 4, value: 3 },
      { id: 'n', label: 'n, the sum (1 to 12)', type: 'int', lo: 1, hi: 12, value: 7 },
    ],
    presets: [
      { label: 'k = 3, n = 7', values: { k: 3, n: 7 } },
      { label: 'k = 3, n = 9', values: { k: 3, n: 9 } },
      { label: 'k = 2, n = 10', values: { k: 2, n: 10 } },
      { label: 'impossible: k = 4, n = 5', values: { k: 4, n: 5 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the digit just chosen' },
      { tone: 'match', label: 'accepted: k digits that add up to n, saved in res' },
      { tone: 'bad', label: 'rejected: a digit too big for what is missing, or k digits with the wrong sum' },
      { tone: 'path', label: 'kept aside: digits chosen earlier, waiting for the calls below them' },
      { tone: 'done', label: 'finished: branch fully explored and undone' },
      { label: 'under a node: remain, what is still missing' },
    ],
    answerHint: 'Combinations appear as branches reach n with exactly k digits',
    openAt: 5,
    build,
  });
})();
