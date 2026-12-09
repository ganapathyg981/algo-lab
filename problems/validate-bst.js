/* Validate a binary search tree by passing (low, high) bounds down the recursion. */
(function () {
  const { recorder, both } = AlgoLab;

  const CODE = [
    '// TreeNode has int val, TreeNode left, TreeNode right',
    'static boolean isValidBST(TreeNode root) {',
    '    return valid(root, Long.MIN_VALUE, Long.MAX_VALUE);',
    '}',
    '',
    'static boolean valid(TreeNode node, long low, long high) {',
    '    if (node == null) return true;',
    '    if (node.val <= low || node.val >= high) return false;',
    '    return valid(node.left, low, node.val)',
    '        && valid(node.right, node.val, high);',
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

  const show = x => x === -Infinity ? '−∞' : x === Infinity ? '+∞' : String(x);
  const range = (lo, hi) => `(${show(lo)}, ${show(hi)})`;

  function build({ tree }, L) {
    const TRUE = L('true', 'True'), FALSE = L('false', 'False');
    const nodes = toNodes(tree);
    const r = recorder(['Check bounds']);
    const marks = {}, notes = {}, edgeMarks = {};
    let vars = { node: '–', low: '−∞', high: '+∞' }, hot = [];

    const views = () => [
      { type: 'tree', wide: true, label: 'tree, with the allowed range under each visited node', root: 0, nodes, marks, notes, edgeMarks },
      { type: 'vars', items: vars, hot },
    ];

    r.step({
      lines: [LN('isValidBST'), LN('Long.MIN_VALUE')], views: views(),
      html: `<p>Goal: decide whether this ${nodes.length}-node tree with top node <b>${nodes[0].val}</b> (the root) is a binary search tree (BST): for every node, everything below it on the left is smaller and everything below it on the right is larger, all the nodes on that side and not just its two children.</p><p>Plan: walk down from the root, which may be any value (its range is −∞ to +∞, written ${L('<code>Long.MIN_VALUE</code> and <code>Long.MAX_VALUE</code>', '<code>float("-inf")</code> and <code>float("inf")</code>')} in the code), and give every node a range its value must fall inside. The range narrows at every turn: going left lowers its upper end, going right raises its lower end.</p>`,
    });
    r.step({
      lines: [LN('isValidBST'), LN('Long.MIN_VALUE')], views: views(),
      html: `<p>Reading the picture: the <b>tree</b> is the input. The text that will appear under a node, such as <code>(−∞, +∞)</code>, is the range its value must fall inside, where ∞ means no limit. The chips show <code>node</code> (the value being checked) and <code>low</code> and <code>high</code>, the two ends of its range. <code>valid</code> calls itself once for each child; a purple node is a call that is waiting for its children's answers.</p>`,
    });

    let leavesShown = 0;   /* pacing: after two leaves shown in full, a passing leaf's range check is routine */
    let bad = null;   /* { id, lo, hi } of the violating node */

    function valid(id, lo, hi) {
      const n = nodes[id];
      vars = { node: n.val, low: show(lo), high: show(hi) }; hot = ['node'];
      notes[id] = range(lo, hi);
      marks[id] = 'cur';
      if (n.val <= lo || n.val >= hi) {
        marks[id] = 'bad';
        bad = { id, lo, hi };
        const brokeLow = n.val <= lo;
        const bound = brokeLow ? lo : hi;
        /* which ancestor set the broken bound, and is it the direct parent? */
        let anc = n.parent, trap = false;
        while (anc != null && nodes[anc].val !== bound) anc = nodes[anc].parent;
        if (anc != null && anc !== n.parent) trap = true;
        const p = n.parent != null ? nodes[n.parent] : null;
        let why;
        if (n.val === bound) {
          why = `<p>The range is open, so equal values are not allowed. ${n.val} equals the bound set by ancestor ${bound}, which makes it a duplicate.</p>`;
        } else if (trap) {
          why = `<p>This is the classic trap. Compared with its parent ${p.val}, node ${n.val} looks fine: it is the ${n.side} child and ${n.val} ${n.side === 'left' ? '&lt;' : '&gt;'} ${p.val}. But it sits in the ${brokeLow ? 'right' : 'left'} subtree of ancestor <b>${bound}</b>, so it must be ${brokeLow ? 'larger' : 'smaller'} than ${bound}. Checking only parent against child would miss this. The bounds carry every ancestor's rule down with them.</p>`;
        } else {
          why = `<p>It is the ${n.side} child of ${bound}, so it must be ${brokeLow ? 'larger' : 'smaller'} than ${bound}, and it is not.</p>`;
        }
        r.step({
          lines: [LN('node.val <= low')], views: views(),
          html: `<p>Node <b>${n.val}</b> must lie strictly inside ${range(lo, hi)}.</p><div class="calc"><span class="no">${n.val} ${brokeLow ? '≤ low = ' + show(lo) : '≥ high = ' + show(hi)}</span> → return ${FALSE}</div>${why}`,
        });
        return false;
      }
      const leaf = n.left == null && n.right == null;
      const quiet = leaf && leavesShown >= 2;
      r.step({
        lines: [LN('static boolean valid'), LN('node.val <= low')], views: views(), routine: quiet, recap: `leaf ${n.val} is inside its range ${range(lo, hi)}`,
        html: `<p>Node <b>${n.val}</b> must lie strictly inside ${range(lo, hi)}.</p><div class="calc">${show(lo)} &lt; <b>${n.val}</b> &lt; ${show(hi)} <span class="eq">✓</span></div><p>The node itself is fine. Its subtrees still have to be checked.</p>`,
      });

      for (const side of ['left', 'right']) {
        const c = n[side];
        if (c == null) continue;
        const clo = side === 'left' ? lo : n.val, chi = side === 'left' ? n.val : hi;
        edgeMarks[id + '>' + c] = 'cur';
        marks[id] = 'path';
        /* the step that enters the child already shows the child's range */
        marks[c] = 'cur'; notes[c] = range(clo, chi);
        vars = { node: nodes[c].val, low: show(clo), high: show(chi) }; hot = ['node', side === 'left' ? 'high' : 'low'];
        r.step({
          lines: [side === 'left' ? LN('valid(node.left') : LN('valid(node.right')], views: views(),
          html: side === 'left'
            ? `<p>Go left from ${n.val} to its child ${nodes[c].val}. Everything on the left must be smaller than ${n.val}, so <code>high</code> tightens to ${n.val}. <code>low</code> is inherited unchanged, which is how older ancestors keep their say.</p><div class="calc">${range(lo, hi)} → <b>${range(clo, chi)}</b></div>`
            : `<p>${n.left == null ? `${n.val} has no left child, so there is nothing to check on the left` : `The left side of ${n.val} is fine`}. Go right to its child ${nodes[c].val}. Everything on the right must be larger than ${n.val}, so <code>low</code> tightens to ${n.val}. <code>high</code> is inherited unchanged.</p><div class="calc">${range(lo, hi)} → <b>${range(clo, chi)}</b></div>`,
        });
        const ok = valid(c, clo, chi);
        if (!ok) { marks[id] = 'bad'; edgeMarks[id + '>' + c] = 'bad'; return false; }
        edgeMarks[id + '>' + c] = 'match';
      }

      marks[id] = 'match';
      vars = { node: n.val, low: show(lo), high: show(hi) }; hot = [];
      if (leaf) leavesShown++;
      r.step({
        lines: leaf ? [LN('node == null'), LN('valid(node.left'), LN('valid(node.right')] : [LN('valid(node.left'), LN('valid(node.right')],
        views: views(),
        html: leaf
          ? `<p>${quiet ? `${n.val} lies inside its range ${range(lo, hi)} and` : n.val} has no children. ${L('A null subtree', 'An empty subtree (<code>None</code>)')} has nothing that could break a rule, so both calls return ${TRUE}. <span class="eq">Node ${n.val} returns ${TRUE}.</span></p>`
          : `<p>${n.val} is inside its range and every subtree below it returned ${TRUE}. <span class="eq">The subtree rooted at ${n.val} is a valid BST.</span></p>`,
      });
      return true;
    }

    const ok = valid(0, -Infinity, Infinity);
    hot = [];
    if (ok) {
      r.step({
        lines: [LN('Long.MIN_VALUE')], views: views(), done: true, answer: { label: 'Valid BST', text: TRUE },
        html: `<p><span class="eq">Every node sits inside the range its ancestors allow.</span> The tree is a valid BST. Each node was visited once.</p>`,
      });
    } else {
      const b = nodes[bad.id];
      r.step({
        lines: [LN('valid(node.left'), LN('valid(node.right'), LN('Long.MIN_VALUE')], views: views(), done: true, answer: { label: 'Valid BST', text: `${FALSE} (node ${b.val} is outside ${range(bad.lo, bad.hi)})` },
        html: `<p><span class="no">Node ${b.val} is outside ${range(bad.lo, bad.hi)}.</span> The ${FALSE} travels back up through every caller. Because of <code>${L('&amp;&amp;', 'and')}</code>, no caller starts another subtree after seeing ${FALSE}, so the rest of the tree is never visited. The tree is not a valid BST.</p>`,
      });
    }
    return r.finish();
  }

  AlgoLab.register({
    id: 'validate-bst',
    category: 'Trees',
    title: 'Validate BST',
    subtitle: 'Pass (low, high) bounds down the tree',
    goal: 'Decide whether a tree keeps smaller values on the left and larger values on the right, everywhere.',
    complexity: 'O(n) time · O(h) space',
    idea: 'Decide whether a binary tree is a valid binary search tree. Comparing each node only with its own children is not enough, because a node deep in the tree must also respect every ancestor above it. Carry an allowed range down the recursion and tighten one side at each turn.',
    insight: `<span class="k">every node must satisfy</span> low &lt; node.val &lt; high
go left   <span class="k">→ (low, node.val)   high tightens</span>
go right  <span class="k">→ (node.val, high)  low tightens</span>`,
    code: { lang: 'Java', lines: CODE },
    inputs: [],
    presets: [
      { label: 'valid BST', values: { tree: [8, 3, 10, 1, 6, null, 14, null, null, 4, 7] } },
      { label: 'ancestor trap', values: { tree: [8, 3, 12, 1, 6, 5, 14] } },
      { label: 'duplicate value', values: { tree: [5, 3, 8, 1, 4, 8] } },
      { label: 'single node', values: { tree: [7] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: node being checked' },
      { tone: 'match', label: 'accepted: subtree proven valid' },
      { tone: 'bad', label: both('rejected: breaks its range, or (at the end) passes that false up', 'rejected: breaks its range, or (at the end) passes that False up') },
      { tone: 'path', label: 'kept aside: waiting on a subtree' },
      { label: 'text under a node = its allowed range' },
    ],
    answerHint: both('true or false appears when the recursion finishes', 'True or False appears when the recursion finishes'),
    openAt: 10,
    build,
  });
})();
