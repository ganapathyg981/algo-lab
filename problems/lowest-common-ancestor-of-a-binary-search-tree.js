/* Lowest common ancestor in a BST: walk down from the root until p and q stop being on the same side. */
(function () {
  const { recorder, both } = AlgoLab;

  const CODE = [
    '// a BST: smaller values on the left, larger values on the right',
    'static TreeNode lowestCommonAncestor(TreeNode root,',
    '                                     TreeNode p, TreeNode q) {',
    '    TreeNode cur = root;',
    '    while (cur != null) {',
    '        if (p.val < cur.val && q.val < cur.val) {',
    '            cur = cur.left;',
    '        } else if (p.val > cur.val && q.val > cur.val) {',
    '            cur = cur.right;',
    '        } else {',
    '            return cur;',
    '        }',
    '    }',
    '    return null;',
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

  function build({ tree, p, q }, L) {
    const nodes = toNodes(tree);
    const pid = nodes.findIndex(n => n.val === p), qid = nodes.findIndex(n => n.val === q);
    if (pid < 0 || qid < 0) throw new Error('p and q must both be values in the tree.');
    if (pid === qid) throw new Error('p and q must be two different nodes.');
    const r = recorder(['Walk down']);
    const base = {}, edgeMarks = {};
    const notes = { [pid]: 'p', [qid]: 'q' };
    let c = 0, moved = [];

    const views = final => [
      { type: 'tree', label: 'BST, with p and q labelled', root: 0, nodes,
        marks: final ? { ...base, [pid]: 'read', [qid]: 'read', [c]: 'match' } : { ...base, [pid]: 'read', [qid]: 'read', [c]: 'cur' }, notes, edgeMarks },
      { type: 'vars', items: { p, q, cur: nodes[c].val }, hot: moved },
    ];
    const dimAll = id => { if (id == null) return; base[id] = 'dim'; dimAll(nodes[id].left); dimAll(nodes[id].right); };

    r.step({
      lines: [ln('static TreeNode lowestCommonAncestor'), ln('TreeNode cur = root')], views: views(),
      html: `<p>Goal: find the lowest common ancestor of <b>p = ${p}</b> and <b>q = ${q}</b> in this ${nodes.length}-node tree: the deepest node that has both of them below it, where a node also counts as being below itself.</p><p>Plan: in an ordinary tree you would have to search whole subtrees to learn where p and q are. This tree is a binary search tree (BST): at every node, all smaller values are on its left and all larger values are on its right. So two comparisons at a node tell which way both targets lie. Walk down from the top while both lie on the same side, and stop at the first node where they do not.</p>`,
    });
    r.step({
      lines: [ln('static TreeNode lowestCommonAncestor'), ln('TreeNode cur = root')], views: views(),
      html: `<p>Reading the picture: the <b>tree</b> is the input, and the letters <code>p</code> and <code>q</code> under two nodes mark the targets, shown in amber because every step compares their values. <code>cur</code> (blue) is the node the walk is standing on, and it starts at the top node ${nodes[0].val}, the root. Grey nodes have been passed and faded parts have been ruled out. The chips show <code>p</code>, <code>q</code> and <code>cur</code> as values.</p>`,
    });

    let saidWhy = false;
    while (true) {
      const n = nodes[c];
      const side = p < n.val && q < n.val ? 'left' : p > n.val && q > n.val ? 'right' : null;
      if (!side) break;
      const op = side === 'left' ? '&lt;' : '&gt;', word = side === 'left' ? 'smaller' : 'larger';
      moved = [];
      r.step({
        lines: side === 'left' ? [ln('while'), ln('p.val < cur.val')] : [ln('while'), ln('p.val < cur.val'), ln('p.val > cur.val')], views: views(),
        html: `<p>Compare both targets with <code>cur</code> = ${n.val}.</p><div class="calc">p = ${p} ${op} ${n.val} and q = ${q} ${op} ${n.val}</div><p>Both are ${word} than ${n.val}. In a BST every ${word} value lives in the ${side} subtree, so p and q are both down there, and so is the lowest node that sits above them both.</p>`,
      });
      const next = n[side];
      if (next == null) throw new Error('This tree is not a valid BST for these targets.');
      base[c] = 'done';
      dimAll(n[side === 'left' ? 'right' : 'left']);
      edgeMarks[c + '>' + next] = 'done';
      const from = n.val;
      c = next; moved = ['cur'];
      const why = saidWhy ? '' : ` Node ${from} is a common ancestor, but not the lowest one, so it is passed (grey).`;
      saidWhy = true;
      r.step({
        lines: [ln(side === 'left' ? 'cur = cur.left' : 'cur = cur.right')], views: views(),
        html: `<p>Move <code>cur</code> to the ${side} child of ${from}: node <b>${nodes[c].val}</b>.${why} ${n[side === 'left' ? 'right' : 'left'] != null ? `The ${side === 'left' ? 'right' : 'left'} side of ${from} holds neither target, so it is ruled out (faded).` : ''}</p>`,
      });
    }

    const n = nodes[c];
    moved = [];
    const isSelf = c === pid || c === qid;
    const lo = Math.min(p, q), hi = Math.max(p, q);
    const self = c === pid ? 'p' : 'q', other = c === pid ? 'q' : 'p', otherVal = c === pid ? q : p;
    r.step({
      lines: [ln('while'), ln('p.val < cur.val'), ln('p.val > cur.val'), ln('} else {')], views: views(),
      html: isSelf
        ? `<p>Compare both targets with <code>cur</code> = ${n.val}.</p><div class="calc">${self} = ${n.val} is <code>cur</code> itself, so it is neither smaller nor larger than ${n.val}</div><p>${L('Neither <code>if</code> is true', 'Neither the <code>if</code> nor the <code>elif</code> is true')}, so the walk stops here. <code>cur</code> is ${self}, and ${other} = ${otherVal} lies below it. Going down either side would leave ${self} behind.</p>`
        : `<p>Compare both targets with <code>cur</code> = ${n.val}.</p><div class="calc">${lo} &lt; <b>${n.val}</b> &lt; ${hi}</div><p>One target is smaller than ${n.val} and the other is larger, so ${L('neither <code>if</code> is true', 'neither the <code>if</code> nor the <code>elif</code> is true')}: p and q go separate ways here, one into the left subtree and one into the right. Going down either side would leave one of them behind.</p>`,
    });
    r.step({
      lines: [ln('return cur')], views: views(true), done: true, answer: { label: 'Lowest common ancestor', text: n.val },
      html: `<p><span class="eq">The lowest common ancestor of ${p} and ${q} is ${n.val}.</span> ${c === 0 ? `The walk never had to move: the root itself is where it stops` : `Every node passed on the way down had both targets on one side, so each was a common ancestor with a lower one beneath it. Node ${n.val} is the first where that stops`}, ${isSelf ? `because it is ${self} itself with ${other} below it` : 'because the targets split to different sides'}, so no deeper node has both below it. The walk looks at one node per level and never searches a subtree.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'lowest-common-ancestor-of-a-binary-search-tree',
    category: 'Trees',
    title: 'Lowest Common Ancestor of a Binary Search Tree',
    subtitle: 'Walk down until p and q split',
    goal: 'Find the deepest node of a sorted tree that has two given nodes below it.',
    complexity: 'O(h) time · O(1) space, h = height of the tree',
    idea: 'The lowest common ancestor of p and q is the deepest node that has both below it (a node counts as below itself). In a plain tree you must search subtrees to find p and q. In a BST the values tell you where they are: if both are smaller go left, if both are larger go right, and the first node where neither is true is the answer.',
    insight: `p &lt; cur <span class="k">and</span> q &lt; cur   <span class="k">→ both on the left: go left</span>
p &gt; cur <span class="k">and</span> q &gt; cur   <span class="k">→ both on the right: go right</span>
<span class="k">otherwise they split here (or cur is p or q) → cur is the answer</span>`,
    code: { lang: 'Java', lines: CODE },
    inputs: [],
    presets: [
      { label: 'split deep down', values: { tree: [20, 10, 30, 5, 15, 25, 35, 3, 7, 12, 17], p: 12, q: 17 } },
      { label: 'split at the root', values: { tree: [6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], p: 2, q: 8 } },
      { label: 'p is the ancestor', values: { tree: [6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], p: 2, q: 4 } },
      { label: 'two nodes', values: { tree: [2, 1], p: 2, q: 1 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: cur, where the walk stands' },
      { tone: 'read', label: 'comparing: p and q, checked against cur' },
      { tone: 'match', label: 'answer: the lowest common ancestor' },
      { tone: 'done', label: 'finished: passed on the way down' },
      { tone: 'dim', label: 'ruled out: holds neither target' },
      { label: 'letter under a node = target p or q' },
    ],
    answerHint: 'The answer appears when p and q stop being on the same side',
    openAt: 3,
    build,
  });
})();
