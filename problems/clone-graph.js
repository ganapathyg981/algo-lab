/* Clone Graph: depth-first search with a hash map from each original node to its copy. Graphs come from presets. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ nodes, adj, start }, L) {
    const MAP = L('map', 'dictionary'), FN = L('cloneGraph', 'clone_graph'), NIL = L('null', 'None');
    const r = recorder(['Copy the graph']);
    const ids = nodes.map(n => n.id);
    const cid = v => v + '′';                       /* id and label of the copy of v */
    const origEdges = [];
    ids.forEach(a => (adj[a] || []).forEach(b => { if (a < b) origEdges.push({ a, b }); }));
    const copies = new Set();                      /* originals that have a copy */
    const copyEdges = [];                          /* directed: one per entry in a copy's neighbour list */
    const stack = [];                              /* running and paused calls */
    const finished = new Set();

    /* One helper draws every step. o: { read, hit, wrote, newEdge, final } */
    const views = (o = {}) => {
      const om = {};
      finished.forEach(v => { om[v] = 'done'; });
      stack.forEach(v => { om[v] = 'path'; });
      if (stack.length) om[stack[stack.length - 1]] = 'cur';
      if (o.read != null) om[o.read] = 'read';
      const cm = {}, cem = {};
      if (o.wrote != null) cm[cid(o.wrote)] = 'cur';
      if (o.hit != null) cm[cid(o.hit)] = 'read';
      if (o.newEdge) cem[o.newEdge] = 'cur';
      if (o.final) { copies.forEach(v => { cm[cid(v)] = 'match'; }); copyEdges.forEach(e => { cem[e.a + '-' + e.b] = 'match'; }); }
      const mm = {};
      if (o.wrote != null) mm['0,' + ids.indexOf(o.wrote)] = 'cur';
      if (o.hit != null) mm['0,' + ids.indexOf(o.hit)] = 'read';
      const top = stack.length ? stack[stack.length - 1] : null;
      return [
        { type: 'graph', label: 'original graph (given)', height: 190, nodes, edges: origEdges, marks: om },
        { type: 'graph', label: 'the copy being built (an arrow a′ → b′ means b′ is in the neighbour list of a′)', height: 190,
          nodes: nodes.filter(n => copies.has(n.id)).map(n => ({ id: cid(n.id), x: n.x, y: n.y })),
          edges: copyEdges, marks: cm, edgeMarks: cem },
        { type: 'grid', label: L('copies: hash map from an original node to its copy', 'copies: dictionary from an original node to its copy'), colLabels: ids.length ? ids.map(String) : ['–'], rowLabels: ['copy'],
          cells: [ids.length ? ids.map(v => copies.has(v) ? cid(v) : '') : ['']], marks: mm },
        { type: 'array', kind: 'stack', label: 'call stack: calls that have started and not finished yet', items: stack.map(v => `${FN}(${v})`),
          marks: stack.length ? { [stack.length - 1]: 'cur' } : {}, emptyText: '(no call running)' },
        { type: 'vars', items: { node: top ?? '–', nb: o.nb ?? '–' }, hot: o.nb != null ? ['nb'] : [] },
      ];
    };

    const nEdges = origEdges.length;
    r.step({
      lines: [1, 3], views: views(),
      html: start == null
        ? `<p><b>Goal:</b> make a complete, separate copy of a graph and return the copy of the starting node. This time the graph given is empty: the starting node is <code>${NIL}</code>, ${L('Java', 'Python')}'s word for "no object".</p><p><b>The plan:</b> normally, visit every node once, build a new node for it, and wire the new nodes together the same way. Here there is nothing to visit.</p>`
        : `<p><b>Goal:</b> make a complete, separate copy (a <b>deep copy</b>) of this graph of ${ids.length} ${ids.length === 1 ? 'node' : 'nodes'} and ${nEdges} ${nEdges === 1 ? 'edge' : 'edges'}, starting from node <b>${start}</b>. The copy must use brand-new nodes, wired together exactly like the originals.</p>`
          + `<p><b>The plan:</b> walk the graph from node ${start}, making one new node for each original. The danger is walking in circles and copying a node twice, so a table remembers "this original already has that copy". Every later meeting with the same original reuses the copy from the table.</p>`,
    });
    r.step({
      lines: [1, 3], views: views(),
      html: `<p><b>Reading the picture:</b> a <b>graph</b> is a set of circles called <b>nodes</b> joined by lines called <b>edges</b>, and the nodes joined to a node are its <b>neighbours</b>. The top drawing is the original, the second is the copy, empty for now, where 1′ will mean "the copy of 1". <code>copies</code> is a ${L('<b>hash map</b>', '<b>dictionary</b> (a <code>dict</code>, Python\'s hash map)')}: a table that finds the value stored for a key in one step, here from an original node to its copy. The <b>call stack</b> lists the calls of <code>${FN}</code> that are still running, newest on top. The chips show <code>node</code>, the node the running call is copying, and <code>nb</code>, the neighbour it is looking at.</p>`,
    });

    if (start == null) {
      r.step({
        lines: [3, 4], views: views(), done: true, answer: { label: 'Cloned', text: `${NIL} (empty graph)` },
        html: `<p><code>${L('node == null', 'node is None')}</code>, so there is nothing to copy.</p><p><span class="eq">Return ${NIL}.</span> The copy of an empty graph is an empty graph, and this check also keeps the next lines from reading a node that does not exist.</p>`,
      });
      return r.finish();
    }

    const seen = {};
    const repeat = (kind, keep = 2) => (seen[kind] = (seen[kind] || 0) + 1) > keep;
    let saidRecursion = false, saidHit = false, saidReturn = false, saidDfs = false;
    const list = v => (adj[v] || []).length ? `[${adj[v].join(', ')}]` : '[] (none)';

    /* The step that announces the call and creates the copy is recorded here; the caller records the return. */
    function clone(v, from) {
      stack.push(v);
      copies.add(v);
      const lead = from == null
        ? `<p>The first call is <code>${FN}(${v})</code>. Node ${v} is not <code>${NIL}</code> and the ${MAP} has no copy of it yet.</p>`
        : `<p>Neighbour <b>${v}</b> of node ${from} has no copy in the ${MAP} yet. So <code>${FN}(${v})</code> starts${saidRecursion ? ` and <code>${FN}(${from})</code> waits.` : `. This is <b>recursion</b>: the ${L('method', 'function')} calls itself for the neighbour, and when that call finishes it comes back here. Until then <code>${FN}(${from})</code> waits, shown purple.`}</p>`;
      if (from != null) saidRecursion = true;
      const dfsNote = from != null && !saidDfs
        ? `<p>Going deeper along one neighbour before trying the others is called <b>depth-first search</b> (DFS).</p>` : '';
      if (from != null) saidDfs = true;
      r.step({
        lines: from == null ? [3, 4, 5, 7, 8] : [10, 5, 7, 8], views: views({ wrote: v }),
        routine: from != null && repeat('create', 3), recap: `${FN}(${v}) started: made ${cid(v)} and stored ${v} → ${cid(v)}`,
        html: lead + `<div class="calc">${L(`copy = new Node(${v}) → ${cid(v)} &nbsp;&nbsp; copies.put(${v}, ${cid(v)})`, `copy = Node(${v}) → ${cid(v)} &nbsp;&nbsp; copies[${v}] = ${cid(v)}`)}</div>`
          + (from == null ? `<p>Make the new node <b>${cid(v)}</b> and store the pair in the ${MAP} <b>before</b> looking at any neighbour. That way, if the walk comes back round to ${v}, the ${MAP} already has the answer.</p>` : `<p>${cid(v)} is created with an empty neighbour list and remembered in the ${MAP} straight away.</p>`)
          + dfsNote,
      });
      if (!(adj[v] || []).length) {
        r.step({
          lines: [9, 11], views: views(),
          html: `<p>Node ${v} has no neighbours, so the loop has nothing to do and ${cid(v)} keeps an empty neighbour list.</p>`,
        });
      }
      for (const nb of adj[v] || []) {
        const key = cid(v) + '-' + cid(nb);
        if (copies.has(nb)) {
          copyEdges.push({ a: cid(v), b: cid(nb), directed: true });
          r.step({
            lines: [9, 10, 5, 6], views: views({ read: nb, hit: nb, newEdge: key, nb }),
            routine: repeat('hit'), recap: `${nb} already had a copy: ${cid(nb)} added to the neighbours of ${cid(v)}`,
            html: `<p>Node ${v} has neighbours ${list(v)}. Next one: <b>${nb}</b>. <code>${FN}(${nb})</code> is called, but the ${MAP} already holds a copy of ${nb}.</p>`
              + `<div class="calc">${L(`copies.containsKey(${nb}) → true`, `${nb} in copies → True`)} → return ${cid(nb)}</div>`
              + `<p>${saidHit ? `No new node is made. ${cid(nb)} joins the neighbour list of ${cid(v)}.` : `<span class="eq">Reuse it.</span> The call returns at once with the existing ${cid(nb)}, and that node is added to the neighbour list of ${cid(v)}: the new arrow. Without the ${MAP}, a second copy of ${nb} would be made here, and the walk would go round and round between ${v} and ${nb} for ever. A node that already has a copy counts as <b>visited</b>.`}</p>`,
          });
          saidHit = true;
        } else {
          clone(nb, v);
          stack.pop();
          finished.add(nb);
          copyEdges.push({ a: cid(v), b: cid(nb), directed: true });
          r.step({
            lines: [11, 10], views: views({ hit: nb, newEdge: key, nb }),
            routine: repeat('return'), recap: `${FN}(${nb}) returned ${cid(nb)}: added to the neighbours of ${cid(v)}`,
            html: `<p><code>${FN}(${nb})</code> has gone through all neighbours of ${nb} and returns its copy, <b>${cid(nb)}</b>. ${saidReturn ? `Back in <code>${FN}(${v})</code>,` : `Its line leaves the call stack, and the waiting call <code>${FN}(${v})</code> carries on exactly where it stopped:`} ${cid(nb)} is added to the neighbour list of ${cid(v)}.</p>`
              + `<div class="calc">${cid(v)}.neighbors.${L('add', 'append')}(${cid(nb)})</div>`,
          });
          saidReturn = true;
        }
      }
    }

    clone(start, null);
    stack.pop();
    finished.add(start);
    const all = ids.every(v => copies.has(v));
    r.step({
      lines: [11], views: views({ final: true }), done: true,
      answer: { label: 'Cloned', text: `${copies.size} new ${copies.size === 1 ? 'node' : 'nodes'}, ${copyEdges.length / 2} ${copyEdges.length / 2 === 1 ? 'edge' : 'edges'}, returns ${cid(start)}` },
      html: `<p>The first call has finished its loop and returns <b>${cid(start)}</b>, the copy of the starting node.</p>`
        + `<p><span class="eq">The copy is complete.</span> ${all ? 'Every' : 'Every reachable'} original node got exactly one new node, because the ${MAP} stopped second copies, and every neighbour list was rebuilt entry by entry${copyEdges.length ? `: ${copyEdges.length} arrows, two for each of the ${copyEdges.length / 2} ${copyEdges.length / 2 === 1 ? 'edge' : 'edges'} (one in each direction)` : ''}. No copy points at an original node.</p>`,
    });
    return r.finish();
  }

  const idea = (aMap, map) => `Each node holds a value and a list of its neighbours, and we must return a deep copy of the whole graph. Simply copying a node and then its neighbours runs in circles, because neighbours point back at each other. The trick is ${aMap} from every original node to its copy: make the copy, store it in the ${map} first, then fill its neighbour list by cloning each neighbour, reusing the ${map} entry whenever one exists.`;
  const insight = (cls, map) => `<span class="k">${cls}</span>
copies[original] = its copy   <span class="k">(also the "visited" record)</span>
clone(node): in the ${map} → return that copy
  otherwise  make a copy, store it in the ${map},
             then add clone(neighbour) for each neighbour`;
  const P = (id, x, y) => ({ id, x, y });
  AlgoLab.register({
    id: 'clone-graph',
    category: 'Graphs',
    title: 'Clone Graph',
    subtitle: both('Depth-first search with a map from each node to its copy', 'Depth-first search with a dictionary from each node to its copy'),
    goal: 'Build a brand-new graph that has the same nodes and connections as a given one, without sharing any node with it.',
    complexity: 'O(nodes + edges) time · O(nodes) space',
    idea: both(idea('a hash map', 'map'), idea('a dictionary (Python\'s hash map)', 'dictionary')),
    insight: both(insight('class Node { int val; List&lt;Node&gt; neighbors; }', 'map'), insight('class Node: val, neighbors (a list of nodes)', 'dictionary')),
    code: {
      lang: 'Java',
      lines: [
        'Map<Node, Node> copies = new HashMap<>();  // old -> copy',
        '',
        'Node cloneGraph(Node node) {',
        '    if (node == null) return null;',
        '    if (copies.containsKey(node))',
        '        return copies.get(node);   // reuse the copy',
        '    Node copy = new Node(node.val);',
        '    copies.put(node, copy);   // store BEFORE going deeper',
        '    for (Node nb : node.neighbors)',
        '        copy.neighbors.add(cloneGraph(nb));',
        '    return copy;',
        '}',
      ],
    },
    presets: [
      { label: 'square', values: { start: 1,
        nodes: [P(1, 10, 10), P(2, 90, 10), P(3, 90, 95), P(4, 10, 95)],
        adj: { 1: [2, 4], 2: [1, 3], 3: [2, 4], 4: [1, 3] } } },
      { label: 'triangle with a tail', values: { start: 1,
        nodes: [P(1, 0, 55), P(2, 40, 10), P(3, 40, 100), P(4, 75, 10), P(5, 100, 80)],
        adj: { 1: [2, 3], 2: [1, 3, 4], 3: [1, 2], 4: [2, 5], 5: [4] } } },
      { label: 'single node', values: { start: 1, nodes: [P(1, 50, 55)], adj: { 1: [] } } },
      { label: 'empty graph', values: { start: null, nodes: [], adj: {} } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the node the running call copies, and what was just added to the copy' },
      { tone: 'read', label: both('looked at: a neighbour found in the map, and its copy', 'looked at: a neighbour found in the dictionary, and its copy') },
      { tone: 'match', label: 'accepted: the finished copy' },
      { tone: 'path', label: 'remembered: nodes whose call is waiting for a deeper call' },
      { tone: 'done', label: 'finished: nodes whose call has returned' },
    ],
    answerHint: 'The answer is the copy of the starting node.',
    openAt: 5,
    build,
  });
})();
