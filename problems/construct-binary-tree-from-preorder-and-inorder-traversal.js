/* Rebuild a binary tree from its preorder and inorder listings: preorder names the root, inorder splits left from right. */
(function () {
  const { recorder, both } = AlgoLab;

  const CODE = [
    '// TreeNode has int val, TreeNode left, TreeNode right',
    'static int pre = 0;   // next unused position in preorder',
    'static Map<Integer, Integer> at = new HashMap<>();',
    '',
    'static TreeNode buildTree(int[] preorder, int[] inorder) {',
    '    for (int i = 0; i < inorder.length; i++)',
    '        at.put(inorder[i], i);',
    '    return build(preorder, 0, inorder.length - 1);',
    '}',
    '',
    '// builds the subtree whose values are inorder[lo..hi]',
    'static TreeNode build(int[] preorder, int lo, int hi) {',
    '    if (lo > hi) return null;',
    '    TreeNode root = new TreeNode(preorder[pre++]);',
    '    int mid = at.get(root.val);',
    '    root.left = build(preorder, lo, mid - 1);',
    '    root.right = build(preorder, mid + 1, hi);',
    '    return root;',
    '}',
  ];
  const LN = s => CODE.findIndex(l => l.includes(s)) + 1;
  const fmt = a => '[' + a.join(', ') + ']';

  function build({ preorder, inorder }, L) {
    const NIL = L('null', 'None');
    const n = preorder.length;
    if (!n || inorder.length !== n) throw new Error('preorder and inorder need the same number of values, at least one.');
    if (new Set(preorder).size !== n) throw new Error('The values must all be different.');
    const at = new Map(inorder.map((v, i) => [v, i]));
    if (at.size !== n || preorder.some(v => !at.has(v))) throw new Error('preorder and inorder must hold the same values.');

    const r = recorder(['Build']);
    const nodes = [], marks = {}, edgeMarks = {};
    let pre = 0, lo = null, hi = null, mid = null, hot = [];

    const views = () => {
      const tone = Object.fromEntries(nodes.map(nd => [nd.val, marks[nd.id]]));
      const cells = arr => Object.fromEntries(arr.map((v, i) => [i, tone[v]]).filter(e => e[1]));
      return [
        { type: 'array', label: 'preorder (root first, then its left part, then its right part)', items: preorder, marks: cells(preorder), pointers: { pre } },
        { type: 'array', label: 'inorder (left part, then root, then right part); the band is the slice lo..hi', items: inorder, marks: cells(inorder),
          pointers: { mid }, window: lo != null && lo <= hi ? [lo, hi] : undefined },
        { type: 'vars', items: { lo: lo ?? '–', hi: hi ?? '–', mid: mid ?? '–', pre }, hot },
        { type: 'tree', label: 'tree built so far', root: nodes.length ? 0 : null, nodes, marks, edgeMarks, emptyText: '(nothing built yet)' },
      ];
    };

    r.step({
      lines: [LN('static TreeNode buildTree')], views: views(),
      html: `<p>Goal: a tree of ${n} node${n > 1 ? 's' : ''} was written down in two orders, <code>preorder</code> = ${fmt(preorder)} and <code>inorder</code> = ${fmt(inorder)}. Rebuild the tree from these two lists.</p><p>Plan: preorder lists a node before everything below it, so its first unused value is always the next root. Inorder lists a node between its left side and its right side, so finding that root there splits the values into "left of it" and "right of it". Repeat on each side.</p><p>Searching inorder for every root by walking along it would be slow, so a lookup table remembers where each value sits.</p>`,
    });
    r.step({
      lines: [LN('static TreeNode buildTree')], views: views(),
      html: `<p>Reading the picture: the two rows are the inputs, with positions (indices) counted from 0. <code>pre</code> is a pointer, a marker on the next unused value of <code>preorder</code>. The shaded band on <code>inorder</code> will show the slice <code>lo..hi</code>, the values that belong to the subtree being built, and <code>mid</code> marks where its root sits. The <b>tree</b> at the bottom grows one node per step; a new node is drawn under its parent at once, although the code links it when the call returns.</p>`,
    });
    lo = 0; hi = n - 1;
    r.step({
      lines: [LN('at.put'), LN('return build(preorder, 0')], views: views(),
      html: `<p>First, fill <code>at</code>, ${L('a hash map', 'a dictionary (a <code>dict</code>, Python\'s hash map)')}: a table that gives back the stored index for a value in one step, without searching. It maps each value to its index in <code>inorder</code>, which is simply the small number printed under each inorder cell.</p><div class="calc">${inorder.map((v, i) => `at[${v}] = ${i}`).join(', ')}</div><p>Then ask for the subtree of the whole slice, <code>lo = 0</code> to <code>hi = ${n - 1}</code>.</p>`,
    });

    let saidRecursion = false, leavesShown = 0;
    const slice = (a, b) => a > b ? 'nothing' : fmt(inorder.slice(a, b + 1));

    function make(a, b, parent, side) {
      const id = nodes.length, val = preorder[pre];
      const nd = { id, label: String(val), val };
      nodes.push(nd);
      const wasWaiting = parent != null && marks[parent] === 'path';
      if (parent != null) { nodes[parent][side] = id; marks[parent] = 'path'; edgeMarks[parent + '>' + id] = 'cur'; }
      marks[id] = 'cur';
      const took = pre;
      pre++;
      const m = at.get(val);
      if (m < a || m > b) throw new Error('These two lists do not describe the same tree.');
      lo = a; hi = b; mid = m; hot = ['mid', 'pre'];
      const leaf = a === b;
      const where = parent == null ? `The whole slice is ${slice(a, b)}.`
        : `Now the ${side} side of ${nodes[parent].val}: the slice ${slice(a, b)}, <code>lo = ${a}</code>, <code>hi = ${b}</code>. Node ${nodes[parent].val} ${wasWaiting ? 'stays' : 'turns'} purple: its call is waiting for this one.`;
      let rec = '';
      if (!leaf && !saidRecursion) {
        saidRecursion = true;
        rec = `<p>Each part is built by <code>build</code> calling itself on a smaller slice. This is recursion: the ${L('method', 'function')} calls itself and, when that call is finished, comes back to this exact line.</p>`;
      }
      r.step({
        lines: [LN('new TreeNode(preorder[pre++])'), LN('int mid')], views: views(),
        html: `<p>${where} The next unused preorder value is <code>preorder[${took}]</code> = <b>${val}</b>, so ${val} is the root of this slice, and <code>pre</code> moves on to ${pre}.</p><div class="calc">mid = at[${val}] = <b>${m}</b> → left part ${slice(a, m - 1)}, right part ${slice(m + 1, b)}</div>${leaf ? `<p>The slice held only ${val}, so there is nothing on either side of it.</p>` : `<p>In inorder, everything before index ${m} inside the band lies to the left of ${val}, and everything after it lies to the right.</p>`}${rec}`,
      });

      if (m - 1 >= a) make(a, m - 1, id, 'left');
      if (b >= m + 1) make(m + 1, b, id, 'right');

      marks[id] = 'match';
      if (parent != null) edgeMarks[parent + '>' + id] = 'match';
      lo = a; hi = b; mid = m; hot = [];
      const part = (x, y, sd) => x > y ? `its ${sd} slice is empty (<code>lo &gt; hi</code>), so the ${sd} child is ${NIL}` : `its ${sd} slice ${slice(x, y)} came back as the subtree under ${nodes[nd[sd]].val}`;
      const quiet = leaf && leavesShown >= 2;
      if (leaf) leavesShown++;
      r.step({
        lines: leaf ? [LN('if (lo > hi)'), LN('return root')] : [LN('root.left ='), LN('root.right ='), LN('return root')], views: views(),
        routine: quiet, recap: `node ${val} had two empty sides and was returned as a finished leaf`,
        html: leaf
          ? `<p>Back at node <b>${val}</b>, slice ${slice(a, b)}. Both sides are empty slices, where <code>lo &gt; hi</code>. That is the base case, the smallest input, answered at once without another call: it returns ${NIL}, meaning "no child". <span class="eq">Node ${val} is finished</span>${parent != null ? ` and is returned to ${nodes[parent].val} as its ${side} child` : ''}.</p>`
          : `<p>Back at node <b>${val}</b>, slice ${slice(a, b)}: ${part(a, m - 1, 'left')}, and ${part(m + 1, b, 'right')}. <span class="eq">The subtree under ${val} is finished</span>${parent != null ? ` and is returned to ${nodes[parent].val} as its ${side} child` : ''}.</p>`,
      });
      return id;
    }

    make(0, n - 1, null, null);

    /* answer as a level-order list with nulls, the usual way a tree is printed */
    const out = [], q = [0];
    while (q.length) {
      const id = q.shift();
      if (id == null) { out.push(NIL); continue; }
      out.push(nodes[id].val); q.push(nodes[id].left ?? null, nodes[id].right ?? null);
    }
    while (out[out.length - 1] === NIL) out.pop();
    lo = null; hi = null; mid = null; hot = [];
    r.step({
      lines: [LN('return build(preorder, 0')], views: views(), done: true, answer: { label: 'Tree, level by level', text: '[' + out.join(', ') + ']' },
      html: `<p><span class="eq">All ${n} preorder value${n > 1 ? 's are' : ' is'} used and the tree is complete.</span> It is correct because preorder always names the root of the current slice first, and inorder then shows exactly which values go left of that root and which go right.</p>`,
    });
    return r.finish();
  }

  const idea = table => `Given the preorder and inorder listings of a binary tree with distinct values, rebuild the tree. The first preorder value is the root. Finding it in inorder shows which values belong to its left side and which to its right side, and the same step repeats on each side. Searching inorder by hand for each root would take n steps every time, so ${table} stores every value's inorder index up front.`;
  const insight = (take, note) => `root        = ${take}        <span class="k">${note}</span>
mid         = at[root]               <span class="k">its index in inorder</span>
left side   = inorder[lo .. mid-1]   <span class="k">built first</span>
right side  = inorder[mid+1 .. hi]`;

  AlgoLab.register({
    id: 'construct-binary-tree-from-preorder-and-inorder-traversal',
    category: 'Trees',
    title: 'Construct Binary Tree From Preorder And Inorder Traversal',
    subtitle: 'Preorder names the root, inorder splits left from right',
    goal: 'Rebuild a tree from two lists of its values written in two different visiting orders.',
    complexity: 'O(n) time · O(n) space',
    idea: both(idea('a hash map'), idea('a dictionary (Python\'s hash map)')),
    insight: both(insight('preorder[pre++]', 'next unused value'), insight('preorder[pre]  ', 'next unused value, then pre += 1')),
    code: { lang: 'Java', lines: CODE },
    inputs: [],
    presets: [
      { label: 'classic', values: { preorder: [3, 9, 20, 15, 7], inorder: [9, 3, 15, 20, 7] } },
      { label: 'seven nodes', values: { preorder: [8, 3, 1, 6, 10, 9, 14], inorder: [1, 3, 6, 8, 9, 10, 14] } },
      { label: 'leans left', values: { preorder: [4, 3, 2, 1], inorder: [1, 2, 3, 4] } },
      { label: 'single node', values: { preorder: [5], inorder: [5] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the root just taken from preorder' },
      { tone: 'match', label: 'accepted: subtree finished and returned' },
      { tone: 'path', label: 'kept aside: a node whose call is waiting for a side to be built' },
      { label: 'shaded band = the inorder slice lo..hi being built' },
    ],
    answerHint: 'The finished tree appears when the last call returns',
    openAt: 4,
    build,
  });
})();
