/* Is Graph Bipartite: two-colouring by breadth-first search. Graphs come from presets as adjacency lists plus node positions.
 * The two colours are written as node notes (A / B), so tones keep their fixed meaning. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ graph, nodes }, L) {
    const T = L('true', 'True'), F = L('false', 'False');
    const n = graph.length;
    if (n > 7) throw new Error('At most 7 nodes.');
    const r = recorder(['Colour and check', 'Answer']);
    const edges = [];
    graph.forEach((nbrs, a) => nbrs.forEach(b => { if (a < b) edges.push({ a, b }); }));
    const ekey = (a, b) => Math.min(a, b) + '-' + Math.max(a, b);
    const color = new Array(n).fill(0);
    const state = {};                                  /* node -> 'path' (in queue) | 'done' */
    const queue = [];
    const name = c => (c === 1 ? 'A' : c === -1 ? 'B' : '–');
    const list = a => a.join(', ');

    /* One helper draws every step. o: { marks, edgeMarks, cMarks, start, node, hot } */
    const views = (o = {}) => {
      const notes = {};
      for (let i = 0; i < n; i++) notes[i] = name(color[i]);
      return [
        { type: 'graph', label: 'graph (letter above a node = its side, A or B; – = no side yet)', height: 240,
          nodes, edges, marks: { ...state, ...(o.marks || {}) }, edgeMarks: o.edgeMarks || {}, notes },
        { type: 'array', label: 'color (index = node; 1 = side A, -1 = side B, 0 = none yet)', items: color, marks: o.cMarks || {}, showIndex: true },
        { type: 'array', kind: 'queue', label: 'queue (coloured nodes whose neighbours are not checked yet)', items: queue,
          marks: Object.fromEntries(queue.map((_, k) => [k, 'path'])), showIndex: false, emptyText: '(empty)' },
        { type: 'vars', items: { start: o.start ?? '–', node: o.node ?? '–' }, hot: o.hot || [] },
      ];
    };

    r.step({
      phase: 0, lines: [1, 2, 3], views: views(),
      html: `<p><b>Goal:</b> decide whether the <b>${n}</b> nodes of this graph can be split into two sides, A and B, so that every edge joins a node on side A to a node on side B. A graph that allows this is called <b>bipartite</b>.</p>`
        + `<p>Trying every way to split ${n} nodes means 2<sup>${n}</sup> = ${2 ** n} splits, and the number doubles with each extra node. <b>The plan:</b> put one node on side A, then let the edges force everything else: every neighbour of an A node must be B, every neighbour of a B node must be A. If an edge ever has the same side at both ends, no split works.</p>`,
    });
    r.step({
      lines: [1, 2, 3], views: views(),
      html: `<p><b>Reading the picture:</b> a <b>graph</b> is a set of circles called nodes joined by lines called edges. The input <code>graph[i]</code> lists the neighbours of node i, the nodes it shares an edge with. The letter above a node is its side.</p>`
        + `<p><code>color</code> stores the same thing as numbers: 1 for A, -1 for B, 0 for "no side yet". Using 1 and -1 makes "the other side" simply the minus sign. The <b>queue</b> is a waiting line: nodes join at the back and leave from the front. The chips show <code>start</code>, where the current colouring began, and the <code>node</code> whose neighbours are being checked.</p>`,
    });

    const seen = {};
    const rep = (kind, keep) => (seen[kind] = (seen[kind] || 0) + 1) > keep;
    let skipped = [], starts = 0, saidPoll = false, saidOk = false, saidColour = false;

    for (let start = 0; start < n; start++) {
      if (color[start] !== 0) { skipped.push(start); continue; }
      queue.push(start); color[start] = 1; state[start] = 'path';
      starts++;
      const skipNote = skipped.length ? `${skipped.length === 1 ? `Node ${skipped[0]} already has` : `Nodes ${list(skipped)} already have`} a side, so the outer loop skips ${skipped.length === 1 ? 'it' : 'them'}. ` : '';
      skipped = [];
      r.step({
        phase: 0, lines: [4, 5, 6, 7, 8], views: views({ start, cMarks: { [start]: 'cur' }, hot: ['start'] }),
        html: starts === 1
          ? `<p>Start at node <b>${start}</b>. It has no side yet, and nothing forces one, so put it on side A.</p><div class="calc">color[${start}] = <b>1</b> (A)</div><p>It joins the queue, which holds every node that has a side but whose neighbours have not been checked yet.</p>`
          : `<p>${skipNote}Node <b>${start}</b> still has no side: no edge leads to it from the nodes coloured so far, so it sits in a separate piece of the graph. Nothing forces its side, so start again here with side A.</p><div class="calc">color[${start}] = <b>1</b> (A)</div>`,
      });

      while (queue.length) {
        const node = queue.shift();
        state[node] = 'cur';
        const nbrs = graph[node];
        const other = name(-color[node]);
        r.step({
          phase: 0, lines: [10], views: views({ start, node, cMarks: { [node]: 'cur' }, hot: ['node'] }),
          html: `<p>${saidPoll ? `Take the front node, <b>${node}</b>.` : `Take the node at the front of the queue (${L('<code>poll</code> removes it', 'a <code>deque</code>, Python\'s double-ended queue; <code>popleft</code> removes it')}): <b>${node}</b>.`} It is on side <b>${name(color[node])}</b>, `
            + (nbrs.length
              ? (nbrs.length === 1 ? `so its neighbour ${nbrs[0]} must be on side <b>${other}</b>.</p>` : `so each of its neighbours (${list(nbrs)}) must be on side <b>${other}</b>.</p>`)
              : `and it has no neighbours, so there is no edge to check.</p>`),
        });
        saidPoll = true;

        for (const next of nbrs) {
          const k = ekey(node, next);
          if (color[next] === color[node]) {
            r.step({
              phase: 1, lines: [11, 12], done: true, answer: { label: 'Bipartite', text: F },
              views: views({ start, node, marks: { [node]: 'bad', [next]: 'bad' }, edgeMarks: { [k]: 'bad' }, cMarks: { [node]: 'bad', [next]: 'bad' } }),
              html: `<p>Edge ${node}–${next}: node ${next} already has a side.</p><div class="calc">color[${next}] = ${color[next]} (${name(color[next])}) &nbsp; color[${node}] = ${color[node]} (${name(color[node])}) → the same</div>`
                + `<p><span class="no">Both ends of this edge are on side ${name(color[node])}. Return ${F}.</span> This is correct because every side so far was forced: once node ${start} was put on A, the edges left no other choice (and swapping A with B everywhere changes nothing). So no split can give this edge two different sides.</p>`,
            });
            return r.finish();
          }
          if (color[next] === 0) {
            color[next] = -color[node]; queue.push(next); state[next] = 'path';
            const first = !saidColour;
            saidColour = true;
            r.step({
              lines: [11, 12, 13, 14, 15],
              views: views({ start, node, marks: { [next]: 'read' }, edgeMarks: { [k]: 'read' }, cMarks: { [next]: 'read' } }),
              html: `<p>Edge ${node}–${next}: node ${next} has no side yet (<code>color[${next}] = 0</code>), so it takes the side opposite to node ${node}.</p>`
                + `<div class="calc">color[${next}] = -color[${node}] = -(${color[node]}) = <b>${color[next]}</b> (${name(color[next])})</div>`
                + `<p>Node ${next} joins the back of the queue${first ? ', so that its own neighbours get checked later' : ''}.</p>`,
            });
          } else {
            const quiet = rep('ok', 2);
            const first = !saidOk;
            saidOk = true;
            r.step({
              lines: [11, 12, 13], routine: quiet || undefined,
              recap: quiet ? `edge ${node}–${next} checked: sides ${name(color[node])} and ${name(color[next])} differ` : undefined,
              views: views({ start, node, marks: { [next]: 'read' }, edgeMarks: { [k]: 'read' }, cMarks: { [next]: 'read' } }),
              html: `<p>Edge ${node}–${next}: node ${next} already has a side, so compare.</p><div class="calc">color[${next}] = ${color[next]} (${name(color[next])}) &nbsp; color[${node}] = ${color[node]} (${name(color[node])}) → different</div>`
                + `<p><span class="eq">This edge is fine.</span> ${first ? `Every edge is seen from both of its ends, so this check also covers the edges that were used to hand out sides.` : `Nothing changes.`}</p>`,
            });
          }
        }
        state[node] = 'done';
      }
    }

    const sideA = [], sideB = [];
    for (let i = 0; i < n; i++) (color[i] === 1 ? sideA : sideB).push(i);
    const tail = skipped.length ? `The outer loop finds that ${skipped.length === 1 ? `node ${skipped[0]} already has` : `nodes ${list(skipped)} already have`} a side. ` : '';
    r.step({
      phase: 1, lines: [20], done: true, answer: { label: 'Bipartite', text: T },
      views: views({ marks: Object.fromEntries(color.map((_, i) => [i, 'match'])), cMarks: Object.fromEntries(color.map((_, i) => [i, 'match'])) }),
      html: `<p>${tail}Every node has a side and no edge failed its check. <span class="eq">Return ${T}.</span></p>`
        + `<div class="calc">side A: {${list(sideA)}} &nbsp; side B: {${sideB.length ? list(sideB) : ''}}</div>`
        + `<p>This is correct because each edge was compared from both of its ends and always had A at one end and B at the other, so this split is a real answer.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'is-graph-bipartite',
    category: 'Graphs',
    title: 'Is Graph Bipartite',
    subtitle: 'Give neighbours opposite sides until an edge disagrees',
    goal: 'Decide whether the points of a graph can be split into two sides so that every line joins one side to the other.',
    complexity: 'O(V + E) time · O(V) space',
    idea: 'A graph is bipartite when its nodes can be split into two sides with every edge crossing between them. Trying all 2ⁿ splits is far too slow. Instead put one node on side A and let the edges decide the rest: each neighbour of a node goes on the opposite side. Spread this out with a queue (breadth-first search). If some edge ends up with the same side at both ends, the graph is not bipartite.',
    insight: both(`<span class="k">V = nodes, E = edges; color: 1 = A, -1 = B, 0 = none</span>
color[next] == 0            <span class="k">→ color[next] = -color[node], queue it</span>
color[next] == color[node]  <span class="k">→ an edge inside one side: false</span>
<span class="k">a piece with a cycle of odd length always fails</span>`, `<span class="k">V = nodes, E = edges; color: 1 = A, -1 = B, 0 = none</span>
color[nxt] == 0             <span class="k">→ color[nxt] = -color[node], queue it</span>
color[nxt] == color[node]   <span class="k">→ an edge inside one side: False</span>
<span class="k">a piece with a cycle of odd length always fails</span>`),
    code: { lang: 'Java', lines: [
      'boolean isBipartite(int[][] graph) {',
      '    int n = graph.length;',
      '    int[] color = new int[n];  // 0 = none, 1 = A, -1 = B',
      '    for (int start = 0; start < n; start++) {',
      '        if (color[start] != 0) continue;',
      '        Queue<Integer> queue = new LinkedList<>();',
      '        queue.offer(start);',
      '        color[start] = 1;',
      '        while (!queue.isEmpty()) {',
      '            int node = queue.poll();',
      '            for (int next : graph[node]) {',
      '                if (color[next] == color[node]) return false;',
      '                if (color[next] == 0) {',
      '                    color[next] = -color[node];',
      '                    queue.offer(next);',
      '                }',
      '            }',
      '        }',
      '    }',
      '    return true;',
      '}',
    ] },
    inputs: [],
    presets: [
      { label: 'square with a tail', values: { graph: [[1, 3], [0, 2], [1, 3, 4], [0, 2], [2]],
        nodes: [{ id: 0, x: 5, y: 12 }, { id: 1, x: 50, y: 12 }, { id: 2, x: 50, y: 92 }, { id: 3, x: 5, y: 92 }, { id: 4, x: 95, y: 92 }] } },
      { label: both('square with a diagonal: false', 'square with a diagonal: False'), values: { graph: [[1, 2, 3], [0, 2], [0, 1, 3], [0, 2]],
        nodes: [{ id: 0, x: 15, y: 12 }, { id: 1, x: 85, y: 12 }, { id: 2, x: 85, y: 92 }, { id: 3, x: 15, y: 92 }] } },
      { label: 'separate pieces', values: { graph: [[1], [0, 2], [1], [4], [3], []],
        nodes: [{ id: 0, x: 0, y: 20 }, { id: 1, x: 25, y: 90 }, { id: 2, x: 50, y: 20 }, { id: 3, x: 70, y: 90 }, { id: 4, x: 85, y: 20 }, { id: 5, x: 100, y: 90 }] } },
      { label: both('ring of five: false', 'ring of five: False'), values: { graph: [[1, 4], [0, 2], [1, 3], [2, 4], [3, 0]],
        nodes: [{ id: 0, x: 50, y: 10 }, { id: 1, x: 92, y: 42 }, { id: 2, x: 76, y: 95 }, { id: 3, x: 24, y: 95 }, { id: 4, x: 8, y: 42 }] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the node taken from the queue' },
      { tone: 'read', label: 'comparing: the neighbour and edge being checked' },
      { tone: 'match', label: 'accepted: every node has a side that works' },
      { tone: 'bad', label: 'rejected: an edge with the same side at both ends' },
      { tone: 'path', label: 'remembered: coloured nodes waiting in the queue' },
      { tone: 'done', label: 'finished: all of this node\'s edges are checked' },
      { label: 'The two sides are the letters A and B above the nodes, not colours.' },
    ],
    answerHint: both('false as soon as one edge has the same side at both ends.', 'False as soon as one edge has the same side at both ends.'),
    openAt: 4,
    build,
  });
})();
