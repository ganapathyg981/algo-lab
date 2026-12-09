/* Insert into a BST: walk down by comparing, put the new node in the first empty spot, relink on the way back. */
(function () {
  const { recorder, both } = AlgoLab;

  const CODE = [
    '// TreeNode has int val, TreeNode left, TreeNode right',
    'static TreeNode insertIntoBST(TreeNode root, int val) {',
    '    if (root == null) return new TreeNode(val);',
    '    if (val < root.val) {',
    '        root.left = insertIntoBST(root.left, val);',
    '    } else {',
    '        root.right = insertIntoBST(root.right, val);',
    '    }',
    '    return root;',
    '}',
  ];
  const ln = s => CODE.findIndex(l => l.includes(s)) + 1;

  /* Level-order array with nulls (children of a null are not listed) -> view nodes. An empty array is an empty tree. */
  function toNodes(arr) {
    if (!Array.isArray(arr)) throw new Error('The tree must be a list of values.');
    if (!arr.length || arr[0] == null) return [];
    const nodes = [{ id: 0, label: String(arr[0]), val: arr[0] }];
    const q = [nodes[0]];
    let i = 1;
    while (q.length && i < arr.length) {
      const p = q.shift();
      for (const side of ['left', 'right']) {
        if (i >= arr.length) break;
        const v = arr[i++];
        if (v == null) continue;
        const n = { id: nodes.length, label: String(v), val: v };
        nodes.push(n); p[side] = n.id; q.push(n);
      }
    }
    return nodes;
  }

  function build({ tree, val }, L) {
    const NIL = L('null', 'None');
    const nodes = toNodes(tree);
    if (nodes.some(n => n.val === val)) throw new Error(`${val} is already in the tree. Pick a value that is not there yet.`);
    const r = recorder(['Walk down', 'Link back up']);
    const marks = {}, edgeMarks = {};
    let root = nodes.length ? 0 : null, at = '–', hot = [];
    let saidRec = false, sameLinks = 0, placed = null;

    const views = () => [
      { type: 'tree', label: 'tree', root, nodes, marks, edgeMarks, emptyText: `(empty tree: root is ${NIL})` },
      { type: 'vars', items: { val, root: at }, hot },
    ];

    r.step({
      phase: 0, lines: [ln('static TreeNode')], views: views(),
      html: nodes.length
        ? `<p>Goal: add the value <b>${val}</b> to this binary search tree (BST) and keep it a BST. In a BST every node has only smaller values below it on the left and only larger values below it on the right.</p><p>Plan: start at the top node <b>${nodes[0].val}</b> (the root) and compare. Smaller goes left, larger goes right, until the walk reaches an empty spot. That spot is the only place where ${val} fits, so no other part of the tree has to be looked at or moved.</p>`
        : `<p>Goal: add the value <b>${val}</b> to a binary search tree (BST), a tree where every node has only smaller values below it on the left and only larger values below it on the right. This tree is empty.</p><p>Plan: normally the walk compares and goes left or right until it reaches an empty spot. Here the very first spot, the top of the tree (the root), is already empty.</p>`,
    });
    r.step({
      lines: [ln('static TreeNode')], views: views(),
      html: `<p>Reading the picture: the <b>tree</b> is the input${nodes.length ? '' : ', and it has no nodes yet'}. The chips show <code>val</code>, the value to insert, and <code>root</code>, the node the code is standing on right now. In the code, <code>root</code> means "the top of the part of the tree this call was given", so it changes as the walk goes down. A blue node is the one being compared, and a purple node has asked a question further down and is waiting for the answer.</p>`,
    });

    function ins(id, parent, side) {
      if (id == null) {
        const n = { id: nodes.length, label: String(val), val };
        nodes.push(n);
        if (parent != null) { nodes[parent][side] = n.id; edgeMarks[parent + '>' + n.id] = 'cur'; } else root = n.id;
        marks[n.id] = 'match'; at = NIL; hot = ['root']; placed = { parent, side };
        r.step({
          lines: [ln('root == null')], views: views(),
          html: parent != null
            ? `<p>${nodes[parent].val} has no ${side} child, so this call was given <code>${NIL}</code>, which means "nothing here". This is the <b>base case</b>: the situation simple enough to answer without calling again. The answer is a brand-new node holding <b>${val}</b>.</p><p>The new node is drawn where it will live. Its line stays blue because ${nodes[parent].val} has not stored it yet. That happens when this call returns.</p>`
            : `<p>The tree is empty, so <code>root</code> is <code>${NIL}</code>, which means "nothing here". The code makes a brand-new node holding <b>${val}</b> and returns it. No comparison was needed.</p>`,
        });
        return n.id;
      }
      const n = nodes[id], goLeft = val < n.val, sd = goLeft ? 'left' : 'right', child = n[sd];
      marks[id] = 'cur'; at = n.val; hot = ['root'];
      const rec = saidRec ? '' : `<p>The code now calls <code>${L('insertIntoBST', 'insert_into_bst')}</code> again, this time on the ${sd} child. That is <b>recursion</b>: the ${L('method', 'function')} calls itself on a smaller piece and comes back here when that call finishes. Until then this call waits, and its node turns purple.</p>`;
      saidRec = true;
      r.step({
        phase: 0, lines: goLeft ? [ln('val < root.val'), ln('root.left =')] : [ln('val < root.val'), ln('} else {'), ln('root.right =')], views: views(),
        html: `<p>Compare ${val} with node <b>${n.val}</b>.</p><div class="calc">${val} ${goLeft ? '&lt;' : '&gt;'} ${n.val} → go ${sd}</div><p>${goLeft ? `Everything on the left of ${n.val} must be smaller than ${n.val}, and ${val} is smaller` : `Everything on the right of ${n.val} must be larger than ${n.val}, and ${val} is larger`}, so ${val} belongs ${child != null ? `somewhere in the ${sd} part, which starts at ${nodes[child].val}` : `on the ${sd} of ${n.val}, where there is no node yet`}.</p>${rec}`,
      });
      marks[id] = 'path';
      if (child != null) edgeMarks[id + '>' + child] = 'cur';
      const res = ins(child, id, sd);
      n[sd] = res;
      edgeMarks[id + '>' + res] = 'match'; marks[id] = 'done'; at = n.val; hot = ['root'];
      const isNew = child == null;
      const quiet = !isNew && ++sameLinks > 2;
      r.step({
        phase: 1, lines: [goLeft ? ln('root.left =') : ln('root.right ='), ln('return root')], views: views(),
        routine: quiet, recap: `${n.val} kept its ${sd} child ${nodes[res].val} and returned itself`,
        html: isNew
          ? `<p>Back in the call at <b>${n.val}</b>, which was waiting. It stores what came back: its ${sd} child is now the new node ${val}. <span class="eq">The line turns green: ${val} is part of the tree.</span></p><p>Then <code>return root</code> hands ${n.val} itself back to whoever called it.</p>`
          : `<p>Back in the call at <b>${n.val}</b>, which was waiting. What came back is node ${nodes[res].val}, the ${sd} child it already had, so storing it changes nothing. ${n.val} returns itself in the same way.</p>`,
      });
      return id;
    }

    root = ins(root, null, null);
    at = nodes[root].val; hot = [];
    const where = placed.parent == null ? 'the root' : `the ${placed.side} child of ${nodes[placed.parent].val}`;
    r.step({
      lines: [ln('return root')], views: views(), done: true, answer: { label: 'Inserted', text: `${val} as ${where}` },
      html: `<p><span class="eq">${val} is now ${where}.</span> ${placed.parent == null ? 'A tree with one node has nothing that could break the rule.' : `It is correct because every comparison sent ${val} to the only side the BST rule allows, so each node above it still has smaller values on its left and larger ones on its right.`} ${nodes.length > 1 ? `Only the ${nodes.length - 1 === 1 ? 'one node' : 'nodes'} on the way down ${nodes.length - 1 === 1 ? 'was' : 'were'} compared.` : ''}</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'insert-into-a-binary-search-tree',
    category: 'Trees',
    title: 'Insert into a Binary Search Tree',
    subtitle: 'Compare, go left or right, fill the first empty spot',
    goal: 'Add a new number to a sorted tree so that smaller values stay on the left and larger values stay on the right.',
    complexity: 'O(h) time · O(h) space, h = height of the tree',
    idea: 'Add a value to a binary search tree and keep it valid. Rebuilding the tree from all its values would touch every node. The ordering rule already says where the value belongs: compare with a node, go left if smaller and right if larger, and the first empty spot on that walk is the place.',
    insight: both(`val &lt; root.val  <span class="k">→ belongs in the left subtree</span>
val &gt; root.val  <span class="k">→ belongs in the right subtree</span>
root == null    <span class="k">→ empty spot: the new node goes here</span>`, `val &lt; root.val  <span class="k">→ belongs in the left subtree</span>
val &gt; root.val  <span class="k">→ belongs in the right subtree</span>
root is None    <span class="k">→ empty spot: the new node goes here</span>`),
    code: { lang: 'Java', lines: CODE },
    inputs: [
      { id: 'val', label: 'val (not already in the tree)', type: 'int', lo: -99, hi: 99, value: 5 },
    ],
    presets: [
      { label: 'typical', values: { tree: [4, 2, 7, 1, 3], val: 5 } },
      { label: 'deeper tree', values: { tree: [40, 20, 60, 10, 30, 50, 70], val: 25 } },
      { label: 'larger than all', values: { tree: [8, 3, 10, 1, 6, null, 14], val: 20 } },
      { label: 'empty tree', values: { tree: [], val: 5 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: node being compared with val (a blue line leads to where the walk goes next)' },
      { tone: 'match', label: 'accepted: the new node, and the link that attaches it' },
      { tone: 'path', label: 'kept aside: a call waiting for the call below it' },
      { tone: 'done', label: 'finished: this call has returned' },
    ],
    answerHint: 'The new node\'s place appears when the walk ends',
    openAt: 3,
    build,
  });
})();
