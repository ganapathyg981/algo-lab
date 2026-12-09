/* Diameter of a binary tree: one post-order walk that returns heights and tracks the best left + right. */
(function () {
  const { recorder, both } = AlgoLab;

  const CODE = [
    '// TreeNode has int val, TreeNode left, TreeNode right',
    'static int best = 0;',
    '',
    'static int diameterOfBinaryTree(TreeNode root) {',
    '    height(root);',
    '    return best;',
    '}',
    '',
    '// height = how many nodes are on the longest way down from node',
    'static int height(TreeNode node) {',
    '    if (node == null) return 0;',
    '    int left = height(node.left);',
    '    int right = height(node.right);',
    '    best = Math.max(best, left + right);',
    '    return 1 + Math.max(left, right);',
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
    const NIL = L('null', 'None');
    const nodes = toNodes(tree);
    const r = recorder(['Measure heights']);
    const marks = {}, notes = {}, edgeMarks = {}, h = {};
    let best = 0, bestAt = null;
    let vars = { node: '–', left: '–', right: '–', 'left + right': '–', best: 0 }, hot = [];

    const views = () => [
      { type: 'tree', wide: true, label: 'tree; under a finished node: h = its height, then the heights of its two sides as left+right', root: 0, nodes, marks, notes, edgeMarks },
      { type: 'vars', items: vars, hot },
    ];

    r.step({
      lines: [ln('static int diameterOfBinaryTree'), ln('height(root)')], views: views(),
      html: `<p>Goal: find the diameter of this ${nodes.length}-node tree: the number of edges (the lines between nodes) on the longest path between any two nodes. The path does not have to pass through the top node <b>${nodes[0].val}</b> (the root).</p><p>Plan: walking from every node to every other node repeats the same stretches again and again. The trick: every path has one highest node where it bends, coming up from that node's left side and going down its right side. So measure, for each node, how tall its left side and its right side are. One walk from the bottom up gives every height.</p>`,
    });
    r.step({
      lines: [ln('static int diameterOfBinaryTree'), ln('height(root)')], views: views(),
      html: `<p>Reading the picture: the <b>tree</b> is the input. Under each finished node the text <code>h=…</code> is its height (how many nodes are on the longest way down from it, itself included), followed by the heights of its two sides written as <code>left+right</code>; their sum is the number of edges on the longest path that bends at that node. The chips show <code>node</code> (the node being measured), <code>left</code> and <code>right</code> (the heights of its two sides, 0 for a missing child), their sum, and <code>best</code>, the largest sum seen so far. A purple node is waiting for an answer from below.</p>`,
    });

    const seen = {};
    const repeat = kind => (seen[kind] = (seen[kind] || 0) + 1) > 2;
    let saidRec = false, saidBase = false, saidEdges = false;

    function height(id, how) {
      const n = nodes[id];
      const p = n.parent != null ? nodes[n.parent] : null;
      marks[id] = 'cur';
      vars = { node: n.val, left: '–', right: '–', 'left + right': '–', best }; hot = ['node'];
      r.step({ lines: how.lines, views: views(), routine: how.routine, recap: how.recap, html: how.html });

      let lh = 0, rh = 0;
      if (n.left != null) {
        const c = nodes[n.left];
        marks[id] = 'path'; edgeMarks[id + '>' + c.id] = 'cur';
        const rec = saidRec ? '' : ` This is recursion: the ${L('method', 'function')} calls itself on a smaller piece of the tree, and when that call returns, the caller carries on from the line where it stopped.`;
        saidRec = true;
        lh = height(c.id, {
          lines: [ln('int left')], routine: repeat('left'), recap: `${n.val} called height on its left child ${c.val} and waits`,
          html: `<p>Node ${n.val} needs the height of its left side first, so it calls <code>height</code> on its left child <b>${c.val}</b>.${rec}</p><p>${n.val} turns purple: its call is paused on this line until ${c.val} answers.</p>`,
        });
        edgeMarks[id + '>' + c.id] = 'done';
      }
      if (n.right != null) {
        const c = nodes[n.right];
        marks[id] = 'path'; edgeMarks[id + '>' + c.id] = 'cur';
        const before = n.left == null
          ? `Node ${n.val} has no left child, and <code>height(${NIL})</code> is 0, so <code>left = 0</code>`
          : `The left side of node ${n.val} answered <code>left = ${lh}</code>`;
        rh = height(c.id, {
          lines: [ln('int right')], routine: repeat('right'), recap: `${n.val} got left = ${lh}, then called height on its right child ${c.val} and waits`,
          html: `<p>${before}. Now node ${n.val} asks its right side: it calls <code>height</code> on its right child <b>${c.val}</b> and waits (purple) again.</p>`,
        });
        edgeMarks[id + '>' + c.id] = 'done';
      }

      const leaf = n.left == null && n.right == null;
      const s = lh + rh, old = best, ht = 1 + Math.max(lh, rh);
      if (s > best || bestAt == null) { best = s; bestAt = id; }
      h[id] = ht;
      marks[id] = 'cur'; notes[id] = `h=${ht}, ${lh}+${rh}`;
      vars = { node: n.val, left: lh, right: rh, 'left + right': s, best }; hot = best > old ? ['left + right', 'best'] : ['left + right'];
      const back = p ? `Node ${n.val} returns ${ht} to ${p.val}.` : `The call on the root returns ${ht}.`;
      let html;
      if (leaf) {
        const base = saidBase ? '' : ` <code>height(${NIL})</code> returns 0 without calling anything. That is the base case: the smallest input, answered at once with no further call.`;
        saidBase = true;
        html = `<p>Node ${n.val} has no children, so both of its calls are on <code>${NIL}</code> (no node).${base}</p><div class="calc">left = 0, right = 0 → left + right = <b>0</b></div><div class="calc">height = 1 + max(0, 0) = <b>1</b></div><p>A path that bends at ${n.val} has 0 edges, so <code>best</code> stays ${best}. ${back}</p>`;
      } else {
        const sides = n.left != null && n.right != null
          ? `its left side answered ${lh} and its right side answered ${rh}`
          : n.left != null ? `its left side answered ${lh}, and it has no right child, so <code>right = 0</code>`
            : `it has no left child, so <code>left = 0</code>, and its right side answered ${rh}`;
        const why = saidEdges ? '' : `<p>Why the sum counts edges: the longest path bending at ${n.val} runs through ${lh} node${lh === 1 ? '' : 's'} on the left and ${rh} on the right, and each of those nodes adds exactly one edge to the path.</p>`;
        saidEdges = true;
        html = `<p>Back at node ${n.val}: ${sides}.</p><div class="calc">left + right = ${lh} + ${rh} = <b>${s}</b></div><div class="calc">best = max(${old}, ${s}) = <b>${best}</b></div><div class="calc">height = 1 + max(${lh}, ${rh}) = <b>${ht}</b></div>${why}<p>${best > old ? `<span class="eq">New best: the longest path bending at ${n.val} has ${s} edge${s === 1 ? '' : 's'}.</span>` : `<code>best</code> stays ${best}.`} ${back}</p>`;
      }
      r.step({
        lines: leaf ? [ln('node == null'), ln('best = Math.max'), ln('return 1 + Math.max')] : [ln('best = Math.max'), ln('return 1 + Math.max')],
        views: views(), answer: { label: 'Best so far', text: `${best} edge${best === 1 ? '' : 's'}` }, html,
      });
      marks[id] = 'done';
      return ht;
    }

    height(0, {
      lines: [ln('height(root)'), ln('static int height')],
      html: `<p>Start: <code>height</code> is called on the root <b>${nodes[0].val}</b>. Before it can answer, it needs the height of its left side and of its right side.</p>`,
    });

    /* trace the winning path: deepest chain on each side of the node where best was found */
    const chain = c => {
      const out = [];
      while (c != null) {
        out.push(c);
        const n = nodes[c];
        const l = n.left != null ? h[n.left] : 0, rr = n.right != null ? h[n.right] : 0;
        c = l === 0 && rr === 0 ? null : (l >= rr ? n.left : n.right);
      }
      return out;
    };
    const path = [...chain(nodes[bestAt].left).reverse(), bestAt, ...chain(nodes[bestAt].right)];
    path.forEach((id, k) => {
      marks[id] = 'match';
      if (k) { const a = path[k - 1]; edgeMarks[nodes[a].parent === id ? id + '>' + a : a + '>' + id] = 'match'; }
    });
    vars = { node: '–', left: '–', right: '–', 'left + right': '–', best }; hot = ['best'];
    r.step({
      lines: [ln('return best')], views: views(), done: true, answer: { label: 'Diameter', text: `${best} edge${best === 1 ? '' : 's'}` },
      html: path.length > 1
        ? `<p><span class="eq">The diameter is ${best}.</span> The largest <code>left + right</code> was found at node ${nodes[bestAt].val}, and the green path ${path.map(id => nodes[id].val).join(' → ')} has ${best} edge${best === 1 ? '' : 's'}.</p><p>This is correct because every path bends at exactly one highest node, and the longest path bending at each node was measured once.</p>`
        : `<p><span class="eq">The diameter is 0.</span> A tree with one node has no edges at all, so the longest path is the node by itself. Every node (here just one) was measured once.</p>`,
    });
    return r.finish();
  }

  const insight = nil => `<span class="k">height(${nil}) = 0</span>
height(node) = 1 + max(left, right)
<span class="k">longest path bending at node =</span> left + right <span class="k">edges</span>
best = max of left + right <span class="k">over all nodes</span>`;

  AlgoLab.register({
    id: 'diameter-of-binary-tree',
    category: 'Trees',
    title: 'Diameter of Binary Tree',
    subtitle: 'Height of each side, added at every node',
    goal: 'Find how many lines are on the longest route between any two nodes of a tree.',
    complexity: 'O(n) time · O(h) space',
    idea: 'The diameter is the number of edges on the longest path between any two nodes. Trying every pair of nodes walks the same edges over and over. Every path bends at one highest node, so one bottom-up walk that returns each height can also check left height + right height at every node.',
    insight: both(insight('null'), insight('None')),
    code: { lang: 'Java', lines: CODE },
    inputs: [],
    presets: [
      { label: 'through the root', values: { tree: [1, 2, 3, 4, 5] } },
      { label: 'misses the root', values: { tree: [1, 2, null, 4, 5, 6, null, null, 7] } },
      { label: 'one long line', values: { tree: [1, 2, null, 3, null, 4] } },
      { label: 'single node', values: { tree: [7] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: node being measured' },
      { tone: 'match', label: 'answer: the longest path (shown at the end)' },
      { tone: 'path', label: 'kept aside: call waiting for its children' },
      { tone: 'done', label: 'finished: height known' },
      { label: 'text under a node = h (height), then left+right side heights' },
    ],
    answerHint: 'The best left + right so far appears as nodes finish',
    openAt: 8,
    build,
  });
})();
