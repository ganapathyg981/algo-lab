/* Max Area of Island: depth-first flood fill from every unvisited land cell; each call returns how many cells it sank. */
(function () {
  const { recorder } = AlgoLab;

  const CODE = [
    'static int maxAreaOfIsland(int[][] grid) {',
    '    int best = 0;',
    '    for (int r = 0; r < grid.length; r++) {',
    '        for (int c = 0; c < grid[0].length; c++) {',
    '            if (grid[r][c] == 1) {',
    '                best = Math.max(best, dfs(grid, r, c));',
    '            }',
    '        }',
    '    }',
    '    return best;',
    '}',
    '',
    'static int dfs(int[][] grid, int r, int c) {',
    '    if (r < 0 || r >= grid.length) return 0;',
    '    if (c < 0 || c >= grid[0].length) return 0;',
    '    if (grid[r][c] != 1) return 0;',
    '    grid[r][c] = 0;',
    '    int area = 1;',
    '    area += dfs(grid, r + 1, c);',
    '    area += dfs(grid, r - 1, c);',
    '    area += dfs(grid, r, c + 1);',
    '    area += dfs(grid, r, c - 1);',
    '    return area;',
    '}',
  ];
  const DIRS = [['down', 1, 0, 19], ['up', -1, 0, 20], ['right', 0, 1, 21], ['left', 0, -1, 22]];

  function build({ grid }, L) {
    if (!Array.isArray(grid) || !grid.length || !Array.isArray(grid[0]) || !grid[0].length) throw new Error('The grid needs at least one cell.');
    const m = grid.length, n = grid[0].length;
    if (m > 5 || n > 6) throw new Error('The grid can have at most 5 rows and 6 columns.');
    if (grid.some(line => line.length !== n || line.some(v => v !== 0 && v !== 1))) throw new Error('Every row needs the same length and only 0s and 1s.');

    const r = recorder(['Scan and measure', 'Answer']);
    const g = grid.map(line => line.slice());
    const sunk = {};                                 /* "r,c" -> island number, for land already visited */
    const stack = [];                                /* running and paused dfs calls: { r, c, area } */
    let best = 0, bestIsland = 0, islands = 0, loopAt = null;
    const rowLabels = Array.from({ length: m }, (_, i) => String(i));
    const colLabels = Array.from({ length: n }, (_, i) => String(i));
    const at = (row, col) => `(${row}, ${col})`;
    const inside = (row, col) => row >= 0 && col >= 0 && row < m && col < n;
    const cells = k => `${k} cell${k === 1 ? '' : 's'}`;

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
        { type: 'vars', items: { best, 'main loop at': loopAt ? at(loopAt[0], loopAt[1]) : '–' }, hot: hot || [] },
        { type: 'array', kind: 'stack', label: 'call stack: each dfs call with its own area so far', items: stack.map(f => `dfs${at(f.r, f.c)} area=${f.area}`),
          marks: Object.fromEntries(stack.map((_, k) => [k, k === stack.length - 1 ? 'cur' : 'path'])), showIndex: false, emptyText: '(no dfs call running)' },
      ];
    };
    const ans = () => ({ label: 'Largest so far', text: best });

    r.step({
      lines: [1, 2], views: views(), answer: ans(),
      html: `<p><b>Goal:</b> find the area of the largest island in this ${m} × ${n} grid. An island is a group of 1s (land) joined up, down, left or right, and its area is the number of cells in it.</p>`
        + `<p><b>The plan:</b> walk over the grid. Every time an untouched land cell appears, spread out from it over its whole island, counting the cells and marking each one so that it is never counted twice. Keep the largest count seen.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(), answer: ans(),
      html: `<p><b>Reading the picture:</b> the <b>grid</b> is the input, with row numbers on the left and column numbers on top, so ${at(0, 0)} is the top-left cell. The chips show <code>best</code>, the largest area found so far, and where the main loop is. The <b>call stack</b> lists the <code>dfs</code> calls in progress, each with its own <code>area</code>: the top one is running (blue), the ones under it are paused and waiting (purple). A grey cell is land that has already been counted.</p>`,
    });

    const shown = {};
    const repeat = (kind, keep) => (shown[kind] = (shown[kind] || 0) + 1) > keep;
    const inFull = {};
    /* A neighbour check is hidden once its kind has been shown in full, except the first cell's own four checks. */
    const hide = (kind, full) => { if (full || !inFull[kind]) { inFull[kind] = true; return false; } return true; };
    let firstCall = true, saidSunkLoop = false, saidCircles = false, saidZero = false, saidReturn = false, saidNested = false;

    /* Runs the four direction calls of dfs(row, col). The frame is already pushed and the cell already sunk. */
    function dfs(row, col, full) {
      const f = stack[stack.length - 1];
      for (const [name, dr, dc, line] of DIRS) {
        const nr = row + dr, nc = col + dc, nkey = nr + ',' + nc;
        const lead = `From ${at(row, col)}, look ${name}: <code>dfs${at(nr, nc)}</code>.`;
        const zero = saidZero ? `It returns 0, so <code>area</code> of <code>dfs${at(row, col)}</code> stays ${f.area}.` : `It returns 0, "no land here", and adding 0 leaves <code>area</code> of <code>dfs${at(row, col)}</code> at ${f.area}.`;
        if (!inside(nr, nc)) {
          saidZero = true;
          r.step({
            routine: hide('outside', full), recap: 'a neighbour outside the grid: added 0',
            lines: [line, nr < 0 || nr >= m ? 14 : 15], views: views(), answer: ans(),
            html: `<p>${lead} ${at(nr, nc)} is outside the grid. ${zero}</p>`,
          });
          continue;
        }
        if (g[nr][nc] !== 1) {
          const was = sunk[nkey] != null;
          const circles = was && !saidCircles;
          if (was) saidCircles = true;
          saidZero = true;
          r.step({
            routine: hide(was ? 'visited' : 'water', full), recap: was ? 'a neighbour already counted: added 0' : 'a water neighbour: added 0',
            lines: [line, 16], views: views({ [nkey]: 'read' }), answer: ans(),
            html: `<p>${lead} ${at(nr, nc)} holds 0, ${was ? 'because it is land that was already counted and sunk (grey)' : 'water'}. ${zero}`
              + (circles ? ` This check is what stops a cell from being counted twice and the search from walking in circles.</p>` : `</p>`),
          });
          continue;
        }
        stack.push({ r: nr, c: nc, area: 1 });
        g[nr][nc] = 0; sunk[nkey] = islands;
        r.step({
          routine: !full && repeat('land', 2), recap: `dfs${at(row, col)} paused; dfs${at(nr, nc)} sank ${at(nr, nc)} and started with area = 1`,
          lines: [line, 16, 17, 18], views: views(), answer: ans(),
          html: `<p>${lead} ${at(nr, nc)} holds 1: land, and part of the same island. <code>dfs${at(row, col)}</code> pauses (purple) with its <code>area</code> of ${f.area}. The new call sinks ${at(nr, nc)} by writing 0 over it and starts its own <code>area = 1</code>, counting just that cell. It now tries its own four directions.</p>`,
        });
        const k = dfs(nr, nc, false);
        stack.pop();
        const before = f.area;
        f.area += k;
        const note = saidReturn ? '' : `<p>Each call reports the land it found, itself included, and the caller adds that to its own count. This is how the cells of an island are added up without a shared counter.</p>`;
        saidReturn = true;
        const nested = k > 1 && !saidNested;        /* the first return that carries a sum from deeper calls stays visible */
        if (k > 1) saidNested = true;
        r.step({
          routine: repeat('return', 3) && !nested, recap: `dfs${at(nr, nc)} returned ${k}: area of dfs${at(row, col)} went from ${before} to ${f.area}`,
          lines: [23, line], views: views({ [nkey]: 'read' }), answer: ans(),
          html: `<p><code>dfs${at(nr, nc)}</code> has tried all four directions and returns its <code>area</code>, ${k}. <code>dfs${at(row, col)}</code> wakes up where it paused, having looked ${name}, and adds it.</p><div class="calc">area = ${before} + ${k} = <b>${f.area}</b></div>${note}`
            + (nested ? `<p>The ${k} already includes the cells that <code>dfs${at(nr, nc)}</code> collected from its own neighbours, so counts flow back up the call stack.</p>` : ''),
        });
      }
      return f.area;
    }

    for (let row = 0; row < m; row++) {
      for (let col = 0; col < n; col++) {
        loopAt = [row, col];
        const key = row + ',' + col;
        if (g[row][col] !== 1) {
          const was = sunk[key] != null;
          const note = was && !saidSunkLoop ? ` This is why sinking matters: without it, the loop would measure the same island again from here.` : '';
          if (was) saidSunkLoop = true;
          r.step({
            routine: repeat(was ? 'loop-visited' : 'loop-water', was ? 1 : 2), recap: was ? 'main loop passed a cell that was already counted' : 'main loop passed a water cell',
            phase: 0, lines: [3, 4, 5], views: views(), answer: ans(),
            html: `<p>The main loop reaches ${at(row, col)}. It holds 0${was ? `: it was land of island ${sunk[key]}, already counted and sunk` : ', water'}, so there is nothing to measure.${note}</p>`,
          });
          continue;
        }
        islands++;
        stack.push({ r: row, c: col, area: 1 });
        g[row][col] = 0; sunk[key] = islands;
        const first = firstCall;
        firstCall = false;
        r.step({
          phase: 0, lines: [5, 6, 17, 18], views: views(), answer: ans(),
          html: `<p>The main loop reaches ${at(row, col)}, which holds 1: land that nobody has visited, so a new island starts here. The loop calls <code>dfs${at(row, col)}</code> to measure it.</p>`
            + (first
              ? `<p>The call first marks the cell as <b>visited</b>, meaning "already counted, do not count again". The code does that by overwriting the 1 with 0, as if the land sank; the picture shows sunk land in grey. Then it sets <code>area = 1</code> for this one cell.</p>`
                + `<p>Spreading from one cell to everything joined to it is called a <b>flood fill</b>. Here it is done by <b>depth-first search (DFS)</b>: keep stepping to a neighbour as far as possible, and only then come back and try the other directions. <code>dfs</code> does this with <b>recursion</b>: the ${L('method', 'function')} calls itself for a neighbour and comes back here when that call has finished. It will look down, up, right and left, in that order, and <code>area += ...</code> adds whatever each of those calls returns.</p>`
              : `<p>The call sinks this cell, sets <code>area = 1</code>, and flood-fills the rest of island ${islands} in the same way: down, up, right, left.</p>`),
        });
        const k = dfs(row, col, first);
        stack.pop();
        const before = best;
        if (k > best) { best = k; bestIsland = islands; }
        r.step({
          lines: [23, 6], views: views({}, ['best']), answer: ans(),
          html: `<p><code>dfs${at(row, col)}</code> has tried all four directions and returns ${k} to the main loop: <span class="eq">island ${islands} has an area of ${cells(k)}.</span> <code>${L('Math.max', 'max')}</code> picks the larger of two numbers, so <code>best</code> ${k > before ? 'takes the new area' : 'keeps its value'}.</p><div class="calc">best = max(${before}, ${k}) = <b>${best}</b></div>`,
        });
      }
    }

    loopAt = null;
    const green = {};
    Object.keys(sunk).forEach(k => { if (sunk[k] === bestIsland) green[k] = 'match'; });
    r.step({
      phase: 1, lines: [10], views: views(green, ['best']), done: true,
      answer: { label: 'Largest island area', text: best },
      html: (best
        ? `<p><span class="eq">The largest island has an area of ${cells(best)}</span>, shown in green.`
        : `<p><span class="eq">There is no land, so the largest area is 0.</span>`)
        + ` This is correct because every island was flood-filled exactly once, each of its cells was counted exactly once, and <code>best</code> kept the largest of those counts.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'max-area-of-island',
    category: 'Graphs',
    title: 'Max Area of Island',
    subtitle: 'Flood-fill each island and let every call return how many cells it found',
    goal: 'Find how many cells the biggest group of land in a grid has.',
    complexity: 'O(m × n) time · O(m × n) space',
    idea: 'A grid holds 1 for land and 0 for water, and land cells that touch up, down, left or right form one island. Measuring an island afresh from each of its cells repeats the same work for every cell. Instead, when the scan meets unvisited land, <b>flood-fill</b> the island once: each <code>dfs</code> call sinks its cell, counts 1 for it, and adds what its four neighbours report.',
    insight: `<span class="k">dfs(r, c) = cells of the island reachable from (r, c) that are still land</span>
outside the grid, water or already sunk → 0
otherwise → 1 + down + up + right + left
<span class="k">best = the largest value any island returned</span>`,
    code: { lang: 'Java', lines: CODE },
    inputs: [],
    presets: [
      { label: 'three islands (4 × 5)', values: { grid: [[1, 1, 0, 0, 1], [1, 0, 0, 1, 1], [0, 0, 0, 1, 1], [1, 1, 0, 0, 0]] } },
      { label: 'L-shape and a dot', values: { grid: [[0, 1, 0, 0], [0, 1, 0, 1], [0, 1, 1, 0]] } },
      { label: 'corners do not join', values: { grid: [[1, 0, 1], [0, 1, 0], [1, 0, 1]] } },
      { label: 'all water', values: { grid: [[0, 0, 0], [0, 0, 0]] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the cell of the running dfs call (or of the main loop)' },
      { tone: 'read', label: 'looked at: the neighbour being checked, or the one that just reported back' },
      { tone: 'match', label: 'accepted: the largest island' },
      { tone: 'path', label: 'remembered: a paused dfs call, waiting for a neighbour to finish' },
      { tone: 'done', label: 'finished: land already counted and sunk to 0' },
    ],
    answerHint: 'best grows when a bigger island is measured',
    openAt: 3,
    build,
  });
})();
