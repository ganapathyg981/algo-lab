/* Delete leaves with a given value: children first (post-order), so a parent that becomes a leaf is caught too. */
(function () {
  const { recorder, both } = AlgoLab;

  const CODE = [
    '// TreeNode has int val, TreeNode left, TreeNode right',
    'static TreeNode removeLeafNodes(TreeNode root,',
    '                                int target) {',
    '    if (root == null) return null;',
    '    root.left = removeLeafNodes(root.left, target);',
    '    root.right = removeLeafNodes(root.right, target);',
    '    if (root.left == null && root.right == null',
    '            && root.val == target) {',
    '        return null;   // a leaf holding target: delete it',
    '    }',
    '    return root;',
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

  function levels(nodes, rootId, gone, nil) {
    if (rootId == null || gone.has(rootId)) return '[]';
    const out = [], q = [rootId];
    const kid = id => (id != null && !gone.has(id) ? id : null);
    while (q.length) {
      const id = q.shift();
      if (id == null) { out.push(nil); continue; }
      out.push(nodes[id].val); q.push(kid(nodes[id].left), kid(nodes[id].right));
    }
    while (out[out.length - 1] === nil) out.pop();
    return '[' + out.join(', ') + ']';
  }

  function build({ tree, target }, L) {
    const NIL = L('null', 'None'), MW = L('method', 'function');
    let nodes = toNodes(tree);
    const r = recorder(['Delete leaves']);
    const marks = {}, notes = {}, edgeMarks = {}, gone = new Set();
    let cur = null, hot = [], rootId = 0;

    const views = () => [
      { type: 'tree', label: 'tree (a faded node has been deleted)', root: rootId, nodes, marks, notes, edgeMarks, emptyText: '(empty tree: every node was deleted)' },
      { type: 'vars', items: { target, node: cur == null ? '–' : nodes[cur].val }, hot },
    ];

    const total = nodes.length;
    r.step({
      lines: [LN('static TreeNode removeLeafNodes')], views: views(),
      html: `<p>Goal: delete every leaf (a node with no children) whose value is <b>${target}</b> from this ${total}-node tree. If that turns a parent into a leaf that also holds ${target}, delete it too, and keep going.</p><p>Plan: one pass looking only at today's leaves would miss those parents, and repeating the pass until nothing changes is slow. Instead, finish both children of a node before deciding about the node itself, so by the time a node is checked it is already known whether it has become a leaf.</p>`,
    });
    r.step({
      lines: [LN('static TreeNode removeLeafNodes')], views: views(),
      html: `<p>Reading the picture: the <b>tree</b> is the input, with the top node <b>${nodes[0].val}</b> called the root. A node that gets deleted flashes red and then stays in the picture faded, so the shape does not jump; a faded node is no longer part of the tree. The chips show <code>target</code> and <code>node</code>, the node the code is at (named <code>root</code> in the code, because every call sees its own node as the root of a smaller tree).</p>`,
    });

    let saidRecursion = false, saidLeafKeep = false, saidLeafDel = false, saidCascade = false, saidKeepInner = false;
    const alive = id => id != null && !gone.has(id);

    function visit(id) {
      const n = nodes[id];
      const hadKids = n.left != null || n.right != null;
      cur = id; hot = ['node'];
      marks[id] = 'cur';
      if (n.parent != null) { marks[n.parent] = 'path'; edgeMarks[n.parent + '>' + id] = 'cur'; }
      const came = n.parent == null ? '' : `Go to the ${n.side} child of ${nodes[n.parent].val}. `;

      if (hadKids) {
        let rec = '';
        if (!saidRecursion) {
          saidRecursion = true;
          rec = `<p>The ${MW} does this by calling itself on each child. This is recursion: the ${MW} calls itself and, when that call is finished, comes back to this same line. A node whose call is waiting like this is drawn purple. Handling the children before the node itself is called post-order.</p>`;
        }
        r.step({
          lines: [LN('root.left = removeLeafNodes')], views: views(),
          html: `<p>${came}Node <b>${n.val}</b> has ${n.left != null && n.right != null ? 'children' : 'a child'}, so it cannot be judged yet: the ${n.left != null && n.right != null ? 'children are' : 'child is'} cleaned up first.</p>${rec}`,
        });
        if (n.left != null) visit(n.left);
        if (n.right != null) visit(n.right);
        cur = id; marks[id] = 'cur';
      }

      const isLeaf = !alive(n.left) && !alive(n.right);
      const del = isLeaf && n.val === target;
      const lost = ['left', 'right'].filter(s => n[s] != null && gone.has(n[s]));
      const kept = ['left', 'right'].filter(s => alive(n[s]));
      const back = hadKids ? `Back at node <b>${n.val}</b>. ` : `${came}Node <b>${n.val}</b> has no children, so it is a leaf. `;
      const childTalk = !hadKids ? ''
        : isLeaf ? `${lost.length === 2 ? 'Both of its children were' : 'Its only child was'} deleted, so <code>root.left</code> and <code>root.right</code> are both ${NIL} now: ${n.val} has become a leaf. `
        : `It still has ${kept.map(s => `its ${s} child ${nodes[n[s]].val}`).join(' and ')}${lost.length ? ` (the ${lost[0]} child was deleted)` : ''}, so it is not a leaf. `;

      if (del) {
        marks[id] = 'bad';
        if (n.parent != null) edgeMarks[n.parent + '>' + id] = 'bad';
        notes[id] = 'deleted';
        let extra = '';
        if (hadKids && !saidCascade) { saidCascade = true; extra = `<p>This is why the children go first. At the start ${n.val} was not a leaf, and a check made before its children were handled would have kept it.</p>`; }
        else if (!hadKids && !saidLeafDel) { saidLeafDel = true; extra = `<p>Returning ${NIL} is how a node gets deleted: ${n.parent != null ? `the parent ${nodes[n.parent].val} stores what comes back in its <code>${n.side}</code> link, so that link now points at nothing` : 'the caller receives no tree at all'}.</p>`; }
        r.step({
          lines: [LN('root.left == null && root.right == null'), LN('root.val == target'), LN('return null;   //')], views: views(),
          html: `<p>${back}${childTalk}</p><div class="calc">leaf ✓ and ${n.val} == target ${target} ✓ → <span class="no">return ${NIL}</span></div><p><span class="no">Node ${n.val} is deleted.</span></p>${extra}`,
        });
        gone.add(id);
        marks[id] = 'dim';
        if (n.parent != null) edgeMarks[n.parent + '>' + id] = 'dim';
        return;
      }

      marks[id] = 'match';
      if (n.parent != null) edgeMarks[n.parent + '>' + id] = 'match';
      let extra = '';
      if (isLeaf && !saidLeafKeep) { saidLeafKeep = true; extra = `<p>Returning the node itself means "keep me": the parent's link stays as it was.</p>`; }
      if (!isLeaf && !saidKeepInner) { saidKeepInner = true; extra = `<p>Only leaves are ever deleted. A node that still has a child stays${n.val === target ? `, even though its value is ${target}` : ''}.</p>`; }
      r.step({
        lines: [LN('root.left == null && root.right == null'), LN('root.val == target'), LN('return root;')], views: views(),
        html: `<p>${back}${childTalk}</p><div class="calc">${isLeaf ? `leaf ✓ but ${n.val} ≠ target ${target}` : `not a leaf${n.val === target ? ` (value ${n.val} == target does not matter)` : ''}`} → <span class="eq">return root</span></div><p><span class="eq">Node ${n.val} stays.</span></p>${extra}`,
      });
    }

    visit(0);

    const text = levels(nodes, 0, gone, NIL);
    const removed = gone.size;
    /* final picture: only what is left */
    if (gone.has(0)) rootId = null;
    nodes = nodes.filter(n => !gone.has(n.id)).map(n => ({ ...n, left: alive(n.left) ? n.left : undefined, right: alive(n.right) ? n.right : undefined }));
    Object.keys(notes).forEach(k => delete notes[k]);
    cur = null; hot = [];
    r.step({
      lines: [LN('static TreeNode removeLeafNodes')], views: [
        { type: 'tree', label: 'tree after deleting', root: rootId, nodes, marks, notes, edgeMarks, emptyText: '(empty tree: every node was deleted)' },
        { type: 'vars', items: { target, node: '–' }, hot },
      ], done: true, answer: { label: 'Tree left, level by level', text },
      html: `<p><span class="eq">${removed === 0 ? `No leaf held ${target}, so nothing was deleted.` : removed === total ? `All ${total} nodes were deleted, so the result is an empty tree.` : `${removed} node${removed > 1 ? 's were' : ' was'} deleted and ${total - removed} remain${total - removed > 1 ? '' : 's'}.`}</span> It is correct because each node was checked only after both of its children were settled, so every node that ended up as a leaf holding ${target} was seen as one.</p>`,
    });
    return r.finish();
  }

  const insight = nil => `root.left  = remove(root.left)    <span class="k">children first</span>
root.right = remove(root.right)
no children left <span class="k">and</span> val == target  <span class="k">→ return ${nil} (deleted)</span>
otherwise                           <span class="k">→ return root (kept)</span>`;

  AlgoLab.register({
    id: 'delete-leaves-with-a-given-value',
    category: 'Trees',
    title: 'Delete Leaves With a Given Value',
    subtitle: 'Post-order: clean up the children, then judge the node',
    goal: 'Remove every bottom node holding a given value, again and again, until no such bottom node is left.',
    complexity: 'O(n) time · O(h) space',
    idea: 'Delete all leaves with value <code>target</code>; a parent that becomes a leaf with that value must go too. Repeating a "delete current leaves" pass until nothing changes can take many passes. Visiting children before their parent (post-order) settles everything in one pass, because a node is judged only after its subtrees are final.',
    insight: both(insight('null'), insight('None')),
    code: { lang: 'Java', lines: CODE },
    inputs: [{ id: 'target', label: 'target', type: 'int', lo: -99, hi: 99, value: 2 }],
    presets: [
      { label: 'parent becomes a leaf', values: { tree: [1, 2, 3, 2, null, 2, 4], target: 2 } },
      { label: 'target also inside', values: { tree: [1, 3, 3, 3, 2], target: 3 } },
      { label: 'chain collapses', values: { tree: [1, 2, null, 2, null, 2], target: 2 } },
      { label: 'everything goes', values: { tree: [1, 1, 1], target: 1 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the node the code is at' },
      { tone: 'match', label: 'accepted: node stays in the tree' },
      { tone: 'bad', label: 'rejected: a leaf holding target, deleted in this step' },
      { tone: 'path', label: 'kept aside: a node whose call is waiting for its children' },
      { tone: 'dim', label: 'ruled out: deleted earlier, no longer in the tree' },
    ],
    answerHint: 'The remaining tree appears when the root has been judged',
    openAt: 5,
    build,
  });
})();
