/* K Closest Points to Origin: a max-heap of size k, ordered by squared distance. The heap is drawn as a sorted row (farthest first). */
(function () {
  const { recorder } = AlgoLab;

  function build({ pts, k }) {
    if (pts.length % 2) throw new Error('Points need an x and a y each: enter an even count of numbers.');
    const points = [];
    for (let j = 0; j < pts.length; j += 2) points.push([pts[j], pts[j + 1]]);
    const n = points.length;
    if (k > n) throw new Error(`k must be at most the number of points (${n}).`);
    const r = recorder(['Scan the points', 'Result']);
    const name = j => `(${points[j][0]}, ${points[j][1]})`;
    const d2 = j => points[j][0] ** 2 + points[j][1] ** 2;
    const sq = v => (v < 0 ? `(${v})` : v) + '²';
    const shown = Array(n).fill('');       /* dist² of each point, filled in once computed */
    const state = Array(n).fill('');       /* '' not reached, 'heap', 'out' */
    let heap = [];                         /* point indexes, kept farthest first (ties: the one added earlier first) */

    const R = Math.max(2, ...pts.map(Math.abs));
    const views = (o = {}) => {
      const cells = [], gm = {}, rows = [], cols = [];
      for (let y = R; y >= -R; y--) { cells.push(Array(2 * R + 1).fill('')); rows.push(String(y)); }
      for (let x = -R; x <= R; x++) cols.push(String(x));
      cells[R][R] = 'O';
      const tone = j => o.final ? (state[j] === 'heap' ? 'match' : 'dim') : j === o.cur ? 'cur' : j === o.read ? 'read' : j === o.bad ? 'bad'
        : state[j] === 'heap' ? 'path' : state[j] === 'out' ? 'dim' : undefined;
      const pm = {}, dm = {};
      points.forEach(([x, y], j) => {
        const rr = R - y, cc = x + R, t = tone(j);
        cells[rr][cc] = cells[rr][cc] && cells[rr][cc] !== 'O' ? cells[rr][cc] + ',' + j : 'p' + j;
        if (t && (!gm[rr + ',' + cc] || t !== 'dim')) gm[rr + ',' + cc] = t;
        if (t) { pm['0,' + j] = t; pm['1,' + j] = t; }
      });
      const hm = {};
      heap.forEach((j, h) => { const t = tone(j); if (t) hm[h] = t; });
      return [
        { type: 'grid', label: 'points and their squared distance from O', cells: [points.map(([x, y]) => `(${x},${y})`.replace(/-/g, '−')), shown.slice()], rowLabels: ['point', 'dist²'], colLabels: points.map((_, j) => 'p' + j), marks: pm },
        { type: 'vars', items: { k, p: o.p ?? '–', 'dist(p)': o.dist ?? '–', 'heap size': heap.length, removed: o.removed ?? '–' }, hot: o.hot || [] },
        { type: 'array', label: 'heap, drawn as a sorted row (farthest first): point · dist²', items: heap.map(j => `p${j} · ${d2(j)}`), marks: hm, showIndex: false, emptyText: '(empty heap)' },
        { type: 'grid', label: 'the plane: O is the origin (0, 0), p0, p1, … are the points', cells, marks: gm, rowLabels: rows, colLabels: cols },
      ];
    };

    r.step({
      phase: 0, lines: [1, 3, 4], views: views(),
      html: `<p><b>Goal:</b> out of these ${n} points, find the <b>${k}</b> closest to the origin, the point (0, 0) where the two axes cross. Any order is accepted.</p>`
        + `<p><b>The plan:</b> sorting all the points by distance works but does more than needed. Instead walk the points once and keep only the ${k} closest seen so far in a small store. Whenever it holds ${k + 1}, throw out the farthest.</p>`,
    });
    r.step({
      lines: [1, 3, 4, 11], views: views(),
      html: `<p><b>Reading the picture:</b> the table lists each point and will fill in its <code>dist²</code> = x² + y². That is the straight-line distance squared: the code skips the square root because a bigger distance always has a bigger square, so the order is the same. The grid at the bottom is the plane, with x along the top and y down the side.</p>`
        + `<p>The store is a <b>max-heap</b>, a collection that always gives back its largest value first, here the kept point with the largest dist². The <code>(a, b) -&gt; dist(b) - dist(a)</code> in the code is the rule that makes "largest dist² first" the order. Its inner tree shape is not the point here, so it is drawn as a row sorted farthest first: the leftmost cell is the root, the one <code>poll()</code> removes. Each cell reads point · dist².</p>`,
    });

    const seen = {};
    const again = kind => { seen[kind] = (seen[kind] || 0) + 1; return seen[kind] > 2; };
    const insert = j => { let h = 0; while (h < heap.length && d2(heap[h]) >= d2(j)) h++; heap.splice(h, 0, j); };

    points.forEach(([x, y], j) => {
      const d = d2(j);
      shown[j] = d; state[j] = 'heap';
      const rootBefore = heap[0];
      insert(j);
      const over = heap.length > k;
      const calc = `<div class="calc">dist(p${j}) = ${sq(x)} + ${sq(y)} = ${x * x} + ${y * y} = <b>${d}</b></div>`;
      const place = heap[0] === j ? (heap.length === 1 ? 'It is the only point in the heap.' : `That is larger than every dist² in the heap, so p${j} becomes the root, the farthest kept point.`)
        : `The heap places it by that number: the root is still p${heap[0]} with ${d2(heap[0])}.`;
      r.step({
        phase: 0, lines: over ? [5, 6, 11] : [5, 6, 7, 11],
        routine: !over && again('fill') && heap.length < k, recap: `p${j} ${name(j)} has dist² ${d} and joined the heap, now ${heap.length} of k = ${k}`,
        views: views({ cur: j, p: name(j), dist: d, hot: ['p', 'dist(p)', 'heap size'] }),
        html: `<p>Point p${j} = ${name(j)}. <code>offer</code> puts it in the heap, which needs its squared distance from the origin.</p>${calc}<p>${place}</p>`
          + (over ? '' : `<p>The heap holds ${heap.length}, not more than k = ${k}, so nothing is removed.${heap.length === k ? ` ${k === 1 ? 'This is the closest so far.' : `These are the ${k} closest so far.`}` : ''}</p>`),
      });
      if (!over) return;
      const out = heap.shift();
      const self = out === j;
      const tie = d2(out) === d2(heap[0]);
      r.step({
        lines: [7], routine: again(self ? 'drop-new' : 'drop-old') && !tie,
        recap: self ? `p${j} ${name(j)} with dist² ${d} was the farthest of ${k + 1}, so poll() removed it straight away` : `poll() removed the farthest, p${out} ${name(out)} with dist² ${d2(out)}, and p${j} stays`,
        views: (state[out] = 'out', views({ bad: out, p: name(j), dist: d, removed: `p${out}`, hot: ['removed', 'heap size'] })),
        html: `<p>The heap holds ${k + 1} points, one more than k = ${k}, so <code>poll()</code> removes the root, the farthest: <span class="no">p${out} = ${name(out)} with dist² ${d2(out)}</span>.</p>`
          + `<p>${self ? `That is the point just added. ${k === 1 ? 'The kept point is' : `${k} kept points are`} at least as close, so it is not needed.` : `${k === 1 ? 'The other point is' : `The other ${k} points are all`} at least as close as p${out}, so p${out} can never be among the ${k} closest. Dropping it is safe.`}`
          + `${tie ? ` p${out} and p${heap[0]} are equally far (${d2(out)}): a tie, and the problem accepts either.` : ''} The heap is back to ${k}${heap.length ? `, and its farthest is now p${heap[0]} with ${d2(heap[0])}` : ''}.</p>`,
      });
    });

    const res = heap.slice().reverse();
    r.step({
      phase: 1, lines: [9], done: true, views: views({ final: true }),
      answer: { label: `${k} closest`, text: res.map(name).join(', ') },
      html: `<p>Every point has been offered. <code>toArray</code> copies what is in the heap into an array: <span class="eq">${res.map(j => `p${j} ${name(j)}`).join(', ')}</span>.</p>`
        + `<p>${k === n ? `k equals the number of points, so nothing was ever removed and all ${n} are the answer.` : `This is correct because a point was removed only when ${k === 1 ? 'another' : `${k} others`} at least as close ${k === 1 ? 'was' : 'were'} kept, so ${k === 1 ? 'the one that remains is the closest' : `the ${k} that remain are the closest`}.`}</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'k-closest-points-to-origin',
    category: 'Heap / Priority Queue',
    title: 'K Closest Points to Origin',
    subtitle: 'A max-heap of size k throws out the farthest',
    goal: 'Out of a set of points on a grid, pick the k that are nearest to the centre point (0, 0).',
    complexity: 'O(n log k) time · O(k) space',
    idea: 'Find the k points nearest to (0, 0). Sorting every point by distance costs O(n log n). Keep a max-heap (a store that gives back its largest first) of the k closest points seen so far, ordered by squared distance: when it grows past k, remove the farthest. What remains is the answer.',
    insight: `dist² = x² + y²   <span class="k">→ same order as the real distance</span>
<span class="k">invariant: the heap holds the k closest seen so far</span>
heap.size() &gt; k   <span class="k">→ poll() drops the farthest</span>`,
    code: {
      lang: 'Java',
      lines: [
        'int[][] kClosest(int[][] points, int k) {',
        '    // max-heap by dist²: farthest kept point on top',
        '    PriorityQueue<int[]> heap = new PriorityQueue<>(',
        '        (a, b) -> dist(b) - dist(a));',
        '    for (int[] p : points) {',
        '        heap.offer(p);',
        '        if (heap.size() > k) heap.poll();  // drop farthest',
        '    }',
        '    return heap.toArray(new int[0][]);',
        '}',
        'int dist(int[] p) { return p[0] * p[0] + p[1] * p[1]; }',
      ],
    },
    inputs: [
      { id: 'pts', label: 'points as x, y, x, y, … (up to 7 points)', type: 'ints', max: 14, min: 2, lo: -4, hi: 4, value: [3, 3, 4, -1, -2, 4, 1, 1, 0, -2, -3, 0] },
      { id: 'k', label: 'k', type: 'int', lo: 1, hi: 7, value: 3 },
    ],
    presets: [
      { label: '6 points, k = 3', values: { pts: [3, 3, 4, -1, -2, 4, 1, 1, 0, -2, -3, 0], k: 3 } },
      { label: '2 points, k = 1', values: { pts: [1, 3, -2, 2], k: 1 } },
      { label: 'equal distances', values: { pts: [1, 2, 2, 1, -1, -2, 3, 0], k: 2 } },
      { label: 'k = all points', values: { pts: [2, 2, -1, 0, 0, 3], k: 3 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the point being offered' },
      { tone: 'match', label: 'accepted: one of the k closest' },
      { tone: 'bad', label: 'rejected: the farthest, removed by poll()' },
      { tone: 'path', label: 'kept: points waiting in the heap' },
      { tone: 'dim', label: 'ruled out: points removed earlier' },
    ],
    answerHint: 'The heap holds the answer once every point has been offered.',
    openAt: 5,
    build,
  });
})();
