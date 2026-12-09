/* Kth smallest in a BST: in-order walk (left, node, right) with a counter; stop at count == k. */
(function () {
  const { recorder, both } = AlgoLab;

  const CODE = [
    '// TreeNode has int val, TreeNode left, TreeNode right',
    'static int count = 0, answer = -1;',
    '',
    'static int kthSmallest(TreeNode root, int k) {',
    '    count = 0;',
    '    inorder(root, k);',
    '    return answer;',
    '}',
    '',
    'static void inorder(TreeNode node, int k) {',
    '    if (node == null) return;',
    '    inorder(node.left, k);',
    '    if (count == k) return;',
    '    count++;',
    '    if (count == k) { answer = node.val; return; }',
    '    inorder(node.right, k);',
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

  const ord = n => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');

  function build({ tree, k }, L) {
    const nodes = toNodes(tree);
    if (k > nodes.length) throw new Error(`k must be at most ${nodes.length}, the number of nodes in this tree.`);
    const r = recorder(['Walk in order']);
    const marks = {}, notes = {}, edgeMarks = {};
    let count = 0, answer = null, cur = '–', hot = [];
    let saidRec = false, saidNull = false, lefts = 0;
    const order = [];   /* values counted so far, in order */

    const views = () => [
      { type: 'tree', label: 'tree, with #1, #2, ... under each node once it is counted', root: 0, nodes, marks, notes, edgeMarks },
      { type: 'vars', items: { k, count, node: cur }, hot },
    ];

    r.step({
      lines: [ln('static int kthSmallest'), ln('count = 0')], views: views(),
      html: `<p>Goal: find the <b>${ord(k)} smallest</b> value in this binary search tree (BST), a tree where every node has only smaller values below it on the left and only larger values below it on the right.</p><p>Plan: copying all ${nodes.length} values into a list and sorting it would work, but the tree is already sorted in a hidden way. Visiting "everything on the left, then the node, then everything on the right" at every node meets the values from smallest to largest. This is called an <b>in-order</b> walk. Count the nodes as they are met and stop at number ${k}.</p>`,
    });
    r.step({
      lines: [ln('static int kthSmallest'), ln('count = 0')], views: views(),
      html: `<p>Reading the picture: the <b>tree</b> is the input. When a node is counted, its place in sorted order appears under it as <code>#1</code>, <code>#2</code> and so on. A node turns grey when its call has finished. The chips show <code>k</code>, <code>count</code> (how many nodes have been counted) and <code>node</code> (the node the code is standing on). A blue node is being worked on, and a purple node is waiting for the part of the tree below it to finish.</p>`,
    });

    /* returns true once the answer is found */
    function inorder(id) {
      const n = nodes[id];
      const p = n.parent != null ? nodes[n.parent] : null;
      cur = n.val; hot = ['node'];
      marks[id] = 'cur';
      if (n.left != null) {
        const rec = saidRec ? '' : `<p>So <code>inorder</code> calls itself on the left child before doing anything else here. That is <b>recursion</b>: the ${L('method', 'function')} calls itself on a smaller piece and comes back here when that call finishes. Until then ${n.val} waits, and its node turns purple.</p>`;
        saidRec = true;
        r.step({
          lines: [ln('static void inorder'), ln('inorder(node.left')], views: views(), routine: ++lefts > 3,
          recap: `${n.val} waits while its left part, starting at ${nodes[n.left].val}, is counted first`,
          html: `<p>${p ? `Now at node <b>${n.val}</b>, the ${n.side} child of ${p.val}.` : `Start at the root, node <b>${n.val}</b>.`} It cannot be counted yet: it has a left child, ${nodes[n.left].val}, and everything on the left is smaller than ${n.val}, so all of that must be counted first.</p>${rec}`,
        });
        marks[id] = 'path'; edgeMarks[id + '>' + n.left] = 'cur';
        const found = inorder(n.left);
        edgeMarks[id + '>' + n.left] = undefined;
        if (found) { marks[id] = 'done'; return true; }
      }
      count++; order.push(n.val);
      notes[id] = '#' + count;
      cur = n.val; hot = ['count', 'node'];
      const nullNote = n.left == null && !saidNull ? ` (The call on the missing left child gets <code>${L('null', 'None')}</code>, "nothing here". That is the <b>base case</b>, the call simple enough to answer straight away: it just returns.)` : '';
      if (n.left == null) saidNull = true;
      const before = n.left != null
        ? `Back at <b>${n.val}</b>: its whole left part is counted, so ${n.val} is the next value in sorted order.`
        : `${p ? `Now at node <b>${n.val}</b>, the ${n.side} child of ${p.val}.` : `Start at the root, node <b>${n.val}</b>.`} It has no left child, so nothing smaller is left uncounted and ${n.val} is the next value in sorted order.${nullNote}`;
      if (count === k) {
        answer = n.val; marks[id] = 'match';
        r.step({
          lines: [ln('count++'), ln('answer = node.val')], views: views(), answer: { label: `${ord(k)} smallest`, text: n.val },
          html: `<p>${before}</p><div class="calc">count = ${count - 1} + 1 = <b>${count}</b>, and ${count} == k → <span class="eq">answer = ${n.val}</span></div><p>The code returns at once and does not look at ${n.val}'s right side.</p>`,
        });
        return true;
      }
      marks[id] = n.right != null ? 'path' : 'done';
      r.step({
        lines: [ln('count++'), ln('if (count == k) {'), ln('inorder(node.right')], views: views(),
        html: `<p>${before}</p><div class="calc">count = ${count - 1} + 1 = <b>${count}</b>, and ${count} ≠ k = ${k} → keep going</div><p>${n.right != null
          ? `The values just after ${n.val} are on its right, so the walk continues into the right child, ${nodes[n.right].val}. ${n.val} waits again (purple) until that part is done.`
          : `${n.val} has no right child, so this call is finished (grey) and the walk goes back up to the nearest waiting node.`}</p>`,
      });
      if (n.right != null) {
        edgeMarks[id + '>' + n.right] = 'cur';
        const found = inorder(n.right);
        edgeMarks[id + '>' + n.right] = undefined;
        marks[id] = 'done';
        if (found) return true;
      }
      marks[id] = 'done';
      return false;
    }

    inorder(0);
    hot = [];
    r.step({
      lines: [ln('if (count == k) return;'), ln('return answer')], views: views(), done: true, answer: { label: `${ord(k)} smallest`, text: answer },
      html: `<p><span class="eq">The ${ord(k)} smallest value is ${answer}.</span> ${nodes.length > 1 ? 'Every call that was still waiting returns without counting anything more (grey). ' : ''}${nodes.length > count ? `The ${nodes.length - count} larger value${nodes.length - count > 1 ? 's are' : ' is'} never counted.` : nodes.length > 1 ? 'Here k is the size of the tree, so every node had to be counted.' : ''}</p><div class="calc">counted in order: ${order.join(', ')}</div><p>It is correct because an in-order walk of a BST meets the values from smallest to largest, so the node counted as number ${k} is the ${ord(k)} smallest.</p>`,
    });
    return r.finish();
  }

  const insight = inc => `inorder(node.left)   <span class="k">→ everything smaller comes first</span>
${inc}<span class="k">→ this node is the next value in sorted order</span>
count == k           <span class="k">→ answer found, stop</span>
inorder(node.right)  <span class="k">→ everything larger comes after</span>`;

  AlgoLab.register({
    id: 'kth-smallest-element-in-a-bst',
    category: 'Trees',
    title: 'Kth Smallest Element In a Bst',
    subtitle: 'In-order walk with a counter, stop at k',
    goal: 'Find the k-th smallest number stored in a sorted tree.',
    complexity: 'O(h + k) time · O(h) space, h = height of the tree',
    idea: 'Find the k-th smallest value in a binary search tree. Collecting every value and sorting ignores that the tree is already ordered. Visiting left subtree, then the node, then the right subtree (in-order) meets the values from smallest to largest, so count nodes as they are met and stop at the k-th.',
    insight: both(insight('count++              '), insight('count += 1           ')),
    code: { lang: 'Java', lines: CODE },
    inputs: [
      { id: 'k', label: 'k (1 = smallest)', type: 'int', lo: 1, hi: 12, value: 3 },
    ],
    presets: [
      { label: 'classic, k = 3', values: { tree: [5, 3, 6, 2, 4, null, null, 1], k: 3 } },
      { label: 'k = 1 (smallest)', values: { tree: [3, 1, 4, null, 2], k: 1 } },
      { label: 'k = n (largest)', values: { tree: [8, 3, 10, 1, 6, null, 14], k: 6 } },
      { label: 'single node', values: { tree: [7], k: 1 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: node the code is standing on (a blue line leads to the part being counted)' },
      { tone: 'match', label: 'answer: the k-th node counted' },
      { tone: 'path', label: 'kept aside: a call waiting for the part below it' },
      { tone: 'done', label: 'finished: its call has returned (a # under it means it was counted)' },
      { label: 'text under a node = its place in sorted order' },
    ],
    answerHint: 'The answer appears when count reaches k',
    openAt: 5,
    build,
  });
})();
