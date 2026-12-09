/* Sum of All Subsets XOR Total: take-or-skip recursion, carrying the XOR so far down the decision tree. */
(function () {
  const { recorder } = AlgoLab;

  const CODE = [
    'static int subsetXORSum(int[] nums) {',
    '    return dfs(nums, 0, 0);',
    '}',
    '',
    'static int dfs(int[] nums, int i, int total) {',
    '    if (i == nums.length) return total;',
    '    int with = dfs(nums, i + 1, total ^ nums[i]);    // take',
    '    int without = dfs(nums, i + 1, total);           // skip',
    '    return with + without;',
    '}',
  ];
  const ln = s => CODE.findIndex(l => l.includes(s)) + 1;
  const fmt = a => '[' + a.join(', ') + ']';

  function build({ nums }, L) {
    const n = nums.length;
    if (n < 1 || n > 3) throw new Error('Give 1 to 3 numbers, so the tree fits on the page.');
    if (nums.some(x => x < 1 || x > 20)) throw new Error('Each number must be between 1 and 20.');
    const r = recorder(['Take or skip']);
    const w = Math.max(...nums).toString(2).length;
    const bin = x => x.toString(2).padStart(w, '0');

    /* tree state: binary nodes, left = take, right = skip */
    const nodes = [{ id: 0, label: '•' }];
    const state = {}, notes = { 0: '0' };
    const stack = [0], dec = [];          /* dec[d] = true when nums[d] was taken on the current path */
    const leaves = [];                    /* { taken, total } for every finished subset */
    let sum = 0;
    const add = (parent, side, label) => {
      const id = nodes.length;
      nodes.push({ id, label });
      nodes[parent][side] = id;
      return id;
    };
    const taken = () => nums.filter((_, d) => dec[d]);

    const views = (total, hot) => {
      const marks = { ...state }, edgeMarks = {};
      stack.forEach((id, k) => {
        const top = k === stack.length - 1;
        if (!(top && state[id] === 'match')) marks[id] = top ? 'cur' : 'path';
        if (k) edgeMarks[stack[k - 1] + '>' + id] = top ? 'cur' : 'path';
      });
      const topTone = stack.length && ['match', 'bad'].includes(state[stack[stack.length - 1]]) ? state[stack[stack.length - 1]] : 'cur';
      const numMarks = {};
      dec.forEach((t, d) => { numMarks[d] = !t ? 'dim' : d === dec.length - 1 ? topTone : 'path'; });
      const tk = taken(), tkMarks = {};
      tk.forEach((_, k) => { tkMarks[k] = k === tk.length - 1 && dec[dec.length - 1] ? topTone : 'path'; });
      const i = dec.length;
      return [
        { type: 'tree', wide: true, label: 'decision tree: left child = take the number, right child ✗ = skip it; under each node is the XOR so far', root: 0, nodes, marks, notes, edgeMarks },
        { type: 'array', label: 'nums', items: nums, marks: numMarks, pointers: { i } },
        { type: 'array', label: 'numbers taken on this path (the code does not store them, total is their XOR)', items: tk, marks: tkMarks, showIndex: false, emptyText: '(none taken)' },
        { type: 'array', label: 'finished subsets and their XOR totals', items: leaves.map(l => `${fmt(l.taken)} → ${l.total}`), marks: Object.fromEntries(leaves.map((_, k) => [k, 'match'])), showIndex: false, emptyText: '(none yet)' },
        { type: 'vars', items: { i, total, 'sum of finished totals': sum }, hot: hot || [] },
      ];
    };
    const ans = () => ({ label: 'Sum of finished totals', text: sum });

    const a0 = nums[0], b0 = n > 1 ? nums[1] : nums[0];
    r.step({
      lines: [ln('subsetXORSum'), ln('return dfs')], views: views(0), answer: ans(),
      html: `<p>Goal: for every subset of ${fmt(nums)} (every way of picking some of the numbers, including none of them), work out the subset's XOR total, then add all those totals together.</p>`
        + `<p>XOR, written <code>^</code> in ${L('Java', 'Python')}, compares two numbers bit by bit in binary (the 0-and-1 form a computer stores): the result has a 1 where the two bits differ and a 0 where they are the same. A subset's XOR total is all its numbers XOR-ed together; the empty subset has total 0.</p><div class="calc">${a0} ^ ${b0}:  ${bin(a0)} ^ ${bin(b0)} = ${bin(a0 ^ b0)} = <b>${a0 ^ b0}</b></div>`
        + `<p>Plan: go through the numbers one at a time and make a decision for each: take it or skip it. Try one choice, explore everything that follows from it, then come back and try the other. That pattern, <b>choose, explore, come back</b>, is called backtracking. ${n} numbers with 2 choices each give ${2 ** n} subsets, and every one must be visited.</p>`,
    });
    r.step({
      lines: [ln('subsetXORSum'), ln('return dfs')], views: views(0), answer: ans(),
      html: `<p>Reading the picture: the <b>decision tree</b> grows as the code runs. The dot is the start, with nothing decided. Each level below decides one number: a node on the left showing the number means "take it", a node on the right showing ✗ means "skip it". The small number under a node is <code>total</code>, the XOR of everything taken on the way down to it.</p><p>In <b>nums</b>, the pointer <code>i</code> marks the number being decided next. The next row lists the numbers taken on the current path, and the last row collects each finished subset with its total.</p>`,
    });

    let firstTake = true, firstLeaf = true, firstSkip = true, firstRet = true;

    function dfs(id, i, total) {
      if (i === n) {
        state[id] = 'match';
        leaves.push({ taken: taken(), total });
        sum += total;
        r.step({
          lines: [ln('i == nums.length')], views: views(total, ['sum of finished totals']), answer: ans(),
          html: firstLeaf
            ? `<p><code>i = ${n}</code> equals <code>${L('nums.length', 'len(nums)')}</code>: every number has a decision, so there is nothing left to choose. This stopping point of a recursion is called the <b>base case</b>.</p><p><span class="eq">The subset ${fmt(taken())} is finished and its XOR total is ${total}.</span> Return ${total} to the caller. The node turns green: a finished subset.</p>`
            : `<p><code>i = ${n}</code>: every number is decided. <span class="eq">The ${taken().length ? '' : 'empty '}subset ${fmt(taken())} has XOR total ${total}.</span> Return ${total}.</p>`,
        });
        firstLeaf = false;
        return total;
      }
      const v = nums[i];

      /* choose: take nums[i] */
      const t2 = total ^ v;
      const lc = add(id, 'left', String(v));
      notes[lc] = String(t2);
      stack.push(lc); dec.push(true);
      r.step({
        lines: [ln('int with =')], views: views(t2, ['total']), answer: ans(),
        html: (firstTake
          ? `<p><b>Choose.</b> The first decision is about <code>nums[${i}] = ${v}</code>: take it. A node "${v}" appears on the left, and the total carried down becomes <code>total ^ ${v}</code>.</p>`
          : `<p>Decide <code>nums[${i}] = ${v}</code>, with ${taken().length > 1 ? fmt(taken().slice(0, -1)) : 'nothing'} taken so far and total ${total}. First choice: take it.</p>`)
          + `<div class="calc">${total} ^ ${v}:  ${bin(total)} ^ ${bin(v)} = ${bin(t2)} = <b>${t2}</b></div>`
          + (firstTake
            ? `<p><b>Explore.</b> <code>dfs(nums, ${i + 1}, ${t2})</code>: the ${L('method', 'function')} calls itself to decide the next number. That is recursion: a ${L('method', 'function')} calling itself, and when the inner call finishes, the code comes back to this exact line with the inner call's answer.</p>`
            : ''),
      });
      firstTake = false;
      const withV = dfs(lc, i + 1, t2);
      stack.pop(); dec.pop();

      /* the other choice: skip nums[i] */
      const rc = add(id, 'right', '✗');
      notes[rc] = String(total);
      stack.push(rc); dec.push(false);
      r.step({
        lines: [ln('int without =')], views: views(total, []), answer: ans(),
        html: firstSkip
          ? `<p><b>Come back.</b> The "take ${v}" branch returned ${withV}, and the code is back in the call that decides <code>nums[${i}] = ${v}</code>. Nothing has to be cleaned up: <code>total ^ ${v}</code> was handed down as a new value, so this call's own <code>total</code> is still ${total}.</p><p>Now the other choice: skip ${v}. A node ✗ appears on the right and the total stays ${total}.</p>`
          : `<p>Back at the decision for <code>nums[${i}] = ${v}</code>, where total is ${total}. The "take ${v}" branch returned <b>${withV}</b>. Now the other choice: skip ${v}, so the total stays ${total}.</p>`,
      });
      firstSkip = false;
      const withoutV = dfs(rc, i + 1, total);
      stack.pop(); dec.pop();

      const ret = withV + withoutV;
      state[lc] = state[lc] || 'done'; state[rc] = state[rc] || 'done';
      notes[id] = (id === 0 ? '' : total + ' ') + '↑' + ret;
      if (id !== 0) {
        r.step({
          lines: [ln('return with + without')], views: views(total, []), answer: ans(),
          html: `<p>Both choices for <code>nums[${i}] = ${v}</code> are explored${taken().length ? `, with ${fmt(taken())} taken above` : ', with nothing taken above'}. Add the two answers and pass the sum up.</p><div class="calc">${L(`with ${v} = ${withV}, without ${v} = ${withoutV}`, `with_it = ${withV}, without = ${withoutV}`)} → return ${withV} + ${withoutV} = <b>${ret}</b></div>`
            + (firstRet ? `<p>The ↑${ret} under the node is what it sent back: the sum of every green leaf below it.</p>` : ''),
        });
        firstRet = false;
        state[id] = 'done';
      } else {
        state[0] = 'done';
        stack.length = 0;
        const list = leaves.map(l => l.total).join(' + ');
        r.step({
          lines: [ln('return with + without'), ln('return dfs')], views: views(total, ['sum of finished totals']), done: true,
          answer: { label: 'Sum of all XOR totals', text: ret },
          html: `<p>Both choices for <code>nums[0] = ${v}</code> are explored, so the whole tree is finished.</p><div class="calc">${L(`with ${v} = ${withV}, without ${v} = ${withoutV}`, `with_it = ${withV}, without = ${withoutV}`)} → ${withV} + ${withoutV} = <b>${ret}</b></div><p><span class="eq">The answer is ${ret}</span> (${list}). It is correct because each of the ${2 ** n} leaves is a different set of take-or-skip decisions, so every subset was counted exactly once.</p>`,
        });
      }
      return ret;
    }
    dfs(0, 0, 0);
    return r.finish();
  }

  AlgoLab.register({
    id: 'sum-of-all-subsets-xor-total',
    category: 'Backtracking',
    title: 'Sum of All Subsets XOR Total',
    subtitle: 'Take or skip each number, carry the XOR down',
    goal: 'XOR together the numbers of every possible subset, and add up all those results.',
    complexity: 'O(2ⁿ) time · O(n) space',
    idea: 'Every subset of the list has an XOR total: all its numbers XOR-ed together. Add up the totals of all subsets. There is no shortcut around visiting the subsets here, so the question is how to visit each one exactly once: for each number in turn, try taking it, then come back and try skipping it.',
    insight: `a ^ b <span class="k">→ bit is 1 where a and b differ, 0 where they match</span>
take nums[i]  <span class="k">→ total ^ nums[i]</span>
skip nums[i]  <span class="k">→ total unchanged</span>
<span class="k">a node's answer = answer with nums[i] + answer without it</span>`,
    code: { lang: 'Java', lines: CODE },
    inputs: [
      { id: 'nums', label: 'nums (1 to 3 numbers, each 1 to 20)', type: 'ints', max: 3, min: 1, lo: 1, hi: 20, value: [5, 1, 6] },
    ],
    presets: [
      { label: '[5, 1, 6]', values: { nums: [5, 1, 6] } },
      { label: 'two numbers', values: { nums: [1, 3] } },
      { label: 'equal numbers cancel', values: { nums: [3, 3, 4] } },
      { label: 'single number', values: { nums: [7] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the decision the code is at right now' },
      { tone: 'match', label: 'accepted: a finished subset, its total is counted' },
      { tone: 'path', label: 'kept aside: earlier decisions, waiting for the calls below them' },
      { tone: 'done', label: 'finished: both choices explored, sum sent up' },
      { tone: 'dim', label: 'ruled out: a number skipped on this path' },
      { label: 'under a node: XOR so far; ↑ = the sum it returned' },
    ],
    answerHint: 'The sum grows each time a subset is finished',
    openAt: 5,
    build,
  });
})();
