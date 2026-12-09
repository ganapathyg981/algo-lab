/* Lowest common ancestor in a plain binary tree: post-order recursion, every call hands one node (or null) up to its parent. */
(function () {
  const { recorder, both } = AlgoLab;

  const CODE = [
    'static TreeNode lowestCommonAncestor(TreeNode root,',
    '                                     TreeNode p, TreeNode q) {',
    '    if (root == null) return null;',
    '    if (root == p || root == q) return root;',
    '    TreeNode left = lowestCommonAncestor(root.left, p, q);',
    '    TreeNode right = lowestCommonAncestor(root.right, p, q);',
    '    if (left != null && right != null) return root;',
    '    if (left != null) return left;',
    '    return right;',
    '}',
  ];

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
        const n = { id: nodes.length, label: String(v), val: v };
        nodes.push(n); p[side] = n.id; q.push(n);
      }
    }
    return nodes;
  }

  function build({ tree, p, q }, L) {
    const NIL = L('null', 'None'), METHOD = L('method', 'function');
    const nodes = toNodes(tree);
    const pid = nodes.findIndex(n => n.val === p), qid = nodes.findIndex(n => n.val === q);
    if (pid < 0 || qid < 0) throw new Error('p and q must both be values in the tree.');
    if (pid === qid) throw new Error('p and q must be two different nodes.');
    const r = recorder(['Search and report up']);
    const ret = {};        /* node id -> what its call returned (a node id or null) */
    const waiting = {};    /* node id -> { left, right } answers received so far, for calls still running */
    const marks = {}, edgeMarks = {};
    let cur = null, hot = [];
    const val = id => (id == null ? NIL : String(nodes[id].val));
    const tag = id => (id === pid ? 'p' : 'q');

    const views = extra => {
      const notes = {};
      nodes.forEach(n => {
        const parts = [];
        if (n.id === pid) parts.push('p');
        if (n.id === qid) parts.push('q');
        if (n.id in ret) parts.push('↑ ' + val(ret[n.id]));
        else if (waiting[n.id]) parts.push(`L ${waiting[n.id].left} · R ${waiting[n.id].right}`);
        if (parts.length) notes[n.id] = parts.join(': ');
      });
      const w = cur != null && waiting[cur];
      return [
        { type: 'tree', label: 'tree, with p and q labelled. Under a node: L and R = answers received from its left and right side, ↑ = what it returned', root: 0, nodes,
          marks: { ...marks, ...(cur != null ? { [cur]: 'cur' } : {}), ...(extra || {}) }, notes, edgeMarks, wide: true },
        { type: 'vars', items: { p, q, 'call on': cur == null ? '–' : val(cur), left: w ? w.left : '–', right: w ? w.right : '–' }, hot },
      ];
    };

    r.step({
      lines: [1, 2], views: views(),
      html: `<p><b>Goal:</b> find the lowest common ancestor of <b>p = ${p}</b> and <b>q = ${q}</b> in this ${nodes.length}-node tree. An ancestor of a node is any node on the way up from it to the top, and a node also counts as its own ancestor. The answer is the deepest node that has both p and q at or below it.</p>`
        + `<p><b>The plan:</b> the obvious way asks, for each node, "are p and q somewhere below you?" and searches its whole subtree every time, so the same nodes get searched again and again. The trick is to visit every node once and let each node report one thing up to its parent: a node it found, or nothing.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(),
      html: `<p><b>Reading the picture:</b> the tree is the input, and the letters <code>p</code> and <code>q</code> under two nodes mark the targets. The values are in no special order, so nothing tells us which way to go. The blue node is the one the ${METHOD} is running on. The note under a node first shows the answers it has received from its left and right side, as <b>L</b> and <b>R</b>, with ? for an answer still awaited. When its call ends, the note changes to <b>↑</b> and what it returns, meaning hands up to its parent. <code>${NIL}</code> means "nothing found". The chips show <code>p</code>, <code>q</code>, the node of the current call, and its <code>left</code> and <code>right</code> answers.</p>`,
    });

    let saidRec = false, saidNull = false, saidSelf = false, saidBoth = false, saidPass = false, saidNone = false, saidGrey = false;
    const nullNote = () => { if (saidNull) return ''; saidNull = true; return ` A missing child is <code>${NIL}</code>, and the first line of the ${METHOD} returns <code>${NIL}</code> for it at once. That is the base case: the simplest input, answered without any further calls.`; };

    function visit(id) {
      const n = nodes[id];
      cur = id; hot = ['call on'];
      if (id === pid || id === qid) {
        ret[id] = id; marks[id] = 'path';
        const below = n.left != null || n.right != null;
        const other = id === pid ? 'q' : 'p';
        r.step({
          lines: [3, 4], views: views({ [id]: 'path' }),
          html: `<p>Call on node <b>${n.val}</b>. It is not ${NIL}, and it is <b>${tag(id)}</b>, so the second line returns this node itself straight away.${saidSelf ? '' : L(` <code>||</code> means "or".`, ` <code>is</code> asks "is this the very same node?".`)}</p>`
            + (below ? `<p>Nothing below ${n.val} is visited. That is safe: if ${other} is below ${n.val}, then ${n.val} is the answer, because a node counts as its own ancestor. If ${other} is elsewhere, another call will find it.</p>` : '')
            + (saidSelf ? '' : `<p>Purple marks a node whose call found a target and handed a node up.</p>`),
        });
        saidSelf = true;
        return id;
      }
      const hasL = n.left != null, hasR = n.right != null;
      if (!hasL && !hasR) {
        ret[id] = null; marks[id] = 'done';
        r.step({
          lines: [3, 4, 5, 6, 9], views: views({ [id]: 'done' }),
          html: `<p>Call on node <b>${n.val}</b>. It is not p or q, and it has no children, so both of its calls come back with <code>${NIL}</code> immediately.${nullNote()}</p><p>Neither side found a target, so ${n.val} returns <code>${NIL}</code>: nothing here.${saidGrey ? '' : ' Grey marks a call that found nothing.'}</p>`,
        });
        saidGrey = true;
        return null;
      }
      waiting[id] = { left: hasL ? '?' : NIL, right: '?' };
      r.step({
        lines: hasL ? [3, 4, 5] : [3, 4, 5, 6], views: views(),
        html: `<p>Call on node <b>${n.val}</b>. It is not ${NIL} and not p or q, so it cannot answer by itself. It asks its ${hasL ? `left child, ${val(n.left)}, first` : `children`}.</p>`
          + (saidRec ? '' : `<p>Asking means the ${METHOD} calls itself on the child. This is recursion: the call on ${n.val} pauses on this line, the child's call runs to its end, and then the call on ${n.val} continues from here with the child's answer.</p>`)
          + (hasL ? '' : `<p>There is no left child, so <code>left</code> is <code>${NIL}</code> at once.${nullNote()} The right child, ${val(n.right)}, is asked next.</p>`),
      });
      saidRec = true;
      let l = null, rt = null;
      if (hasL) {
        l = visit(n.left);
        cur = id; waiting[id].left = val(l);
        if (l != null) edgeMarks[id + '>' + n.left] = 'path';
        if (hasR) {
          hot = ['call on', 'left'];
          r.step({
            lines: [5, 6], views: views(),
            html: `<p>Back in the call on node <b>${n.val}</b>. Its left side answered <b>${val(l)}</b>${l == null ? ': no target on the left' : `: a target was found on the left`}. Now it asks its right child, ${val(n.right)}, the same question.</p>`,
          });
        }
      }
      if (hasR) {
        rt = visit(n.right);
        cur = id;
        if (rt != null) edgeMarks[id + '>' + n.right] = 'path';
      }
      waiting[id].right = val(rt);
      const res = l != null && rt != null ? id : l != null ? l : rt;
      const noRight = hasR ? '' : ` There is no right child, so <code>right</code> is <code>${NIL}</code>.${nullNote()}`;
      hot = ['call on', 'left', 'right'];
      delete waiting[id]; ret[id] = res;
      let html, lines;
      if (l != null && rt != null) {
        marks[id] = 'match'; lines = [7];
        html = `<p>Back in the call on node <b>${n.val}</b> with both answers.${noRight}</p><div class="calc">left = ${val(l)}, right = ${val(rt)}: both not ${NIL}</div><p><span class="eq">One target is in the left subtree and the other is in the right subtree, so ${n.val} is the node where their paths join.</span> It returns itself.${saidBoth ? '' : L(` <code>&amp;&amp;</code> means "and".`, ` <code>is not None</code> asks "did this side find a node?".`)}</p>`;
        saidBoth = true;
      } else if (res != null) {
        marks[id] = 'path'; lines = l != null ? [7, 8] : [7, 8, 9];
        html = `<p>Back in the call on node <b>${n.val}</b> with both answers.${noRight}</p><div class="calc">left = ${val(l)}, right = ${val(rt)}: only one is not ${NIL}</div><p>Only the ${l != null ? 'left' : 'right'} side found something, so ${n.val} passes that answer, <b>${val(res)}</b>, up unchanged.${saidPass ? '' : ` It does not know yet whether ${val(res)} is the final answer or just one of the two targets. Its parent will decide with the same rule.`}</p>`;
        saidPass = true;
      } else {
        marks[id] = 'done'; lines = [7, 8, 9];
        html = `<p>Back in the call on node <b>${n.val}</b> with both answers.${noRight}</p><div class="calc">left = ${NIL}, right = ${NIL}</div><p>Neither side found a target, so ${n.val} returns <code>${NIL}</code>${saidNone ? '.' : `: there is no p or q anywhere in its subtree.`}</p>`;
        saidNone = true;
      }
      r.step({ lines, views: views({ [id]: marks[id] }), html });
      return res;
    }

    const ans = visit(0);
    cur = null; hot = [];
    const split = ans !== pid && ans !== qid;
    const other = ans === pid ? 'q' : 'p', otherVal = ans === pid ? q : p;
    r.step({
      lines: [1, 2], views: views({ [ans]: 'match' }), done: true, answer: { label: 'Lowest common ancestor', text: nodes[ans].val },
      html: `<p><span class="eq">The first call returns ${nodes[ans].val}: the lowest common ancestor of ${p} and ${q} is ${nodes[ans].val}.</span></p>`
        + (split
          ? `<p>It is correct because ${nodes[ans].val} is the only node that received a found target from both of its sides, so p and q sit in different subtrees of it and no lower node has both. Every node above it just passed ${nodes[ans].val} up.</p>`
          : `<p>It is correct because ${nodes[ans].val} is ${tag(ans)} itself and no call outside its subtree found ${other} = ${otherVal}. The problem promises both are in the tree, so ${other} must be below ${nodes[ans].val}, and a node counts as its own ancestor.</p>`)
        + `<p>Every node was visited at most once.</p>`,
    });
    return r.finish();
  }

  const insight = nil => `<span class="k">what a call on a node returns:</span>
${nil} node              <span class="k">→ ${nil}</span>
node is p or q         <span class="k">→ the node itself</span>
both sides found one   <span class="k">→ the node itself: p and q join here</span>
one side found one     <span class="k">→ pass that answer up</span>   neither <span class="k">→ ${nil}</span>`;

  AlgoLab.register({
    id: 'lowest-common-ancestor-of-a-binary-tree',
    category: 'Trees',
    title: 'Lowest Common Ancestor of a Binary Tree',
    subtitle: 'Each node reports up what it found below',
    goal: 'Find the deepest node of a tree that has two given nodes at or below it.',
    complexity: 'O(n) time · O(h) space, h = height of the tree',
    idea: 'The lowest common ancestor of p and q is the deepest node that has both at or below it (a node counts as its own ancestor). Unlike a search tree, the values give no hint where p and q are. Searching the whole subtree of every node repeats the same work many times. Instead each node asks its two children once and hands one answer up: itself if it is p or q, the node where both sides found something, or whatever one side found.',
    insight: both(insight('null'), insight('None')),
    code: { lang: 'Java', lines: CODE },
    inputs: [],
    presets: [
      { label: 'split deep down', values: { tree: [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], p: 6, q: 4 } },
      { label: 'p is the ancestor', values: { tree: [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], p: 5, q: 4 } },
      { label: 'split at the root', values: { tree: [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], p: 7, q: 8 } },
      { label: 'two nodes', values: { tree: [1, 2], p: 1, q: 2 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the node whose call is running now' },
      { tone: 'match', label: 'answer: the node where p and q join' },
      { tone: 'path', label: 'remembered: this call found a target and handed a node up' },
      { tone: 'done', label: both('finished: this call found nothing and returned null', 'finished: this call found nothing and returned None') },
      { label: 'under a node: L, R = answers received from left and right · ↑ = what the call returned' },
    ],
    answerHint: 'The answer is what the very first call, on the top node, returns',
    openAt: 11,
    build,
  });
})();
