/* Subsets: take-or-skip backtracking. Every leaf of the decision tree is one subset. */
(function () {
  const { recorder, both } = AlgoLab;

  const CODE = [
    'static List<List<Integer>> res = new ArrayList<>();',
    'static List<Integer> cur = new ArrayList<>();',
    '',
    'static List<List<Integer>> subsets(int[] nums) {',
    '    dfs(nums, 0);',
    '    return res;',
    '}',
    '',
    'static void dfs(int[] nums, int i) {',
    '    if (i == nums.length) {',
    '        res.add(new ArrayList<>(cur));   // save a copy',
    '        return;',
    '    }',
    '    cur.add(nums[i]);                // choose: take it',
    '    dfs(nums, i + 1);                // explore',
    '    cur.remove(cur.size() - 1);      // undo',
    '    dfs(nums, i + 1);                // explore: skip it',
    '}',
  ];
  const ln = s => CODE.findIndex(l => l.includes(s)) + 1;
  const fmt = a => (a.length ? '[' + a.join(', ') + ']' : '[] (empty)');
  const tight = a => '[' + a.join(',') + ']';

  function build({ nums }, L) {
    const n = nums.length;
    if (n < 1 || n > 3) throw new Error('Give 1 to 3 numbers, so the tree fits on the page.');
    if (new Set(nums).size !== n) throw new Error('The numbers must all be different.');
    const r = recorder(['Take or skip']);

    /* tree state: binary nodes, left = take, right = skip */
    const nodes = [{ id: 0, label: '•' }];
    const state = {}, notes = {};
    const stack = [0], dec = [];          /* dec[d] = true when nums[d] is taken on the current path */
    const cur = [], res = [];
    const add = (parent, side, label) => {
      const id = nodes.length;
      nodes.push({ id, label });
      nodes[parent][side] = id;
      return id;
    };

    const views = () => {
      const marks = { ...state }, edgeMarks = {};
      stack.forEach((id, k) => {
        const top = k === stack.length - 1;
        if (!(top && state[id] === 'match')) marks[id] = top ? 'cur' : 'path';
        if (k) edgeMarks[stack[k - 1] + '>' + id] = top ? 'cur' : 'path';
      });
      const topTone = stack.length && ['match', 'bad'].includes(state[stack[stack.length - 1]]) ? state[stack[stack.length - 1]] : 'cur';
      const numMarks = {};
      dec.forEach((t, d) => { numMarks[d] = !t ? 'dim' : d === dec.length - 1 ? topTone : 'path'; });
      const curMarks = {};
      cur.forEach((_, k) => { curMarks[k] = k === cur.length - 1 && dec[dec.length - 1] ? topTone : 'path'; });
      return [
        { type: 'tree', wide: true, label: 'decision tree: left child = take the number, right child ✗ = skip it', root: 0, nodes, marks, notes, edgeMarks },
        { type: 'array', label: 'nums', items: nums, marks: numMarks, pointers: { i: dec.length } },
        { type: 'array', label: 'cur (the subset being built)', items: cur, marks: curMarks, showIndex: false, emptyText: '[ ]  (empty)' },
        { type: 'array', label: 'res (subsets saved so far)', items: res.map(tight), marks: Object.fromEntries(res.map((_, k) => [k, 'match'])), showIndex: false, emptyText: '(none yet)' },
      ];
    };
    const ans = () => ({ label: 'Subsets saved', text: res.length ? res.map(tight).join(' ') : '–' });
    const total = 2 ** n;

    r.step({
      lines: [ln('subsets(int[] nums)'), ln('dfs(nums, 0)')], views: views(), answer: ans(),
      html: `<p>Goal: list every subset of ${fmt(nums)}, which means every way of picking some of the numbers, including none and all of them.</p>`
        + `<p>Plan: go through the numbers one at a time and decide for each: take it or skip it. ${n} ${n > 1 ? 'decisions' : 'decision'} with 2 options each ${n > 1 ? 'give' : 'gives'} ${total} subsets, and all of them must be listed, so the only question is how to do it without missing or repeating one.</p>`
        + `<p>The method is <b>backtracking</b>: <b>choose</b> one option, <b>explore</b> everything that follows from it, then <b>undo</b> the choice and try the other option.</p>`,
    });
    r.step({
      lines: [ln('subsets(int[] nums)'), ln('dfs(nums, 0)')], views: views(), answer: ans(),
      html: `<p>Reading the picture: the <b>decision tree</b> grows as the code runs. The dot is the start, with nothing decided. Each level below decides one number: a node on the left showing the number means "take it", a node on the right showing ✗ means "skip it".</p><p>In <b>nums</b>, the pointer <code>i</code> marks the number being decided next. <b>cur</b> is the one list the code keeps adding to and removing from. <b>res</b> collects a copy of cur every time a subset is finished.</p>`,
    });

    let firstTake = true, firstLeaf = true, firstUndo = true, firstSkip = true;

    function dfs(id, i) {
      if (i === n) {
        state[id] = 'match';
        notes[id] = tight(cur);
        res.push(cur.slice());
        r.step({
          lines: [ln('i == nums.length'), ln('save a copy'), ln('        return;')], views: views(), answer: ans(),
          html: firstLeaf
            ? `<p><code>i = ${n}</code> equals <code>${L('nums.length', 'len(nums)')}</code>: every number has a decision, so there is nothing left to choose. This stopping point of a recursion is called the <b>base case</b>.</p><p><span class="eq">cur = ${fmt(cur)} is a finished subset.</span> Save a <b>copy</b> of it in res. A copy, because cur keeps changing afterwards: storing cur itself would leave res holding the same, ever-changing list ${total} times. Then return to the caller.</p>`
            : `<p><code>i = ${n}</code>: every number is decided. <span class="eq">Save a copy of cur = ${fmt(cur)}</span>, subset ${res.length} of ${total}, and return.</p>`,
        });
        firstLeaf = false;
        return;
      }
      const v = nums[i];
      const before = fmt(cur);

      /* choose: take nums[i] */
      const lc = add(id, 'left', String(v));
      stack.push(lc); dec.push(true); cur.push(v);
      r.step({
        lines: [ln('choose: take it'), ln('// explore')], views: views(), answer: ans(),
        html: firstTake
          ? `<p><b>Choose.</b> The first decision is about <code>nums[${i}] = ${v}</code>: take it. <code>${L(`cur.add(${v})`, `cur.append(${v})`)}</code> makes cur = ${fmt(cur)}, and a node "${v}" appears on the left.</p><p><b>Explore.</b> <code>${L(`dfs(nums, ${i + 1})`, `dfs(${i + 1})`)}</code>: the ${L('method', 'function')} calls itself to decide the next number. That is recursion: a ${L('method', 'function')} calling itself, and when the inner call finishes, the code comes back to this exact line and carries on.</p>`
          : `<p>Decide <code>nums[${i}] = ${v}</code>, with cur = ${before}. Choose "take" first: cur becomes ${fmt(cur)}. ${i + 1 < n ? `Then explore the decisions for the numbers after it.` : `That was the last number.`}</p>`,
      });
      firstTake = false;
      dfs(lc, i + 1);
      stack.pop(); dec.pop(); cur.pop();
      state[lc] = state[lc] || 'done';

      /* undo */
      const deep = i + 1 < n;
      r.step({
        lines: [ln('// undo')], views: views(), answer: ans(),
        html: firstUndo
          ? `<p>Back in the call that decides <code>nums[${i}] = ${v}</code>. The "take ${v}" branch is finished.</p><p><b>Undo.</b> <code>${L('cur.remove(cur.size() - 1)', 'cur.pop()')}</code> removes the last element, ${v}, so cur is ${fmt(cur)} again, exactly as it was before the choice. cur is one shared list, so without this line the ${v} would wrongly stay in every subset built from here on.</p>`
          : `<p>${deep ? `The calls below have all returned: every subset that continues ${fmt(cur.concat(v))} is saved.` : `Back from the leaf.`} The code is in the call that decides <code>nums[${i}] = ${v}</code>. <b>Undo</b>: remove ${v}, so cur is back to ${fmt(cur)}.</p>`,
      });
      firstUndo = false;

      /* the other choice: skip nums[i] */
      const rc = add(id, 'right', '✗');
      stack.push(rc); dec.push(false);
      r.step({
        lines: [ln('explore: skip it')], views: views(), answer: ans(),
        html: firstSkip
          ? `<p>Now the other option for <code>nums[${i}] = ${v}</code>: skip it. Nothing is added, so cur stays ${fmt(cur)}, and a node ✗ appears on the right. Explore again with <code>${L(`dfs(nums, ${i + 1})`, `dfs(${i + 1})`)}</code>.</p><p>Choose, explore, undo, then the next option: that loop is all of backtracking.</p>`
          : `<p>The other option for <code>nums[${i}] = ${v}</code>: skip it. cur stays ${fmt(cur)}. ${i + 1 < n ? `Explore the numbers after it without ${v}.` : `That was the last number.`}</p>`,
      });
      firstSkip = false;
      dfs(rc, i + 1);
      stack.pop(); dec.pop();
      state[rc] = state[rc] || 'done';
    }
    dfs(0, 0);

    state[0] = 'done';
    stack.length = 0;
    r.step({
      lines: [ln('return res')], views: views(), done: true,
      answer: { label: 'Subsets', text: res.map(tight).join(' ') },
      html: `<p>Both options for <code>nums[0] = ${nums[0]}</code> are explored, so every call has returned and cur is empty again.</p><p><span class="eq">res holds all ${total} subsets.</span> It is complete and has no repeats because each green leaf is a different set of take-or-skip decisions, and every possible set of decisions has its own leaf.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'subsets',
    category: 'Backtracking',
    title: 'Subsets',
    subtitle: 'Take or skip each number: choose, explore, undo',
    goal: 'List every possible way of picking some of the numbers, including none and all.',
    complexity: 'O(n · 2ⁿ) time · O(n) space',
    idea: 'List every subset of a list of different numbers. There are 2ⁿ of them and each must be written down, so nothing can be skipped; the skill is visiting each exactly once. For each number in turn: take it and explore, then undo and explore without it.',
    insight: both(`<span class="k">for each number: 2 options → 2ⁿ leaves, one per subset</span>
cur.add(nums[i])   <span class="k">choose</span>
dfs(i + 1)         <span class="k">explore</span>
cur.remove(last)   <span class="k">undo, then explore the other option</span>`, `<span class="k">for each number: 2 options → 2ⁿ leaves, one per subset</span>
cur.append(nums[i])   <span class="k">choose</span>
dfs(i + 1)            <span class="k">explore</span>
cur.pop()             <span class="k">undo, then explore the other option</span>`),
    code: { lang: 'Java', lines: CODE },
    inputs: [
      { id: 'nums', label: 'nums (1 to 3 different numbers)', type: 'ints', max: 3, min: 1, lo: -9, hi: 9, value: [1, 2, 3] },
    ],
    presets: [
      { label: '[1, 2, 3]', values: { nums: [1, 2, 3] } },
      { label: 'two numbers', values: { nums: [5, 7] } },
      { label: 'zero and a negative', values: { nums: [0, -4, 9] } },
      { label: 'single number', values: { nums: [4] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the decision the code is at right now' },
      { tone: 'match', label: 'accepted: a finished subset, saved in res' },
      { tone: 'path', label: 'kept aside: earlier decisions, waiting for the calls below them' },
      { tone: 'done', label: 'finished: both options below this node explored' },
      { tone: 'dim', label: 'ruled out: a number skipped on this path' },
      { label: 'text under a green leaf = the subset it saved' },
    ],
    answerHint: 'Subsets appear as the leaves are reached',
    openAt: 6,
    build,
  });
})();
