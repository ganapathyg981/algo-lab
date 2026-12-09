/* Permutations: backtracking with a used[] array; every leaf of the decision tree is one ordering. */
(function () {
  const { recorder, both } = AlgoLab;

  const CODE = [
    'static List<List<Integer>> res = new ArrayList<>();',
    'static List<Integer> cur = new ArrayList<>();',
    'static boolean[] used;',
    '',
    'static List<List<Integer>> permute(int[] nums) {',
    '    used = new boolean[nums.length];',
    '    dfs(nums);',
    '    return res;',
    '}',
    '',
    'static void dfs(int[] nums) {',
    '    if (cur.size() == nums.length) {',
    '        res.add(new ArrayList<>(cur));   // save a copy',
    '        return;',
    '    }',
    '    for (int i = 0; i < nums.length; i++) {',
    '        if (used[i]) continue;           // already in cur',
    '        used[i] = true;                  // choose',
    '        cur.add(nums[i]);',
    '        dfs(nums);                       // explore',
    '        cur.remove(cur.size() - 1);      // undo',
    '        used[i] = false;',
    '    }',
    '}',
  ];
  const ln = s => CODE.findIndex(l => l.includes(s)) + 1;
  const fmt = a => (a.length ? '[' + a.join(', ') + ']' : '[] (empty)');
  const tight = a => '[' + a.join(',') + ']';
  const list = xs => (xs.length > 1 ? xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1] : String(xs[0]));

  function build({ nums }, L) {
    const n = nums.length;
    if (n < 1 || n > 3) throw new Error('Give 1 to 3 numbers, so the tree fits on the page.');
    if (new Set(nums).size !== n) throw new Error('The numbers must all be different.');
    const r = recorder(['Backtrack']);
    let total = 1;
    for (let f = 2; f <= n; f++) total *= f;

    const nodes = [{ id: 0, label: '•', children: [] }];
    const state = {}, notes = {};
    const stack = [0], usedIdx = [];      /* usedIdx = indices of nums in cur, in order */
    const cur = [], res = [];
    const add = (parent, label) => {
      const id = nodes.length;
      nodes.push({ id, label: String(label), children: [] });
      nodes[parent].children.push(id);
      return id;
    };

    /* i = index the loop is at (null hides the pointer); extra = extra marks on nums and used */
    const views = (i, extra) => {
      const marks = { ...state }, edgeMarks = {};
      stack.forEach((id, d) => {
        const top = d === stack.length - 1;
        if (!(top && state[id] === 'match')) marks[id] = top ? 'cur' : 'path';
        if (d) edgeMarks[stack[d - 1] + '>' + id] = top ? 'cur' : 'path';
      });
      const topTone = stack.length && ['match', 'bad'].includes(state[stack[stack.length - 1]]) ? state[stack[stack.length - 1]] : 'cur';
      const numMarks = {}, curMarks = {};
      usedIdx.forEach((u, d) => {
        const tone = d === usedIdx.length - 1 ? topTone : 'path';
        numMarks[u] = tone; curMarks[d] = tone;
      });
      const used = nums.map((_, j) => (usedIdx.includes(j) ? 'T' : 'F'));
      return [
        { type: 'tree', wide: true, label: 'decision tree: each level fills one position; each node is the number put there', root: 0, nodes, marks, notes, edgeMarks },
        { type: 'array', label: 'nums', items: nums, marks: { ...numMarks, ...extra }, pointers: { i } },
        { type: 'array', label: L('used (T = true: that number is already in cur)', 'used (T = True: that number is already in cur)'), items: used, marks: { ...numMarks, ...extra }, showIndex: false },
        { type: 'array', label: 'cur (the ordering being built)', items: cur, marks: curMarks, showIndex: false, emptyText: '[ ]  (empty)' },
        { type: 'array', label: 'res (orderings saved so far)', items: res.map(tight), marks: Object.fromEntries(res.map((_, d) => [d, 'match'])), showIndex: false, emptyText: '(none yet)' },
      ];
    };
    const ans = () => ({ label: 'Orderings saved', text: res.length ? res.map(tight).join(' ') : 'none yet' });
    const product = Array.from({ length: n }, (_, j) => n - j).join(' × ');

    r.step({
      lines: [ln('permute(int[] nums)'), ln('used = new boolean'), ln('    dfs(nums);')], views: views(null), answer: ans(),
      html: `<p>Goal: list every permutation of ${fmt(nums)}, which means every order the ${n > 1 ? `${n} numbers` : 'number'} can be arranged in. Here order matters${n > 1 ? `: ${fmt(nums.slice(0, 2))} and ${fmt(nums.slice(0, 2).reverse())} are different` : ''}.</p>`
        + `<p>Plan: fill the positions from left to right. <b>Choose</b> a number that is not used yet, <b>explore</b> every way to fill the remaining positions, then <b>undo</b> the choice and try the next unused number. This choose, explore, undo pattern is called backtracking. ${n > 1 ? `There are ${product} = ${total} orderings and all must be listed, so the only question is how to do it without missing or repeating one.` : 'With a single number there is just 1 ordering, but the steps are the same as for a longer list.'}</p>`,
    });
    r.step({
      lines: [ln('permute(int[] nums)'), ln('used = new boolean'), ln('    dfs(nums);')], views: views(null), answer: ans(),
      html: `<p>Reading the picture: the <b>decision tree</b> grows as the code runs. The dot is the start, with no position filled. The first level under it is the number put first, the next level the number put second, and so on.</p><p>In <b>nums</b>, the pointer <code>i</code> is the number the loop is looking at. <b>used</b> has one ${L('true/false', 'True/False')} flag per number (T or F), so the code can tell in one look whether a number is already in cur. <b>cur</b> is the one list the code adds to and removes from, and <b>res</b> collects a copy of cur each time it is full.</p>`,
    });

    const seen = {};
    const rep = (kind, keep) => (seen[kind] = (seen[kind] || 0) + 1) > keep;
    let firstChoose = true, firstMatch = true, firstUndo = true, firstSkip = true, seenEnd = false;

    /* returns 'match' when the call saved an ordering, 'end' when its loop ran out */
    function dfs(id) {
      if (cur.length === n) {
        state[id] = 'match';
        notes[id] = tight(cur);
        res.push(cur.slice());
        r.step({
          lines: [ln('cur.size() == nums.length'), ln('save a copy'), ln('        return;')], views: views(null), answer: ans(),
          html: firstMatch
            ? `<p><code>${L('cur.size()', 'len(cur)')} = ${n}</code> equals <code>${L('nums.length', 'len(nums)')}</code>: every position is filled, so there is nothing left to choose. This stopping point of a recursion is called the <b>base case</b>.</p><p><span class="eq">Save a copy of cur = ${fmt(cur)} in res.</span> A copy, because cur keeps changing afterwards; storing cur itself would leave res pointing at a list that is later emptied. Then return to the caller.</p>`
            : `<p><code>${L('cur.size()', 'len(cur)')} = ${n}</code>: every position is filled. <span class="eq">Save a copy of cur = ${fmt(cur)}</span>, ordering ${res.length} of ${total}, and return.</p>`,
        });
        firstMatch = false;
        return 'match';
      }
      for (let i = 0; i < n; i++) {
        const v = nums[i];
        if (usedIdx.includes(i)) {
          /* shown in full once; afterwards folded into the next choose step */
          if (firstSkip) {
            firstSkip = false;
            r.step({
              lines: [ln('for (int i = 0'), ln('already in cur')], views: views(i, { [i]: 'read' }), answer: ans(),
              html: `<p>With cur = ${fmt(cur)}, this call's loop starts again from <code>i = 0</code>, because any number may come next in an ordering. But <code>used[${i}]</code> is ${L('true', 'True')}: ${v} is already in cur, and a number cannot appear twice.</p><p><code>continue</code> jumps to the next <code>i</code>. No node is drawn for it, since nothing was chosen.</p>`,
            });
          }
          continue;
        }
        const before = fmt(cur);
        const skipped = nums.filter((_, j) => j < i && usedIdx.includes(j));
        const child = add(id, v);
        stack.push(child); cur.push(v); usedIdx.push(i);
        const pos = cur.length;
        r.step({
          lines: [ln('for (int i = 0'), ln('// choose'), ln('cur.add(nums[i])'), ln('// explore')], views: views(i), answer: ans(),
          html: firstChoose
            ? `<p><b>Choose.</b> The loop starts at <code>nums[${i}] = ${v}</code>. It is not used, so put it in position 1: set <code>used[${i}]</code> to ${L('true', 'True')} and add ${v} to cur, which is now ${fmt(cur)}. A node "${v}" appears in the tree.</p><p><b>Explore.</b> <code>${L('dfs(nums)', 'dfs()')}</code>: the ${L('method', 'function')} calls itself to fill the next position. That is recursion: a ${L('method', 'function')} calling itself, and when the inner call finishes, the code comes back to this exact line and carries on.</p>`
            : `<p>With cur = ${before}, fill position ${pos}. ${skipped.length ? `${list(skipped)} ${skipped.length > 1 ? 'are' : 'is'} already used, so the loop passes ${skipped.length > 1 ? 'them' : 'it'}. ` : ''}<code>nums[${i}] = ${v}</code> is free: choose it. cur = ${fmt(cur)} and <code>used[${i}]</code> becomes ${L('true', 'True')}.</p>`,
        });
        firstChoose = false;
        const why = dfs(child);
        stack.pop(); cur.pop(); usedIdx.pop();
        state[child] = state[child] || 'done';
        const newEnd = why === 'end' && !seenEnd;
        if (why === 'end') seenEnd = true;
        const routine = rep('undo', 3) && !newEnd;
        const tried = fmt(cur.concat(v));
        const later = nums.filter((_, j) => j > i && !usedIdx.includes(j));
        const reason = why === 'match' ? `${tried} was saved.` : `Every ordering that starts ${tried} has been saved.`;
        r.step({
          routine, recap: `removed ${v} and marked it unused, cur back to ${fmt(cur)}`,
          lines: [ln('// undo'), ln('used[i] = false')], views: views(i), answer: ans(),
          html: firstUndo
            ? `<p>${reason} The inner call has returned, and the code is back in the call where cur was ${fmt(cur)}.</p><p><b>Undo.</b> Remove the last element, ${v}, from cur and set <code>used[${i}]</code> back to ${L('false', 'False')}. Both must be put back exactly as they were before the choice: ${L('cur is one shared list and used is one shared array', 'cur and used are each one shared list')}, so otherwise ${v} would stay taken and could never be placed anywhere else.</p>`
            : `<p>${reason} <b>Undo</b>: remove ${v} and mark it unused again, so cur is back to ${fmt(cur)}. ${later.length ? `The loop moves on and will try ${later[0]} in position ${pos}.` : `No unused number is left for position ${pos}, so this call is finished too.`}</p>`,
        });
        firstUndo = false;
      }
      return 'end';
    }
    dfs(0);

    state[0] = 'done';
    stack.length = 0;
    r.step({
      lines: [ln('return res')], views: views(null), done: true,
      answer: { label: 'Permutations', text: res.map(tight).join(' ') },
      html: `<p>The loop at the start has finished: every number has had its turn in position 1.</p><p><span class="eq">res holds ${total > 1 ? `all ${total} orderings` : 'the only ordering'}.</span> None is missed, because every unused number is tried in every position, and none is repeated, because each green leaf is reached by a different sequence of choices.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'permutations',
    category: 'Backtracking',
    title: 'Permutations',
    subtitle: 'Fill one position at a time with an unused number',
    goal: 'List every order in which the given numbers can be arranged.',
    complexity: 'O(n · n!) time · O(n) space',
    idea: 'List every ordering of a list of different numbers. There are n! of them and each must be written down, so nothing can be skipped; the skill is visiting each exactly once. Fill the positions left to right: put any unused number next, explore the rest, then take it back out and try another.',
    insight: both(`<span class="k">position 1: n choices, position 2: n - 1, ... → n! leaves</span>
used[i]            <span class="k">→ skip, already in cur</span>
used[i] = true;  cur.add(nums[i])    <span class="k">choose</span>
dfs(nums)                            <span class="k">explore</span>
cur.remove(last);  used[i] = false   <span class="k">undo</span>`, `<span class="k">position 1: n choices, position 2: n - 1, ... → n! leaves</span>
used[i]            <span class="k">→ skip, already in cur</span>
used[i] = True;  cur.append(nums[i])   <span class="k">choose</span>
dfs()                                  <span class="k">explore</span>
cur.pop();  used[i] = False            <span class="k">undo</span>`),
    code: { lang: 'Java', lines: CODE },
    inputs: [
      { id: 'nums', label: 'nums (1 to 3 different numbers)', type: 'ints', max: 3, min: 1, lo: -9, hi: 9, value: [1, 2, 3] },
    ],
    presets: [
      { label: '[1, 2, 3]', values: { nums: [1, 2, 3] } },
      { label: 'two numbers', values: { nums: [0, 1] } },
      { label: 'unsorted with a negative', values: { nums: [7, -2, 4] } },
      { label: 'single number', values: { nums: [5] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the number just placed' },
      { tone: 'read', label: 'comparing: a number checked and found already used' },
      { tone: 'match', label: 'accepted: every position filled, ordering saved in res' },
      { tone: 'path', label: 'kept aside: numbers placed earlier, waiting for the calls below them' },
      { tone: 'done', label: 'finished: every ordering below this node is saved' },
      { label: 'text under a green leaf = the ordering it saved' },
    ],
    answerHint: 'Orderings appear as the leaves are reached',
    openAt: 7,
    build,
  });
})();
