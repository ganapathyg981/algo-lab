/* Binary tree right side view: BFS level by level, keep the last node polled on each level. */
(function () {
  const { recorder, both } = AlgoLab;

  const CODE = [
    '// TreeNode has int val, TreeNode left, TreeNode right',
    'static List<Integer> rightSideView(TreeNode root) {',
    '    List<Integer> res = new ArrayList<>();',
    '    if (root == null) return res;',
    '    Deque<TreeNode> queue = new ArrayDeque<>();',
    '    queue.offer(root);',
    '    while (!queue.isEmpty()) {',
    '        int size = queue.size();',
    '        for (int i = 0; i < size; i++) {',
    '            TreeNode node = queue.poll();',
    '            if (i == size - 1) res.add(node.val);',
    '            if (node.left != null) queue.offer(node.left);',
    '            if (node.right != null) queue.offer(node.right);',
    '        }',
    '    }',
    '    return res;',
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
        const n = { id: nodes.length, label: String(v), val: v };
        nodes.push(n); p[side] = n.id; q.push(n);
      }
    }
    return nodes;
  }

  const fmt = a => '[' + a.join(', ') + ']';

  function build({ tree }, L) {
    const POLLED = L('polled', 'taken out');
    const nodes = toNodes(tree);
    const r = recorder(['Level by level']);
    const marks = {};
    const queue = [], res = [];
    let size = null, i = null, cur = null, hot = [];

    const views = () => [
      { type: 'tree', label: 'tree (imagine standing to the right of it)', root: 0, nodes, marks },
      { type: 'vars', items: { node: cur == null ? '–' : nodes[cur].val, size: size ?? '–', i: i ?? '–', res: fmt(res) }, hot },
      { type: 'array', kind: 'queue', label: 'queue', items: queue.map(id => nodes[id].val), marks: Object.fromEntries(queue.map((_, k) => [k, 'path'])),
        showIndex: false, emptyText: '(empty)' },
    ];
    const answer = () => ({ label: 'Right side view', text: fmt(res) });

    queue.push(0); marks[0] = 'path';
    r.step({
      lines: [LN('new ArrayList'), LN('new ArrayDeque'), LN('queue.offer(root)')], views: views(),
      html: `<p>Goal: imagine standing to the right of this ${nodes.length}-node tree and looking at it. On each row (level) you see only the node furthest to the right, because it hides the others. List those nodes from the top level down.</p><p>Plan: always walking to the right child is not enough, because a level may have its rightmost node in a left branch. So visit the tree one whole level at a time, left to right, and keep the <b>last</b> node of each level.</p>`,
    });
    r.step({
      lines: [LN('new ArrayList'), LN('new ArrayDeque'), LN('queue.offer(root)')], views: views(),
      html: `<p>Reading the picture: the <b>tree</b> is the input. The <b>queue</b> ${L('is', '(a <code>deque</code>, Python\'s double-ended queue) is')} a waiting line that is first in, first out: nodes join at the back and leave from the front, and the top node ${nodes[0].val} (the root) is already waiting in it. The chips show <code>node</code> (the node just taken out), <code>size</code> (how many nodes the current level has), <code>i</code> (the position of <code>node</code> inside its level, counted from 0) and <code>res</code>, the answer so far.</p>`,
    });

    const seen = {};
    const repeat = kind => (seen[kind] = (seen[kind] || 0) + 1) > 2;

    while (queue.length) {
      size = queue.length; i = null; cur = null; hot = ['size'];
      const depth = res.length;
      r.step({
        lines: [LN('while'), LN('int size')], views: views(),
        html: `<p>The queue holds exactly the nodes of level ${depth} right now, left to right: ${fmt(queue.map(id => nodes[id].val))}. Remember how many there are before taking any out, because children added during this round belong to the next level.</p><div class="calc">size = <b>${size}</b>, so the last node of this level is the one at i = size - 1 = <b>${size - 1}</b></div>`,
      });
      for (i = 0; i < size; i++) {
        cur = queue.shift();
        const n = nodes[cur], last = i === size - 1;
        marks[cur] = 'cur'; hot = ['node', 'i'];
        r.step({
          lines: [LN('for (int i'), LN('queue.poll()'), LN('i == size - 1')], views: views(),
          html: `<p>${L(`Poll (take from the front of the queue) node <b>${n.val}</b>.`, `Take node <b>${n.val}</b> from the front of the queue with <code>queue.popleft()</code>.`)}</p><div class="calc">i = ${i}, size - 1 = ${size - 1} → ${last ? '<span class="eq">last node of level ' + depth + '</span>' : 'not the last'}</div><p>${last
            ? (size === 1 ? `It is the only node on level ${depth}, so nothing can hide it.` : `Every other node of level ${depth} came out before it, so they are all to its left. Nothing is to its right.`)
            : `Level ${depth} still has ${size - 1 - i === 1 ? 'a node' : 'nodes'} to the right of ${n.val}, so ${n.val} is hidden from the right side.`}</p>`,
        });
        if (last) {
          res.push(n.val); marks[cur] = 'match'; hot = ['res'];
          r.step({
            lines: [LN('res.add')], views: views(), answer: answer(),
            html: `<p><span class="eq">${n.val} is what you see on level ${depth}.</span> Add it to the answer.</p><div class="calc">res = <b>${fmt(res)}</b></div>`,
          });
        }
        const kids = ['left', 'right'].filter(side => n[side] != null);
        kids.forEach(side => { queue.push(n[side]); marks[n[side]] = 'path'; });
        hot = ['node'];
        const names = kids.map(side => nodes[n[side]].val);
        const kind = kids.length === 2 ? 'both' : kids.length === 1 ? kids[0] : 'none';
        r.step({
          lines: [LN('node.left != null'), LN('node.right != null')], views: views(), routine: repeat(kind),
          recap: kids.length ? `${n.val}'s ${kids.length === 2 ? 'children' : kids[0] + ' child'} ${names.join(' and ')} joined the back of the queue` : `${n.val} has no children, so nothing joined the queue`,
          html: kids.length === 2
            ? `<p>${n.val} has two children. ${L('Offer', 'Append')} (add to the back of the queue) the left one, <b>${names[0]}</b>, first and then the right one, <b>${names[1]}</b>. Left before right keeps every level in left-to-right order, which is what makes "last ${POLLED}" mean "rightmost".</p>`
            : kids.length === 1
              ? `<p>${n.val} has only a ${kids[0]} child, <b>${names[0]}</b>. ${L('Offer', 'Append')} it to the back of the queue. It waits there until all of level ${depth} has been ${POLLED}, so it comes out as part of level ${depth + 1}.</p>`
              : `<p>${n.val} has no children, so nothing joins the queue.</p>`,
        });
        if (!last) marks[cur] = 'done';
      }
    }

    size = null; i = null; cur = null; hot = [];
    r.step({
      lines: [CODE.lastIndexOf('    return res;') + 1], views: views(), done: true, answer: answer(),
      html: `<p><span class="eq">The queue is empty, so every level has been handled.</span> The green nodes are the right side view. It is correct because each level was ${POLLED} left to right, so the last node ${POLLED} on a level is the one furthest to the right.</p><div class="calc">${fmt(res)}</div>`,
    });
    return r.finish();
  }

  const insight = (size, poll) => `<span class="k">top of the while loop: the queue holds exactly one level, left to right</span>
size = ${size}   <span class="k">→ ${poll} exactly that many nodes</span>
i == size - 1         <span class="k">→ last of the level = the one seen from the right</span>`;

  AlgoLab.register({
    id: 'binary-tree-right-side-view',
    category: 'Trees',
    title: 'Binary Tree Right Side View',
    subtitle: 'BFS by level, keep the last node of each level',
    goal: 'List the nodes you would see if you looked at a tree from its right side, top to bottom.',
    complexity: 'O(n) time · O(w) space, w = widest level',
    idea: 'Return the values visible when a binary tree is viewed from the right. Following only right children fails when the right branch is shorter than the left one: deeper levels then show a node from the left branch. Visit the tree level by level with a queue, left to right, and take the last node of every level.',
    insight: both(insight('queue.size()', 'poll'), insight('len(queue)  ', 'take out')),
    code: { lang: 'Java', lines: CODE },
    inputs: [],
    presets: [
      { label: 'classic', values: { tree: [1, 2, 3, null, 5, null, 4] } },
      { label: 'left branch shows through', values: { tree: [1, 2, 3, 4, 5, null, 6, 7] } },
      { label: 'left-skewed', values: { tree: [1, 2, null, 3] } },
      { label: 'single node', values: { tree: [1] } },
    ],
    legend: [
      { tone: 'cur', label: both('working on: node just polled', 'working on: node just taken out of the queue') },
      { tone: 'match', label: 'answer: last node of its level, visible from the right' },
      { tone: 'path', label: 'kept aside: waiting in the queue' },
      { tone: 'done', label: 'finished: visited, hidden behind a node to its right' },
    ],
    answerHint: 'One value per level appears here',
    openAt: 6,
    build,
  });
})();
