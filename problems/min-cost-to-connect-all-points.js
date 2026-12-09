/* Min Cost to Connect All Points: Prim's algorithm with a min-heap. Points come from presets and are drawn at their coordinates. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ points }, L) {
    if (!Array.isArray(points) || !points.length) throw new Error('At least one point is needed.');
    if (points.length > 6) throw new Error('At most 6 points.');
    const n = points.length;
    const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    /* y grows upwards on paper, downwards on screen, so flip it */
    const nodes = points.map(([x, y], i) => ({ id: i,
      x: maxX === minX ? 50 : (x - minX) / (maxX - minX) * 100,
      y: maxY === minY ? 50 : 8 + (maxY - y) / (maxY - minY) * 92 }));
    const pt = i => `(${points[i][0]},${points[i][1]})`;
    const notes = Object.fromEntries(points.map((_, i) => [i, pt(i)]));
    const dist = (i, j) => Math.abs(points[i][0] - points[j][0]) + Math.abs(points[i][1] - points[j][1]);

    const r = recorder(['Grow the tree']);
    const inTree = Array(n).fill(false);
    const treeEdges = [];                         /* { a, b, w } accepted links */
    let heap = [];                                /* entries { d, j, from }, kept sorted by d; `from` is only for the picture */
    /* Python's heap holds (cost, point) tuples, so equal costs come out smaller point first; drawn in that order */
    const push = (d, j, from) => { heap.push({ d, j, from }); heap.sort((x, y) => x.d - y.d || (L.py ? x.j - y.j : 0)); };
    const ent = x => L(`${x.j}:${x.d}`, `(${x.d}, ${x.j})`);
    const IT = L('inTree', 'in_tree'), POLLED = L('polled', 'popped');
    const Poll = L('Poll', 'Pop');
    let total = 0, used = 0;

    /* One helper draws every step. o: { marks, edgeMarks, extra: [edge], qMark: index, polled, hot, treeOnly } */
    const views = (o = {}) => {
      const marks = {};
      inTree.forEach((v, i) => { if (v) marks[i] = 'match'; });
      Object.assign(marks, o.marks || {});
      const edges = treeEdges.map(e => ({ ...e }));
      const edgeMarks = {};
      treeEdges.forEach(e => { edgeMarks[e.a + '-' + e.b] = 'match'; });
      if (!o.treeOnly) heap.forEach(x => { if (x.from != null) edges.push({ a: x.from, b: x.j, w: x.d }); });
      (o.extra || []).forEach(e => edges.push(e));
      Object.assign(edgeMarks, o.edgeMarks || {});
      const tmarks = {};
      Object.keys(marks).forEach(i => { tmarks['0,' + i] = marks[i]; });
      return [
        { type: 'graph', label: 'points at their coordinates (green links = the tree, plain links = offers waiting in the heap)', height: 280,
          nodes, edges, marks, edgeMarks, notes },
        { type: 'array', kind: 'queue', label: L('min-heap (point:cost, cheapest first)', 'heap: a list kept as a min-heap by heapq, entries (cost, point), drawn cheapest first'), items: heap.map(ent),
          marks: o.qMark == null ? {} : { [o.qMark]: 'read' }, showIndex: false, emptyText: '(empty)' },
        { type: 'grid', label: `${IT} (✓ = already connected)`, colLabels: points.map((_, i) => String(i)), rowLabels: [IT],
          cells: [inTree.map(v => (v ? '✓' : ''))], marks: tmarks },
        { type: 'vars', items: { [POLLED]: o.polled || '–', total, used: `${used} of ${n}` }, hot: o.hot || [] },
      ];
    };

    r.step({
      lines: [1, 2], views: views(),
      html: `<p><b>Goal:</b> join these ${n} point${n === 1 ? '' : 's'} so that you can get from any point to any other, as cheaply as possible. A link between two points costs the sideways distance plus the up-and-down distance between them: <code>|x1 − x2| + |y1 − y2|</code>.</p>`
        + `<p><b>The plan:</b> the cheapest set of links never contains a loop, so it is a <b>spanning tree</b>: links that reach every point with no loop, which always means ${Math.max(n - 1, 0)} link${n === 2 ? '' : 's'} for ${n} point${n === 1 ? '' : 's'}. The cheapest such tree is the <b>minimum spanning tree</b>. Trying every possible tree is far too slow, so grow one tree from point 0 and always add the cheapest link that reaches a new point.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(),
      html: `<p><b>Reading the picture:</b> each circle is a point, numbered by its position in the input, with its coordinates written above it. A line between two points is a <b>weighted edge</b>: a link with a number on it, here its cost. The <b>min-heap</b> is a waiting list that always hands back its cheapest entry first; ${L('each entry is written <code>point:cost</code>', 'in Python it is a plain list that the <code>heapq</code> module keeps in heap order, and each entry is a tuple (a fixed group of values) <code>(cost, point)</code>')}, an offer to connect that point for that cost. The row <code>${IT}</code> ticks the points already connected, and the chips show <code>${POLLED}</code> (the entry just taken out), <code>total</code> (cost so far) and <code>used</code> (points connected).</p>`,
    });

    push(0, 0, null);
    r.step({
      lines: [3, 4, 5, 6], views: views({ qMark: 0 }),
      html: `<p>The tree has to start somewhere, so offer point 0 at cost 0: push <code>${ent({ d: 0, j: 0 })}</code> ${L('into the heap (<code>offer</code> in Java)', 'onto the heap with <code>heapq.heappush</code>')}. Any starting point gives the same total.</p><p>${L('The odd-looking <code>(a, b) -> a[0] - b[0]</code> tells the heap to order its entries by their first number, the cost.', 'Python compares tuples by their first number first, so the heap orders its entries by cost. When two costs are equal, the smaller point number comes out first.')}</p>`,
    });

    const count = {};
    const repeat = kind => (count[kind] = (count[kind] || 0) + 1) > 2;
    let firstJoin = true, firstOffer = true, firstStale = true;

    while (used < n) {
      const top = heap.shift(), cost = top.d, i = top.j, from = top.from;
      const edge = from == null ? null : { a: from, b: i, w: cost };
      if (inTree[i]) {
        r.step({
          routine: repeat('stale'), recap: `offer ${ent(top)} dropped: point ${i} is already in the tree`,
          lines: [7, 8, 9, 10],
          views: views({ extra: [edge], edgeMarks: { [from + '-' + i]: 'bad' }, polled: ent(top), hot: [POLLED] }),
          html: `<p>${Poll} the cheapest entry: <code>${ent(top)}</code>, the link ${from}–${i}.</p><p><span class="no">Point ${i} is already in the tree</span>, so this link would join two points that are connected already and close a loop. Drop it.${firstStale ? ' Offers like this one were pushed while the point was still outside; they are left in the heap and thrown away when they come up.' : ''}</p>`,
        });
        firstStale = false;
        continue;
      }
      inTree[i] = true; total += cost; used++;
      if (edge) treeEdges.push(edge);
      const outside = [];
      for (let j = 0; j < n; j++) if (!inTree[j]) outside.push(j);
      r.step({
        lines: [7, 8, 9, 10, 11, 12, 13],
        views: views({ marks: { [i]: 'cur' }, edgeMarks: edge ? { [from + '-' + i]: 'cur' } : {}, polled: ent(top), hot: [POLLED, 'total', 'used'] }),
        html: (edge
          ? `<p>${Poll} the cheapest entry: <code>${ent(top)}</code>, the link ${from}–${i}. Point ${i} is not in the tree yet, so <span class="eq">accept the link</span>: point ${i} joins the tree.</p><div class="calc">total = ${total - cost} + ${cost} = <b>${total}</b></div>`
            + (firstJoin ? `<p>Taking the cheapest link from the tree to an outside point is always safe: the tree has to reach the outside somehow, and no other way out is cheaper. This rule is Prim's algorithm.</p>` : '')
          : `<p>${Poll} (take out) the cheapest entry: <code>${ent(top)}</code>. Point 0 is not in the tree yet, so it becomes the tree's first point. No link was needed, so <code>total</code> stays 0.</p>`)
          + (outside.length ? '' : `<p>No point is left outside, so there is nothing to offer.</p>`),
      });
      if (edge) firstJoin = false;
      for (const j of outside) {
        const d = dist(i, j);
        push(d, j, i);
        const qi = heap.findIndex(x => x.j === j && x.from === i);
        r.step({
          lines: [14, 15, 16, 17, 18],
          views: views({ marks: { [i]: 'cur', [j]: 'read' }, edgeMarks: { [i + '-' + j]: 'read' }, qMark: qi, polled: ent(top) }),
          html: `<p>Point ${j} is still outside the tree. Measure the link from point ${i} ${pt(i)} to point ${j} ${pt(j)}:</p>`
            + `<div class="calc">d = |${points[i][0]} − ${points[j][0]}| + |${points[i][1]} − ${points[j][1]}| = ${Math.abs(points[i][0] - points[j][0])} + ${Math.abs(points[i][1] - points[j][1])} = <b>${d}</b></div>`
            + `<p>Push the offer <code>${ent({ d, j })}</code>.${firstOffer ? ` <code>${L('Math.abs', 'abs')}</code> drops the minus sign, so each part is a plain distance. The offer only waits in the heap; it is used later if it is ever the cheapest one and point ${j} is still outside.` : ''}</p>`,
        });
        firstOffer = false;
      }
    }

    r.step({
      lines: [7, 21], done: true, views: views({ treeOnly: true, hot: ['total', 'used'] }),
      answer: { label: 'Minimum cost', text: total },
      html: `<p><code>used</code> is ${n}, so every point is connected and the loop ends. <span class="eq">Return total = ${total}.</span>${heap.length ? ` The ${heap.length} offer${heap.length === 1 ? '' : 's'} still in the heap ${heap.length === 1 ? 'is' : 'are'} never needed.` : ''}</p>`
        + (treeEdges.length ? `<div class="calc">${treeEdges.map(e => e.w).join(' + ')}${treeEdges.length > 1 ? ` = <b>${total}</b>` : ''}</div>` : '')
        + `<p>This is correct because every link that was accepted was the cheapest way to reach a point outside the tree at that moment, and a cheapest connection can always be built that way${n === 1 ? '; a single point needs no link at all' : ''}.</p>`,
    });
    return r.finish();
  }

  const insight = poll => `<span class="k">spanning tree = n - 1 links, every point reached, no loop</span>
${poll} the cheapest offer (cost, point):
  point already in the tree  <span class="k">→ drop it, it would close a loop</span>
  otherwise                  <span class="k">→ accept, total += cost, offer its links to outside points</span>`;

  AlgoLab.register({
    id: 'min-cost-to-connect-all-points',
    category: 'Advanced Graphs',
    title: 'Min Cost to Connect All Points',
    subtitle: "Prim's: always add the cheapest link to a new point",
    goal: 'Join every point on a map to all the others using links whose total length is as small as possible.',
    complexity: 'O(n² log n) time · O(n²) space',
    idea: 'Any two points can be linked, at a cost of |x1 − x2| + |y1 − y2|. The cheapest way to connect them all is a minimum spanning tree: links that reach every point with no loop and the smallest total. Trying every tree is hopeless. Prim\'s algorithm grows one tree from a starting point and keeps adding the cheapest link that reaches a point not yet in the tree, taken from a min-heap.',
    insight: both(insight('poll'), insight('pop')),
    code: {
      lang: 'Java',
      lines: [
        'int minCostConnectPoints(int[][] points) {',
        '    int n = points.length, total = 0, used = 0;',
        '    boolean[] inTree = new boolean[n];',
        '    PriorityQueue<int[]> heap =  // {cost, point}',
        '        new PriorityQueue<>((a, b) -> a[0] - b[0]);',
        '    heap.offer(new int[]{0, 0});',
        '    while (used < n) {',
        '        int[] top = heap.poll();',
        '        int cost = top[0], i = top[1];',
        '        if (inTree[i]) continue;  // would close a loop',
        '        inTree[i] = true;',
        '        total += cost;',
        '        used++;',
        '        for (int j = 0; j < n; j++) {',
        '            if (inTree[j]) continue;',
        '            int d = Math.abs(points[i][0] - points[j][0])',
        '                  + Math.abs(points[i][1] - points[j][1]);',
        '            heap.offer(new int[]{d, j});',
        '        }',
        '    }',
        '    return total;',
        '}',
      ],
    },
    presets: [
      { label: 'five points', values: { points: [[0, 0], [2, 2], [3, 10], [5, 2], [7, 0]] } },
      { label: 'three points', values: { points: [[3, 12], [-2, 5], [-4, 1]] } },
      { label: 'ties between links', values: { points: [[0, 0], [1, 1], [1, 0], [-1, 1]] } },
      { label: 'single point', values: { points: [[0, 0]] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the point joining the tree and the link that brought it in' },
      { tone: 'read', label: 'looked at: an outside point and the link being measured to it' },
      { tone: 'match', label: 'accepted: points and links in the tree' },
      { tone: 'bad', label: 'rejected: a link to a point already in the tree' },
      { label: 'plain line = an offer waiting in the heap' },
    ],
    answerHint: 'The total once every point is in the tree',
    openAt: 8,
    build,
  });
})();
