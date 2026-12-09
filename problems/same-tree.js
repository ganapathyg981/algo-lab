/* Same tree: walk both trees together, comparing the pair of nodes at each position. */
(function () {
  const { recorder, both } = AlgoLab;

  const CODE = [
    '// TreeNode has int val, TreeNode left, TreeNode right',
    'static boolean isSameTree(TreeNode p, TreeNode q) {',
    '    if (p == null && q == null) return true;',
    '    if (p == null || q == null) return false;',
    '    if (p.val != q.val) return false;',
    '    return isSameTree(p.left, q.left)',
    '        && isSameTree(p.right, q.right);',
    '}',
  ];
  const LN = s => CODE.findIndex(l => l.includes(s)) + 1;

  /* Level-order array with nulls (children of a null are not listed) -> view nodes. Empty array = empty tree. */
  function toNodes(arr) {
    if (!Array.isArray(arr) || !arr.length || arr[0] == null) return [];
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

  function build({ p, q }, L) {
    const NIL = L('null', 'None'), TRUE = L('true', 'True'), FALSE = L('false', 'False'), FN = L('method', 'function');
    const P = toNodes(p), Q = toNodes(q);
    const r = recorder(['Compare pairs']);
    const mP = {}, mQ = {}, eP = {}, eQ = {};
    let vars = { p: '–', q: '–' }, hot = [];
    let fail = null;   /* text describing the first difference */

    const views = () => [
      { type: 'tree', label: 'tree p', root: 0, nodes: P, marks: mP, edgeMarks: eP, emptyText: `(empty tree: p is ${NIL})` },
      { type: 'tree', label: 'tree q', root: 0, nodes: Q, marks: mQ, edgeMarks: eQ, emptyText: `(empty tree: q is ${NIL})` },
      { type: 'vars', label: 'the pair being compared', items: vars, hot },
    ];
    const count = t => t.length ? `${t.length} node${t.length === 1 ? '' : 's'}` : 'empty';

    r.step({
      lines: [LN('static boolean isSameTree')], views: views(),
      html: `<p>Goal: decide whether tree <code>p</code> (${count(P)}) and tree <code>q</code> (${count(Q)}) are the same: the same shape, with the same value at every position.</p><p>Plan: listing each tree's values and comparing the lists is not enough, because two different shapes can produce the same list. Instead walk both trees together, one position at a time: compare the two nodes standing at the same position, then their left children, then their right children. The first difference ends the walk.</p>`,
    });
    r.step({
      lines: [LN('static boolean isSameTree')], views: views(),
      html: `<p>Reading the picture: the two <b>trees</b> are the input, <code>p</code> first and <code>q</code> second. The chips show the pair being compared right now, one node from each tree at the same position; <code>${NIL}</code> means there is no node at that position. Amber marks the pair being compared, green a pair proven equal all the way down, and purple a pair that is waiting for the pairs below it.</p>`,
    });

    let saidRec = false, saidNull = false;
    const valP = a => a == null ? NIL : P[a].val, valQ = b => b == null ? NIL : Q[b].val;
    const setBoth = (a, b, tone) => { if (a != null) mP[a] = tone; if (b != null) mQ[b] = tone; };
    const setEdge = (a, b, tone) => {
      if (a != null && P[a].parent != null) eP[P[a].parent + '>' + a] = tone;
      if (b != null && Q[b].parent != null) eQ[Q[b].parent + '>' + b] = tone;
    };

    /* where: html sentence saying which position this pair is at */
    function same(a, b, where) {
      if (a == null && b == null) return true;   /* told in the neighbouring step's text */
      vars = { p: valP(a), q: valQ(b) }; hot = ['p', 'q'];
      if (a == null || b == null) {
        setBoth(a, b, 'bad'); setEdge(a, b, 'bad');
        const has = a != null ? 'p' : 'q', lacks = a != null ? 'q' : 'p', v = a != null ? P[a].val : Q[b].val;
        fail = `tree ${has} has node ${v} at a position where tree ${lacks} has nothing`;
        r.step({
          lines: [LN('p == null || q == null')], views: views(),
          html: `${where}<div class="calc">p = <b>${valP(a)}</b>, q = <b>${valQ(b)}</b></div><p><span class="no">Only one of the two exists.</span> Tree ${has} has node ${v} here and tree ${lacks} has nothing (<code>${NIL}</code>), so the shapes differ. Return ${FALSE}.</p>`,
        });
        return false;
      }
      const x = P[a], y = Q[b];
      setEdge(a, b, 'cur');
      if (x.val !== y.val) {
        setBoth(a, b, 'bad'); setEdge(a, b, 'bad');
        fail = `the nodes at the same position hold ${x.val} in p and ${y.val} in q`;
        r.step({
          lines: [LN('p.val != q.val')], views: views(),
          html: `${where}<div class="calc">p.val = <b>${x.val}</b>, q.val = <b>${y.val}</b> → <span class="no">${x.val} ≠ ${y.val}</span></div><p><span class="no">Both nodes exist, but their values differ.</span> Return ${FALSE}.</p>`,
        });
        return false;
      }
      const noKids = [x.left, x.right, y.left, y.right].every(k => k == null);
      if (noKids) {
        setBoth(a, b, 'match'); setEdge(a, b, 'match');
        const nul = saidNull ? '' : ` Two missing nodes count as the same: that is the first line of the ${FN}, and it is the base case, the smallest input, answered at once with no further call.`;
        saidNull = true;
        r.step({
          lines: [LN('p == null && q == null'), LN('p.val != q.val'), LN('isSameTree(p.left'), LN('isSameTree(p.right')], views: views(),
          html: `${where}<div class="calc">p.val = <b>${x.val}</b>, q.val = <b>${y.val}</b> → equal <span class="eq">✓</span></div><p>Neither node has children, so below them it is <code>${NIL}</code> against <code>${NIL}</code> on the left and on the right.${nul} <span class="eq">This pair is the same all the way down: return ${TRUE}.</span></p>`,
        });
        return true;
      }
      setBoth(a, b, 'read');
      r.step({
        lines: [LN('p == null || q == null'), LN('p.val != q.val')], views: views(),
        html: `${where}<div class="calc">p.val = <b>${x.val}</b>, q.val = <b>${y.val}</b> → equal <span class="eq">✓</span></div><p>Both nodes exist and hold the same value. That is not enough yet: everything below them must match too.</p>`,
      });
      setBoth(a, b, 'path');
      const rec = () => {
        if (saidRec) return '';
        saidRec = true;
        return ` This is recursion: the ${FN} calls itself on a smaller piece (here the two left subtrees), and when that call returns, the caller carries on from the line where it stopped. The pair (${x.val}, ${y.val}) turns purple while it waits.`;
      };
      let told = '';
      for (const side of ['left', 'right']) {
        const ca = x[side], cb = y[side];
        if (ca == null && cb == null) { told = `neither tree has a ${side} child below ${x.val} (<code>${NIL}</code> against <code>${NIL}</code> counts as the same)`; continue; }
        const lead = side === 'right' && !told && (x.left != null || y.left != null) ? `The left sides of the pair (${x.val}, ${y.val}) are the same. ` : told ? told[0].toUpperCase() + told.slice(1) + '. ' : '';
        const ok = same(ca, cb, `<p>${lead}Compare the ${side} children of the pair (${x.val}, ${y.val}).${rec()}</p>`);
        told = '';
        if (!ok) { setBoth(a, b, 'bad'); setEdge(a, b, 'bad'); return false; }
      }
      setBoth(a, b, 'match'); setEdge(a, b, 'match');
      vars = { p: x.val, q: y.val }; hot = [];
      r.step({
        lines: [LN('isSameTree(p.left'), LN('isSameTree(p.right')], views: views(),
        html: `<p>Back at the pair (${x.val}, ${y.val}): ${told ? `the left sides returned ${TRUE}, and ` + told : `the left sides and the right sides both returned ${TRUE}`}. <span class="eq">Everything from this pair down is the same: return ${TRUE}.</span></p>`,
      });
      return true;
    }

    let ok;
    if (!P.length && !Q.length) {
      ok = true;
      vars = { p: NIL, q: NIL }; hot = ['p', 'q'];
      r.step({
        lines: [LN('p == null && q == null')], views: views(), done: true, answer: { label: 'Same tree', text: TRUE },
        html: `<p><span class="eq">Both trees are empty, so they are the same.</span> <code>p</code> and <code>q</code> are both <code>${NIL}</code>, and the first line of the ${FN} returns ${TRUE} at once: nothing exists that could differ.</p>`,
      });
      return r.finish();
    }
    ok = same(P.length ? 0 : null, Q.length ? 0 : null, `<p>Start at the top: compare the two roots.</p>`);
    hot = [];
    if (ok) {
      r.step({
        lines: [LN('isSameTree(p.left'), LN('isSameTree(p.right')], views: views(), done: true, answer: { label: 'Same tree', text: TRUE },
        html: `<p><span class="eq">The trees are the same.</span> Every position was compared once, node against node, and a node standing against an empty spot would have been caught as a shape difference. No pair differed.</p>`,
      });
    } else {
      r.step({
        lines: [LN('isSameTree(p.left'), LN('isSameTree(p.right')], views: views(), done: true, answer: { label: 'Same tree', text: `${FALSE} (${fail})` },
        html: `<p><span class="no">The trees are not the same:</span> ${fail}. The ${FALSE} travels back up through every waiting pair (red). Because of ${L('<code>&amp;&amp;</code> ("and")', '<code>and</code>')}, no caller compares anything else after seeing ${FALSE}, so the rest of the trees is never visited. One difference is enough.</p>`,
      });
    }
    return r.finish();
  }

  AlgoLab.register({
    id: 'same-tree',
    category: 'Trees',
    title: 'Same Tree',
    subtitle: 'Walk two trees in step, pair by pair',
    goal: 'Decide whether two trees have exactly the same shape and the same numbers in the same places.',
    complexity: 'O(n) time · O(h) space',
    idea: 'Two trees are the same when they have the same shape and equal values at every position. Comparing flat lists of values can be fooled by different shapes. Walk both trees together instead: a pair of positions is the same when both are empty, or both hold equal values and their left pairs and right pairs are the same.',
    insight: both(`<span class="k">both null</span>            → true
<span class="k">only one null</span>        → false <span class="k">(shapes differ)</span>
<span class="k">values differ</span>        → false
<span class="k">otherwise</span>            → same(left, left) &amp;&amp; same(right, right)`,
    `<span class="k">both None</span>            → True
<span class="k">only one None</span>        → False <span class="k">(shapes differ)</span>
<span class="k">values differ</span>        → False
<span class="k">otherwise</span>            → same(left, left) and same(right, right)`),
    code: { lang: 'Java', lines: CODE },
    inputs: [],
    presets: [
      { label: 'same', values: { p: [1, 2, 3, 4, null, null, 5], q: [1, 2, 3, 4, null, null, 5] } },
      { label: 'one value differs', values: { p: [1, 2, 3, 4, 5, 6, 7], q: [1, 2, 3, 4, 8, 6, 7] } },
      { label: 'different shape', values: { p: [1, 2, 3], q: [1, 2, null, 3] } },
      { label: 'both empty', values: { p: [], q: [] } },
    ],
    legend: [
      { tone: 'read', label: 'comparing: the pair of nodes at the same position' },
      { tone: 'match', label: 'accepted: pair is the same all the way down' },
      { tone: 'bad', label: both('rejected: the pair that differs, and the callers that pass false up', 'rejected: the pair that differs, and the callers that pass False up') },
      { tone: 'path', label: 'kept aside: pair waiting for the pairs below it' },
    ],
    answerHint: both('true or false appears when the walk ends', 'True or False appears when the walk ends'),
    openAt: 4,
    build,
  });
})();
