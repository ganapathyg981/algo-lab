/* Path With Minimum Effort: Dijkstra on a grid where a route costs its single largest step. Grids come from presets. */
(function () {
  const { recorder, both } = AlgoLab;
  const INF = Infinity;

  function build({ heights }, L) {
    if (!Array.isArray(heights) || !heights.length || !heights[0].length) throw new Error('The grid needs at least one cell.');
    const m = heights.length, n = heights[0].length;
    if (m > 4 || n > 4 || m * n > 12) throw new Error('The grid can have at most 12 cells.');
    if (heights.some(row => row.length !== n || row.some(v => !Number.isInteger(v) || v < 0 || v > 99))) throw new Error('Every row needs the same length and whole numbers from 0 to 99.');

    const r = recorder(['Relax neighbours']);
    const effort = heights.map(row => row.map(() => INF));
    const prev = {};                                /* only for the final picture: how each cell was last improved */
    const settled = new Set();
    let heap = [];                                  /* entries { e, r, c }, kept sorted by e */
    /* Python's heap holds (effort, r, c) tuples, so equal efforts come out smaller row, then smaller column, first */
    const push = (e, row, col) => { heap.push({ e, r: row, c: col }); heap.sort((x, y) => x.e - y.e || (L.py ? x.r - y.r || x.c - y.c : 0)); };
    const show = v => (v === INF ? '∞' : v);
    const at = (row, col) => `(${row},${col})`;
    const ent = x => L(`${at(x.r, x.c)}:${x.e}`, `(${x.e}, ${x.r}, ${x.c})`);
    const POLLED = L('polled', 'popped'), Poll = L('Poll', 'Pop'), polled = L('polled', 'popped');
    const key = (row, col) => row + ',' + col;
    const rowLabels = heights.map((_, i) => String(i)), colLabels = heights[0].map((_, i) => String(i));

    /* One helper draws every step. o: { marks, qMarks, polled, step, ne, hot } */
    const views = (o = {}) => {
      const marks = {};
      settled.forEach(k => { marks[k] = 'done'; });
      Object.assign(marks, o.marks || {});
      return [
        { type: 'grid', label: 'heights: how high each cell is', cells: heights, marks, rowLabels, colLabels },
        { type: 'grid', label: 'effort: the smallest "largest step" found so far to reach each cell (∞ = not reached)',
          cells: effort.map(row => row.map(show)), marks, rowLabels, colLabels },
        { type: 'array', kind: 'queue', label: L('min-heap ((row,col):effort, smallest first)', 'heap: a list kept as a min-heap by heapq, entries (effort, r, c), drawn smallest first'), items: heap.map(ent),
          marks: o.qMarks || {}, showIndex: false, emptyText: '(empty)' },
        { type: 'vars', items: { [POLLED]: o.polled || '–', step: o.step ?? '–', ne: o.ne ?? '–' }, hot: o.hot || [] },
      ];
    };

    r.step({
      lines: [1, 2], views: views(),
      html: `<p><b>Goal:</b> walk from the top-left cell to the bottom-right cell of this ${m} × ${n} grid, moving up, down, left or right. A move costs the difference between the two heights, and the <b>effort</b> of a route is its single largest move, not the sum. Find the smallest effort any route can have.</p>`
        + `<p><b>The plan:</b> trying every route is far too slow, because the number of routes grows explosively with the grid. Instead, keep for every cell the smallest effort found so far, and always continue from the waiting cell whose effort is smallest.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(),
      html: `<p><b>Reading the picture:</b> the top grid <code>heights</code> is the input. The second grid <code>effort</code> has the same shape and holds, for each cell, the smallest effort of any route found so far from ${at(0, 0)} to it; ∞ means no route found yet. The <b>min-heap</b> is a waiting list that always hands back its smallest entry first; ${L('each entry is written <code>(row,col):effort</code>', 'in Python it is a plain list that the <code>heapq</code> module keeps in heap order, each entry is a tuple (a fixed group of values) <code>(effort, r, c)</code>,')} and the row is drawn in sorted order. The chips show <code>${POLLED}</code> (the entry just taken out), <code>step</code> (the height difference of the move being tried) and <code>ne</code> (the effort that move would give).</p>`,
    });

    effort[0][0] = 0;
    push(0, 0, 0);
    r.step({
      lines: [3, 4, 5, 6, 7, 8, 9], views: views({ marks: { '0,0': 'cur' }, qMarks: { 0: 'cur' } }),
      html: `<p>Standing on the start needs no move at all, so <code>effort[0][0]</code> is <b>0</b>, and <code>${ent({ e: 0, r: 0, c: 0 })}</code> goes into the heap as its first entry. Every other cell starts at ∞ (${L('<code>Integer.MAX_VALUE</code>, the largest <code>int</code>, plays that part in the code', '<code>float("inf")</code> in the code, a value larger than every number')}).</p>`
        + `<p>Think of two neighbouring cells as joined by a <b>weighted edge</b>: a link with a number on it, here the difference between their heights. ${L('The odd-looking <code>(a, b) -> a[0] - b[0]</code> tells the heap to order its entries by their first number, the effort.', 'Python compares tuples by their first number first, so the heap orders its entries by effort. When two efforts are equal, the smaller row, then the smaller column, comes out first.')}</p>`,
    });

    const seen = {};
    const repeat = kind => (seen[kind] = (seen[kind] || 0) + 1) > 2;
    const dirs = [[0, 1], [1, 0], [0, -1], [-1, 0]];
    let firstPoll = true, staleSaid = false, firstImprove = true, answer = null;

    while (heap.length) {
      const top = heap.shift(), e = top.e, row = top.r, col = top.c, k = key(row, col);
      if (row === m - 1 && col === n - 1) { answer = e; break; }
      if (e > effort[row][col]) {
        r.step({
          lines: [12, 13, 15], views: views({ polled: ent(top), hot: [POLLED] }),
          html: `<p>${Poll} the smallest entry: <code>${ent(top)}</code>.</p><p><span class="no">This entry is stale${staleSaid ? '' : ', which means it is an old, worse entry for its cell'}.</span> It says ${at(row, col)} needs effort ${e}, but <code>effort[${row}][${col}]</code> is already ${effort[row][col]}. It was pushed before the better route was found. Skip it.</p><div class="calc">${e} &gt; ${effort[row][col]} → continue</div>`,
        });
        staleSaid = true;
        continue;
      }
      const nbrs = dirs.map(d => [row + d[0], col + d[1]]).filter(([a, b]) => a >= 0 && b >= 0 && a < m && b < n);
      r.step({
        lines: [12, 13, 14, 15, 16], views: views({ marks: { [k]: 'cur' }, polled: ent(top), hot: [POLLED] }),
        html: firstPoll
          ? `<p>${Poll} (take out) the smallest entry: <code>${ent(top)}</code>. It is not the bottom-right cell, so try a move to each of its neighbours. <code>dirs</code> lists the four moves: right, down, left, up. ${nbrs.length < 4 ? `Only ${nbrs.length} of them stay inside the grid here.` : ''}</p>`
            + `<p>Trying a move is called <b>relaxing</b> that edge: checking whether going through it gives the neighbour a smaller effort than the one written down.</p>`
          : `<p>${Poll} the smallest entry: <code>${ent(top)}</code>. Nothing waiting is smaller, and a longer route can only keep or raise its largest step, so <b>${e}</b> is the final effort for ${at(row, col)}. It is not the bottom-right cell, so relax the edges to its ${nbrs.length} neighbour${nbrs.length === 1 ? '' : 's'} inside the grid.</p>`,
      });
      firstPoll = false;
      for (const [nr, nc] of nbrs) {
        const nk = key(nr, nc), h1 = heights[row][col], h2 = heights[nr][nc];
        const step = Math.abs(h2 - h1), ne = Math.max(e, step), old = effort[nr][nc];
        const calc = `<div class="calc">step = |${h2} − ${h1}| = <b>${step}</b></div><div class="calc">ne = max(${e}, ${step}) = <b>${ne}</b></div>`;
        if (ne < old) {
          effort[nr][nc] = ne; prev[nk] = [row, col]; push(ne, nr, nc);
          const qi = heap.findIndex(x => x.r === nr && x.c === nc && x.e === ne);
          r.step({
            lines: [17, 18, 20, 21, 22, 23, 24, 25],
            views: views({ marks: { [k]: 'cur', [nk]: 'read' }, qMarks: { [qi]: 'read' }, polled: ent(top), step, ne, hot: ['step', 'ne'] }),
            html: `<p>Move ${at(row, col)} → ${at(nr, nc)}: the heights are ${h1} and ${h2}.</p>${calc}`
              + (firstImprove
                ? `<p><code>${L('Math.abs', 'abs')}</code> drops the minus sign, so the step is the size of the height change. The route so far had a largest step of ${e}; adding this move, the largest step is the bigger of ${e} and ${step}, which is what <code>${L('Math.max', 'max')}</code> picks.</p>`
                : '')
              + `<p><span class="eq">Improved: ${ne} &lt; ${show(old)}.</span> <code>effort[${nr}][${nc}]</code> drops from ${show(old)} to <b>${ne}</b> and <code>${ent({ e: ne, r: nr, c: nc })}</code> is pushed${firstImprove ? L(' (<code>offer</code> in Java)', ' (with <code>heapq.heappush</code>)') : ''} ${L('into', 'onto')} the heap.${old !== INF ? ` The old entry <code>${ent({ e: old, r: nr, c: nc })}</code> stays in the heap; if it is ever ${polled}, it will be skipped.` : ''}</p>`,
          });
          firstImprove = false;
        } else {
          const fin = settled.has(nk);
          r.step({
            routine: repeat(fin ? 'settled' : 'not-better'),
            recap: `${at(row, col)} → ${at(nr, nc)}: max(${e}, ${step}) = ${ne} is not below ${show(old)}`,
            lines: [17, 18, 20, 21, 22, 23],
            views: views({ marks: { [k]: 'cur', [nk]: 'read' }, polled: ent(top), step, ne, hot: ['step', 'ne'] }),
            html: `<p>Move ${at(row, col)} → ${at(nr, nc)}: the heights are ${h1} and ${h2}.</p>${calc}`
              + `<p><span class="rd">No improvement: ${ne} is not smaller than ${show(old)}.</span> ${fin
                ? `${at(nr, nc)} was ${polled} earlier, so its effort ${show(old)} is already final.`
                : `The route already found to ${at(nr, nc)} is at least as good, so nothing changes.`}</p>`,
          });
        }
      }
      settled.add(k);
    }

    /* The destination was polled: its effort is final. Walk prev back only to colour one best route. */
    const route = [[m - 1, n - 1]];
    while (prev[key(...route[0])]) route.unshift(prev[key(...route[0])]);
    const green = Object.fromEntries(route.map(([a, b]) => [key(a, b), 'match']));
    const steps = route.slice(1).map(([a, b], i) => Math.abs(heights[a][b] - heights[route[i][0]][route[i][1]]));
    r.step({
      lines: [12, 13, 14], done: true,
      views: views({ marks: green, polled: ent({ e: answer, r: m - 1, c: n - 1 }), hot: [POLLED] }),
      answer: { label: 'Minimum effort', text: answer },
      html: `<p>${Poll} the smallest entry: <code>${ent({ e: answer, r: m - 1, c: n - 1 })}</code>. <span class="eq">That is the bottom-right cell, so return ${answer}.</span></p>`
        + (route.length > 1
          ? `<p>The green cells are one route with that effort: ${route.map(([a, b]) => heights[a][b]).join(' → ')}.</p><div class="calc">steps ${steps.join(', ')} → largest = <b>${answer}</b></div>`
          : `<p>The grid has a single cell, so the walk has no moves at all.</p>`)
        + `<p>This is correct because the heap hands out entries smallest first: every route still waiting already has a largest step of at least ${answer}, and going further can never lower it.</p>`,
    });
    return r.finish();
  }

  const insight = polled => `<span class="k">relax the move (r,c) → (nr,nc):</span>
step = |heights[nr][nc] - heights[r][c]|
ne   = max(effort so far, step)        <span class="k">← largest step, not a sum</span>
if ne &lt; effort[nr][nc]: write it and push the cell
<span class="k">the first time the bottom-right cell is ${polled}, its effort is the answer</span>`;

  AlgoLab.register({
    id: 'path-with-minimum-effort',
    category: 'Advanced Graphs',
    title: 'Path with Minimum Effort',
    subtitle: 'Dijkstra where a route costs its largest step',
    goal: 'Cross a grid of heights from the top-left to the bottom-right so that the biggest single climb or drop on the way is as small as possible.',
    complexity: 'O(m·n·log(m·n)) time · O(m·n) space',
    idea: 'A hiker crosses a grid of heights; the effort of a route is the largest height difference between two cells in a row on it. Trying every route is exponential. Instead keep the best effort known for each cell and always continue from the waiting cell with the smallest effort, taken from a min-heap: its effort is final, so use it to improve its neighbours.',
    insight: both(insight('polled'), insight('popped')),
    code: {
      lang: 'Java',
      lines: [
        'int minimumEffortPath(int[][] heights) {',
        '    int m = heights.length, n = heights[0].length;',
        '    int[][] effort = new int[m][n];',
        '    for (int[] row : effort)',
        '        Arrays.fill(row, Integer.MAX_VALUE);',
        '    effort[0][0] = 0;',
        '    PriorityQueue<int[]> heap =  // {effort, r, c}',
        '        new PriorityQueue<>((a, b) -> a[0] - b[0]);',
        '    heap.offer(new int[]{0, 0, 0});',
        '    int[][] dirs = {{0, 1}, {1, 0}, {0, -1}, {-1, 0}};',
        '    while (!heap.isEmpty()) {',
        '        int[] top = heap.poll();',
        '        int e = top[0], r = top[1], c = top[2];',
        '        if (r == m - 1 && c == n - 1) return e;',
        '        if (e > effort[r][c]) continue;  // stale entry',
        '        for (int[] d : dirs) {',
        '            int nr = r + d[0], nc = c + d[1];',
        '            if (nr < 0 || nc < 0 || nr >= m || nc >= n)',
        '                continue;',
        '            int step = Math.abs(heights[nr][nc]',
        '                              - heights[r][c]);',
        '            int ne = Math.max(e, step);',
        '            if (ne < effort[nr][nc]) {',
        '                effort[nr][nc] = ne;',
        '                heap.offer(new int[]{ne, nr, nc});',
        '            }',
        '        }',
        '    }',
        '    return 0;',
        '}',
      ],
    },
    presets: [
      { label: 'classic (3 × 3)', values: { heights: [[1, 2, 2], [3, 8, 2], [5, 3, 5]] } },
      { label: 'outdated heap entry (2 × 3)', values: { heights: [[2, 5, 1], [4, 4, 7]] } },
      { label: 'long flat way round (3 × 4)', values: { heights: [[1, 9, 1, 1], [1, 9, 2, 9], [1, 1, 1, 1]] } },   /* the 2 keeps the pop order free of ties, so the Java and the Python heap take the same entries in the same order */
      { label: 'single cell', values: { heights: [[7]] } },
    ],
    legend: [
      { tone: 'cur', label: both('working on: the cell just polled from the heap', 'working on: the cell just popped from the heap') },
      { tone: 'read', label: 'comparing: the neighbour being relaxed' },
      { tone: 'match', label: 'accepted: one route with the smallest effort' },
      { tone: 'done', label: 'finished: effort is final' },
      { label: '∞ = no route found yet' },
    ],
    answerHint: both('The effort of the bottom-right cell when it is polled', 'The effort of the bottom-right cell when it is popped'),
    openAt: 4,
    build,
  });
})();
