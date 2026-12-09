/* Swim in Rising Water: min-heap search on a grid where a route costs its highest square. Grids come from presets. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ grid }, L) {
    if (!Array.isArray(grid) || !grid.length) throw new Error('The grid needs at least one square.');
    const n = grid.length;
    if (n > 4) throw new Error('The grid can be at most 4 × 4.');
    if (grid.some(row => !Array.isArray(row) || row.length !== n || row.some(v => !Number.isInteger(v) || v < 0 || v > 99))) throw new Error('The grid must be square, with whole numbers from 0 to 99.');

    const r = recorder(['Follow the lowest water']);
    const time = grid.map(row => row.map(() => null));   /* first number of each square's heap entry */
    const seen = new Set(), settled = new Set(), prev = {};
    let heap = [];                                         /* entries { t, r, c }, kept sorted by t */
    /* Python's heap holds (time, r, c) tuples, so equal times come out smaller row, then smaller column, first */
    const push = (t, row, col) => { heap.push({ t, r: row, c: col }); heap.sort((x, y) => x.t - y.t || (L.py ? x.r - y.r || x.c - y.c : 0)); };
    const at = (row, col) => `(${row},${col})`;
    const ent = x => L(`${at(x.r, x.c)}:${x.t}`, `(${x.t}, ${x.r}, ${x.c})`);
    const POLLED = L('polled', 'popped'), Poll = L('Poll', 'Pop');
    const key = (row, col) => row + ',' + col;
    const labels = grid.map((_, i) => String(i));

    /* One helper draws every step. Purple = seen and waiting in the heap, grey = polled. o: { marks, pushed, polled, nt, hot } */
    const views = (o = {}) => {
      const marks = {};
      seen.forEach(k => { marks[k] = 'path'; });
      settled.forEach(k => { marks[k] = 'done'; });
      Object.assign(marks, o.marks || {});
      const qMarks = {};
      heap.forEach((x, i) => { qMarks[i] = o.pushed === key(x.r, x.c) ? 'read' : 'path'; });
      return [
        { type: 'grid', label: 'grid: the elevation (height) of each square', cells: grid, marks, rowLabels: labels, colLabels: labels },
        { type: 'grid', label: 'time: the earliest moment each seen square can be reached (blank = not seen yet)',
          cells: time.map(row => row.map(v => (v == null ? '' : v))), marks, rowLabels: labels, colLabels: labels },
        { type: 'array', kind: 'queue', label: L('min-heap ((row,col):time, smallest first)', 'heap: a list kept as a min-heap by heapq, entries (time, r, c), drawn smallest first'), items: heap.map(ent),
          marks: qMarks, showIndex: false, emptyText: '(empty)' },
        { type: 'vars', items: { [POLLED]: o.polled || '–', nt: o.nt ?? '–' }, hot: o.hot || [] },
      ];
    };

    r.step({
      lines: [1, 2], views: views(),
      html: `<p><b>Goal:</b> rain raises the water level by 1 every unit of time, starting from 0. You can swim between two squares that share a side only when the water is at least as high as both of them. Starting on the top-left square of this ${n} × ${n} grid, find the earliest time you can reach the bottom-right square.</p>`
        + `<p><b>The plan:</b> a route is ready as soon as the water covers its highest square, so the answer is the route whose highest square is lowest. Trying every route is far too slow, so always continue from the waiting square that can be reached earliest.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(),
      html: `<p><b>Reading the picture:</b> the top grid is the input, one elevation per square. The second grid <code>time</code> shows, for each square found so far, the earliest time you can be standing on it. The <b>min-heap</b> is a waiting list that always hands back its smallest entry first; ${L('each entry is written <code>(row,col):time</code>', 'in Python it is a plain list that the <code>heapq</code> module keeps in heap order, each entry is a tuple (a fixed group of values) <code>(time, r, c)</code>,')} and the row is drawn in sorted order. The chips show <code>${POLLED}</code>, the entry just taken out, and <code>nt</code>, the time worked out for a neighbour.</p>`,
    });

    time[0][0] = grid[0][0];
    push(grid[0][0], 0, 0);
    seen.add('0,0');
    r.step({
      lines: [3, 4, 5, 6, 7], views: views(),
      html: `<p>You stand on the start square, but you can only leave it once the water is as high as it is, so its time is its own elevation, <b>${grid[0][0]}</b>. Push <code>${ent({ t: grid[0][0], r: 0, c: 0 })}</code> ${L('into the heap (<code>offer</code> in Java)', 'onto the heap with <code>heapq.heappush</code>')} and tick it in <code>seen</code>, the table of squares that already have a heap entry. Seen squares waiting in the heap are purple.</p>`
        + `<p>${L('The odd-looking <code>(a, b) -> a[0] - b[0]</code> tells the heap to order its entries by their first number, the time.', 'Python compares tuples by their first number first, so the heap orders its entries by time. When two times are equal, the smaller row, then the smaller column, comes out first.')} Two squares that share a side are joined by an <b>edge</b>, a link you can move along; its <b>weight</b>, the cost of using it, is the higher of the two elevations.</p>`,
    });

    const count = {};
    const repeat = kind => (count[kind] = (count[kind] || 0) + 1) > 2;
    const dirs = [[0, 1], [1, 0], [0, -1], [-1, 0]];
    let firstPoll = true, firstPush = true, answer = null;

    while (heap.length) {
      const top = heap.shift(), t = top.t, row = top.r, col = top.c, k = key(row, col);
      if (row === n - 1 && col === n - 1) { answer = t; break; }
      const nbrs = dirs.map(d => [row + d[0], col + d[1]]).filter(([a, b]) => a >= 0 && b >= 0 && a < n && b < n);
      r.step({
        lines: [10, 11, 12, 13], views: views({ marks: { [k]: 'cur' }, polled: ent(top), hot: [POLLED] }),
        html: firstPoll
          ? `<p>${Poll} (take out) the smallest entry: <code>${ent(top)}</code>. It is not the bottom-right square, so look at each neighbour. <code>dirs</code> lists the four moves: right, down, left, up. ${nbrs.length < 4 ? `Only ${nbrs.length} of them stay inside the grid here.` : ''}</p>`
          : `<p>${Poll} the smallest entry: <code>${ent(top)}</code>. Nothing waiting is earlier, so <b>${t}</b> is the final time for ${at(row, col)}. It is not the bottom-right square, so look at its ${nbrs.length} neighbour${nbrs.length === 1 ? '' : 's'} inside the grid.</p>`,
      });
      firstPoll = false;
      for (const [nr, nc] of nbrs) {
        const nk = key(nr, nc), g = grid[nr][nc];
        if (seen.has(nk)) {
          r.step({
            routine: repeat('seen'), recap: `${at(nr, nc)} was already seen: skipped`,
            lines: [14, 15, 17], views: views({ marks: { [k]: 'cur', [nk]: 'read' }, polled: ent(top) }),
            html: `<p>Neighbour ${at(nr, nc)} is already seen, with the time ${time[nr][nc]}. <span class="rd">Skip it.</span> ${settled.has(nk)
              ? `It has been ${POLLED} already, so that time is final.`
              : `That time was worked out from a square ${POLLED} before ${at(row, col)}, and squares are ${POLLED} earliest first, so coming from here at time ${t} cannot be earlier.`}</p>`,
          });
          continue;
        }
        const nt = Math.max(t, g);
        seen.add(nk); time[nr][nc] = nt; prev[nk] = [row, col]; push(nt, nr, nc);
        r.step({
          lines: [14, 15, 17, 18, 19, 20],
          views: views({ marks: { [k]: 'cur', [nk]: 'read' }, pushed: nk, polled: ent(top), nt, hot: ['nt'] }),
          html: `<p>Neighbour ${at(nr, nc)} has elevation ${g} and is not seen yet.</p><div class="calc">nt = max(${t}, ${g}) = <b>${nt}</b></div>`
            + (firstPush
              ? `<p>You cannot be on ${at(row, col)} before time ${t}, and the water must reach ${g} before you can swim onto ${at(nr, nc)}. Both must hold, so the time is the larger of the two, which is what <code>${L('Math.max', 'max')}</code> picks. Checking whether a move gives a neighbour a better value is called <b>relaxing</b> that edge; here a square's first value is also its best, so it is written once.</p>`
              : `<p>${g > t ? `The water has to rise to ${g} first, so the wait is set by this square.` : `The water is already at ${t} when you get to ${at(row, col)}, which covers this lower square.`}</p>`)
            + `<p><span class="eq">Time of ${at(nr, nc)}: blank → ${nt}.</span> Mark it seen and push <code>${ent({ t: nt, r: nr, c: nc })}</code>.</p>`,
        });
        firstPush = false;
      }
      settled.add(k);
    }

    const route = [[n - 1, n - 1]];
    while (prev[key(...route[0])]) route.unshift(prev[key(...route[0])]);
    const green = Object.fromEntries(route.map(([a, b]) => [key(a, b), 'match']));
    const elev = route.map(([a, b]) => grid[a][b]);
    r.step({
      lines: [10, 11, 12], done: true,
      views: views({ marks: green, polled: ent({ t: answer, r: n - 1, c: n - 1 }), hot: [POLLED] }),
      answer: { label: 'Earliest time', text: answer },
      html: `<p>${Poll} the smallest entry: <code>${ent({ t: answer, r: n - 1, c: n - 1 })}</code>. <span class="eq">That is the bottom-right square, so return ${answer}.</span></p>`
        + (route.length > 1
          ? `<p>The green squares are the route that was found, with elevations ${elev.join(' → ')}.</p><div class="calc">highest square on the route = max(${elev.join(', ')}) = <b>${answer}</b></div>`
          : `<p>The grid has a single square, so you are already there; its elevation is the time.</p>`)
        + `<p>This is correct because the heap hands out squares earliest first: every square still waiting needs a time of at least ${answer}, so no other route can arrive sooner.</p>`,
    });
    return r.finish();
  }

  const insight = polled => `<span class="k">time to step onto a neighbour from a square reached at time t:</span>
nt = max(t, grid[nr][nc])          <span class="k">← highest square so far, not a sum</span>
<span class="k">each square is pushed once (seen), ${polled} earliest first</span>
<span class="k">the first time the bottom-right square is ${polled}, its time is the answer</span>`;

  AlgoLab.register({
    id: 'swim-in-rising-water',
    category: 'Advanced Graphs',
    title: 'Swim In Rising Water',
    subtitle: 'A route is as slow as its highest square',
    goal: 'Find the earliest time you can swim from the top-left to the bottom-right of a grid while the water rises by 1 each unit of time.',
    complexity: 'O(n² log n) time · O(n²) space',
    idea: 'At time t the water is t deep, and you can swim between neighbouring squares only when both are at most t high. So a route becomes usable at the height of its highest square, and the answer is the route whose highest square is lowest. Trying every route is exponential. Instead keep the squares you can reach next in a min-heap ordered by the time they open, and always continue from the earliest one.',
    insight: both(insight('polled'), insight('popped')),
    code: {
      lang: 'Java',
      lines: [
        'int swimInWater(int[][] grid) {',
        '    int n = grid.length;',
        '    boolean[][] seen = new boolean[n][n];',
        '    PriorityQueue<int[]> heap =  // {time, r, c}',
        '        new PriorityQueue<>((a, b) -> a[0] - b[0]);',
        '    heap.offer(new int[]{grid[0][0], 0, 0});',
        '    seen[0][0] = true;',
        '    int[][] dirs = {{0, 1}, {1, 0}, {0, -1}, {-1, 0}};',
        '    while (!heap.isEmpty()) {',
        '        int[] top = heap.poll();',
        '        int t = top[0], r = top[1], c = top[2];',
        '        if (r == n - 1 && c == n - 1) return t;',
        '        for (int[] d : dirs) {',
        '            int nr = r + d[0], nc = c + d[1];',
        '            if (nr < 0 || nc < 0 || nr >= n || nc >= n)',
        '                continue;',
        '            if (seen[nr][nc]) continue;',
        '            seen[nr][nc] = true;',
        '            int nt = Math.max(t, grid[nr][nc]);',
        '            heap.offer(new int[]{nt, nr, nc});',
        '        }',
        '    }',
        '    return -1;',
        '}',
      ],
    },
    presets: [
      { label: 'low road round the wall (3 × 3)', values: { grid: [[0, 2, 6], [1, 8, 7], [5, 3, 4]] } },
      { label: 'spiral (4 × 4)', values: { grid: [[0, 1, 2, 3], [11, 12, 13, 4], [10, 15, 14, 5], [9, 8, 7, 6]] } },
      { label: 'smallest example (2 × 2)', values: { grid: [[0, 2], [1, 3]] } },
      { label: 'single square', values: { grid: [[0]] } },
    ],
    legend: [
      { tone: 'cur', label: both('working on: the square just polled from the heap', 'working on: the square just popped from the heap') },
      { tone: 'read', label: 'looked at: the neighbour being checked' },
      { tone: 'match', label: 'accepted: the route that arrives earliest' },
      { tone: 'path', label: 'remembered: seen squares waiting in the heap' },
      { tone: 'done', label: both('finished: polled, time is final', 'finished: popped, time is final') },
      { label: 'blank time = not seen yet' },
    ],
    answerHint: both('The time of the bottom-right square when it is polled', 'The time of the bottom-right square when it is popped'),
    openAt: 4,
    build,
  });
})();
