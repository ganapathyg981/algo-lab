/* Binary tree maximum path sum: each node returns its best downward gain; the best bend is tracked globally. */
(function () {
  const { recorder, both } = AlgoLab;

  const CODE = [
    '// TreeNode has int val, TreeNode left, TreeNode right',
    'static int best = Integer.MIN_VALUE;',
    '',
    'static int maxPathSum(TreeNode root) {',
    '    gain(root);',
    '    return best;',
    '}',
    '',
    '// best sum of a path that goes down from node',
    'static int gain(TreeNode node) {',
    '    if (node == null) return 0;',
    '    // a negative side is dropped: it counts as 0',
    '    int left = Math.max(gain(node.left), 0);',
    '    int right = Math.max(gain(node.right), 0);',
    '    best = Math.max(best, node.val + left + right);',
    '    return node.val + Math.max(left, right);',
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

  const num = x => x < 0 ? '−' + (-x) : String(x);
  const par = x => x < 0 ? `(${num(x)})` : String(x);

  function build({ tree }, L) {
    const MW = L('method', 'function');
    const nodes = toNodes(tree);
    const r = recorder(['Collect gains', 'Answer']);
    const marks = {}, notes = {}, edgeMarks = {};
    const gains = {}, down = {};          /* id -> returned gain; id -> child id its downward path continues into */
    let best = -Infinity, bestAt = null, bestSides = null;
    let vars = { node: '–', left: '–', right: '–', best: '−∞' }, hot = [];

    const views = () => [
      { type: 'tree', wide: true, label: 'tree; under a finished node: its best downward gain', root: 0, nodes, marks, notes, edgeMarks },
      { type: 'vars', items: vars, hot },
    ];
    const showBest = () => best === -Infinity ? '−∞' : num(best);

    r.step({
      phase: 0, lines: [LN('static int best'), LN('static int maxPathSum')], views: views(),
      html: `<p>Goal: a path is a chain of nodes joined by lines, using each node at most once; it may start and end anywhere and has at least one node. Find the path in this ${nodes.length}-node tree whose values add up to the most.</p><p>Plan: checking every pair of end points is slow. Every path has one highest node where it bends: it comes up one side, passes through that node, and goes down the other side. So each node reports upward its best <b>downward gain</b> (the largest sum of a path starting at it and only going down), and at each node the two sides are joined to try it as the bend.</p>`,
    });
    r.step({
      lines: [LN('static int best'), LN('static int maxPathSum')], views: views(),
      html: `<p>Reading the picture: the <b>tree</b> is the input; the top node <b>${num(nodes[0].val)}</b> is the root. When a node is finished, <code>gain</code> with its downward gain appears under it. The chips show <code>node</code> (being worked on), <code>left</code> and <code>right</code> (what its two sides are worth to it, never below 0) and <code>best</code>, the largest path sum seen so far. <code>best</code> starts at ${L('<code>Integer.MIN_VALUE</code>, the smallest number an <code>int</code> can hold, shown as −∞', '<code>-math.inf</code>, minus infinity, which is smaller than every number, shown as −∞')}, so that the first real sum always replaces it.</p>`,
    });

    let saidRecursion = false, saidLeaf = false, saidBend = false, saidUp = false, saidClip = false, saidNoBetter = false;

    function gain(id) {
      const n = nodes[id];
      const leaf = n.left == null && n.right == null;
      marks[id] = 'cur';
      if (n.parent != null) { marks[n.parent] = 'path'; edgeMarks[n.parent + '>' + id] = 'cur'; }
      vars = { node: num(n.val), left: '–', right: '–', best: showBest() }; hot = ['node'];
      const came = n.parent == null ? '' : n.side === 'right' && nodes[n.parent].left != null
        ? `The left side of ${num(nodes[n.parent].val)} reported a gain of ${num(gains[nodes[n.parent].left])}. Now its right child. `
        : `Go to the ${n.side} child of ${num(nodes[n.parent].val)}. `;
      const finish = g => {
        gains[id] = g; notes[id] = 'gain ' + num(g);
        marks[id] = 'done';
        if (n.parent != null) edgeMarks[n.parent + '>' + id] = 'done';
      };
      const improve = through => {
        const old = showBest();
        const better = through > best;
        if (better) best = through;
        return { old, better };
      };

      if (leaf) {
        const { old, better } = improve(n.val);
        if (better) { bestAt = id; bestSides = [0, 0]; }
        vars = { node: num(n.val), left: 0, right: 0, best: showBest() }; hot = better ? ['best'] : [];
        let extra = '';
        if (!saidLeaf) {
          saidLeaf = true;
          extra = `<p>A missing child is <code>${L('null', 'None')}</code>. That is the base case, the smallest input, answered at once without another call: an empty side adds 0.</p>`;
          if (!saidRecursion && n.parent != null) { saidRecursion = true; extra += `<p>The purple node above is waiting: <code>gain</code> calls itself for each child (recursion: the ${MW} calls itself and comes back to the same line when that call is finished).</p>`; }
        }
        finish(n.val);
        marks[id] = 'cur';
        r.step({
          lines: [LN('node == null'), LN('best = Math.max'), LN('return node.val')], views: views(),
          html: `<p>${came}Node <b>${num(n.val)}</b> is a leaf (no children), so both sides are worth 0. The only path that bends here is the node alone.</p><div class="calc">best = max(${old}, ${num(n.val)} + 0 + 0) = <b>${showBest()}</b> ${better ? '<span class="eq">new best</span>' : '(unchanged)'}<br>gain = ${num(n.val)} + max(0, 0) = <b>${num(n.val)}</b></div>${extra}`,
        });
        marks[id] = 'done';
        return n.val;
      }

      let rec = '';
      if (!saidRecursion) {
        saidRecursion = true;
        rec = `<p><code>gain</code> asks them by calling itself. This is recursion: the ${MW} calls itself and, when that call is finished, comes back to this same line. While it waits, node ${num(n.val)} is drawn purple.</p>`;
      }
      r.step({
        lines: [LN('static int gain'), LN('int left')], views: views(),
        html: `<p>${came}Node <b>${num(n.val)}</b> needs the downward gain of ${n.left != null && n.right != null ? 'each child' : 'its child'} before it can do anything, so the ${n.left != null && n.right != null ? 'children go' : 'child goes'} first.</p>${rec}`,
      });

      const lraw = n.left != null ? gain(n.left) : null;
      const rraw = n.right != null ? gain(n.right) : null;
      const left = Math.max(lraw ?? 0, 0), right = Math.max(rraw ?? 0, 0);
      const side = (raw, name) => raw == null ? `no ${name} child, 0` : raw < 0 ? `${name} gain ${num(raw)} is negative, <span class="rd">clipped to 0</span>` : `${name} gain ${num(raw)}`;
      const clipped = (lraw != null && lraw < 0) || (rraw != null && rraw < 0);
      let clipNote = '';
      if (clipped && !saidClip) {
        saidClip = true;
        clipNote = `<p>Clipping means <code>${L('Math.max(…, 0)', 'max(…, 0)')}</code>, the larger of the gain and 0. A side with a negative gain would only make the sum smaller, so the path simply does not go that way, which counts as 0.</p>`;
      }

      marks[id] = 'cur';
      const through = n.val + left + right;
      const { old, better } = improve(through);
      if (better) { bestAt = id; bestSides = [left, right]; }
      vars = { node: num(n.val), left, right, best: showBest() }; hot = better ? ['left', 'right', 'best'] : ['left', 'right'];
      let bendNote = '';
      if (!saidBend) { saidBend = true; bendNote = `<p>This is the one place where both sides are used together: a path that comes up one side, passes through ${num(n.val)}, and goes down the other.</p>`; }
      else if (!better && !saidNoBetter) { saidNoBetter = true; bendNote = `<p>The path bending here is not better than one already found lower down, so <code>best</code> keeps its value. The answer does not have to pass through the node being worked on.</p>`; }
      r.step({
        lines: [LN('int left'), LN('int right'), LN('best = Math.max')], views: views(),
        html: `<p>Back at node <b>${num(n.val)}</b>: ${side(lraw, 'left')}; ${side(rraw, 'right')}. Try ${num(n.val)} as the bend of a path.</p><div class="calc">best = max(${old}, ${num(n.val)} + ${left} + ${right}) = max(${old}, ${num(through)}) = <b>${showBest()}</b> ${better ? '<span class="eq">new best</span>' : '(unchanged)'}</div>${clipNote}${bendNote}`,
      });

      const g = n.val + Math.max(left, right);
      if (Math.max(left, right) > 0) down[id] = left >= right ? n.left : n.right;
      finish(g);
      marks[id] = 'cur';
      hot = [];
      let upNote = '';
      if (!saidUp) { saidUp = true; upNote = `<p>Only one side may be passed up. The parent will extend this path through itself, and a path cannot fork: it cannot go down both sides of ${num(n.val)} and also continue upward.</p>`; }
      r.step({
        lines: [LN('return node.val')], views: views(),
        html: `<p>Now what node <b>${num(n.val)}</b> reports to ${n.parent != null ? `its parent ${num(nodes[n.parent].val)}` : 'the caller'}: itself plus the better one of its two sides.</p><div class="calc">gain = ${num(n.val)} + max(${left}, ${right}) = <b>${num(g)}</b></div>${upNote}`,
      });
      marks[id] = 'done';
      return g;
    }

    gain(0);

    /* colour the best path: the bend node, then down each side that was used */
    Object.keys(marks).forEach(k => { marks[k] = 'done'; });
    Object.keys(edgeMarks).forEach(k => delete edgeMarks[k]);
    const chain = (id, acc) => { while (id != null) { acc.push(id); const nx = down[id]; if (nx != null) edgeMarks[id + '>' + nx] = 'match'; id = nx; } return acc; };
    const b = nodes[bestAt];
    const leftPart = bestSides[0] > 0 ? chain(b.left, []) : [], rightPart = bestSides[1] > 0 ? chain(b.right, []) : [];
    if (leftPart.length) edgeMarks[bestAt + '>' + b.left] = 'match';
    if (rightPart.length) edgeMarks[bestAt + '>' + b.right] = 'match';
    const pathIds = [...leftPart.reverse(), bestAt, ...rightPart];
    pathIds.forEach(id => { marks[id] = 'match'; });
    vars = { node: '–', left: '–', right: '–', best: showBest() }; hot = ['best'];
    const vals = pathIds.map(id => nodes[id].val);
    r.step({
      phase: 1, lines: [LN('gain(root);'), LN('return best;')], views: views(), done: true, answer: { label: 'Maximum path sum', text: num(best) },
      html: `<p><span class="eq">The maximum path sum is ${num(best)}</span>, from the green path, which bends at node ${num(b.val)}.</p><div class="calc">${vals.length === 1 ? `node ${num(vals[0])} alone` : vals.map((v, i) => i ? par(v) : num(v)).join(' + ')} = <b>${num(best)}</b></div><p>It is correct because every path has exactly one highest node, and <code>best</code> was offered the best path bending at each node in turn.</p>`,
    });
    return r.finish();
  }

  const idea = best => `A path may start and end at any node and must not reuse a node; find the largest sum of values along one. Checking all pairs of end points is quadratic or worse. Every path has a single highest node, so each node returns the best sum going down from it on one side, and while it holds both sides it tries itself as the bend and updates ${best}.`;

  AlgoLab.register({
    id: 'binary-tree-maximum-path-sum',
    category: 'Trees',
    title: 'Binary Tree Maximum Path Sum',
    subtitle: 'Return the best downward gain, track the best bend',
    goal: 'Find the chain of connected nodes whose values add up to the largest total.',
    complexity: 'O(n) time · O(h) space',
    idea: both(idea('a global best'), idea('one shared best')),
    insight: `left, right = max(gain(child), 0)          <span class="k">negative side dropped</span>
best = max(best, node.val + left + right)  <span class="k">path bending at node</span>
return node.val + max(left, right)         <span class="k">one side goes up</span>`,
    code: { lang: 'Java', lines: CODE },
    inputs: [],
    presets: [
      { label: 'best path skips the root', values: { tree: [-10, 9, 20, null, null, 15, 7] } },
      { label: 'negative sides clipped', values: { tree: [5, 4, 8, -6, 2, null, -3] } },
      { label: 'three nodes', values: { tree: [1, 2, 3] } },
      { label: 'all negative', values: { tree: [-3, -2, -5] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the node being tried as the bend' },
      { tone: 'match', label: 'accepted: (at the end) the path with the largest sum' },
      { tone: 'path', label: 'kept aside: a node whose call is waiting for its children' },
      { tone: 'done', label: 'finished: gain reported upward' },
      { label: 'text under a node = its best downward gain (before any clipping by its parent)' },
    ],
    answerHint: 'The sum appears when the root has reported',
    openAt: 6,
    build,
  });
})();
