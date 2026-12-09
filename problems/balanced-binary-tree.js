/* Balanced binary tree: one bottom-up walk; height doubles as the check, -1 means "unbalanced below". */
(function () {
  const { recorder, both } = AlgoLab;

  const CODE = [
    '// TreeNode has int val, TreeNode left, TreeNode right',
    'static boolean isBalanced(TreeNode root) {',
    '    return height(root) != -1;',
    '}',
    '',
    '// the height of node, or -1 if something below is unbalanced',
    'static int height(TreeNode node) {',
    '    if (node == null) return 0;',
    '    int left = height(node.left);',
    '    if (left == -1) return -1;',
    '    int right = height(node.right);',
    '    if (right == -1) return -1;',
    '    if (Math.abs(left - right) > 1) return -1;',
    '    return 1 + Math.max(left, right);',
    '}',
  ];
  const LN = s => CODE.findIndex(l => l.includes(s)) + 1;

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
    const NIL = L('null', 'None');
    const nodes = toNodes(tree);
    const r = recorder(['Measure and check']);
    const marks = {}, notes = {}, edgeMarks = {};
    let culprit = null;   /* { id, lh, rh } of the first unbalanced node */
    let vars = { node: '–', left: '–', right: '–', '|left − right|': '–' }, hot = [];

    const views = () => [
      { type: 'tree', label: 'tree; under a finished node: h = its height, or −1 = unbalanced', root: 0, nodes, marks, notes, edgeMarks },
      { type: 'vars', items: vars, hot },
    ];

    r.step({
      lines: [LN('static boolean isBalanced'), LN('height(root) != -1')], views: views(),
      html: `<p>Goal: decide whether this ${nodes.length}-node tree is height-balanced: at every node, the heights of its left side and its right side differ by at most 1. Height means how many nodes are on the longest way down.</p><p>Plan: measuring both sides from scratch at every node walks the lower nodes again and again. The trick: walk once from the bottom up. Each node gets its children's heights, checks the difference, and passes its own height up, or passes up −1 as a signal that something below is unbalanced.</p>`,
    });
    r.step({
      lines: [LN('static boolean isBalanced'), LN('height(root) != -1')], views: views(),
      html: `<p>Reading the picture: the <b>tree</b> is the input. Under each finished node, <code>h=…</code> is its height, and <code>−1</code> on a red node means "unbalanced here or below". The chips show <code>node</code> (the node being checked), <code>left</code> and <code>right</code> (the heights of its two sides, 0 for a missing child) and their difference. A purple node is waiting for an answer from below.</p>`,
    });

    const seen = {};
    const repeat = kind => (seen[kind] = (seen[kind] || 0) + 1) > 2;
    let saidRec = false, saidBase = false, saidAbs = false, saidUp = false;

    function height(id, how) {
      const n = nodes[id];
      const p = n.parent != null ? nodes[n.parent] : null;
      marks[id] = 'cur';
      vars = { node: n.val, left: '–', right: '–', '|left − right|': '–' }; hot = ['node'];
      r.step({ lines: how.lines, views: views(), routine: how.routine, recap: how.recap, html: how.html });

      const passUp = (side, line) => {
        marks[id] = 'bad'; notes[id] = '−1';
        const skipped = side === 'left' && n.right != null ? ` Its right child ${nodes[n.right].val} is never visited.` : '';
        const why = saidUp ? '' : ' A real height is never negative, so −1 cannot be mistaken for one.';
        saidUp = true;
        vars = { node: n.val, left: side === 'left' ? -1 : vars.left, right: side === 'right' ? -1 : '–', '|left − right|': '–' }; hot = [side];
        r.step({
          lines: [LN(line)], views: views(),
          html: `<p>Back at node ${n.val}: its ${side} side answered <span class="no">−1</span>, the signal for "unbalanced below".${why} Node ${n.val} does no more work and passes −1 ${p ? `up to ${p.val}` : 'out of the top call'}.${skipped}</p>`,
        });
        return -1;
      };

      let lh = 0, rh = 0;
      if (n.left != null) {
        const c = nodes[n.left];
        marks[id] = 'path'; edgeMarks[id + '>' + c.id] = 'cur';
        const rec = saidRec ? '' : ` This is recursion: the ${L('method', 'function')} calls itself on a smaller piece of the tree, and when that call returns, the caller carries on from the line where it stopped.`;
        saidRec = true;
        lh = height(c.id, {
          lines: [LN('int left')], routine: repeat('left'), recap: `${n.val} called height on its left child ${c.val} and waits`,
          html: `<p>Node ${n.val} needs the height of its left side first, so it calls <code>height</code> on its left child <b>${c.val}</b>.${rec}</p><p>${n.val} turns purple: its call is paused on this line until ${c.val} answers.</p>`,
        });
        if (lh === -1) { edgeMarks[id + '>' + c.id] = 'bad'; return passUp('left', 'left == -1'); }
        edgeMarks[id + '>' + c.id] = 'match';
      }
      if (n.right != null) {
        const c = nodes[n.right];
        marks[id] = 'path'; edgeMarks[id + '>' + c.id] = 'cur';
        const before = n.left == null
          ? `Node ${n.val} has no left child, and <code>height(${NIL})</code> is 0, so <code>left = 0</code>`
          : `The left side of node ${n.val} answered <code>left = ${lh}</code>, which is not −1`;
        vars = { node: n.val, left: lh, right: '–', '|left − right|': '–' };
        const keep = vars;
        rh = height(c.id, {
          lines: [LN('int right')], routine: repeat('right'), recap: `${n.val} got left = ${lh}, then called height on its right child ${c.val} and waits`,
          html: `<p>${before}. Now node ${n.val} asks its right side: it calls <code>height</code> on its right child <b>${c.val}</b> and waits (purple) again.</p>`,
        });
        vars = keep;
        if (rh === -1) { edgeMarks[id + '>' + c.id] = 'bad'; return passUp('right', 'right == -1'); }
        edgeMarks[id + '>' + c.id] = 'match';
      }

      const leaf = n.left == null && n.right == null;
      const d = Math.abs(lh - rh), ht = 1 + Math.max(lh, rh);
      vars = { node: n.val, left: lh, right: rh, '|left − right|': d }; hot = ['|left − right|'];
      const sides = leaf
        ? `Node ${n.val} has no children, so both of its calls are on <code>${NIL}</code> (no node).`
        : `Back at node ${n.val}: ` + (n.left != null && n.right != null
          ? `its left side answered ${lh} and its right side answered ${rh}.`
          : n.left != null ? `its left side answered ${lh}, and it has no right child, so <code>right = 0</code>.`
            : `it has no left child, so <code>left = 0</code>, and its right side answered ${rh}.`);
      const base = !leaf || saidBase ? '' : ` <code>height(${NIL})</code> returns 0 without calling anything. That is the base case: the smallest input, answered at once with no further call.`;
      if (leaf) saidBase = true;
      const abs = saidAbs ? '' : `<p><code>${L('Math.abs', 'abs')}</code> gives the size of a difference without its sign, so it does not matter which side is taller.</p>`;
      saidAbs = true;

      if (d > 1) {
        marks[id] = 'bad'; notes[id] = '−1';
        culprit = { id, lh, rh };
        r.step({
          lines: [LN('Math.abs')], views: views(),
          html: `<p>${sides}</p><div class="calc">|left − right| = |${lh} − ${rh}| = <b>${d}</b> <span class="no">&gt; 1</span> → return −1</div>${abs}<p><span class="no">Node ${n.val} is unbalanced:</span> one side is ${d} levels taller than the other. It returns −1 instead of a height${p ? `, to tell ${p.val} and everyone above` : ''}.</p>`,
        });
        return -1;
      }
      marks[id] = 'match'; notes[id] = `h=${ht}`;
      r.step({
        lines: leaf ? [LN('node == null'), LN('Math.abs'), LN('return 1 + Math.max')] : [LN('Math.abs'), LN('return 1 + Math.max')],
        views: views(),
        html: `<p>${sides}${base}</p><div class="calc">|left − right| = |${lh} − ${rh}| = <b>${d}</b> ≤ 1 <span class="eq">✓</span></div><div class="calc">height = 1 + max(${lh}, ${rh}) = <b>${ht}</b></div>${abs}<p><span class="eq">Node ${n.val} is balanced.</span> ${p ? `It returns ${ht} to ${p.val}.` : `The call on the root returns ${ht}.`}</p>`,
      });
      return ht;
    }

    const res = height(0, {
      lines: [LN('height(root) != -1'), LN('static int height')],
      html: `<p>Start: <code>height</code> is called on the root <b>${nodes[0].val}</b>. Before it can check itself, it needs the height of its left side and of its right side.</p>`,
    });

    hot = [];
    if (res !== -1) {
      r.step({
        lines: [LN('height(root) != -1')], views: views(), done: true, answer: { label: 'Balanced', text: L('true', 'True') },
        html: `<p><span class="eq">The tree is balanced.</span> The top call returned ${res}, a real height and not −1. That can only happen if every node found its two sides within 1 of each other, and each node was checked exactly once.</p>`,
      });
    } else {
      const c = nodes[culprit.id];
      r.step({
        lines: [LN('height(root) != -1')], views: views(), done: true,
        answer: { label: 'Balanced', text: `${L('false', 'False')} (node ${c.val}: left height ${culprit.lh}, right height ${culprit.rh})` },
        html: `<p><span class="no">The tree is not balanced.</span> Node ${c.val} has a left side of height ${culprit.lh} and a right side of height ${culprit.rh}, which differ by more than 1. ${c.parent == null ? 'It is the root, so its −1 is what the top call returned' : 'Its −1 travelled up through every waiting caller (red) to the top'}, and one unbalanced node is enough to make the answer ${L('false', 'False')}.</p>`,
      });
    }
    return r.finish();
  }

  const insight = nil => `<span class="k">height(${nil}) = 0</span>
|left − right| &gt; 1      <span class="k">→ return −1 (unbalanced)</span>
a child returned −1     <span class="k">→ pass −1 up at once</span>
otherwise               <span class="k">→ return</span> 1 + max(left, right)`;

  AlgoLab.register({
    id: 'balanced-binary-tree',
    category: 'Trees',
    title: 'Balanced Binary Tree',
    subtitle: 'Heights from the bottom up, −1 as the alarm',
    goal: 'Decide whether, at every node of a tree, the left side and the right side are almost equally tall.',
    complexity: 'O(n) time · O(h) space',
    idea: 'A tree is height-balanced when, at every node, the heights of the two sides differ by at most 1. Measuring both sides from scratch at every node re-walks the same nodes many times. Instead compute heights bottom-up once, and let each node check the difference as its children report back.',
    insight: both(insight('null'), insight('None')),
    code: { lang: 'Java', lines: CODE },
    inputs: [],
    presets: [
      { label: 'balanced', values: { tree: [3, 9, 20, null, null, 15, 7] } },
      { label: 'too deep on the left', values: { tree: [1, 2, 3, 4, 5, null, null, 6, 7] } },
      { label: 'even at the root only', values: { tree: [1, 2, 3, 4, null, null, 5, 6, null, null, 7] } },
      { label: 'single node', values: { tree: [1] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: node being checked' },
      { tone: 'match', label: 'accepted: balanced, height known' },
      { tone: 'bad', label: 'rejected: unbalanced, or passing the −1 up' },
      { tone: 'path', label: 'kept aside: call waiting for its children' },
      { label: 'text under a node = its height, or −1' },
    ],
    answerHint: both('true or false appears when the top call returns', 'True or False appears when the top call returns'),
    openAt: 10,
    build,
  });
})();
