/* Unique Paths: count the routes of a robot that may only step right or down, one table cell per grid cell. */
(function () {
  const { recorder } = AlgoLab;

  function build({ m, n }, L) {
    if (m < 1 || m > 5) throw new Error('m must be between 1 and 5.');
    if (n < 1 || n > 7) throw new Error('n must be between 1 and 7.');
    const r = recorder(['Fill the table', 'Answer']);
    const dp = Array.from({ length: m }, () => Array(n).fill(null));
    const rowLabels = Array.from({ length: m }, (_, i) => String(i));
    const colLabels = Array.from({ length: n }, (_, i) => String(i));
    const at = (row, col) => `(${row}, ${col})`;

    /* One helper builds the views from current state, so every step shows the same layout. */
    const views = (row, col, marks, hot) => [
      { type: 'grid', label: `dp: the number of routes that reach each cell (${m} rows × ${n} columns)`,
        cells: dp.map(line => line.map(v => (v == null ? '' : v))), marks: marks || {}, rowLabels, colLabels },
      { type: 'vars', items: { m, n, r: row ?? '–', c: col ?? '–' }, hot: hot || [] },
    ];

    r.step({
      lines: [1, 2], views: views(null, null),
      html: `<p><b>Goal:</b> a robot stands in the top-left cell of a grid with ${m} row${m > 1 ? 's' : ''} and ${n} column${n > 1 ? 's' : ''}. It may only step right or down. Count the different routes that end in the bottom-right cell.</p>`
        + `<p><b>The plan:</b> write into every cell how many routes reach that cell, row by row, working each number out from the neighbours that are already filled in.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(null, null),
      html: `<p><b>Reading the picture:</b> the table <code>dp</code> has one cell for each grid cell, with row numbers on the left and column numbers on top. <code>dp[r][c]</code> will hold the number of different routes from the start ${at(0, 0)} to the cell in row r, column c; an empty cell has not been worked out yet. The chips show the grid size <code>m</code> and <code>n</code>, and the loop variables <code>r</code> and <code>c</code>: the row and column of the cell being filled. Blue is the cell being written, amber marks the cells it reads.</p>`,
    });

    /* Pacing: each kind of cell (top row, left column, inner) is shown in full a few times, then marked routine.
       The first inner cell of every row and the last cell are always shown, so no row is filled entirely off-screen. */
    const shown = {};
    const repeat = (kind, keep) => (shown[kind] = (shown[kind] || 0) + 1) > keep;
    let saidRule = false;

    for (let row = 0; row < m; row++) {
      for (let col = 0; col < n; col++) {
        const key = row + ',' + col;
        const last = row === m - 1 && col === n - 1;
        const anchor = col === Math.min(1, n - 1);       /* first cell of the row that is worth seeing */
        if (row === 0 && col === 0) {
          dp[0][0] = 1;
          r.step({
            phase: 0, lines: [3, 4, 5, 6], views: views(0, 0, { [key]: 'cur' }, ['r', 'c']),
            html: `<p>Cell ${at(0, 0)} is the start. The robot is already standing here, and there is exactly one way to do that: do not move.</p><div class="calc">dp[0][0] = <b>1</b></div>`
              + `<p>A value that is known without any calculation is called a <b>base case</b>. ${L('In the code, <code>||</code> means "or": the test is true when <code>r</code> is 0 or <code>c</code> is 0.', 'In the code, the test <code>r == 0 or c == 0</code> is true when <code>r</code> is 0 or <code>c</code> is 0.')}</p>`,
          });
        } else if (row === 0) {
          dp[0][col] = 1;
          r.step({
            routine: repeat('top', 2) && !last, recap: `dp[0][${col}] = 1 (top row)`,
            lines: [4, 5, 6], views: views(0, col, { [key]: 'cur' }, ['c']),
            html: `<p>Cell ${at(0, col)} is in the top row (<code>r == 0</code>). The robot can never step up, so the only way to be here is to walk right from the start, ${col} step${col > 1 ? 's' : ''} along the top row. That is one route. This is a base case too.</p><div class="calc">dp[0][${col}] = <b>1</b></div>`,
          });
        } else if (col === 0) {
          dp[row][0] = 1;
          r.step({
            routine: repeat('left', 2) && !anchor && !last, recap: `dp[${row}][0] = 1 (left column)`,
            lines: [3, 4, 5, 6], views: views(row, 0, { [key]: 'cur' }, ['r', 'c']),
            html: `<p>Row ${row} begins. Cell ${at(row, 0)} is in the left column (<code>c == 0</code>). The robot can never step left, so the only way to be here is to walk straight down from the start, ${row} step${row > 1 ? 's' : ''}. That is one route.</p><div class="calc">dp[${row}][0] = <b>1</b></div>`,
          });
        } else {
          const up = dp[row - 1][col], left = dp[row][col - 1];
          dp[row][col] = up + left;
          const first = !saidRule;
          saidRule = true;
          r.step({
            routine: repeat('inner', 3) && !anchor && !last, recap: `dp[${row}][${col}] = ${up} + ${left} = ${up + left}`,
            lines: [4, 5, 7, 8], views: views(row, col, { [(row - 1) + ',' + col]: 'read', [row + ',' + (col - 1)]: 'read', [key]: 'cur' }, ['c']),
            html: (first
              ? `<p>Cell ${at(row, col)} is the first cell that is not on an edge. The robot's last step into it was either <b>down</b> from ${at(row - 1, col)} or <b>right</b> from ${at(row, col - 1)}. Every route ends with exactly one of these two steps, so add the routes that reach the cell above to the routes that reach the cell on the left.</p>`
              : `<p>Cell ${at(row, col)}: the last step into it comes down from ${at(row - 1, col)}, reached by ${up} route${up > 1 ? 's' : ''}, or right from ${at(row, col - 1)}, reached by ${left} route${left > 1 ? 's' : ''}. Add them.</p>`)
              + `<div class="calc">dp[${row}][${col}] = dp[${row - 1}][${col}] + dp[${row}][${col - 1}] = ${up} + ${left} = <b>${up + left}</b></div>`
              + (first ? `<p>A rule that works out one cell from cells already filled is called a <b>recurrence</b>. Both cells it needs are ready, because the row above is complete and this row is filled left to right.</p>` : ''),
          });
        }
      }
    }

    const ans = dp[m - 1][n - 1];
    const edgeOnly = m === 1 || n === 1;
    r.step({
      phase: 1, lines: [12], views: views(null, null, { [(m - 1) + ',' + (n - 1)]: 'match' }), done: true,
      answer: { label: 'Unique paths', text: ans },
      html: `<p><span class="eq">The bottom-right cell ${at(m - 1, n - 1)} holds ${ans}, so there ${ans === 1 ? 'is 1 route' : `are ${ans} different routes`}.</span></p><div class="calc">return dp[${m - 1}][${n - 1}] = <b>${ans}</b></div>`
        + (edgeOnly
          ? `<p>This is correct because a grid with a single ${m === 1 ? 'row' : 'column'} leaves the robot no choice: it can only walk straight to the end.</p>`
          : `<p>This is correct because every route into a cell ends with a step from above or from the left, so adding those two counts includes every route exactly once.</p>`),
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'unique-paths',
    category: '2-D DP',
    title: 'Unique Paths',
    subtitle: 'Routes to a cell = routes from above + routes from the left',
    goal: 'Count the different routes from the top-left to the bottom-right of a grid when you may only step right or down.',
    complexity: 'O(m × n) time · O(m × n) space',
    idea: 'A robot walks from the top-left cell of an m × n grid to the bottom-right cell, stepping only right or down. Walking every route one by one takes far too long, because the number of routes explodes as the grid grows. Instead, write down for each cell how many routes reach it: that number is just the sum of the two cells the robot could have come from.',
    insight: `<span class="k">dp[r][c] = number of routes from (0, 0) to (r, c)</span>
dp[0][c] = 1, dp[r][0] = 1          <span class="k">← base cases</span>
dp[r][c] = dp[r-1][c] + dp[r][c-1]  <span class="k">← from above + from the left</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int uniquePaths(int m, int n) {',
        '    int[][] dp = new int[m][n];',
        '    for (int r = 0; r < m; r++) {',
        '        for (int c = 0; c < n; c++) {',
        '            if (r == 0 || c == 0) {',
        '                dp[r][c] = 1;',
        '            } else {',
        '                dp[r][c] = dp[r - 1][c] + dp[r][c - 1];',
        '            }',
        '        }',
        '    }',
        '    return dp[m - 1][n - 1];',
        '}',
      ],
    },
    inputs: [
      { id: 'm', label: 'm, rows (1 to 5)', type: 'int', lo: 1, hi: 5, value: 3 },
      { id: 'n', label: 'n, columns (1 to 7)', type: 'int', lo: 1, hi: 7, value: 7 },
    ],
    presets: [
      { label: '3 × 7', values: { m: 3, n: 7 } },
      { label: '3 × 3', values: { m: 3, n: 3 } },
      { label: '5 × 5', values: { m: 5, n: 5 } },
      { label: 'single row (1 × 6)', values: { m: 1, n: 6 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the cell being written' },
      { tone: 'read', label: 'looked at: the cell above and the cell on the left, added together' },
      { tone: 'match', label: 'accepted: the answer cell' },
      { label: 'empty cell = not worked out yet' },
    ],
    answerHint: 'The bottom-right cell, once the table is full',
    openAt: 10,
    build,
  });
})();
