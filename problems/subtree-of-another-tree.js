/* Subtree of another tree: try every node of the big tree as a starting point for a same-tree walk. */
(function () {
  const { recorder, both } = AlgoLab;

  const CODE = [
    '// TreeNode has int val, TreeNode left, TreeNode right',
    'static boolean isSubtree(TreeNode root, TreeNode subRoot) {',
    '    if (subRoot == null) return true;',
    '    if (root == null) return false;',
    '    if (sameTree(root, subRoot)) return true;',
    '    return isSubtree(root.left, subRoot)',
    '        || isSubtree(root.right, subRoot);',
    '}',
    '',
    'static boolean sameTree(TreeNode p, TreeNode q) {',
    '    if (p == null && q == null) return true;',
    '    if (p == null || q == null) return false;',
    '    if (p.val != q.val) return false;',
    '    return sameTree(p.left, q.left)',
    '        && sameTree(p.right, q.right);',
    '}',
  ];
  const LN = s => CODE.findIndex(l => l.includes(s)) + 1;

  /* Level-order array with nulls (children of a null are not listed) -> view nodes. */
  function toNodes(arr, name) {
    if (!Array.isArray(arr) || !arr.length || arr[0] == null) throw new Error(`${name} needs a root.`);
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

  function build({ root, sub }, L) {
    const NIL = L('null', 'None'), TRUE = L('true', 'True'), FALSE = L('false', 'False'), FN = L('method', 'function');
    const SUB = L('subRoot', 'sub_root'), SAME = L('sameTree', 'same_tree'), ISSUB = L('isSubtree', 'is_subtree');
    const T = toNodes(root, 'The big tree'), S = toNodes(sub, SUB);
    const r = recorder(['Try each starting node']);
    const mT = {}, mS = {}, eT = {}, eS = {};
    let vars = { root: '–', p: '–', q: '–' }, hot = [];

    const views = () => [
      { type: 'tree', label: 'tree (root)', root: 0, nodes: T, marks: mT, edgeMarks: eT },
      { type: 'tree', label: SUB, root: 0, nodes: S, marks: mS, edgeMarks: eS },
      { type: 'vars', items: vars, hot },
    ];
    const clear = o => Object.keys(o).forEach(k => delete o[k]);

    r.step({
      lines: [LN('static boolean isSubtree')], views: views(),
      html: `<p>Goal: decide whether the small tree <code>${SUB}</code> (${S.length} node${S.length === 1 ? '' : 's'}, top node <b>${S[0].val}</b>) appears inside the big tree (${T.length} node${T.length === 1 ? '' : 's'}) as a subtree: some node of the big tree together with everything below it, all the way to the bottom, must be exactly <code>${SUB}</code>.</p><p>Plan: finding a node with value ${S[0].val} is not enough, because the shape and values below it must match too. So stand on each node of the big tree in turn and ask "is the tree hanging from here the same tree as <code>${SUB}</code>?" The first yes ends the search. This compares at most (nodes in the big tree) × (nodes in <code>${SUB}</code>) pairs.</p>`,
    });
    r.step({
      lines: [LN('static boolean isSubtree')], views: views(),
      html: `<p>Reading the picture: the big <b>tree</b> and <b>${SUB}</b> are the input. The chip <code>root</code> is the node of the big tree being tried as a starting point; <code>p</code> and <code>q</code> are the pair of nodes being compared, one from each tree, and <code>${NIL}</code> means no node there. Amber marks the pair being compared, green a pair that matched, red a pair that differs, purple a starting point that failed and is waiting while the nodes below it are tried, and faded a part of the tree with no match in it.</p>`,
    });

    let saidRec = false, saidNull = false;
    const rec = what => {
      if (saidRec) return '';
      saidRec = true;
      return ` This is recursion: the ${FN} calls itself on a smaller piece (here ${what}), and when that call returns, the caller carries on from the line where it stopped.`;
    };
    const pv = a => a == null ? NIL : T[a].val, qv = b => b == null ? NIL : S[b].val;
    let touched = [], tail = '', cand = null, matched = [];

    /* sameTree on (node a of T, node b of S). lead = html sentence(s) placing this pair. */
    function same(a, b, lead, first) {
      if (a == null && b == null) return true;
      vars = { root: T[cand].val, p: pv(a), q: qv(b) }; hot = ['p', 'q'];
      if (a == null || b == null) {
        if (a != null) { mT[a] = 'bad'; touched.push(a); } else mS[b] = 'bad';
        const txt = a != null
          ? `The big tree has node ${T[a].val} here, but <code>${SUB}</code> has nothing (<code>${NIL}</code>). A subtree must include everything below its top node, so one extra node breaks it.`
          : `<code>${SUB}</code> has node ${S[b].val} here, but the big tree has nothing (<code>${NIL}</code>).`;
        r.step({
          lines: [LN('p == null || q == null')], views: views(),
          html: `${lead}<div class="calc">p = <b>${pv(a)}</b>, q = <b>${qv(b)}</b></div><p><span class="no">Only one of the two exists.</span> ${txt} <code>${SAME}</code> returns ${FALSE}.</p>${tail}`,
        });
        return false;
      }
      const x = T[a], y = S[b];
      touched.push(a);
      if (x.val !== y.val) {
        mT[a] = 'bad'; mS[b] = 'bad';
        r.step({
          lines: first ? [LN('sameTree(root, subRoot)'), LN('p.val != q.val')] : [LN('p.val != q.val')], views: views(),
          html: `${lead}<div class="calc">p.val = <b>${x.val}</b>, q.val = <b>${y.val}</b> → <span class="no">${x.val} ≠ ${y.val}</span></div><p><span class="no">The values differ,</span> so <code>${SAME}</code> returns ${FALSE}.</p>${tail}`,
        });
        return false;
      }
      mT[a] = 'read'; mS[b] = 'read';
      const noKids = [x.left, x.right, y.left, y.right].every(k => k == null);
      const nul = !noKids || saidNull ? '' : ' Two missing nodes count as the same: that is the base case, the smallest input, answered at once with no further call.';
      if (noKids) saidNull = true;
      r.step({
        lines: first ? [LN('sameTree(root, subRoot)'), LN('p.val != q.val')] : [LN('p.val != q.val'), LN('sameTree(p.left'), LN('sameTree(p.right')], views: views(),
        html: `${lead}<div class="calc">p.val = <b>${x.val}</b>, q.val = <b>${y.val}</b> → equal <span class="eq">✓</span></div><p>${noKids
          ? `Neither node has children, so below them it is <code>${NIL}</code> against <code>${NIL}</code>.${nul} This pair matches all the way down.`
          : `Both nodes exist and hold the same value. That is not enough yet: the pairs below them must match too, left children first, then right children.${rec('the two left subtrees')}`}</p>`,
      });
      mT[a] = 'match'; mS[b] = 'match';
      matched.push([a, b]);
      for (const side of ['left', 'right']) {
        const ok = same(x[side], y[side], `<p>Still starting from ${T[cand].val}: compare the ${side} children of the pair (${x.val}, ${y.val}).</p>`, false);
        if (!ok) return false;
      }
      return true;
    }

    let found = null;
    /* lead = html saying how we arrived at this starting node */
    function isSub(id, lead) {
      const n = T[id];
      const kids = ['left', 'right'].filter(s => n[s] != null);
      clear(mS); clear(eS);
      touched = []; matched = []; cand = id;
      tail = kids.length
        ? `<p>So ${n.val} is not the starting point. The search goes on below it: <code>${ISSUB}</code> is called on its ${kids.length === 2 ? 'left child, then its right child' : kids[0] + ' child'}, while ${n.val} waits (it turns purple).${rec(`the part of the tree below ${n.val}`)}</p>`
        : `<p>So ${n.val} is not the starting point, and it has no children to try: <code>${ISSUB}</code> returns ${FALSE} for ${n.val}, and it fades.</p>`;
      if (same(id, 0, lead, true)) { found = id; return true; }
      touched.forEach(a => delete mT[a]);
      if (!kids.length) { mT[id] = 'dim'; return false; }
      mT[id] = 'path';
      let leftFailed = false;
      for (const side of kids) {
        const c = T[n[side]];
        const how = side === 'left'
          ? `<p>Try the left child of ${n.val}: node <b>${c.val}</b> becomes the starting point.</p>`
          : `<p>${leftFailed ? `Nothing on the left of ${n.val} matched (faded). ` : `${n.val} has no left child. `}Try its right child: node <b>${c.val}</b> becomes the starting point.</p>`;
        if (isSub(c.id, how)) return true;
        if (side === 'left') leftFailed = true;
      }
      mT[id] = 'dim';
      return false;
    }

    const ok = isSub(0, `<p>Start at the top: the root <b>${T[0].val}</b> is the first starting point. <code>${SAME}</code> compares the tree hanging from it with <code>${SUB}</code>, pair by pair.</p>`);

    hot = [];
    if (ok) {
      matched.forEach(([a, b]) => {
        mT[a] = 'match'; mS[b] = 'match';
        if (a !== found) eT[T[a].parent + '>' + a] = 'match';
        if (b !== 0) eS[S[b].parent + '>' + b] = 'match';
      });
      vars = { root: T[found].val, p: '–', q: '–' };
      r.step({
        lines: [LN('sameTree(root, subRoot)')], views: views(), done: true, answer: { label: 'Is a subtree', text: `${TRUE} (starts at node ${T[found].val})` },
        html: `<p><span class="eq">${SUB} is a subtree.</span> Starting from node ${T[found].val}, every pair matched and both trees ran out of nodes at the same places, so the green part of the big tree is exactly <code>${SUB}</code>.${found === 0 ? '' : ` The ${TRUE} travels up through the waiting (purple) callers; because of ${L('<code>||</code> ("or")', '<code>or</code>')}, none of them tries anything else.`}</p>`,
      });
    } else {
      clear(mS);
      vars = { root: '–', p: '–', q: '–' };
      r.step({
        lines: [LN('isSubtree(root.left'), LN('isSubtree(root.right')], views: views(), done: true, answer: { label: 'Is a subtree', text: FALSE },
        html: `<p><span class="no">${SUB} is not a subtree.</span> Every one of the ${T.length} node${T.length === 1 ? '' : 's'} of the big tree was tried as a starting point, and each time <code>${SAME}</code> found a difference. A subtree has to start at some node, so no start means no subtree.</p>`,
      });
    }
    return r.finish();
  }

  const idea = sub => `A subtree is a node of the big tree together with everything below it. Finding a node with the right value is not enough, because the whole shape below must match too. So try every node of the big tree as the starting point of a same-tree comparison with ${sub}, and stop at the first one that matches all the way down.`;

  AlgoLab.register({
    id: 'subtree-of-another-tree',
    category: 'Trees',
    title: 'Subtree of Another Tree',
    subtitle: 'Try a same-tree walk from every node',
    goal: 'Decide whether a small tree appears, whole and unchanged, somewhere inside a bigger tree.',
    complexity: 'O(m · n) time · O(h) space',
    idea: both(idea('subRoot'), idea('sub_root')),
    insight: both(`isSubtree(root) = sameTree(root, subRoot)
               || isSubtree(root.left) || isSubtree(root.right)
<span class="k">sameTree: both null → true, one null → false, values differ → false,</span>
<span class="k">          otherwise left pair &amp;&amp; right pair</span>`,
    `is_subtree(root) = same_tree(root, sub_root)
               or is_subtree(root.left) or is_subtree(root.right)
<span class="k">same_tree: both None → True, one None → False, values differ → False,</span>
<span class="k">           otherwise left pair and right pair</span>`),
    code: { lang: 'Java', lines: CODE },
    inputs: [],
    presets: [
      { label: 'found', values: { root: [3, 4, 5, 1, 2], sub: [4, 1, 2] } },
      { label: 'extra node below', values: { root: [3, 4, 5, 1, 2, null, null, null, null, 0], sub: [4, 1, 2] } },
      { label: 'same value twice', values: { root: [4, 4, 5, 1, 2], sub: [4, 1, 2] } },
      { label: 'single nodes', values: { root: [1], sub: [1] } },
    ],
    legend: [
      { tone: 'read', label: 'comparing: the pair of nodes being checked' },
      { tone: 'match', label: 'accepted: pair matched' },
      { tone: 'bad', label: 'rejected: the pair that differs' },
      { tone: 'path', label: 'kept aside: failed start, waiting while the nodes below it are tried' },
      { tone: 'dim', label: 'ruled out: no match starts here or below' },
    ],
    answerHint: both('true or false appears when the search ends', 'True or False appears when the search ends'),
    openAt: 4,
    build,
  });
})();
