/* Number of Connected Components in an Undirected Graph: union-find with a parent array. Graphs come from presets. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ n, nodes, edges: pairs }, L) {
    const RA = L('rootA', 'root_a'), RB = L('rootB', 'root_b');   /* chip names: the two roots as the code calls them */
    const r = recorder(['Every node alone', 'Join along each edge']);
    const edges = pairs.map(([a, b]) => ({ a, b }));
    const parent = Array.from({ length: n }, (_, i) => i);
    const kept = {};                                   /* edge key -> 'match' (joined two groups) | 'dim' (changed nothing) */
    let count = n;
    const walk = x => { const p = [x]; while (parent[x] !== x) { x = parent[x]; p.push(x); } return p; };
    const root = x => walk(x).pop();
    const plural = (k, w) => `${k} ${w}${k === 1 ? '' : 's'}`;

    /* One helper draws every step. o: { marks, edgeMarks, pMarks, rootA, rootB, hot, started } */
    const views = (o = {}) => {
      const notes = {};
      for (let i = 0; i < n; i++) notes[i] = 'root ' + root(i);
      return [
        { type: 'graph', label: 'graph (text above a node = the root of its group)', height: 240,
          nodes, edges, marks: o.marks || {}, edgeMarks: { ...kept, ...(o.edgeMarks || {}) }, notes },
        { type: 'array', label: 'parent (index = node, value = that node\'s parent)', items: parent, marks: o.pMarks || {}, showIndex: true },
        { type: 'vars', items: { count, [RA]: o.rootA ?? '–', [RB]: o.rootB ?? '–' }, hot: o.hot || [] },
      ];
    };

    r.step({
      phase: 0, lines: [4, 5, 6], views: views(),
      html: `<p><b>Goal:</b> count the connected components of this graph with <b>${n}</b> ${n === 1 ? 'node' : 'nodes'}. A connected component is a group of nodes that can all reach each other along edges, with no edge leaving the group.</p>`
        + `<p>Testing every pair of nodes for a route between them walks the same edges again and again. <b>The plan:</b> start with every node as its own group, then read the edges once, and each time an edge joins two different groups, merge them and count one group fewer.</p>`,
    });
    r.step({
      lines: [4, 5, 6], views: views(),
      html: `<p><b>Reading the picture:</b> a <b>graph</b> is a set of circles called nodes joined by lines called edges. These edges are not <b>directed</b> (no arrows), so each joins its two ends both ways. A <b>cycle</b> is a loop of edges that returns to its start.</p>`
        + `<p>The groups are tracked with <b>union-find</b>: every group has one leader, called its <b>root</b>. <code>parent[x]</code> names the next node on the way from x to its root, and a root is its own parent. <b>find(x)</b> follows parent links from x until it stands on the root. <b>union</b> merges two groups by making one root's parent the other root. The chips show <code>count</code>, the number of groups so far, and the two roots just found.</p>`,
    });
    r.step({
      lines: [4, 5, 6], views: views({ pMarks: Object.fromEntries(parent.map((_, i) => [i, 'cur'])), hot: ['count'] }),
      html: `<p>Before any edge is read, no node is joined to any other. So every node is its own parent, which makes it the root of a group of one, and there are <code>count = ${n}</code> ${n === 1 ? 'group' : 'groups'}.</p><div class="calc">parent = [${parent.join(', ')}]</div>`,
    });

    let shownFlat = 0, saidWalk = false, saidUnion = false, saidSame = false;
    pairs.forEach(([a, b], idx) => {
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
        phase: 1, lines: [7, 8, 9, 19, 20], routine: quiet || undefined,
        recap: quiet ? `edge ${a}–${b}: find gave roots ${ra} and ${rb}` : undefined,
        views: views({ marks: { [a]: 'cur', [b]: 'cur' }, edgeMarks: { [key]: 'cur' }, pMarks: pm, rootA: ra, rootB: rb, hot: [RA, RB] }),
        html: `<p>Edge <b>${a}–${b}</b>${idx === 0 ? ' is the first edge' : ''}. Find the root of each end.</p>`
          + `<div class="calc">${say(a, wa)}<br>${say(b, wb)}</div>`
          + (explain ? `<p><code>find</code> keeps stepping to the parent while <code>parent[x]</code> is not x itself. The amber cells are the ones it read on the way.</p>` : ''),
      });
      if (ra !== rb) {
        parent[ra] = rb; count--; kept[key] = 'match';
        r.step({
          lines: [10, 11, 12],
          views: views({ marks: { [ra]: 'cur', [rb]: 'read' }, edgeMarks: { [key]: 'cur' }, pMarks: { [ra]: 'cur', [rb]: 'read' }, rootA: ra, rootB: rb, hot: ['count'] }),
          html: `<p>Edge ${a}–${b}: the roots <b>${ra}</b> and <b>${rb}</b> differ, so ${a} and ${b} were in two separate groups, and this edge joins them.</p>`
            + `<div class="calc">parent[${ra}] = <b>${rb}</b> &nbsp; count = ${count + 1} - 1 = <b>${count}</b></div>`
            + `<p><span class="eq">${saidUnion ? 'Union.' : 'This is the union.'}</span> ${saidUnion ? `Root ${ra} now hangs under root ${rb}.` : `Only one cell changes: root ${ra} now hangs under root ${rb}, so every node that used to end at ${ra} now ends at ${rb}.`} Two groups became one.</p>`,
        });
        saidUnion = true;
      } else {
        kept[key] = 'dim';
        r.step({
          lines: [10],
          views: views({ marks: { [a]: 'read', [b]: 'read' }, edgeMarks: { [key]: 'read' }, pMarks: { [ra]: 'read' }, rootA: ra, rootB: rb }),
          html: `<p>Edge ${a}–${b}: both ends have the same root, <b>${ra}</b>.</p><div class="calc">${RA} = ${ra}, ${RB} = ${rb} → same group</div>`
            + `<p><span class="rd">Nothing to merge.</span> ${a} and ${b} were already joined through other edges, so this edge ${saidSame ? 'changes nothing' : 'only closes a cycle inside the group'}. <code>count</code> stays ${count}.</p>`,
        });
        saidSame = true;
      }
    });

    const groups = {};
    for (let i = 0; i < n; i++) (groups[root(i)] = groups[root(i)] || []).push(i);
    const roots = Object.keys(groups).map(Number);
    r.step({
      lines: [15], done: true, answer: { label: 'Components', text: count },
      views: views({ marks: Object.fromEntries(roots.map(x => [x, 'match'])), pMarks: Object.fromEntries(roots.map(x => [x, 'match'])), hot: ['count'] }),
      html: `<p>${pairs.length ? 'Every edge has been read.' : 'There are no edges to read, so nothing was merged.'} <span class="eq">Return count = ${count}.</span></p>`
        + `<div class="calc">${roots.map(x => `{${groups[x].join(', ')}}`).join(' &nbsp; ')}</div>`
        + `<p>${roots.length === 1 ? 'The green node is the only root left, so there is one component.' : `The green nodes are the ${roots.length} roots left, one per component.`} This is correct because the count started at ${n} and dropped by exactly one each time an edge joined two separate groups${n === count ? ', which never happened here' : ` (${plural(n - count, 'time')})`}.</p>`,
    });
    return r.finish();
  }

  const insight = union => `parent[x] == x          <span class="k">→ x is a root (leader of its group)</span>
find(x)                 <span class="k">→ follow parent links from x up to its root</span>
find(a) != find(b)      <span class="k">→ union: ${union}</span>
<span class="k">faster versions also shorten the parent chains</span>
<span class="k">(path compression, union by size)</span>`;

  AlgoLab.register({
    id: 'number-of-connected-components-in-an-undirected-graph',
    category: 'Graphs',
    title: 'Number of Connected Components In An Undirected Graph',
    subtitle: 'Union-find: merge groups edge by edge and count what is left',
    goal: 'Count how many separate groups of joined-up points a graph has.',
    complexity: 'O(E · n) time as shown · O(n) space',
    idea: 'A connected component is a group of nodes that can reach each other. Testing every pair of nodes for a route repeats the same walking. Union-find instead gives every group one root: start with n groups of one node, and for each edge find the roots of its two ends. If the roots differ, merge the groups and count one fewer.',
    insight: both(insight('parent[rootA] = rootB, count--'), insight('parent[root_a] = root_b, count -= 1')),
    code: { lang: 'Java', lines: [
      'int[] parent;',
      '',
      'int countComponents(int n, int[][] edges) {',
      '    parent = new int[n];',
      '    for (int i = 0; i < n; i++) parent[i] = i;',
      '    int count = n;',
      '    for (int[] e : edges) {',
      '        int rootA = find(e[0]);',
      '        int rootB = find(e[1]);',
      '        if (rootA != rootB) {',
      '            parent[rootA] = rootB;  // union',
      '            count--;',
      '        }',
      '    }',
      '    return count;',
      '}',
      '',
      'int find(int x) {',
      '    while (parent[x] != x) x = parent[x];',
      '    return x;',
      '}',
    ] },
    presets: [
      { label: 'three groups', values: { n: 7, edges: [[0, 1], [1, 2], [3, 4], [0, 2], [5, 3]],
        nodes: [{ id: 0, x: 0, y: 30 }, { id: 1, x: 19, y: 72 }, { id: 2, x: 38, y: 30 }, { id: 3, x: 69, y: 72 }, { id: 4, x: 88, y: 30 }, { id: 5, x: 50, y: 30 }, { id: 6, x: 100, y: 72 }] } },
      { label: 'a chain and a pair', values: { n: 5, edges: [[0, 1], [1, 2], [3, 4]],
        nodes: [{ id: 0, x: 0, y: 30 }, { id: 1, x: 30, y: 30 }, { id: 2, x: 60, y: 30 }, { id: 3, x: 40, y: 95 }, { id: 4, x: 80, y: 95 }] } },
      { label: 'everything joins up', values: { n: 6, edges: [[0, 1], [2, 3], [4, 5], [1, 3], [0, 2], [3, 5]],
        nodes: [{ id: 0, x: 0, y: 55 }, { id: 1, x: 25, y: 15 }, { id: 2, x: 25, y: 95 }, { id: 3, x: 50, y: 55 }, { id: 4, x: 100, y: 55 }, { id: 5, x: 75, y: 55 }] } },
      { label: 'no edges', values: { n: 4, edges: [],
        nodes: [{ id: 0, x: 10, y: 50 }, { id: 1, x: 37, y: 50 }, { id: 2, x: 63, y: 50 }, { id: 3, x: 90, y: 50 }] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the edge being read, the parent cell being changed' },
      { tone: 'read', label: 'comparing: parent cells that find reads, the two roots compared' },
      { tone: 'match', label: 'accepted: an edge that joined two groups; at the end, one root per component' },
      { tone: 'dim', label: 'ruled out: an edge inside a group that was already joined' },
    ],
    answerHint: 'count is final once every edge has been read.',
    openAt: 5,
    build,
  });
})();
