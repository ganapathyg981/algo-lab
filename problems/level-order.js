/* Binary tree level-order traversal: BFS with a queue, one inner loop per level. */
(function () {
  const { recorder, both } = AlgoLab;

  const CODE = [
    '// TreeNode has int val, TreeNode left, TreeNode right',
    'static List<List<Integer>> levelOrder(TreeNode root) {',
    '    List<List<Integer>> res = new ArrayList<>();',
    '    if (root == null) return res;',
    '    Deque<TreeNode> queue = new ArrayDeque<>();',
    '    queue.offer(root);',
    '    while (!queue.isEmpty()) {',
    '        int size = queue.size();',
    '        List<Integer> level = new ArrayList<>();',
    '        for (int i = 0; i < size; i++) {',
    '            TreeNode node = queue.poll();',
    '            level.add(node.val);',
    '            if (node.left != null) queue.offer(node.left);',
    '            if (node.right != null) queue.offer(node.right);',
    '        }',
    '        res.add(level);',
    '    }',
    '    return res;',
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
        const n = { id: nodes.length, label: String(v), val: v };
        nodes.push(n); p[side] = n.id; q.push(n);
      }
    }
    return nodes;
  }

  const fmt = lv => '[' + lv.join(', ') + ']';
  const fmtAll = res => '[' + res.map(lv => '[' + lv.join(',') + ']').join(', ') + ']';

  function build({ tree }, L) {
    const nodes = toNodes(tree);
    const r = recorder(['Traverse']);
    const marks = {};                 /* node id -> tone */
    const queue = [];                 /* node ids */
    const res = [];
    let level = null, size = null, i = null, cur = null;

    const views = (qMarks) => [
      { type: 'tree', label: 'tree', root: 0, nodes, marks },
      { type: 'vars', items: { node: cur == null ? '–' : nodes[cur].val, size: size ?? '–', i: i ?? '–' }, hot: cur == null ? [] : ['node'] },
      { type: 'vars', label: 'result so far', items: { level: level ? fmt(level) : '–', res: fmtAll(res) }, hot: [] },
      { type: 'array', kind: 'queue', label: 'queue', items: queue.map(id => nodes[id].val), marks: Object.fromEntries(queue.map((_, k) => [k, 'path'])),
        showIndex: false, emptyText: '(empty)' },
    ];
    const answer = () => ({ label: 'Levels', text: fmtAll(res) });

    queue.push(0); marks[0] = 'path';
    r.step({
      lines: [ln('new ArrayDeque'), ln('queue.offer(root)')], views: views({ 0: 'path' }),
      html: `<p>Goal: list the values of this ${nodes.length}-node tree grouped by level, top first: the top node <b>${nodes[0].val}</b> (the root) is level 0, the nodes right under it are level 1, and so on.</p><p>Plan: take nodes out of a waiting line (the queue) one level at a time, and put each node's children at the back so they wait for the next round.</p>`,
    });
    r.step({
      lines: [ln('new ArrayDeque'), ln('queue.offer(root)')], views: views({ 0: 'path' }),
      html: `<p>Reading the picture: the <b>tree</b> is the input. The <b>queue</b> is a waiting line that is first in, first out: nodes join at the back and leave from the front, and the root ${nodes[0].val} is already waiting in it.${L('', ' In the code it is a <code>deque</code> (a double-ended queue): <code>queue.append(x)</code> joins at the back and <code>queue.popleft()</code> takes from the front.')} The chips show <code>node</code> (the node just taken out), <code>size</code> (how many nodes the current level has), <code>i</code> (how many of them are done), <code>level</code> (the values of the current level) and <code>res</code> (the finished groups, which is the answer).</p>`,
    });

    /* Pacing: a kind of move is shown in full twice; later repeats are routine. The poll that starts a node's
       turn is always shown, so no node is handled entirely off-screen. */
    const seen = {};
    const repeat = kind => (seen[kind] = (seen[kind] || 0) + 1) > 2;

    while (queue.length) {
      size = queue.length; level = []; i = null; cur = null;
      const depth = res.length;
      r.step({
        lines: [ln('while'), ln('int size'), ln('level = new')], views: views(),
        html: `<p>The queue holds exactly the nodes of level ${depth} right now: ${fmt(queue.map(id => nodes[id].val))}. Remember that count before ${L('polling (poll = take from the front)', 'taking any node out (<code>popleft</code> = take from the front)')}, because children added during this round belong to the next level.</p><div class="calc">${L('size', 'size = len(queue)')} = <b>${size}</b></div>`,
      });
      for (i = 0; i < size; i++) {
        cur = queue.shift();
        const n = nodes[cur];
        marks[cur] = 'cur';
        r.step({
          lines: [ln('for (int i'), ln('queue.poll()')], views: views(),
          html: `<p>${L('Poll the front of the queue', 'Take the front of the queue with <code>queue.popleft()</code>')}: node <b>${n.val}</b>. This is node ${i + 1} of ${size} on level ${depth}.</p>`,
        });
        level.push(n.val);
        r.step({
          lines: [ln('level.add')], views: views(), routine: repeat('record'), recap: `recorded ${n.val}: level = ${fmt(level)}`,
          html: `<p>Record its value in the list for this level${L('', ' with <code>level.append</code>')}.</p><div class="calc">level = <b>${fmt(level)}</b></div>`,
        });
        const kids = ['left', 'right'].filter(side => n[side] != null);
        if (!kids.length) {
          const hidden = repeat('none');
          r.step({
            lines: [ln('node.left != null'), ln('node.right != null')], views: views(), routine: hidden, recap: `${n.val} has no children, so nothing joined the queue`,
            html: `<p>${n.val} has no children, so nothing joins the queue.</p>`,
          });
        }
        for (const side of kids) {
          const c = n[side], only = kids.length === 1;
          const other = side === 'left' ? 'right' : 'left';
          queue.push(c); marks[c] = 'path';
          const hidden = repeat(side + (only ? '-only' : ''));
          r.step({
            lines: only ? [ln('node.left != null'), ln('node.right != null')] : [ln('node.' + side + ' != null')],
            views: views({ [queue.length - 1]: 'path' }), routine: hidden,
            recap: `${n.val}'s ${side} child ${nodes[c].val} joined the back of the queue`,
            html: `<p>${n.val} has ${only ? `no ${other} child, only a` : 'a'} ${side} child <b>${nodes[c].val}</b>. ${L('Offer it to', 'Append it to')} the back of the queue. It waits there until all of level ${depth} has been ${L('polled', 'taken out')}, so it comes out as part of level ${depth + 1}.</p>`,
          });
        }
        marks[cur] = 'done';
      }
      res.push(level);
      const finished = level;
      level = null; cur = null; i = null; size = null;
      r.step({
        lines: [ln('res.add(level)')], views: views(), answer: answer(),
        html: `<p><span class="eq">Level ${depth} is finished: ${fmt(finished)}.</span> The loop ${L('polled', 'took out')} exactly the nodes that were in the queue when the level began. ${queue.length ? `What is left in the queue, ${fmt(queue.map(id => nodes[id].val))}, is all of level ${depth + 1}.` : 'The queue is empty, so there is no deeper level.'}</p>`,
      });
    }

    r.step({
      lines: [CODE.lastIndexOf('    return res;') + 1], views: views(), done: true, answer: answer(),
      html: `<p><span class="eq">The queue is empty, so every node has been visited once.</span> Return the ${res.length} level${res.length > 1 ? 's' : ''}.</p><div class="calc">${fmtAll(res)}</div>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'level-order',
    category: 'Trees',
    title: 'Level-Order Traversal',
    subtitle: 'BFS with a queue, one round per level',
    goal: 'List the values of a tree row by row, from the top row down to the bottom row.',
    complexity: 'O(n) time · O(w) space, w = widest level',
    idea: 'Return the values of a binary tree level by level, from the top down. Recursion naturally goes deep first, which mixes the levels up. A queue visits nodes in the order they were discovered, and taking a snapshot of its size at the start of each round tells you where one level ends.',
    insight: both(`<span class="k">top of the while loop: the queue holds exactly one level</span>
size = queue.size()   <span class="k">→ poll exactly that many nodes</span>
children offered now  <span class="k">→ they form the next level</span>`, `<span class="k">top of the while loop: the queue holds exactly one level</span>
size = len(queue)      <span class="k">→ popleft exactly that many nodes</span>
children appended now  <span class="k">→ they form the next level</span>`),
    code: { lang: 'Java', lines: CODE },
    inputs: [],
    presets: [
      { label: 'balanced', values: { tree: [4, 2, 6, 1, 3, 5, 7] } },
      { label: 'left-skewed', values: { tree: [1, 2, null, 3, null, 4] } },
      { label: 'with gaps', values: { tree: [1, 2, 3, null, 4, 5, null, null, 6, 7] } },
      { label: 'single node', values: { tree: [1] } },
    ],
    legend: [
      { tone: 'cur', label: both('working on: node just polled', 'working on: node just taken out of the queue') },
      { tone: 'path', label: 'kept aside: waiting in the queue' },
      { tone: 'done', label: 'finished: visited' },
    ],
    answerHint: 'Levels appear here as each one finishes',
    openAt: 10,
    build,
  });
})();
