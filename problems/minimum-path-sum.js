/* Minimum Path Sum: cheapest right/down route through a grid of costs, then the route itself walked back. */
(function () {
  const { recorder } = AlgoLab;

  function build({ grid }, L) {
    if (!Array.isArray(grid) || !grid.length || !Array.isArray(grid[0]) || !grid[0].length) throw new Error('The grid needs at least one cell.');
    const m = grid.length, n = grid[0].length;
    if (m > 5 || n > 6) throw new Error('The grid can have at most 5 rows and 6 columns.');
    if (grid.some(line => line.length !== n || line.some(v => !Number.isInteger(v) || v < 0 || v > 99))) throw new Error('Every row needs the same length and whole numbers from 0 to 99.');

    const r = recorder(['Fill the table', 'Walk the path back']);
    const dp = Array.from({ length: m }, () => Array(n).fill(null));
    const rowLabels = Array.from({ length: m }, (_, i) => String(i));
    const colLabels = Array.from({ length: n }, (_, i) => String(i));
    const at = (row, col) => `(${row}, ${col})`;

    /* `both` marks are drawn on the two grids (the same cell gets the same colour); `dpOnly` only on dp. */
    const views = (row, col, both, dpOnly, hot) => [
      { type: 'grid', label: 'grid: the cost of stepping on each cell', cells: grid, marks: both || {}, rowLabels, colLabels },
      { type: 'grid', label: 'dp: the cheapest total from the start to each cell', cells: dp.map(line => line.map(v => (v == null ? '' : v))),
        marks: { ...(both || {}), ...(dpOnly || {}) }, rowLabels, colLabels },
      { type: 'vars', items: { r: row ?? '–', c: col ?? '–' }, hot: hot || [] },
    ];

    r.step({
      lines: [1, 2, 3], views: views(null, null),
      html: `<p><b>Goal:</b> walk from the top-left cell to the bottom-right cell of this ${m} × ${n} grid, stepping only right or down. Every cell you stand on costs the number written in it. Find the smallest total cost.</p>`
        + `<p><b>The plan:</b> write into every cell the cheapest total needed to get there, row by row, each one worked out from the neighbours already filled in.</p>`,
    });
    r.step({
      lines: [1, 2, 3], views: views(null, null),
      html: `<p><b>Reading the picture:</b> the top table <code>grid</code> is the input: the cost of each cell. The bottom table <code>dp</code> has the same shape: <code>dp[r][c]</code> will hold the smallest total of a route from the start ${at(0, 0)} to the cell in row r, column c, counting both ends, and an empty cell is not worked out yet. The chips show the loop variables <code>r</code> and <code>c</code>, the row and column being filled. Blue is the cell being written, amber marks the cells it reads.</p>`,
    });

    const shown = {};
    const repeat = (kind, keep) => (shown[kind] = (shown[kind] || 0) + 1) > keep;
    let saidRule = false, saidTie = false;

    for (let row = 0; row < m; row++) {
      for (let col = 0; col < n; col++) {
        const key = row + ',' + col, cost = grid[row][col];
        const last = row === m - 1 && col === n - 1;
        const anchor = col === Math.min(1, n - 1);       /* first cell of the row that is worth seeing */
        if (row === 0 && col === 0) {
          dp[0][0] = cost;
          r.step({
            phase: 0, lines: [4, 5, 6, 7], views: views(0, 0, { [key]: 'cur' }, {}, ['r', 'c']),
            html: `<p>Cell ${at(0, 0)} is the start. A route that begins and ends here stands on this one cell only, so its total is the cell's own cost.</p><div class="calc">dp[0][0] = grid[0][0] = <b>${cost}</b></div>`
              + `<p>A value that is known without looking at other cells is called a <b>base case</b>. ${L('In the code, <code>&amp;&amp;</code> means "and": both tests must be true.', 'In the code, <code>and</code> joins two tests: both must be true.')}</p>`,
          });
        } else if (row === 0) {
          const left = dp[0][col - 1];
          dp[0][col] = left + cost;
          r.step({
            routine: repeat('top', 2) && !last, recap: `dp[0][${col}] = ${left} + ${cost} = ${left + cost} (top row)`,
            lines: [5, 8, 9], views: views(0, col, { [key]: 'cur' }, { ['0,' + (col - 1)]: 'read' }, ['c']),
            html: `<p>Cell ${at(0, col)} is in the top row. You can never step up, so the only way here is from the left, from ${at(0, col - 1)}. Take the cheapest total to reach that cell and add this cell's own cost, ${cost}.</p><div class="calc">dp[0][${col}] = dp[0][${col - 1}] + grid[0][${col}] = ${left} + ${cost} = <b>${left + cost}</b></div>`,
          });
        } else if (col === 0) {
          const up = dp[row - 1][0];
          dp[row][0] = up + cost;
          r.step({
            routine: repeat('left', 2) && !anchor && !last, recap: `dp[${row}][0] = ${up} + ${cost} = ${up + cost} (left column)`,
            lines: [4, 5, 10, 11], views: views(row, 0, { [key]: 'cur' }, { [(row - 1) + ',0']: 'read' }, ['r', 'c']),
            html: `<p>Row ${row} begins. Cell ${at(row, 0)} is in the left column. You can never step left, so the only way here is from above, from ${at(row - 1, 0)}. Take the cheapest total to reach that cell and add this cell's own cost, ${cost}.</p><div class="calc">dp[${row}][0] = dp[${row - 1}][0] + grid[${row}][0] = ${up} + ${cost} = <b>${up + cost}</b></div>`,
          });
        } else {
          const up = dp[row - 1][col], left = dp[row][col - 1], best = Math.min(up, left);
          dp[row][col] = best + cost;
          const first = !saidRule;
          saidRule = true;
          const tie = up === left && !saidTie;
          if (tie) saidTie = true;
          const from = up === left ? 'the two are equal, so either will do' : up < left ? `coming from above is cheaper` : `coming from the left is cheaper`;
          r.step({
            routine: repeat('inner', 3) && !anchor && !last && !tie, recap: `dp[${row}][${col}] = min(${up}, ${left}) + ${cost} = ${best + cost}`,
            lines: [5, 12, 13, 14], views: views(row, col, { [key]: 'cur' }, { [(row - 1) + ',' + col]: 'read', [row + ',' + (col - 1)]: 'read' }, ['c']),
            html: (first
              ? `<p>Cell ${at(row, col)} is the first cell that is not on an edge. The last step into it comes <b>down</b> from ${at(row - 1, col)} or <b>right</b> from ${at(row, col - 1)}. Those cells already hold the cheapest totals to reach them, ${up} and ${left}, so pick the smaller one and add this cell's own cost, ${cost}. <code>${L('Math.min(a, b)', 'min(a, b)')}</code> gives the smaller of two numbers.</p>`
              : `<p>Cell ${at(row, col)}, cost ${cost}: the cheapest way to the cell above is ${up} and to the cell on the left is ${left}; ${from}. Add this cell's own cost.</p>`)
              + `<div class="calc">up = dp[${row - 1}][${col}] = ${up}, left = dp[${row}][${col - 1}] = ${left}</div><div class="calc">dp[${row}][${col}] = min(up, left) + grid[${row}][${col}] = min(${up}, ${left}) + ${cost} = <b>${best + cost}</b></div>`
              + (first ? `<p>A rule that works out one cell from cells already filled is called a <b>recurrence</b>. It is right because the cheapest route to this cell must first be a cheapest route to one of those two neighbours; a dearer one could be swapped for a cheaper one.</p>` : '')
              + (tie && !first ? `<p>Both neighbours cost the same here, so two different routes are equally cheap. The total is the same either way.</p>` : ''),
          });
        }
      }
    }

    /* Walk back from the goal: at each cell, move to the neighbour with the smaller dp, the one min() chose. */
    const ans = dp[m - 1][n - 1];
    const path = [[m - 1, n - 1]];
    const pathMarks = () => Object.fromEntries(path.map(([a, b]) => [a + ',' + b, 'path']));
    if (m + n > 2) {
      r.step({
        phase: 1, lines: [18], views: views(null, null, pathMarks(), {}),
        html: `<p>The table is full. The bottom-right cell ${at(m - 1, n - 1)} says the cheapest total is <b>${ans}</b>, and that is what the ${L('method', 'function')} returns.</p><p>Which route costs ${ans}? The code does not say, but the table remembers it. Start at the goal, shown in purple, and walk backwards: from each cell, step to the neighbour, above or left, with the smaller <code>dp</code> value, because that is the one <code>${L('Math.min', 'min')}</code> picked. The highlighted line is the one that filled the cell you are standing on.</p>`,
      });
    }
    let row = m - 1, col = n - 1;
    while (row > 0 || col > 0) {
      const reads = {};
      let why, nr = row, nc = col;
      if (row === 0) { nc--; reads[row + ',' + nc] = 'read'; why = `It is in the top row, so the route can only have come from the left, from ${at(nr, nc)}.`; }
      else if (col === 0) { nr--; reads[nr + ',' + col] = 'read'; why = `It is in the left column, so the route can only have come from above, from ${at(nr, nc)}.`; }
      else {
        const up = dp[row - 1][col], left = dp[row][col - 1];
        reads[(row - 1) + ',' + col] = 'read'; reads[row + ',' + (col - 1)] = 'read';
        if (up <= left) nr--; else nc--;
        why = up === left
          ? `Above is ${up} and left is ${left}: a tie, so both lead to an equally cheap route. Go up to ${at(nr, nc)}.`
          : `Above is ${up} and left is ${left}. ${Math.min(up, left)} is smaller, so the route came from ${up < left ? 'above' : 'the left'}, from ${at(nr, nc)}.`;
      }
      const hereCost = grid[row][col];
      r.step({
        phase: 1, lines: [row === 0 ? 9 : col === 0 ? 11 : 14], views: views(row, col, pathMarks(), reads, ['r', 'c']),
        html: `<p>Standing on ${at(row, col)}, where <code>dp</code> is ${dp[row][col]}. ${why}</p><div class="calc">dp[${row}][${col}] - grid[${row}][${col}] = ${dp[row][col]} - ${hereCost} = <b>${dp[nr][nc]}</b> = dp[${nr}][${nc}]</div>`,
      });
      row = nr; col = nc;
      path.push([row, col]);
    }
    const route = path.slice().reverse();
    const green = Object.fromEntries(route.map(([a, b]) => [a + ',' + b, 'match']));
    const sum = route.map(([a, b]) => grid[a][b]).join(' + ');
    r.step({
      phase: 1, lines: [18], views: views(null, null, green, {}), done: true,
      answer: { label: 'Minimum path sum', text: ans },
      html: `<p><span class="eq">The cheapest route costs ${ans}.</span> ${route.length > 1 ? `The walk back reached the start, so the green cells are that route: ${route.map(([a, b]) => at(a, b)).join(' → ')}.` : 'The grid has a single cell, so the route is that cell alone.'}</p><div class="calc">${sum}${route.length > 1 ? ` = <b>${ans}</b>` : ''}</div>`
        + `<p>This is correct because every cell kept the cheaper of its only two ways in, so <code>dp[${m - 1}][${n - 1}]</code> is the cheapest total over all routes.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'minimum-path-sum',
    category: '2-D DP',
    title: 'Minimum Path Sum',
    subtitle: 'Cheapest way to a cell = its cost + the cheaper of above and left',
    goal: 'Find the smallest total of the numbers on a route from the top-left to the bottom-right of a grid, stepping only right or down.',
    complexity: 'O(m × n) time · O(m × n) space',
    idea: 'Every cell of a grid has a cost, and you walk from the top-left to the bottom-right stepping only right or down. Adding up every possible route is far too slow, and always stepping onto the cheaper neighbour can walk into an expensive corner. Instead, write down for each cell the cheapest total to reach it: its own cost plus the cheaper of the cell above and the cell on the left.',
    insight: `<span class="k">dp[r][c] = cheapest total of a route from (0, 0) to (r, c)</span>
dp[0][0] = grid[0][0]                              <span class="k">← base case</span>
dp[r][c] = min(dp[r-1][c], dp[r][c-1]) + grid[r][c]
<span class="k">top row has only a left neighbour, left column only one above</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int minPathSum(int[][] grid) {',
        '    int m = grid.length, n = grid[0].length;',
        '    int[][] dp = new int[m][n];',
        '    for (int r = 0; r < m; r++) {',
        '        for (int c = 0; c < n; c++) {',
        '            if (r == 0 && c == 0) {',
        '                dp[r][c] = grid[r][c];',
        '            } else if (r == 0) {',
        '                dp[r][c] = dp[r][c - 1] + grid[r][c];',
        '            } else if (c == 0) {',
        '                dp[r][c] = dp[r - 1][c] + grid[r][c];',
        '            } else {',
        '                int up = dp[r - 1][c], left = dp[r][c - 1];',
        '                dp[r][c] = Math.min(up, left) + grid[r][c];',
        '            }',
        '        }',
        '    }',
        '    return dp[m - 1][n - 1];',
        '}',
      ],
    },
    presets: [
      { label: 'classic (3 × 3)', values: { grid: [[1, 3, 1], [1, 5, 1], [4, 2, 1]] } },
      { label: 'greedy goes wrong (4 × 4)', values: { grid: [[1, 2, 9, 1], [3, 9, 1, 1], [1, 1, 1, 9], [9, 9, 1, 1]] } },
      { label: 'two rows (2 × 3)', values: { grid: [[1, 2, 3], [4, 5, 6]] } },
      { label: 'single row', values: { grid: [[5, 1, 2, 4]] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the cell being written' },
      { tone: 'read', label: 'looked at: the cell above and the cell on the left, compared' },
      { tone: 'match', label: 'accepted: the cheapest route' },
      { tone: 'path', label: 'remembered: the route found so far while walking back' },
      { label: 'empty cell = not worked out yet' },
    ],
    answerHint: 'The bottom-right cell, once the table is full',
    openAt: 6,
    build,
  });
})();
