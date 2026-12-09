/* Dijkstra's shortest paths with a priority queue and lazy deletion. Graphs come from presets. */
(function () {
  const { recorder, esc, both } = AlgoLab;
  const INF = Infinity;

  function build({ nodes, edges, source, target }, L) {
    const ids = nodes.map(n => n.id);
    const adj = {};
    ids.forEach(id => { adj[id] = []; });
    edges.forEach(e => { adj[e.a].push({ v: e.b, w: e.w }); adj[e.b].push({ v: e.a, w: e.w }); });

    const r = recorder(['Relax edges', 'Read the path']);
    const dist = {}, prev = {}, settled = new Set();
    ids.forEach(id => { dist[id] = INF; prev[id] = null; });
    let pq = [];                                   /* entries { id, d }, kept sorted by d */
    const push = (id, d) => { pq.push({ id, d }); pq.sort((x, y) => x.d - y.d); };   /* stable: ties keep arrival order */
    const show = d => d === INF ? '∞' : d;
    const ent = e => L(`${e.id}:${e.d}`, `(${e.d}, ${e.id})`);   /* Java holds {node, distance}; Python a (distance, node) tuple */
    const PK = L('polled', 'popped'), Poll = L('Poll', 'Pop');

    /* One helper draws every step, so the layout never moves.
     * o: { nodeMarks, edgeMarks, popped, hotDist: [ids], qMarks } */
    const views = (o = {}) => {
      const marks = {};
      settled.forEach(id => { marks[id] = 'done'; });
      Object.assign(marks, o.nodeMarks || {});
      const notes = {};
      ids.forEach(id => { notes[id] = show(dist[id]); });
      const tmarks = {};
      (o.hotDist || []).forEach(id => { const c = ids.indexOf(id); const t = marks[id] === 'read' ? 'read' : 'cur'; tmarks['0,' + c] = t; tmarks['1,' + c] = t; });
      (o.pathCols || []).forEach(id => { const c = ids.indexOf(id); const t = marks[id] === 'bad' ? 'bad' : 'path'; tmarks['0,' + c] = t; tmarks['1,' + c] = t; });
      return [
        { type: 'graph', label: `graph (number above a node = best distance from ${source} so far)`, height: 270,
          nodes, edges, marks, edgeMarks: o.edgeMarks || {}, notes },
        { type: 'array', kind: 'queue', label: L('priority queue (node:distance, smallest first)', 'pq: the heap of (distance, node) tuples, smallest first'), items: pq.map(ent),
          marks: o.qMarks || {}, showIndex: false, emptyText: '(empty)' },
        { type: 'grid', label: 'dist and prev tables', colLabels: ids, rowLabels: ['dist', 'prev'],
          cells: [ids.map(id => show(dist[id])), ids.map(id => prev[id] ?? '–')], marks: tmarks },
        { type: 'vars', items: { source, target, [PK]: o.popped || '–' }, hot: o.popped ? [PK] : [] },
      ];
    };

    r.step({
      phase: 0, lines: [3, 4, 5], views: views(),
      html: `<p>Goal: find the shortest route from <b>${esc(source)}</b> to <b>${esc(target)}</b> in this graph, where the number on each edge (a line between two nodes) is its length.</p><p>Plan: keep taking the closest unfinished node from a waiting list and use its edges to shorten the distances of its neighbours.</p>`,
    });
    r.step({
      lines: [3, 4, 5], views: views(),
      html: `<p>Reading the picture: the number above each node is the best known distance from ${esc(source)}, and ∞ means not reached yet, which is every node right now. The <b>priority queue</b> is a waiting list that always hands back its smallest entry first, ${L('and each entry is written <code>node:distance</code>.', 'and Python calls it a heap. In the code it is <code>pq</code>, a plain list that the <code>heapq</code> functions keep in heap order. Each entry is a tuple (a fixed pair) <code>(distance, node)</code>. The distance comes first, so the smallest distance comes out first.')} The <b>dist and prev tables</b> hold the same distances and, for each node, the node we came from on its best route. The chips show <code>source</code>, <code>target</code> and <code>${PK}</code>, the entry just taken from the queue.</p>`,
    });

    /* Pacing: a step that improves a distance is never routine. Only "no improvement" edge checks may be, once
       each kind has been shown in full twice; they change nothing in the picture. */
    const seen = {};
    const repeat = kind => (seen[kind] = (seen[kind] || 0) + 1) > 2;
    /* Terms are defined once, where they first matter: `oldEntries` turns true when the queue first holds an
       outdated entry, and "stale" is explained at the next poll. */
    let oldEntries = false, staleSaid = false, pushSaid = false, settledSaid = false;

    dist[source] = 0;
    push(source, 0);
    r.step({
      lines: [6, 7, 8, 9], views: views({ hotDist: [source] }),
      html: `<p>${esc(source)} is 0 away from itself, so <code>dist[${esc(source)}]</code> becomes <b>0</b> and <code>${ent({ id: esc(source), d: 0 })}</code> goes into the priority queue as its first entry.</p><p>Taking the closest node first is safe. Any other route to it already costs at least as much, and edge lengths are never negative.</p>`,
    });

    let firstPoll = true;
    while (pq.length) {
      const top = pq.shift(), u = top.id, d = top.d;
      if (d > dist[u]) {
        r.step({
          lines: [11, 12, 13], views: views({ popped: ent(top) }),
          html: `<p>${Poll} the smallest entry: <code>${ent(top)}</code>.</p><p><span class="no">This entry is stale${staleSaid ? '' : ', which means it is an old, worse entry for its node'}.</span> It says ${esc(u)} is ${d} away, but we already know a better distance, <code>dist[${esc(u)}] = ${dist[u]}</code>. It was pushed before the better path was found. Skip it.</p><div class="calc">${d} &gt; ${dist[u]} → continue</div>`,
        });
        staleSaid = true;
        continue;
      }
      r.step({
        lines: [11, 12, 13], views: views({ nodeMarks: { [u]: 'cur' }, popped: ent(top), hotDist: [u] }),
        html: `<p>${Poll} the smallest entry: <code>${ent(top)}</code>. ${staleSaid
          ? `It matches <code>dist[${esc(u)}] = ${dist[u]}</code>, so it is not stale.`
          : oldEntries
            ? `Before using it, check that it is up to date. The queue now holds an old, worse entry for a node, and such an old entry is called <b>stale</b>. This one matches ${esc(u)}'s best distance, <code>dist[${esc(u)}] = ${dist[u]}</code>, so it is not stale.`
            : `It matches the best distance known for ${esc(u)}, <code>dist[${esc(u)}] = ${dist[u]}</code>.`}</p><p>${esc(u)} is the closest node not yet finished, so <b>${d}</b> is its final shortest distance. Now try each edge leaving ${esc(u)}.${firstPoll ? ' Trying an edge is called <b>relaxing</b> it: relaxing an edge means checking whether going through it gives a shorter distance.' : ''}</p>`,
      });
      firstPoll = false;
      if (oldEntries) staleSaid = true;
      for (const { v, w } of adj[u]) {
        const nd = d + w, old = dist[v];
        const em = { [u + '-' + v]: 'cur' };
        if (nd < old) {
          dist[v] = nd; prev[v] = u; push(v, nd);
          const qi = pq.findIndex(e => e.id === v && e.d === nd);
          const pushWord = pushSaid ? 'Push' : L('Push (<code>offer</code> in Java)', 'Push (<code>heapq.heappush</code>)');
          pushSaid = true;
          if (old !== INF) oldEntries = true;
          r.step({
            lines: [14, 15, 16, 17, 18, 19],
            views: views({ nodeMarks: { [u]: 'cur', [v]: 'read' }, edgeMarks: em, popped: ent(top), hotDist: [v], qMarks: { [qi]: 'read' } }),
            html: `<p>Edge ${esc(u)}–${esc(v)} has weight ${w}. Going through ${esc(u)} reaches ${esc(v)} at cost:</p><div class="calc">${d} + ${w} = <b>${nd}</b> &lt; ${show(old)}</div><p><span class="eq">Improved.</span> <code>dist[${esc(v)}]</code> drops from ${show(old)} to <b>${nd}</b>, and <code>prev[${esc(v)}] = ${esc(u)}</code> remembers how we got there. ${pushWord} <code>${ent({ id: esc(v), d: nd })}</code>.${old !== INF ? ` The old entry <code>${ent({ id: esc(v), d: old })}</code> stays in the queue and will be skipped later.` : ''}</p>`,
          });
        } else {
          const why = settled.has(v)
            ? `${esc(v)} is already settled, so its distance ${show(old)} is final and cannot be beaten.`
            : `The path we already have to ${esc(v)} is at least as short, so nothing changes.`;
          r.step({
            routine: repeat(settled.has(v) ? 'settled' : 'not-shorter'),
            recap: `edge ${esc(u)}–${esc(v)}: ${d} + ${w} = ${nd} is not better than ${show(old)}`,
            lines: [14, 15, 16],
            views: views({ nodeMarks: { [u]: 'cur', [v]: 'read' }, edgeMarks: em, popped: ent(top) }),
            html: `<p>Edge ${esc(u)}–${esc(v)} has weight ${w}.</p><div class="calc">${d} + ${w} = <b>${nd}</b>, not smaller than ${show(old)}</div><p><span class="rd">No improvement.</span> ${why}</p>`,
          });
        }
      }
      settled.add(u);
      r.step({
        lines: [10], views: views({ popped: ent(top) }),
        html: `<p>Every edge of ${esc(u)} has been tried. <b>${esc(u)}</b> is settled with distance <b>${d}</b>${settledSaid ? '' : ' (settled means its shortest distance is final)'}.</p><p>${pq.length ? `The queue still has ${pq.length} ${pq.length === 1 ? 'entry' : 'entries'}, so the loop continues.` : 'The queue is empty, so the loop ends.'}</p>`,
      });
      settledSaid = true;
    }

    /* ---- phase 2: walk prev[] back from the target ---- */
    if (dist[target] === INF) {
      r.step({
        phase: 1, lines: [27, 28], done: true,
        views: views({ nodeMarks: { [target]: 'bad' }, pathCols: [target] }),
        answer: { label: 'Shortest path', text: `none (${target} cannot be reached from ${source})` },
        html: `<p><span class="no"><code>dist[${esc(target)}]</code> is still ∞.</span> The queue ran dry and ${esc(target)} was never reached, because no chain of edges connects it to ${esc(source)}.</p><p>There is no path, so return an empty list.</p>`,
      });
      return r.finish();
    }

    const path = [target], pm = { [target]: 'path' }, pe = {};
    r.step({
      phase: 1, lines: [27, 28, 29], views: views({ nodeMarks: pm, edgeMarks: pe, pathCols: [target] }),
      html: `<p>All distances are final. <code>dist[${esc(target)}] = ${dist[target]}</code> is the length of the shortest path, but which nodes are on it?</p><p>Each <code>prev</code> entry points one step back along the best path. Start at the target <b>${esc(target)}</b> and follow the pointers.</p>`,
    });
    let at = target;
    while (prev[at] != null) {
      const p = prev[at];
      pe[p + '-' + at] = 'path'; pm[p] = 'path'; path.unshift(p);
      r.step({
        lines: [29, 30], views: views({ nodeMarks: pm, edgeMarks: pe, pathCols: [at] }),
        html: `<p><code>prev[${esc(at)}] = ${esc(p)}</code>, so the best way into ${esc(at)} came from <b>${esc(p)}</b>. Put ${esc(p)} at the front of the path.</p><div class="calc">${path.map(esc).join(' → ')}</div>`,
      });
      at = p;
    }
    const sum = path.slice(1).map((v, i) => edges.find(e => (e.a === path[i] && e.b === v) || (e.b === path[i] && e.a === v)).w);
    r.step({
      lines: [29, 31], done: true, views: views({ nodeMarks: pm, edgeMarks: pe }),
      answer: { label: 'Shortest path', text: `${path.join(' → ')}, distance ${dist[target]}` },
      html: `<p><code>prev[${esc(source)}]</code> is -1, which means no node comes before it, so we are back at the source and the walk stops.</p><div class="calc">${path.map(esc).join(' → ')}</div><div class="calc">${sum.join(' + ')} = <b>${dist[target]}</b></div><p><span class="eq">This is the shortest path from ${esc(source)} to ${esc(target)}.</span></p>`,
    });
    return r.finish();
  }

  const insight = entry => `<span class="k">relax edge u–v with weight w:</span>
if dist[u] + w &lt; dist[v]:  dist[v] = dist[u] + w, prev[v] = u, push v
<span class="k">${entry} with d &gt; dist[u] is stale → skip it</span>
<span class="k">in the code, nodes A, B, C… are the ints 0, 1, 2…</span>`;

  AlgoLab.register({
    id: 'dijkstra',
    category: 'Advanced Graphs',
    title: "Dijkstra's Shortest Path",
    subtitle: 'Always settle the closest unfinished node',
    goal: 'Find the shortest route between two points on a map of roads with different lengths.',
    complexity: 'O((V + E) log V) time · O(V + E) space',
    idea: 'Find the cheapest route from a source to every node when edges have non-negative weights. Trying every route is exponential. Instead keep a best-known distance per node and repeatedly take the closest unfinished node from a priority queue: its distance is final, so use its edges to improve its neighbours.',
    insight: both(insight('polled entry (u, d)'), insight('popped entry (d, u)')),
    code: {
      lang: 'Java',
      lines: [
        'int[] dijkstra(List<int[]>[] adj, int src, int[] prev) {',
        '    int n = adj.length;',
        '    int[] dist = new int[n];',
        '    Arrays.fill(dist, Integer.MAX_VALUE);',
        '    Arrays.fill(prev, -1);',
        '    dist[src] = 0;',
        '    PriorityQueue<int[]> pq =',
        '        new PriorityQueue<>((x, y) -> x[1] - y[1]);',
        '    pq.offer(new int[]{src, 0});',
        '    while (!pq.isEmpty()) {',
        '        int[] top = pq.poll();',
        '        int u = top[0], d = top[1];',
        '        if (d > dist[u]) continue;  // stale entry',
        '        for (int[] e : adj[u]) {  // e = {node, weight}',
        '            int v = e[0], nd = d + e[1];',
        '            if (nd < dist[v]) {',
        '                dist[v] = nd;',
        '                prev[v] = u;',
        '                pq.offer(new int[]{v, nd});',
        '            }',
        '        }',
        '    }',
        '    return dist;',
        '}',
        '',
        'List<Integer> pathTo(int end, int[] dist, int[] prev) {',
        '    LinkedList<Integer> path = new LinkedList<>();',
        '    if (dist[end] == Integer.MAX_VALUE) return path;',
        '    for (int at = end; at != -1; at = prev[at])',
        '        path.addFirst(at);',
        '    return path;',
        '}',
      ],
    },
    presets: [
      { label: 'direct edge is a trap', values: {
        nodes: [{ id: 'A', x: 0, y: 72 }, { id: 'B', x: 22, y: 8 }, { id: 'C', x: 78, y: 8 }, { id: 'D', x: 100, y: 72 }, { id: 'E', x: 36, y: 100 }],
        edges: [{ a: 'A', b: 'B', w: 3 }, { a: 'B', b: 'C', w: 2 }, { a: 'C', b: 'D', w: 2 }, { a: 'A', b: 'D', w: 10 }, { a: 'A', b: 'E', w: 4 }, { a: 'E', b: 'D', w: 5 }],
        source: 'A', target: 'D' } },
      { label: 'stale queue entry', values: {
        nodes: [{ id: 'A', x: 0, y: 50 }, { id: 'B', x: 33, y: 8 }, { id: 'C', x: 33, y: 100 }, { id: 'D', x: 67, y: 8 }, { id: 'E', x: 67, y: 100 }, { id: 'F', x: 100, y: 50 }],
        edges: [{ a: 'A', b: 'B', w: 7 }, { a: 'A', b: 'C', w: 2 }, { a: 'C', b: 'B', w: 3 }, { a: 'B', b: 'D', w: 1 }, { a: 'C', b: 'E', w: 8 }, { a: 'D', b: 'E', w: 1 }, { a: 'D', b: 'F', w: 6 }, { a: 'E', b: 'F', w: 2 }],
        source: 'A', target: 'F' } },
      { label: 'target unreachable', values: {
        nodes: [{ id: 'A', x: 0, y: 50 }, { id: 'B', x: 30, y: 8 }, { id: 'C', x: 30, y: 100 }, { id: 'D', x: 60, y: 50 }, { id: 'E', x: 100, y: 15 }, { id: 'F', x: 100, y: 90 }],
        edges: [{ a: 'A', b: 'B', w: 2 }, { a: 'A', b: 'C', w: 5 }, { a: 'B', b: 'C', w: 1 }, { a: 'B', b: 'D', w: 6 }, { a: 'C', b: 'D', w: 2 }, { a: 'E', b: 'F', w: 3 }],
        source: 'A', target: 'F' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: node being settled, edge being relaxed' },
      { tone: 'read', label: 'comparing: neighbour being checked' },
      { tone: 'bad', label: 'rejected: target that cannot be reached' },
      { tone: 'path', label: 'remembered: the shortest route traced back at the end' },
      { tone: 'done', label: 'finished: settled, shortest distance is final' },
      { label: 'no colour = not settled yet (the source starts this way)' },
    ],
    answerHint: 'The path is read from prev[] once every distance is final.',
    openAt: 14,
    build,
  });
})();
