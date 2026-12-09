/* Redundant Connection: union-find; the answer is the first edge whose two ends already share a root.
 * Graphs come from presets. Nodes are numbered from 1, as in the problem. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ nodes, edges: pairs }, L) {
    const RA = L('rootA', 'root_a'), RB = L('rootB', 'root_b');
    const n = pairs.length;
    const r = recorder(['Every node alone', 'Add edges one at a time']);
    const edges = pairs.map(([a, b]) => ({ a, b }));
    const parent = Array.from({ length: n + 1 }, (_, i) => i);
    const kept = {};                                   /* edge key -> 'match' once the edge is accepted */
    const eMarks = {};                                 /* index in the edges row -> tone */
    const adj = {};                                    /* accepted edges only, to show the route that already joins two ends */
    for (let i = 1; i <= n; i++) adj[i] = [];
    const walk = x => { const p = [x]; while (parent[x] !== x) { x = parent[x]; p.push(x); } return p; };
    const root = x => walk(x).pop();

    /* One helper draws every step. o: { marks, edgeMarks, pMarks, e, rootA, rootB, hot } */
    const views = (o = {}) => {
      const notes = {};
      for (let i = 1; i <= n; i++) notes[i] = 'root ' + root(i);
      return [
        { type: 'graph', label: 'graph (text above a node = the root of its group)', height: 240,
          nodes, edges, marks: o.marks || {}, edgeMarks: { ...kept, ...(o.edgeMarks || {}) }, notes },
        { type: 'array', label: 'edges (read left to right)', items: pairs.map(([a, b]) => `${a}–${b}`),
          marks: { ...eMarks, ...(o.e != null && !eMarks[o.e] ? { [o.e]: 'cur' } : {}) }, pointers: { e: o.e ?? null }, showIndex: false },
        { type: 'array', label: 'parent (index = node, value = that node\'s parent; index 0 is unused)',
          items: parent.map((p, i) => i === 0 ? '–' : p), marks: { 0: 'dim', ...(o.pMarks || {}) }, showIndex: true },
        { type: 'vars', items: { [RA]: o.rootA ?? '–', [RB]: o.rootB ?? '–' }, hot: o.hot || [] },
      ];
    };

    r.step({
      phase: 0, lines: [4, 5, 6], views: views(),
      html: `<p><b>Goal:</b> these ${n} nodes were joined as a tree (one piece, no loop), and then one extra edge was added. Find an edge that can be removed to get a tree again. If several would do, return the one that comes last in the input.</p>`
        + `<p>Removing each edge in turn and re-checking the whole graph repeats a full walk ${n} times. <b>The plan:</b> add the edges one at a time and keep track of which nodes are already joined. The first edge whose two ends are already joined is the extra one.</p>`,
    });
    r.step({
      lines: [4, 5, 6], views: views(),
      html: `<p><b>Reading the picture:</b> a <b>graph</b> is a set of circles called nodes joined by lines called edges. These edges are not <b>directed</b> (no arrows). A <b>cycle</b> is a loop of edges that returns to its start, and a tree has none. All edges are drawn faintly; each turns green when the code accepts it. The row <code>edges</code> is the input, and <code>e</code> points at the edge being read.</p>`
        + `<p>Joined groups are tracked with <b>union-find</b>: every group has one leader, called its <b>root</b>. <code>parent[x]</code> names the next node on the way from x to its root, and a root is its own parent. <b>find(x)</b> follows parent links from x up to the root. <b>union</b> merges two groups by making one root's parent the other root.</p>`,
    });
    r.step({
      lines: [4, 5, 6], views: views({ pMarks: Object.fromEntries(parent.slice(1).map((_, i) => [i + 1, 'cur'])) }),
      html: `<p>No edge has been added yet, so no node is joined to any other: every node is its own parent, the root of a group of one. Nodes are numbered from 1, so the ${L('array', 'list')} gets ${n + 1} cells and cell 0 is never used.</p><div class="calc">parent[1..${n}] = [${parent.slice(1).join(', ')}]</div>`,
    });

    let shownFlat = 0, saidWalk = false, saidUnion = false;
    for (let idx = 0; idx < n; idx++) {
      const [a, b] = pairs[idx];
      const wa = walk(a), wb = walk(b), ra = wa[wa.length - 1], rb = wb[wb.length - 1];
      const key = a + '-' + b;
      const flat = wa.length === 1 && wb.length === 1;
      const quiet = flat && ++shownFlat > 2;
      const pm = {};
      wa.concat(wb).forEach(x => { pm[x] = 'read'; });
      const say = (x, w) => w.length === 1
        ? `find(${x}): parent[${x}] = ${x}, so ${x} is its own root`
        : `find(${x}): ${w.join(' → ')}, and parent[${w[w.length - 1]}] = ${w[w.length - 1]}, so the root is ${w[w.length - 1]}`;
      const explain = !flat && !saidWalk;
      if (explain) saidWalk = true;
      r.step({
        phase: 1, lines: [7, 8, 9, 17, 18], routine: quiet || undefined,
        recap: quiet ? `edge ${a}–${b}: find gave roots ${ra} and ${rb}` : undefined,
        views: views({ e: idx, marks: { [a]: 'cur', [b]: 'cur' }, edgeMarks: { [key]: 'cur' }, pMarks: pm, rootA: ra, rootB: rb, hot: [RA, RB] }),
        html: `<p>Edge <b>${a}–${b}</b>${idx === 0 ? ' is the first edge' : ''}. Find the root of each end.</p>`
          + `<div class="calc">${say(a, wa)}<br>${say(b, wb)}</div>`
          + (explain ? `<p><code>find</code> keeps stepping to the parent while <code>parent[x]</code> is not x itself. The amber cells are the ones it read on the way.</p>` : ''),
      });

      if (ra === rb) {
        /* The route that already joins a and b, along accepted edges. */
        const prev = { [a]: 0 }, q = [a];
        while (q.length) { const x = q.shift(); for (const y of adj[x]) if (!(y in prev)) { prev[y] = x; q.push(y); } }
        const route = [b];
        while (route[0] !== a) route.unshift(prev[route[0]]);
        const em = { [key]: 'bad' }, nm = {};
        route.forEach((v, k) => { nm[v] = 'path'; if (k) em[route[k - 1] + '-' + v] = 'path'; });
        eMarks[idx] = 'bad';
        const left = n - idx - 1;
        r.step({
          lines: [10], done: true, answer: { label: 'Redundant edge', text: `[${a}, ${b}]` },
          views: views({ e: idx, marks: nm, edgeMarks: em, pMarks: { [ra]: 'read' }, rootA: ra, rootB: rb }),
          html: `<p>Edge ${a}–${b}: both ends have the same root, <b>${ra}</b>, so ${a} and ${b} are already in one group.</p>`
            + `<div class="calc">already joined by ${route.join(' – ')}</div>`
            + `<p><span class="no">Adding ${a}–${b} would close a cycle</span> with that purple route. <span class="eq">Return [${a}, ${b}].</span>${left ? ` The ${left === 1 ? 'last edge is' : `last ${left} edges are`} never read.` : ''}</p>`
            + `<p>This is correct because every edge before it joined two separate groups, so the cycle appears exactly when this edge arrives. That also makes it the edge of the cycle that comes last in the input.</p>`,
        });
        return r.finish();
      }

      parent[ra] = rb; kept[key] = 'match'; eMarks[idx] = 'done';
      adj[a].push(b); adj[b].push(a);
      r.step({
        lines: [10, 11],
        views: views({ e: idx, marks: { [ra]: 'cur', [rb]: 'read' }, pMarks: { [ra]: 'cur', [rb]: 'read' }, rootA: ra, rootB: rb }),
        html: `<p>Edge ${a}–${b}: the roots <b>${ra}</b> and <b>${rb}</b> differ, so ${a} and ${b} were in two separate groups. Joining two separate groups can never close a cycle.</p>`
          + `<div class="calc">parent[${ra}] = <b>${rb}</b></div>`
          + `<p><span class="eq">${saidUnion ? 'Accepted.' : 'Accepted: this is the union.'}</span> ${saidUnion ? `Root ${ra} now hangs under root ${rb}.` : `Only one cell changes: root ${ra} now hangs under root ${rb}, so every node that used to end at ${ra} now ends at ${rb}.`}</p>`,
      });
      saidUnion = true;
    }
    throw new Error('The edges must contain exactly one cycle.');
  }

  AlgoLab.register({
    id: 'redundant-connection',
    category: 'Graphs',
    title: 'Redundant Connection',
    subtitle: 'The first edge whose two ends already share a root',
    goal: 'A tree was given one edge too many. Find the edge to remove so that it is a tree again.',
    complexity: 'O(n²) time as shown · O(n) space',
    idea: 'A tree has no cycle, and one extra edge creates exactly one. Removing each edge in turn and re-checking the graph costs a full walk per edge. Instead add the edges in input order with union-find. An edge whose ends have different roots joins two groups safely. The first edge whose ends already share a root closes the cycle, and it is the answer.',
    insight: both(...[['rootA', 'rootB'], ['root_a', 'root_b']].map(([ra, rb]) => `parent[x] == x          <span class="k">→ x is a root (leader of its group)</span>
find(a) != find(b)      <span class="k">→ safe: union, parent[${ra}] = ${rb}</span>
find(a) == find(b)      <span class="k">→ already joined: redundant edge</span>
<span class="k">faster versions also shorten the parent chains</span>
<span class="k">(path compression, union by size)</span>`)),
    code: { lang: 'Java', lines: [
      'int[] parent;',
      '',
      'int[] findRedundantConnection(int[][] edges) {',
      '    int n = edges.length;',
      '    parent = new int[n + 1];',
      '    for (int i = 1; i <= n; i++) parent[i] = i;',
      '    for (int[] e : edges) {',
      '        int rootA = find(e[0]);',
      '        int rootB = find(e[1]);',
      '        if (rootA == rootB) return e;  // already joined',
      '        parent[rootA] = rootB;         // union',
      '    }',
      '    return new int[0];',
      '}',
      '',
      'int find(int x) {',
      '    while (parent[x] != x) x = parent[x];',
      '    return x;',
      '}',
    ] },
    presets: [
      { label: 'cycle through four nodes', values: { edges: [[1, 2], [3, 4], [2, 3], [4, 5], [1, 4], [5, 6]],
        nodes: [{ id: 1, x: 0, y: 55 }, { id: 2, x: 22, y: 15 }, { id: 3, x: 44, y: 55 }, { id: 4, x: 22, y: 95 }, { id: 5, x: 70, y: 95 }, { id: 6, x: 100, y: 95 }] } },
      { label: 'triangle', values: { edges: [[1, 2], [1, 3], [2, 3]],
        nodes: [{ id: 1, x: 50, y: 12 }, { id: 2, x: 5, y: 88 }, { id: 3, x: 95, y: 88 }] } },
      { label: 'cycle at the far end', values: { edges: [[1, 2], [2, 3], [3, 4], [4, 5], [3, 5]],
        nodes: [{ id: 1, x: 0, y: 55 }, { id: 2, x: 25, y: 55 }, { id: 3, x: 50, y: 55 }, { id: 4, x: 72, y: 12 }, { id: 5, x: 100, y: 62 }] } },
      { label: 'extra edge read early', values: { edges: [[1, 2], [2, 3], [1, 3], [3, 4], [1, 5]],
        nodes: [{ id: 1, x: 35, y: 15 }, { id: 2, x: 0, y: 85 }, { id: 3, x: 70, y: 85 }, { id: 4, x: 100, y: 45 }, { id: 5, x: 72, y: 15 }] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the edge being read, the parent cell being changed' },
      { tone: 'read', label: 'comparing: parent cells that find reads, the two roots compared' },
      { tone: 'match', label: 'accepted: an edge that joined two separate groups' },
      { tone: 'bad', label: 'rejected: the redundant edge, which would close a cycle' },
      { tone: 'path', label: 'remembered: the route that already joins the two ends' },
      { tone: 'done', label: 'finished: input edges already added' },
      { tone: 'dim', label: 'ruled out: parent[0], never used' },
    ],
    answerHint: 'Returned as soon as an edge joins two nodes of the same group.',
    openAt: 5,
    build,
  });
})();
