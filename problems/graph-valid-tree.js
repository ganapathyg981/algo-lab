/* Graph Valid Tree: exactly n - 1 edges, then one breadth-first walk from node 0 must reach every node.
 * Graphs come from presets. */
(function () {
  const { recorder } = AlgoLab;

  function build({ n, nodes, edges: pairs }, L) {
    const T = L('true', 'True'), F = L('false', 'False');
    const r = recorder(['Count the edges', 'Walk from node 0']);
    const edges = pairs.map(([a, b]) => ({ a, b }));
    const m = pairs.length;
    const adj = Array.from({ length: n }, () => []);
    pairs.forEach(([a, b]) => { adj[a].push(b); adj[b].push(a); });
    const seen = new Array(n).fill(false), state = {}, queue = [];
    let count = 0;
    const list = a => a.join(', ');
    const plural = (k, w) => `${k} ${w}${k === 1 ? '' : 's'}`;

    /* One helper draws every step. o: { marks, edgeMarks, seenMarks, node, hot } */
    const views = (o = {}) => [
      { type: 'graph', label: 'graph', height: 240, nodes, edges, marks: { ...state, ...(o.marks || {}) }, edgeMarks: o.edgeMarks || {} },
      { type: 'array', label: 'seen (index = node, ✓ = already found)', items: seen.map(x => x ? '✓' : '·'), marks: o.seenMarks || {}, showIndex: true },
      { type: 'array', kind: 'queue', label: 'queue (found, neighbours not yet checked)', items: queue,
        marks: Object.fromEntries(queue.map((_, k) => [k, 'path'])), showIndex: false, emptyText: '(empty)' },
      { type: 'vars', items: { n, edges: m, count, node: o.node ?? '–' }, hot: o.hot || [] },
    ];

    r.step({
      phase: 0, lines: [2], views: views(),
      html: `<p><b>Goal:</b> decide whether this graph with <b>${n}</b> ${n === 1 ? 'node' : 'nodes'} and <b>${m}</b> ${m === 1 ? 'edge' : 'edges'} is a <b>tree</b>: all in one piece, with no loop anywhere.</p>`
        + `<p>Hunting for loops and for separate pieces one by one is more work than needed. <b>The trick:</b> a tree with n nodes always has exactly n - 1 edges. So first count the edges, then make one walk from node 0 and check that it reaches all ${n} nodes.</p>`,
    });
    r.step({
      lines: [2], views: views(),
      html: `<p><b>Reading the picture:</b> a <b>graph</b> is a set of circles called nodes joined by lines called edges. These edges are not <b>directed</b> (they have no arrow), so each can be walked both ways. A <b>cycle</b> is a loop: a walk along edges that returns to its start without reusing an edge. A graph is <b>connected</b> when every node can be reached from every other.</p>`
        + `<p><code>seen</code> has one cell per node and gets a ✓ when the walk finds that node. The <code>queue</code> is a waiting line of found nodes: they join at the back and leave from the front. The chips show <code>n</code>, the number of <code>edges</code>, the <code>count</code> of nodes the walk has finished, and the <code>node</code> it is standing on.</p>`,
    });

    /* ---- the edge-count test ---- */
    if (m !== n - 1) {
      const marks = {}, em = {};
      let why;
      if (m > n - 1) {
        /* Find the first edge whose ends are already joined, and the route that already joins them. */
        const g = Array.from({ length: n }, () => []);
        let loop = null;
        for (const [a, b] of pairs) {
          const prev = { [a]: -1 }, q = [a];
          while (q.length) { const x = q.shift(); for (const y of g[x]) if (!(y in prev)) { prev[y] = x; q.push(y); } }
          if (b in prev) { loop = [b]; while (prev[loop[0]] !== -1) loop.unshift(prev[loop[0]]); break; }
          g[a].push(b); g[b].push(a);
        }
        loop.forEach((v, k) => { marks[v] = 'bad'; em[v + '-' + loop[(k + 1) % loop.length]] = 'bad'; });
        why = `<p><span class="no">Too many edges.</span> ${n - 1} edges are just enough to hold ${n} nodes together, so an extra edge must join two nodes that were already joined, and that closes a cycle. One such cycle is shown in red:</p><div class="calc">${loop.concat(loop[0]).join(' – ')}</div>`;
      } else {
        const reach = new Set([0]), q = [0];
        while (q.length) { const x = q.shift(); for (const y of adj[x]) if (!reach.has(y)) { reach.add(y); q.push(y); } }
        const cut = [];
        for (let i = 0; i < n; i++) if (!reach.has(i)) { marks[i] = 'bad'; cut.push(i); }
        why = `<p><span class="no">Too few edges.</span> The ${n} nodes start as ${n} separate pieces, and each edge can join at most two pieces into one, so ${plural(m, 'edge')} cannot join them all. Here ${cut.length === 1 ? `node ${cut[0]} is` : `nodes ${list(cut)} are`} cut off from node 0.</p>`;
      }
      r.step({
        lines: [2], done: true, views: views({ marks, edgeMarks: em, hot: ['edges'] }),
        answer: { label: 'Valid tree', text: F },
        html: `<p>Count the edges first.</p><div class="calc">${L('edges.length', 'len(edges)')} = <b>${m}</b>, n - 1 = ${n} - 1 = <b>${n - 1}</b></div>${why}<p>Return ${F}. This is correct because every tree with ${n} nodes has exactly ${n - 1} edges.</p>`,
      });
      return r.finish();
    }
    r.step({
      lines: [2, 5, 6, 7], views: views({ hot: ['edges'] }),
      html: `<p>Count the edges first.</p><div class="calc">${L('edges.length', 'len(edges)')} = <b>${m}</b>, n - 1 = ${n} - 1 = <b>${n - 1}</b></div>`
        + `<p><span class="eq">The count is right</span>, but that alone is not enough: the edges could be bunched into a loop in one place and leave another node cut off. What is left to check is that the graph is connected.</p>`
        + `<p>To prepare the walk, <code>${L('adj.get(a)', 'adj[a]')}</code> is filled with the neighbours of each node a. Every edge <code>[a, b]</code> is stored twice, as "b is next to a" and "a is next to b".</p>`,
    });

    /* ---- breadth-first walk ---- */
    seen[0] = true; queue.push(0); state[0] = 'path';
    r.step({
      phase: 1, lines: [9, 10, 11, 12, 13], views: views({ seenMarks: { 0: 'cur' } }),
      html: `<p>Start the walk at node <b>0</b>: tick <code>seen[0]</code> and put 0 in the queue (${L('<code>offer</code> adds at the back', 'a <code>deque</code>, Python\'s double-ended queue; <code>append</code> adds at the back')}). Any start would do, because in a connected graph every node reaches every other.</p>`,
    });

    let shownSkip = 0, saidPoll = false;
    while (queue.length) {
      const u = queue.shift();
      count++; state[u] = 'cur';
      r.step({
        lines: [14, 15, 16], views: views({ node: u, hot: ['node', 'count'] }),
        html: `<p>${saidPoll ? `Take the front node, <b>${u}</b>.` : `Take the node at the front of the queue (<code>${L('poll', 'popleft')}</code> removes it): <b>${u}</b>.`} <code>count</code> becomes ${count}.</p>`
          + (adj[u].length
            ? `<p>Now look at each neighbour of ${u}: ${list(adj[u])}.</p>`
            : `<p>Node ${u} has no neighbours, so there is nothing to look at.</p>`),
      });
      saidPoll = true;
      for (const v of adj[u]) {
        const em = { [u + '-' + v]: 'cur' };
        if (seen[v]) {
          const quiet = ++shownSkip > 2;
          r.step({
            lines: [17, 18], routine: quiet || undefined,
            recap: quiet ? `from ${u}: neighbour ${v} was already seen, skipped` : undefined,
            views: views({ node: u, marks: { [v]: 'read' }, edgeMarks: em, seenMarks: { [v]: 'read' } }),
            html: `<p>Neighbour <b>${v}</b> of ${u}: <code>seen[${v}]</code> already has its ✓.</p><p><span class="rd">Skip it.</span> ${v} was found earlier, and skipping it makes sure no node is counted twice.</p>`,
          });
        } else {
          seen[v] = true; queue.push(v);
          r.step({
            lines: [17, 18, 19, 20],
            views: views({ node: u, marks: { [v]: 'read' }, edgeMarks: em, seenMarks: { [v]: 'read' } }),
            html: `<p>Neighbour <b>${v}</b> of ${u}: <code>seen[${v}]</code> was empty, so ${v} is new.</p><p><span class="eq">Found.</span> Tick <code>seen[${v}]</code> and add ${v} to the back of the queue, so its own neighbours get checked later.</p>`,
          });
          state[v] = 'path';
        }
      }
      state[u] = 'done';
    }

    if (count === n) {
      for (let i = 0; i < n; i++) state[i] = 'match';
      r.step({
        lines: [23], done: true, views: views({ hot: ['count'] }), answer: { label: 'Valid tree', text: T },
        html: `<p>The queue is empty and <code>count = ${count}</code> equals <code>n = ${n}</code>: the walk reached every node, so the graph is connected.</p>`
          + `<p><span class="eq">Return ${T}.</span> This is correct because a connected graph with exactly n - 1 edges has no edge to spare: closing a cycle would use up an edge that is needed to reach some node.</p>`,
      });
    } else {
      const cut = [];
      for (let i = 0; i < n; i++) if (!seen[i]) cut.push(i);
      r.step({
        lines: [23], done: true, answer: { label: 'Valid tree', text: F },
        views: views({ hot: ['count'], marks: Object.fromEntries(cut.map(i => [i, 'bad'])), seenMarks: Object.fromEntries(cut.map(i => [i, 'bad'])) }),
        html: `<p>The queue is empty, but <code>count = ${count}</code> is less than <code>n = ${n}</code>. <span class="no">${cut.length === 1 ? `Node ${cut[0]} was` : `Nodes ${list(cut)} were`} never reached from node 0.</span></p>`
          + `<p>Return ${F}. The graph is in more than one piece, so it is not a tree. This is correct because the walk follows every edge of every node it finds, so a node it misses has no route to node 0.</p>`,
      });
    }
    return r.finish();
  }

  AlgoLab.register({
    id: 'graph-valid-tree',
    category: 'Graphs',
    title: 'Graph Valid Tree',
    subtitle: 'Exactly n - 1 edges, and one walk reaches every node',
    goal: 'Decide whether a set of points and connecting lines forms a tree: one piece with no loops.',
    complexity: 'O(V + E) time · O(V + E) space',
    idea: 'A tree is a graph that is connected (one piece) and has no cycle (no loop). Checking the two conditions separately is more work than needed. A tree with n nodes always has exactly n - 1 edges, and a connected graph with n - 1 edges cannot contain a cycle. So count the edges, then walk from node 0 and count how many nodes the walk reaches.',
    insight: `edges != n - 1      <span class="k">→ not a tree (more: a cycle, fewer: cut in pieces)</span>
edges == n - 1      <span class="k">→ tree exactly when the walk from 0 reaches all n nodes</span>
<span class="k">the walk is a breadth-first search: nearest nodes first, using a queue</span>`,
    code: { lang: 'Java', lines: [
      'boolean validTree(int n, int[][] edges) {',
      '    if (edges.length != n - 1) return false;',
      '    List<List<Integer>> adj = new ArrayList<>();',
      '    for (int i = 0; i < n; i++) adj.add(new ArrayList<>());',
      '    for (int[] e : edges) {',
      '        adj.get(e[0]).add(e[1]);',
      '        adj.get(e[1]).add(e[0]);',
      '    }',
      '    boolean[] seen = new boolean[n];',
      '    Queue<Integer> queue = new LinkedList<>();',
      '    queue.offer(0);',
      '    seen[0] = true;',
      '    int count = 0;',
      '    while (!queue.isEmpty()) {',
      '        int node = queue.poll();',
      '        count++;',
      '        for (int next : adj.get(node)) {',
      '            if (seen[next]) continue;',
      '            seen[next] = true;',
      '            queue.offer(next);',
      '        }',
      '    }',
      '    return count == n;',
      '}',
    ] },
    presets: [
      { label: 'a valid tree', values: { n: 6, edges: [[0, 1], [0, 2], [0, 3], [1, 4], [3, 5]],
        nodes: [{ id: 0, x: 50, y: 5 }, { id: 1, x: 10, y: 50 }, { id: 2, x: 50, y: 50 }, { id: 3, x: 90, y: 50 }, { id: 4, x: 10, y: 95 }, { id: 5, x: 90, y: 95 }] } },
      { label: 'right count, two pieces', values: { n: 5, edges: [[0, 1], [1, 2], [2, 0], [3, 4]],
        nodes: [{ id: 0, x: 5, y: 50 }, { id: 1, x: 40, y: 8 }, { id: 2, x: 40, y: 92 }, { id: 3, x: 75, y: 50 }, { id: 4, x: 100, y: 50 }] } },
      { label: 'one edge too many', values: { n: 5, edges: [[0, 1], [1, 2], [2, 3], [1, 3], [1, 4]],
        nodes: [{ id: 0, x: 0, y: 50 }, { id: 1, x: 35, y: 50 }, { id: 2, x: 70, y: 8 }, { id: 3, x: 70, y: 92 }, { id: 4, x: 22, y: 95 }] } },
      { label: 'a single node', values: { n: 1, edges: [], nodes: [{ id: 0, x: 50, y: 50 }] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the node the walk stands on, the edge being followed' },
      { tone: 'read', label: 'comparing: the neighbour whose seen mark is checked' },
      { tone: 'match', label: 'accepted: every node reached, a valid tree' },
      { tone: 'bad', label: 'rejected: a cycle, or nodes that cannot be reached' },
      { tone: 'path', label: 'remembered: found nodes waiting in the queue' },
      { tone: 'done', label: 'finished: node whose neighbours are all checked' },
    ],
    answerHint: 'Known after the edge count, or once the walk ends.',
    openAt: 6,
    build,
  });
})();
