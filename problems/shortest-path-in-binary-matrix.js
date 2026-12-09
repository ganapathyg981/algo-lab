/* Shortest Path in Binary Matrix: breadth-first search over a grid, moving in 8 directions. Grids come from presets (at most 4 x 4). */
(function () {
  const { recorder, both } = AlgoLab;

  const DIRS = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];

  function build({ grid }, L) {
    const LEN = L('len', 'length');
    if (!Array.isArray(grid) || !grid.length) throw new Error('The grid needs at least one cell.');
    const n = grid.length;
    if (n > 4) throw new Error('The grid can be at most 4 × 4.');
    if (grid.some(line => !Array.isArray(line) || line.length !== n || line.some(v => v !== 0 && v !== 1))) throw new Error('The grid must be square and hold only 0s and 1s.');

    const r = recorder(['Set up', 'Spread out from the start', 'Answer']);
    const g = grid.map(line => line.slice());          /* the grid as the code sees it: visited cells become 1 */
    const len = grid.map(line => line.map(() => '·')); /* path length written beside each reached cell */
    const state = {};                                  /* "r,c" -> 'path' (waiting in the queue) | 'done' (taken out) */
    const from = {};                                   /* "r,c" -> the cell it was reached from */
    const queue = [];                                  /* { r, c, len } */
    const labels = Array.from({ length: n }, (_, i) => String(i));
    const at = (row, col) => `(${row}, ${col})`;
    const list = cells => cells.map(([a, b]) => at(a, b)).join(', ');

    /* One helper draws every step. o: { marks, cell, hot } */
    const views = (o = {}) => {
      const marks = { ...state, ...(o.marks || {}) };
      const qMarks = Object.fromEntries(queue.map((_, k) => [k, 'path']));
      return [
        { type: 'grid', label: 'grid (0 = open, 1 = wall; a coloured 1 is an open cell already visited)', cells: g.map(line => line.map(String)), marks, rowLabels: labels, colLabels: labels },
        { type: 'grid', label: `${LEN}: cells on the shortest path from (0, 0) to each reached cell`, cells: len.map(line => line.map(String)), marks, rowLabels: labels, colLabels: labels },
        { type: 'array', kind: 'queue', label: `queue (cells waiting for their turn, with their ${LEN})`, items: queue.map(q => `${at(q.r, q.c)} ${LEN} ${q.len}`),
          marks: qMarks, showIndex: false, emptyText: '(empty)' },
        { type: 'vars', items: { n, cell: o.cell ? at(o.cell.r, o.cell.c) : '–', [LEN]: o.cell ? o.cell.len : '–' }, hot: o.hot || [] },
      ];
    };

    r.step({
      phase: 0, lines: [1, 2], views: views(),
      html: `<p><b>Goal:</b> walk from the top-left cell ${at(0, 0)} to the bottom-right cell ${at(n - 1, n - 1)} of this ${n} × ${n} grid, stepping only on 0s, and report how many cells the shortest such walk touches (both ends included). One move goes to any of the 8 cells around, diagonals included. If no walk exists, the answer is -1.</p>`
        + `<p>Trying every possible walk is slow, because walks can wind around in a huge number of ways. <b>The plan:</b> spread out from the start one move at a time: first every cell 1 move away, then every cell 2 moves away, and so on. The first time the spreading reaches the bottom-right cell, no shorter walk can exist.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(),
      html: `<p><b>Reading the picture:</b> the first <b>grid</b> is the input, with row numbers on the left and column numbers on top, so ${at(0, 0)} is the top-left cell. The second grid, <code>${LEN}</code>, will show for every cell we reach how many cells the shortest path to it touches.</p>`
        + `<p>The <b>queue</b> is a waiting line${L('', ' (in Python a <code>deque</code>, a list built for use at both ends)')}: cells join at the back and leave from the front. Spreading out level by level with a queue is called <b>breadth-first search (BFS)</b>. The chips show <code>n</code>, the <code>cell</code> taken from the queue and its <code>${LEN}</code>.</p>`,
    });

    /* ---- blocked ends ---- */
    if (g[0][0] === 1 || g[n - 1][n - 1] === 1) {
      const bad = {};
      if (g[0][0] === 1) bad['0,0'] = 'bad';
      if (g[n - 1][n - 1] === 1) bad[(n - 1) + ',' + (n - 1)] = 'bad';
      const which = g[0][0] === 1 && g[n - 1][n - 1] === 1 ? (n === 1 ? 'The only cell is a wall' : 'Both the start and the finish are walls')
        : g[0][0] === 1 ? `The start ${at(0, 0)} is a wall` : `The finish ${at(n - 1, n - 1)} is a wall`;
      r.step({
        phase: 2, lines: [3], done: true, views: views({ marks: bad }), answer: { label: 'Shortest path', text: '-1' },
        html: `<p>Before any searching, the code looks at the two ends.</p><div class="calc">grid[0][0] = ${g[0][0]} &nbsp; grid[${n - 1}][${n - 1}] = ${g[n - 1][n - 1]}</div>`
          + `<p><span class="no">${which}.</span> Return -1. This is correct because every path must stand on both end cells, and a wall cannot be stood on.</p>`,
      });
      return r.finish();
    }

    /* ---- seed ---- */
    queue.push({ r: 0, c: 0, len: 1 });
    g[0][0] = 1; len[0][0] = 1; state['0,0'] = 'path';
    r.step({
      phase: 0, lines: [3, 5, 6, 7], views: views(),
      html: `<p>Both ends hold 0, so a path is possible. Put the start ${at(0, 0)} into the queue with <code>${LEN} = 1</code>: the path that only stands on the start touches 1 cell.</p>`
        + `<p>The code also writes 1 into <code>grid[0][0]</code>. From now on a 1 means "do not enter": either a wall or a cell that is already <b>visited</b> (reached once, so never queued again). The picture colours visited cells so you can tell them from walls.</p>`,
    });

    /* ---- BFS ---- */
    const seen = {};
    const rep = (kind, keep) => (seen[kind] = (seen[kind] || 0) + 1) > keep;
    let polls = 0, saidWhy = false;
    while (queue.length) {
      const cur = queue.shift();
      const key = cur.r + ',' + cur.c;
      state[key] = 'cur';
      polls++;
      const isEnd = cur.r === n - 1 && cur.c === n - 1;
      if (isEnd) {
        /* trace one shortest path back for the picture */
        const pathMarks = {};
        const cells = [];
        for (let k = key; k != null; k = from[k]) { pathMarks[k] = 'match'; cells.unshift(k.split(',').map(Number)); }
        r.step({
          phase: 2, lines: [9, 10, 11], done: true, views: views({ marks: pathMarks, cell: cur, hot: [LEN] }),
          answer: { label: 'Shortest path', text: cur.len },
          html: `<p>Take the front cell: <b>${at(cur.r, cur.c)}</b> with <code>${LEN} = ${cur.len}</code>. It is the bottom-right cell. <span class="eq">Return ${cur.len}.</span></p>`
            + `<div class="calc">${list(cells)} → ${cur.len} cell${cur.len === 1 ? '' : 's'}</div>`
            + `<p>The green cells are one such path. ${cur.len === 1 ? 'The start is also the finish, so the path is the single cell.' : `It is the shortest because the queue hands out cells in order of <code>${LEN}</code>: every cell with a smaller ${LEN} left the queue before this one, and none of them was the finish.`}</p>`,
        });
        return r.finish();
      }
      r.step({
        phase: 1, lines: [9, 10, 11], views: views({ cell: cur, hot: ['cell', LEN] }),
        html: polls === 1
          ? `<p>Take the cell at the front of the queue (<code>${L('poll', 'popleft')}</code> removes it): <b>${at(cur.r, cur.c)}</b> with <code>${LEN} = ${cur.len}</code>. Is it the finish ${at(n - 1, n - 1)}? No, so the search goes on from here.</p>`
          : `<p>Take the front cell: <b>${at(cur.r, cur.c)}</b> with <code>${LEN} = ${cur.len}</code>. It is not the finish ${at(n - 1, n - 1)}, so look at the cells around it next.</p>`,
      });

      const outside = [], walls = [], visited = [], fresh = [];
      const extra = {};
      for (const [dr, dc] of DIRS) {
        const nr = cur.r + dr, nc = cur.c + dc;
        if (nr < 0 || nc < 0 || nr >= n || nc >= n) { outside.push([nr, nc]); continue; }
        if (g[nr][nc] === 1) {
          if (state[nr + ',' + nc]) visited.push([nr, nc]); else { walls.push([nr, nc]); extra[nr + ',' + nc] = 'bad'; }
          continue;
        }
        g[nr][nc] = 1; len[nr][nc] = cur.len + 1; state[nr + ',' + nc] = 'path'; from[nr + ',' + nc] = key;
        queue.push({ r: nr, c: nc, len: cur.len + 1 });
        fresh.push([nr, nc]);
      }
      const rows = [];
      if (outside.length) rows.push(`outside the grid: ${outside.length} of the 8`);
      if (walls.length) rows.push(`wall (red): ${list(walls)}`);
      if (visited.length) rows.push(`already visited: ${list(visited)}`);
      rows.push(fresh.length ? `open and new: ${list(fresh)} → ${LEN} ${cur.len} + 1 = <b>${cur.len + 1}</b>` : 'open and new: none');
      const quiet = !fresh.length && rep('nothing', 2);
      const explain = fresh.length && !saidWhy;
      if (explain) saidWhy = true;
      r.step({
        lines: fresh.length ? [12, 13, 14, 15, 16, 17] : [12, 13, 14, 15], routine: quiet || undefined,
        recap: quiet ? `${at(cur.r, cur.c)} had no new open neighbour` : undefined,
        views: views({ marks: extra, cell: cur }),
        html: `<p>Look at the 8 cells around ${at(cur.r, cur.c)}: up-left, up, up-right, left, right, down-left, down, down-right.</p>`
          + `<div class="calc">${rows.join('<br>')}</div>`
          + (fresh.length
            ? `<p><span class="eq">${fresh.length === 1 ? `${at(fresh[0][0], fresh[0][1])} joins` : `${fresh.length} cells join`} the back of the queue</span> and ${fresh.length === 1 ? 'is' : 'are'} marked visited at once (purple = waiting).`
              + (explain ? ` One more move means one more cell on the path, so ${fresh.length === 1 ? 'its' : 'their'} ${LEN} is ${cur.len + 1}. Marking a cell the moment it is queued stops it from being queued a second time with a longer ${LEN}.</p>` : `</p>`)
            : `<p><span class="rd">Nothing joins the queue.</span> Every cell around ${at(cur.r, cur.c)} is outside, a wall, or was already reached by a path at least as short.</p>`),
      });
      state[key] = 'done';
    }

    const reached = Object.keys(state).length;
    r.step({
      phase: 2, lines: [8, 20], done: true, views: views({ marks: { [(n - 1) + ',' + (n - 1)]: 'bad' } }),
      answer: { label: 'Shortest path', text: '-1' },
      html: `<p>The queue is empty and the finish ${at(n - 1, n - 1)} never came out of it. <span class="no">Return -1.</span></p>`
        + `<p>This is correct because the search visited every cell that can be reached from ${at(0, 0)} (${reached} cell${reached === 1 ? '' : 's'}, in grey), and the finish is not one of them: walls cut it off.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'shortest-path-in-binary-matrix',
    category: 'Graphs',
    title: 'Shortest Path in Binary Matrix',
    subtitle: 'Spread out one move at a time; the first arrival is the shortest',
    goal: 'Find the fewest cells a walk must touch to get from the top-left corner to the bottom-right corner, moving in 8 directions over open cells.',
    complexity: 'O(n²) time · O(n²) space',
    idea: 'A grid holds 0 for open cells and 1 for walls, and one move goes to any of the 8 surrounding cells. Trying every walk is hopeless, because walks can wander in countless ways. <b>Breadth-first search</b> visits cells in order of distance from the start: a queue hands out all cells 1 move away, then all cells 2 moves away, and so on. So the first time the bottom-right cell leaves the queue, its length is the shortest possible.',
    insight: both(...['len', 'length'].map(len => `<span class="k">queue order = order of ${len} (1, 2, 2, 3, 3, 3, ...)</span>
new open neighbour  <span class="k">→ ${len} + 1, mark visited, join the queue</span>
finish leaves queue <span class="k">→ its ${len} is the answer</span>
queue runs empty    <span class="k">→ finish unreachable, -1</span>`)),
    code: { lang: 'Java', lines: [
      'int shortestPathBinaryMatrix(int[][] grid) {',
      '    int n = grid.length;',
      '    if (grid[0][0] == 1 || grid[n - 1][n - 1] == 1) return -1;',
      '    int[][] dirs = {{-1,-1},{-1,0},{-1,1},{0,-1},{0,1},{1,-1},{1,0},{1,1}};',
      '    Queue<int[]> queue = new LinkedList<>();',
      '    queue.offer(new int[]{0, 0, 1});  // row, column, len',
      '    grid[0][0] = 1;                   // 1 now also means visited',
      '    while (!queue.isEmpty()) {',
      '        int[] cell = queue.poll();',
      '        int r = cell[0], c = cell[1], len = cell[2];',
      '        if (r == n - 1 && c == n - 1) return len;',
      '        for (int[] d : dirs) {',
      '            int nr = r + d[0], nc = c + d[1];',
      '            if (nr < 0 || nc < 0 || nr >= n || nc >= n) continue;',
      '            if (grid[nr][nc] == 1) continue;  // wall or visited',
      '            grid[nr][nc] = 1;',
      '            queue.offer(new int[]{nr, nc, len + 1});',
      '        }',
      '    }',
      '    return -1;',
      '}',
    ] },
    inputs: [],
    presets: [
      { label: 'around a wall (3 × 3)', values: { grid: [[0, 0, 0], [1, 1, 0], [1, 1, 0]] } },
      { label: 'diagonals help (4 × 4)', values: { grid: [[0, 1, 0, 0], [0, 1, 0, 1], [0, 0, 1, 0], [1, 0, 0, 0]] } },
      { label: 'walled in: no path', values: { grid: [[0, 0, 1], [0, 1, 1], [1, 1, 0]] } },
      { label: 'start is a wall', values: { grid: [[1, 0], [0, 0]] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the cell just taken from the queue' },
      { tone: 'match', label: 'accepted: the cells of one shortest path' },
      { tone: 'bad', label: 'rejected: a wall beside the current cell; an end that is a wall or cut off' },
      { tone: 'path', label: 'remembered: visited cells waiting in the queue' },
      { tone: 'done', label: 'finished: visited cells already taken out of the queue' },
    ],
    answerHint: 'Known when the bottom-right cell leaves the queue, or the queue runs empty.',
    openAt: 4,
    build,
  });
})();
