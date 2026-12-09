/* House Robber III: every node hands its parent a pair [rob, skip]. */
(function () {
  const { recorder, both } = AlgoLab;

  const CODE = [
    '// TreeNode has int val, TreeNode left, TreeNode right',
    'static int rob(TreeNode root) {',
    '    int[] res = dfs(root);',
    '    return Math.max(res[0], res[1]);',
    '}',
    '',
    '// returns {rob, skip} for the subtree under node',
    'static int[] dfs(TreeNode node) {',
    '    if (node == null) return new int[]{0, 0};',
    '    int[] left = dfs(node.left);',
    '    int[] right = dfs(node.right);',
    '    int rob = node.val + left[1] + right[1];',
    '    int skip = Math.max(left[0], left[1])',
    '             + Math.max(right[0], right[1]);',
    '    return new int[]{rob, skip};',
    '}',
  ];
  const ln = s => CODE.findIndex(l => l.includes(s)) + 1;

  /* Level-order array with nulls (children of a null are not listed) -> view nodes. */
  function toNodes(arr) {
    if (!Array.isArray(arr) || !arr.length || arr[0] == null) throw new Error('The tree needs a root.');
    const nodes = [{ id: 0, label: String(arr[0]), val: arr[0] }];
    const q = [nodes[0]];
    let i = 1;
    while (q.length && i < arr.length) {
      const p = q.shift();
      for (const side of ['left', 'right']) {
        if (i >= arr.length) break;
        const v = arr[i++];
        if (v == null) continue;
        const n = { id: nodes.length, label: String(v), val: v, parent: p.id, side };
        nodes.push(n); p[side] = n.id; q.push(n);
      }
    }
    return nodes;
  }

  function build({ tree }, L) {
    const pair = p => L(`[${p[0]}, ${p[1]}]`, `(${p[0]}, ${p[1]})`);   /* Java returns an int[2], Python a tuple */
    const ROB = L('rob', 'rob_here'), PAIR = L('[rob, skip]', '(rob_here, skip)'), METHOD = L('method', 'function');
    const nodes = toNodes(tree);
    const r = recorder(['Collect pairs', 'Answer']);
    const marks = {}, notes = {}, edgeMarks = {}, res = {};
    let vars = { node: '–', [ROB]: '–', skip: '–' }, hot = [];

    const views = () => [
      { type: 'tree', wide: true, label: `houses (the number is the money inside); under a finished house: ${PAIR}`, root: 0, nodes, marks, notes, edgeMarks },
      { type: 'vars', items: vars, hot },
    ];

    r.step({
      phase: 0, lines: [ln('static int rob')], views: views(),
      html: `<p>Goal: each circle is a house holding that much money, and the lines are the only alarms: if two houses joined by a line are both robbed, the alarm rings. Find the most money that can be taken from these ${nodes.length} house${nodes.length > 1 ? 's' : ''} without that.</p><p>Plan: trying every set of houses doubles the work with each house. Instead, every house answers two questions about the part of the tree below it: the best total if it is robbed, and the best total if it is skipped. A parent needs only those two numbers from each child.</p>`,
    });
    r.step({
      lines: [ln('static int rob')], views: views(),
      html: `<p>Reading the picture: the <b>tree</b> is the input; the top house <b>${nodes[0].val}</b> is called the root, and a house with nothing below it is a leaf. When a house is finished, its pair appears under it as <code>${PAIR}</code>: best total for its subtree if this house is robbed, then if it is skipped.${L('', ' The round brackets mean a tuple: a fixed group of values, here always two.')} The chips show <code>node</code> (the house being worked on) and its <code>${ROB}</code> and <code>skip</code>.${L('', ' The name is <code>rob_here</code> because <code>rob</code> is already the name of the main function.')}</p>`,
    });

    let saidRecursion = false, saidLeaf = false, saidRob = false, saidSkip = false;

    function dfs(id) {
      const n = nodes[id];
      const leaf = n.left == null && n.right == null;
      marks[id] = 'cur';
      if (n.parent != null) { marks[n.parent] = 'path'; edgeMarks[n.parent + '>' + id] = 'cur'; }
      vars = { node: n.val, [ROB]: '–', skip: '–' }; hot = ['node'];
      const came = n.parent == null ? '' : n.side === 'right' && nodes[n.parent].left != null
        ? `The left side of ${nodes[n.parent].val} answered ${pair(res[nodes[n.parent].left])}. Now its right child. `
        : `Go to the ${n.side} child of ${nodes[n.parent].val}. `;

      if (leaf) {
        const p = res[id] = [n.val, 0];
        notes[id] = pair(p); vars = { node: n.val, [ROB]: p[0], skip: p[1] }; hot = [ROB, 'skip'];
        let extra = '';
        if (!saidLeaf) {
          saidLeaf = true;
          extra = `<p>A missing child is <code>${L('null', 'None')}</code>. That is the base case, the smallest input, answered at once without another call: nothing to rob, so it returns <code>${L('{0, 0}', '(0, 0)')}</code>.</p>`;
          if (!saidRecursion && n.parent != null) { saidRecursion = true; extra += `<p>${nodes[n.parent].val} is purple because its call is waiting. <code>dfs</code> calls itself for each child (this is recursion: the ${METHOD} calls itself and comes back to the same line when that call is finished).</p>`; }
        }
        r.step({
          lines: [ln('node == null'), ln('int rob ='), ln('int skip ='), ln('return new int[]{rob')], views: views(),
          html: `<p>${came}House <b>${n.val}</b> is a leaf, so both of its children are missing and each gives ${pair([0, 0])}.</p><div class="calc">${ROB} = ${n.val} + 0 + 0 = <b>${p[0]}</b>, &nbsp; skip = 0 + 0 = <b>${p[1]}</b> → returns ${pair(p)}</div>${extra}`,
        });
        marks[id] = 'done';
        if (n.parent != null) edgeMarks[n.parent + '>' + id] = 'done';
        return p;
      }

      let rec = '';
      if (!saidRecursion) {
        saidRecursion = true;
        rec = `<p><code>dfs</code> asks them by calling itself. This is recursion: the ${METHOD} calls itself and, when that call is finished, comes back to this same line. While it waits, house ${n.val} is drawn purple.</p>`;
      }
      r.step({
        lines: [ln('static int[] dfs'), ln('int[] left')], views: views(),
        html: `<p>${came}House <b>${n.val}</b> has ${n.left != null && n.right != null ? 'children' : 'a child'}, and its pair depends on theirs, so the ${n.left != null && n.right != null ? 'children are' : 'child is'} asked first.</p>${rec}`,
      });

      const lp = n.left != null ? dfs(n.left) : [0, 0];
      const rp = n.right != null ? dfs(n.right) : [0, 0];
      const lname = n.left != null ? `left ${pair(lp)}` : `no left child ${pair([0, 0])}`;
      const rname = n.right != null ? `right ${pair(rp)}` : `no right child ${pair([0, 0])}`;

      marks[id] = 'cur';
      const rob = n.val + lp[1] + rp[1];
      vars = { node: n.val, [ROB]: rob, skip: '–' }; hot = [ROB];
      r.step({
        lines: [ln('int rob =')], views: views(),
        html: `<p>Back at house <b>${n.val}</b> with both answers: ${lname}, ${rname}. If ${n.val} is robbed, its children must be skipped, so take the <code>skip</code> number (the second one) from each side.</p><div class="calc">${ROB} = ${n.val} + ${lp[1]} + ${rp[1]} = <b>${rob}</b></div>${saidRob ? '' : `<p>A child's <code>skip</code> total already holds the best that can be done further down, so nothing below needs to be looked at again.</p>`}`,
      });
      saidRob = true;
      const lb = Math.max(lp[0], lp[1]), rb = Math.max(rp[0], rp[1]);
      const skip = lb + rb;
      const p = res[id] = [rob, skip];
      notes[id] = pair(p); vars = { node: n.val, [ROB]: rob, skip }; hot = ['skip'];
      r.step({
        lines: [ln('int skip ='), ln('+ Math.max(right'), ln('return new int[]{rob')], views: views(),
        html: `<p>If ${n.val} is skipped, each child is free: it may be robbed or skipped, whichever pays more. Take the larger number of each pair.</p><div class="calc">skip = max(${lp[0]}, ${lp[1]}) + max(${rp[0]}, ${rp[1]}) = ${lb} + ${rb} = <b>${skip}</b> → returns ${pair(p)}</div>${saidSkip ? '' : `<p>Skipping a house does not force its children to be robbed. That is why this line uses <code>${L('Math.max', 'max')}</code> (the larger of two numbers) instead of the child's ${L('<code>rob</code>', 'first number alone')}.</p>`}`,
      });
      saidSkip = true;
      marks[id] = 'done';
      if (n.parent != null) edgeMarks[n.parent + '>' + id] = 'done';
      return p;
    }

    const top = dfs(0);
    const best = Math.max(top[0], top[1]);

    /* trace one best choice back down, to colour the robbed houses */
    const taken = [];
    (function pick(id, free) {
      if (id == null) return;
      const n = nodes[id], p = res[id];
      const robIt = free && p[0] >= p[1];
      if (robIt) { marks[id] = 'match'; taken.push(n.val); } else marks[id] = 'dim';
      pick(n.left, !robIt); pick(n.right, !robIt);
    })(0, true);
    Object.keys(edgeMarks).forEach(k => delete edgeMarks[k]);
    vars = { node: nodes[0].val, [ROB]: top[0], skip: top[1] }; hot = top[0] >= top[1] ? [ROB] : ['skip'];
    r.step({
      phase: 1, lines: [ln('int[] res'), ln('return Math.max(res[0]')], views: views(), done: true, answer: { label: 'Most money', text: best },
      html: `<p>The root's pair is ${pair(top)}: ${top[0]} if house ${nodes[0].val} is robbed, ${top[1]} if it is skipped.</p><div class="calc">max(${top[0]}, ${top[1]}) = <b>${best}</b></div><p><span class="eq">The most money is ${best}</span>, from the green house${taken.length > 1 ? 's' : ''} ${taken.join(' + ')}. It is correct because the root is either robbed or skipped, and each of the two numbers is already the best total for that case.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'house-robber-iii',
    category: 'Trees',
    title: 'House Robber III',
    subtitle: both('Each node returns a pair: [rob it, skip it]', 'Each node returns a pair: (rob it, skip it)'),
    goal: 'Take the most money from houses arranged as a tree without robbing two houses that are directly connected.',
    complexity: 'O(n) time · O(h) space',
    idea: 'Houses form a binary tree, and robbing a house together with its parent or child sets off the alarm. Trying every set of houses is exponential. Instead each node returns two numbers for its subtree, the best total if it is robbed and the best total if it is skipped, and the parent combines its children\'s pairs in constant time.',
    insight: both(`rob  = node.val + left.skip + right.skip  <span class="k">children skipped</span>
skip = max(left) + max(right)             <span class="k">each child's better number</span>
answer = max(root.rob, root.skip)`, `rob_here = node.val + left[1] + right[1]  <span class="k">children skipped</span>
skip     = max(left) + max(right)         <span class="k">each child's better number</span>
answer   = max(res[0], res[1])            <span class="k">res = the root's pair</span>`),
    code: { lang: 'Java', lines: CODE },
    inputs: [],
    presets: [
      { label: 'rob root and grandchildren', values: { tree: [3, 2, 3, null, 3, null, 1] } },
      { label: 'skip the root', values: { tree: [3, 4, 5, 1, 3, null, 1] } },
      { label: 'skip two in a row', values: { tree: [4, 1, null, 2, null, 3] } },
      { label: 'single house', values: { tree: [5] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the house whose pair is being worked out' },
      { tone: 'match', label: 'accepted: (at the end) a house that is robbed in the best plan' },
      { tone: 'path', label: 'kept aside: a house whose call is waiting for its children' },
      { tone: 'done', label: 'finished: pair worked out' },
      { tone: 'dim', label: 'ruled out: (at the end) a house the best plan skips' },
      { label: both('text under a house = [rob, skip] for its subtree', 'text under a house = (rob_here, skip) for its subtree') },
    ],
    answerHint: 'The total appears once the root has its pair',
    openAt: 6,
    build,
  });
})();
