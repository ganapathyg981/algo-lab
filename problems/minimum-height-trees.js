/* Minimum Height Trees: peel the leaves layer by layer; the last one or two nodes are the best roots. Graphs come from presets. */
(function () {
  const { recorder } = AlgoLab;

  const CODE = [
    'List<Integer> findMinHeightTrees(int n, int[][] edges) {',
    '    if (n == 1) return List.of(0);',
    '    List<List<Integer>> adj = new ArrayList<>();',
    '    for (int i = 0; i < n; i++) adj.add(new ArrayList<>());',
    '    int[] degree = new int[n];',
    '    for (int[] e : edges) {',
    '        adj.get(e[0]).add(e[1]);',
    '        adj.get(e[1]).add(e[0]);',
    '        degree[e[0]]++;',
    '        degree[e[1]]++;',
    '    }',
    '    Queue<Integer> leaves = new LinkedList<>();',
    '    for (int i = 0; i < n; i++)',
    '        if (degree[i] == 1) leaves.offer(i);',
    '    int remaining = n;',
    '    while (remaining > 2) {',
    '        int size = leaves.size();',
    '        remaining -= size;',
    '        for (int k = 0; k < size; k++) {',
    '            int leaf = leaves.poll();',
    '            for (int nb : adj.get(leaf)) {',
    '                degree[nb]--;',
    '                if (degree[nb] == 1) leaves.offer(nb);',
    '            }',
    '        }',
    '    }',
    '    return new ArrayList<>(leaves);',
    '}',
  ];

  function build({ n, edges, nodes }, L) {
    const r = recorder(['Count edges per node', 'Peel the leaves']);
    const ids = Array.from({ length: n }, (_, i) => i);
    const adj = ids.map(() => []), degree = ids.map(() => 0);
    const drawn = [];                       /* edges added so far */
    const removed = new Set();
    let queue = [], remaining = '–', size = '–', leaf = '–', round = 0;

    /* o: { nodeMarks, edgeMarks, hotDeg: {id: tone}, hot } */
    const views = (o = {}) => {
      const marks = {}, em = {}, dm = {};
      removed.forEach(id => { marks[id] = 'dim'; dm['0,' + id] = 'dim'; });
      drawn.forEach(e => { if (removed.has(e.a) || removed.has(e.b)) em[e.a + '-' + e.b] = 'dim'; });
      queue.forEach(id => { marks[id] = 'path'; });
      Object.assign(marks, o.nodeMarks || {});
      Object.assign(em, o.edgeMarks || {});
      Object.entries(o.hotDeg || {}).forEach(([id, t]) => { dm['0,' + id] = t; });
      const qm = {};
      queue.forEach((id, i) => { qm[i] = marks[id] || 'path'; });
      return [
        { type: 'graph', label: 'tree (faded = peeled off)', height: 210, nodes, edges: drawn, marks, edgeMarks: em },
        { type: 'grid', label: 'degree (how many edges touch each node)', colLabels: ids, rowLabels: ['degree'], cells: [degree.slice()], marks: dm },
        { type: 'array', kind: 'queue', label: 'leaves (queue of leaves waiting to be peeled)', items: queue.slice(), marks: qm, showIndex: false, emptyText: '(empty)' },
        { type: 'vars', items: { n, remaining, size, leaf }, hot: o.hot || [] },
      ];
    };

    /* the opening shows the finished drawing, so the learner sees the whole input */
    edges.forEach(([a, b]) => drawn.push({ a, b }));
    r.step({
      phase: 0, lines: [1, 5], views: views(),
      html: `<p><b>Goal:</b> this picture is a graph: dots called <b>nodes</b> joined by lines called <b>edges</b>. It is also a tree, which means there is exactly one route between any two nodes. Pick the node to hold the tree up by (the root) so that the tree hangs as short as possible, and return every node that ties for best. The height of a hanging tree is the number of edges on the longest way down from the root.</p>`
        + `<p><b>The plan:</b> the slow way hangs the tree from each of the ${n} nodes in turn and measures it, which walks the whole tree ${n} times. The trick: the best root sits in the middle of the tree, so keep plucking off the outermost nodes, like peeling an onion, until only 1 or 2 nodes are left.</p>`,
    });
    r.step({
      lines: [1, 5], views: views(),
      html: `<p><b>Reading the picture:</b> the drawing is the tree with its ${n} nodes, numbered 0 to ${n - 1}. The <code>degree</code> table will count how many edges touch each node. A node touched by exactly one edge is a <b>leaf</b>, an outermost node. <code>leaves</code> is a queue${L('', ' (a <code>deque</code>, Python\'s double-ended queue)')}, a waiting line where the first one in is the first one out. The chips show <code>remaining</code> (nodes not yet peeled), <code>size</code> (leaves in the current layer) and <code>leaf</code> (the one being peeled).</p>`,
    });

    if (n === 1) {
      r.step({
        lines: [2], done: true, views: views({ nodeMarks: { 0: 'match' } }), answer: { label: 'Best roots', text: '[0]' },
        html: `<p><span class="eq">There is only one node, so it is the only possible root.</span> Return [0].</p>`,
      });
      return r.finish();
    }

    const seen = {};
    const rep = kind => (seen[kind] = (seen[kind] || 0) + 1) > 2;

    edges.forEach(([a, b], k) => {
      adj[a].push(b); adj[b].push(a); degree[a]++; degree[b]++;
      r.step({
        routine: rep('edge'), recap: `edge ${a}–${b} counted: degree[${a}] = ${degree[a]}, degree[${b}] = ${degree[b]}`,
        lines: [6, 7, 8, 9, 10],
        views: views({ nodeMarks: { [a]: 'cur', [b]: 'cur' }, edgeMarks: { [a + '-' + b]: 'cur' }, hotDeg: { [a]: 'cur', [b]: 'cur' } }),
        html: `<p>Edge ${a}–${b}${k === 0 ? ' is read from the input. Each node writes the other into its list of neighbours (<code>adj</code>, the nodes one edge away), and both counts go up by one.' : ' is counted: both ends gain one edge.'}</p><div class="calc">degree[${a}] = <b>${degree[a]}</b>, degree[${b}] = <b>${degree[b]}</b></div>`,
      });
    });

    ids.forEach(i => { if (degree[i] === 1) queue.push(i); });
    remaining = n;
    const hd = {};
    queue.forEach(i => { hd[i] = 'path'; });
    r.step({
      lines: [12, 13, 14, 15], views: views({ hotDeg: hd, hot: ['remaining'] }),
      html: `<p>Every edge is counted. Now scan the table for nodes whose degree is exactly 1. Those are the leaves: ${queue.map(i => `<b>${i}</b>`).join(', ')}. They join the queue (<code>${L('offer', 'append')}</code> adds at the back).</p><div class="calc">${ids.map(i => `degree[${i}] = ${degree[i]}`).join(', ')}</div><p><code>remaining = ${n}</code>: no node has been peeled yet.</p>`,
    });

    while (remaining > 2) {
      round++;
      const sz = queue.length, before = remaining;
      size = sz; remaining -= sz; leaf = '–';
      r.step({
        phase: 1, lines: [16, 17, 18], views: views({ hot: ['size', 'remaining'] }),
        html: `<p>${before} nodes remain, and ${before} &gt; 2, so peel ${round === 1 ? 'a' : 'another'} layer. The queue holds ${sz} ${sz === 1 ? 'leaf' : 'leaves'} right now (${queue.join(', ')}); exactly these form layer ${round}.</p><div class="calc">size = <b>${sz}</b>, remaining = ${before} - ${sz} = <b>${remaining}</b></div>${round === 1 ? `<p>Why peel a whole layer at once? A leaf is the far end of every long route through it, so it can never be the best root while more than 2 nodes remain. Removing all leaves together shortens the tree evenly from every side.</p>` : ''}`,
      });
      for (let k = 0; k < sz; k++) {
        const lf = queue.shift();
        leaf = lf;
        removed.add(lf);
        const live = adj[lf].filter(v => !removed.has(v)), gone = adj[lf].filter(v => removed.has(v));
        adj[lf].forEach(v => { degree[v]--; });
        const nb = live[0];
        const becomes = nb != null && degree[nb] === 1;
        if (becomes) queue.push(nb);
        const kind = becomes ? 'new-leaf' : 'peel';
        const goneTxt = gone.length ? ` The loop also visits ${gone.join(' and ')}, peeled earlier: ${gone.length === 1 ? 'its count drops' : 'their counts drop'} to 0, never to exactly 1, so nothing more happens.` : '';
        const hot = { [lf]: 'cur' };
        if (nb != null) hot[nb] = 'read';
        r.step({
          routine: rep(kind),
          recap: nb == null ? `peeled leaf ${lf}` : `peeled leaf ${lf}: degree[${nb}] dropped to ${degree[nb]}${becomes ? `, so ${nb} joined the queue` : ''}`,
          lines: becomes ? [20, 21, 22, 23] : [20, 21, 22],
          views: views({ nodeMarks: nb == null ? { [lf]: 'cur' } : { [lf]: 'cur', [nb]: 'read' }, edgeMarks: nb == null ? {} : { [lf + '-' + nb]: 'cur', [nb + '-' + lf]: 'cur' }, hotDeg: hot, hot: ['leaf'] }),
          html: `<p>Take leaf <b>${lf}</b> from the front of the queue (<code>${L('poll', 'popleft')}</code>) and peel it off.${nb == null ? '' : ` Its one remaining neighbour, <b>${nb}</b>, loses an edge.`}</p>`
            + (nb == null ? '' : `<div class="calc">degree[${nb}] = ${degree[nb] + 1} - 1 = <b>${degree[nb]}</b></div>`)
            + (nb == null ? '' : becomes
              ? `<p><span class="eq">Degree 1 means ${nb} has just become a leaf of the smaller tree.</span> It joins the back of the queue and waits for the next layer.</p>`
              : `<p>${degree[nb] > 1 ? `${nb} still has ${degree[nb]} edges, so it is not a leaf yet.` : `${nb} is already waiting in the queue, and a count of 0 does not add it again.`}</p>`)
            + (goneTxt ? `<p>${goneTxt.trim()}</p>` : ''),
        });
      }
    }

    leaf = '–';
    const fm = {};
    queue.forEach(i => { fm[i] = 'match'; });
    const never = round === 0;
    r.step({
      phase: 1, lines: [16, 27], done: true, views: views({ nodeMarks: fm, hotDeg: fm, hot: ['remaining'] }),
      answer: { label: 'Best roots', text: `[${queue.join(', ')}]` },
      html: `<p><code>remaining = ${remaining}</code> is not more than 2, so the loop ${never ? 'never runs' : 'stops'}. The queue holds what is left: <b>${queue.join(' and ')}</b>.</p>`
        + `<p><span class="eq">${queue.length === 1 ? `Node ${queue[0]} is the best root.` : `Nodes ${queue.join(' and ')} tie as the best roots.`}</span> ${never ? 'With only two nodes, either one gives a tree of height 1.' : `Each layer took one node off both ends of every longest route, so what survives after ${round} ${round === 1 ? 'layer' : 'layers'} is the exact middle, the point closest to the farthest leaf.`}</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'minimum-height-trees',
    category: 'Graphs',
    title: 'Minimum Height Trees',
    subtitle: 'Peel the leaves layer by layer until the middle is left',
    goal: 'Find which node (or two nodes) to hang a tree from so that it is as short as possible.',
    complexity: 'O(n) time · O(n) space',
    idea: 'A tree with n nodes can be hung from any node; find the roots that give the smallest height. Measuring the height from every node walks the tree n times. The best roots are always the middle of the longest route, so remove all leaves (nodes with one edge) again and again: the last 1 or 2 nodes are the answer.',
    insight: `<span class="k">leaf = node with degree 1 (one edge)</span>
while more than 2 nodes remain: remove every current leaf
removing a leaf lowers its neighbour's degree; degree 1 → new leaf
<span class="k">a tree has 1 centre or 2 centres, never more</span>`,
    code: { lang: 'Java', lines: CODE },
    presets: [
      { label: 'two centres', values: { n: 6, edges: [[3, 0], [3, 1], [3, 2], [3, 4], [5, 4]],
        nodes: [{ id: 0, x: 0, y: 0 }, { id: 1, x: 0, y: 50 }, { id: 2, x: 0, y: 100 }, { id: 3, x: 35, y: 50 }, { id: 4, x: 68, y: 50 }, { id: 5, x: 100, y: 50 }] } },
      { label: 'three arms, one centre', values: { n: 7, edges: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 6]],
        nodes: [{ id: 0, x: 0, y: 15 }, { id: 1, x: 25, y: 15 }, { id: 2, x: 50, y: 15 }, { id: 3, x: 75, y: 15 }, { id: 4, x: 100, y: 15 }, { id: 5, x: 50, y: 58 }, { id: 6, x: 50, y: 100 }] } },
      { label: 'star', values: { n: 4, edges: [[1, 0], [1, 2], [1, 3]],
        nodes: [{ id: 0, x: 10, y: 10 }, { id: 1, x: 50, y: 50 }, { id: 2, x: 90, y: 10 }, { id: 3, x: 50, y: 100 }] } },
      { label: 'only two nodes', values: { n: 2, edges: [[0, 1]],
        nodes: [{ id: 0, x: 25, y: 50 }, { id: 1, x: 75, y: 50 }] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the leaf being peeled, the edge being counted' },
      { tone: 'read', label: 'comparing: the neighbour whose degree is checked' },
      { tone: 'match', label: 'accepted: the best root or roots' },
      { tone: 'path', label: 'remembered: leaves waiting in the queue' },
      { tone: 'dim', label: 'ruled out: peeled off, cannot be a best root' },
    ],
    answerHint: 'The nodes left when at most 2 remain.',
    openAt: 9,
    build,
  });
})();
