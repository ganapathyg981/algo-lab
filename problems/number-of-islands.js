/* Number of Islands: scan the grid; each unvisited land cell starts a depth-first flood fill that sinks its whole island. */
(function () {
  const { recorder, both } = AlgoLab;

  const CODE = [
    'static int numIslands(char[][] grid) {',
    '    int count = 0;',
    '    for (int r = 0; r < grid.length; r++) {',
    '        for (int c = 0; c < grid[0].length; c++) {',
    "            if (grid[r][c] == '1') {",
    '                count++;',
    '                dfs(grid, r, c);',
    '            }',
    '        }',
    '    }',
    '    return count;',
    '}',
    '',
    'static void dfs(char[][] grid, int r, int c) {',
    '    if (r < 0 || r >= grid.length) return;',
    '    if (c < 0 || c >= grid[0].length) return;',
    "    if (grid[r][c] != '1') return;",
    "    grid[r][c] = '0';",
    '    dfs(grid, r + 1, c);',
    '    dfs(grid, r - 1, c);',
    '    dfs(grid, r, c + 1);',
    '    dfs(grid, r, c - 1);',
    '}',
  ];
  const DIRS = [['down', 1, 0, 19], ['up', -1, 0, 20], ['right', 0, 1, 21], ['left', 0, -1, 22]];

  function build({ grid }, L) {
    if (!Array.isArray(grid) || !grid.length || !Array.isArray(grid[0]) || !grid[0].length) throw new Error('The grid needs at least one cell.');
    const m = grid.length, n = grid[0].length;
    if (m > 5 || n > 6) throw new Error('The grid can have at most 5 rows and 6 columns.');
    if (grid.some(line => line.length !== n || line.some(v => v !== 0 && v !== 1))) throw new Error('Every row needs the same length and only 0s and 1s.');

    const r = recorder(['Scan and sink', 'Answer']);
    const g = grid.map(line => line.slice());
    const sunk = {};                                 /* "r,c" -> island number, for land already visited */
    const stack = [];                                /* running and paused dfs calls: { r, c } */
    let count = 0, loopAt = null;
    const rowLabels = Array.from({ length: m }, (_, i) => String(i));
    const colLabels = Array.from({ length: n }, (_, i) => String(i));
    const at = (row, col) => `(${row}, ${col})`;
    const inside = (row, col) => row >= 0 && col >= 0 && row < m && col < n;

    const views = (extra, hot) => {
      const marks = {};
      Object.keys(sunk).forEach(k => { marks[k] = 'done'; });
      stack.forEach(f => { marks[f.r + ',' + f.c] = 'path'; });
      const top = stack[stack.length - 1];
      if (top) marks[top.r + ',' + top.c] = 'cur';
      else if (loopAt) marks[loopAt[0] + ',' + loopAt[1]] = 'cur';
      Object.assign(marks, extra || {});
      return [
        { type: 'grid', label: 'grid: 1 = land, 0 = water', cells: g.map(line => line.map(String)), marks, rowLabels, colLabels },
        { type: 'vars', items: { count, 'main loop at': loopAt ? at(loopAt[0], loopAt[1]) : '–' }, hot: hot || [] },
        { type: 'array', kind: 'stack', label: 'call stack: dfs calls that are running or paused', items: stack.map(f => `dfs${at(f.r, f.c)}`),
          marks: Object.fromEntries(stack.map((_, k) => [k, k === stack.length - 1 ? 'cur' : 'path'])), showIndex: false, emptyText: '(no dfs call running)' },
      ];
    };
    const ans = () => ({ label: 'Islands so far', text: count });

    const lands = grid.reduce((s, line) => s + line.filter(v => v === 1).length, 0);
    r.step({
      lines: [1, 2], views: views(), answer: ans(),
      html: `<p><b>Goal:</b> count the islands in this ${m} × ${n} grid. An island is a group of 1s (land) joined up, down, left or right; touching only at a corner does not join them.</p>`
        + `<p><b>The plan:</b> simply counting land cells would be wrong, because many cells can belong to one island (this grid has ${lands} land cell${lands === 1 ? '' : 's'}). Instead, walk over the grid, and every time an untouched land cell appears, count one island and at once wipe out the whole island it belongs to, so that none of its cells can be counted again.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(), answer: ans(),
      html: `<p><b>Reading the picture:</b> the <b>grid</b> is the input, with row numbers on the left and column numbers on top, so ${at(0, 0)} is the top-left cell. The chips show <code>count</code>, the islands counted so far, and where the main loop is. The <b>call stack</b> lists the <code>dfs</code> calls in progress: the top one is running (blue), the ones under it are paused and waiting (purple). A grey cell is land that has already been visited.</p>`,
    });

    const shown = {};
    const repeat = (kind, keep) => (shown[kind] = (shown[kind] || 0) + 1) > keep;
    let firstCall = true, saidSunkLoop = false, saidCircles = false;
    const inFull = {};
    /* A neighbour check is hidden once its kind has been shown in full, except the first cell's own four checks. */
    const hide = (kind, full) => { if (full || !inFull[kind]) { inFull[kind] = true; return false; } return true; };
    let size = 0;

    /* Runs the four direction calls of dfs(row, col). The frame is already pushed and the cell already sunk. */
    function dfs(row, col, full) {
      for (const [name, dr, dc, line] of DIRS) {
        const nr = row + dr, nc = col + dc, nkey = nr + ',' + nc;
        const lead = `From ${at(row, col)}, look ${name}: <code>dfs${at(nr, nc)}</code>.`;
        if (!inside(nr, nc)) {
          r.step({
            routine: hide('outside', full), recap: 'a neighbour outside the grid: returned at once',
            lines: [line, nr < 0 || nr >= m ? 15 : 16], views: views(), answer: ans(),
            html: `<p>${lead} ${at(nr, nc)} is outside the grid, so the call returns at once: there is nothing there to visit.</p>`,
          });
          continue;
        }
        if (g[nr][nc] !== 1) {
          const was = sunk[nkey] != null;
          const circles = was && !saidCircles;
          if (was) saidCircles = true;
          r.step({
            routine: hide(was ? 'visited' : 'water', full), recap: was ? 'a neighbour already visited: returned at once' : 'a water neighbour: returned at once',
            lines: [line, 17], views: views({ [nkey]: 'read' }), answer: ans(),
            html: `<p>${lead} ${at(nr, nc)} holds 0, ${was ? 'because it is land that was already visited and sunk (grey)' : 'water'}. The call returns at once.`
              + (circles ? ` This check is what stops the search from walking in circles.</p>` : `</p>`),
          });
          continue;
        }
        stack.push({ r: nr, c: nc });
        g[nr][nc] = 0; sunk[nkey] = count; size++;
        r.step({
          routine: !full && repeat('land', 2), recap: `dfs${at(row, col)} paused; dfs${at(nr, nc)} visited ${at(nr, nc)} and sank it`,
          lines: [line, 17, 18], views: views(), answer: ans(),
          html: `<p>${lead} ${at(nr, nc)} holds 1: land, and part of the same island. <code>dfs${at(row, col)}</code> pauses (purple) and the new call sinks ${at(nr, nc)} by writing 0 over it. The new call now tries its own four directions before the paused call gets to continue.</p>`,
        });
        dfs(nr, nc, false);
        stack.pop();
        r.step({
          routine: repeat('return', 2), recap: `dfs${at(nr, nc)} finished and returned to dfs${at(row, col)}`,
          lines: [23, line], views: views({ [nkey]: 'read' }), answer: ans(),
          html: `<p><code>dfs${at(nr, nc)}</code> has tried all four directions, so it ends and leaves the call stack. <code>dfs${at(row, col)}</code> wakes up exactly where it paused, having just looked ${name}, and goes on with its next direction.</p>`,
        });
      }
    }

    for (let row = 0; row < m; row++) {
      for (let col = 0; col < n; col++) {
        loopAt = [row, col];
        const key = row + ',' + col;
        if (g[row][col] !== 1) {
          const was = sunk[key] != null;
          const note = was && !saidSunkLoop ? ` This is why sinking matters: without it, the loop would count this cell as a new island.` : '';
          if (was) saidSunkLoop = true;
          r.step({
            routine: repeat(was ? 'loop-visited' : 'loop-water', was ? 1 : 2), recap: was ? 'main loop passed a cell that was already visited' : 'main loop passed a water cell',
            phase: 0, lines: [3, 4, 5], views: views(), answer: ans(),
            html: `<p>The main loop reaches ${at(row, col)}. It holds 0${was ? `: it was land of island ${sunk[key]}, already counted and sunk` : ', water'}, so there is nothing to count.${note}</p>`,
          });
          continue;
        }
        count++; size = 1;
        stack.push({ r: row, c: col });
        g[row][col] = 0; sunk[key] = count;
        const first = firstCall;
        firstCall = false;
        r.step({
          phase: 0, lines: [5, 6, 7, 18], views: views({}, ['count']), answer: ans(),
          html: `<p>The main loop reaches ${at(row, col)}, which holds 1: land that nobody has visited. That is a new island.</p><div class="calc">count = ${count - 1} + 1 = <b>${count}</b></div>`
            + (first
              ? `<p>Now the whole island must be marked as <b>visited</b>, meaning "already counted, do not count again". The code does that by overwriting each 1 with 0, as if the land sank; the picture shows sunk land in grey.</p>`
                + `<p>Spreading from one cell to everything joined to it is called a <b>flood fill</b>. Here it is done by <b>depth-first search (DFS)</b>: keep stepping to a neighbour as far as possible, and only then come back and try the other directions. <code>dfs</code> does this with <b>recursion</b>: the ${L('method', 'function')} calls itself for a neighbour and comes back here when that call has finished. <code>dfs${at(row, col)}</code> has just sunk its own cell and will look down, up, right and left, in that order.</p>`
              : `<p><code>dfs${at(row, col)}</code> sinks this cell and then flood-fills the rest of island ${count} in the same way: down, up, right, left.</p>`),
        });
        dfs(row, col, first);
        stack.pop();
        r.step({
          lines: [23, 7], views: views(), answer: ans(),
          html: `<p><code>dfs${at(row, col)}</code> has tried all four directions and returns to the main loop. <span class="eq">Island ${count} is completely sunk: ${size} cell${size === 1 ? '' : 's'}.</span> The loop carries on from ${at(row, col)}, and no cell of this island can be counted again.</p>`,
        });
      }
    }

    loopAt = null;
    r.step({
      phase: 1, lines: [11], views: views({}, ['count']), done: true,
      answer: { label: 'Islands', text: count },
      html: `<p><span class="eq">The grid has ${count} island${count === 1 ? '' : 's'}.</span> ${count ? '' : 'The loop never met a land cell. '}This is correct because <code>count</code> went up only when the loop met unvisited land, and the flood fill that followed visited that island's every cell, so each island was counted exactly once.</p>`,
    });
    return r.finish();
  }

  const insight = add => `<span class="k">unvisited land found by the scan = a new island</span>
${add}, then dfs sinks every cell joined to it
<span class="k">a sunk cell holds 0, so nothing visits it twice</span>`;

  AlgoLab.register({
    id: 'number-of-islands',
    category: 'Graphs',
    title: 'Number of Islands',
    subtitle: 'Count one island, then flood-fill it so it is never counted again',
    goal: 'Count the separate groups of land in a grid of land and water.',
    complexity: 'O(m × n) time · O(m × n) space',
    idea: 'A grid holds 1 for land and 0 for water, and land cells that touch up, down, left or right form one island. Counting land cells counts the same island many times. So scan the grid, and whenever an unvisited land cell turns up, count one island and <b>flood-fill</b> it: visit every cell joined to it and mark each as visited, so the scan skips them later.',
    insight: both(insight('count++'), insight('count += 1')),
    code: { lang: 'Java', lines: CODE },
    inputs: [],
    presets: [
      { label: 'three islands (4 × 5)', values: { grid: [[1, 1, 0, 0, 0], [1, 1, 0, 0, 0], [0, 0, 1, 0, 0], [0, 0, 0, 1, 1]] } },
      { label: 'one winding island', values: { grid: [[1, 1, 1, 0], [0, 0, 1, 0], [1, 1, 1, 0]] } },
      { label: 'corners do not join', values: { grid: [[1, 0, 1], [0, 1, 0], [1, 0, 1]] } },
      { label: 'all water', values: { grid: [[0, 0, 0], [0, 0, 0]] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the cell of the running dfs call (or of the main loop)' },
      { tone: 'read', label: 'looked at: the neighbour being checked' },
      { tone: 'path', label: 'remembered: a paused dfs call, waiting for a neighbour to finish' },
      { tone: 'done', label: 'finished: land already visited and sunk to 0' },
    ],
    answerHint: 'count goes up once per island',
    openAt: 3,
    build,
  });
})();
