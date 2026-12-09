/* Unique Paths II: count right/down routes through a grid with obstacles. An obstacle cell counts 0 routes. */
(function () {
  const { recorder } = AlgoLab;

  function build({ grid }, L) {
    if (!Array.isArray(grid) || !grid.length || !Array.isArray(grid[0]) || !grid[0].length) throw new Error('The grid needs at least one cell.');
    const m = grid.length, n = grid[0].length;
    if (m > 5 || n > 6) throw new Error('The grid can have at most 5 rows and 6 columns.');
    if (grid.some(line => line.length !== n || line.some(v => v !== 0 && v !== 1))) throw new Error('Every row needs the same length and only 0 or 1.');

    const r = recorder(['Fill the table', 'Answer']);
    const dp = Array.from({ length: m }, () => Array(n).fill(null));
    const rowLabels = Array.from({ length: m }, (_, i) => String(i));
    const colLabels = Array.from({ length: n }, (_, i) => String(i));
    const at = (row, col) => `(${row}, ${col})`;
    const routes = k => (k === 1 ? '1 route' : `${k} routes`);
    /* A neighbour in words: where it is and how many routes reach it. */
    const from = (row, col) => (grid[row][col] === 1 ? `the obstacle at ${at(row, col)}, which counts 0`
      : dp[row][col] === 0 ? `${at(row, col)}, which no route reaches` : `${at(row, col)}, which ${routes(dp[row][col])} reach${dp[row][col] === 1 ? 'es' : ''}`);
    const blocked = {};                              /* obstacles stay red in both grids for the whole run */
    grid.forEach((line, i) => line.forEach((v, j) => { if (v === 1) blocked[i + ',' + j] = 'bad'; }));
    const nBlocked = Object.keys(blocked).length;

    const views = (row, col, dpMarks, hot) => {
      const here = row != null && grid[row][col] === 0 ? { [row + ',' + col]: 'cur' } : {};
      return [
        { type: 'grid', label: 'grid: the input (1 = obstacle, 0 = free)', cells: grid, marks: { ...blocked, ...here }, rowLabels, colLabels },
        { type: 'grid', label: 'dp: the number of routes that reach each cell', cells: dp.map(line => line.map(v => (v == null ? '' : v))),
          marks: { ...blocked, ...here, ...(dpMarks || {}) }, rowLabels, colLabels },
        { type: 'vars', items: { r: row ?? '–', c: col ?? '–', up: hot && hot.up != null ? hot.up : '–', left: hot && hot.left != null ? hot.left : '–' }, hot: hot ? hot.names : [] },
      ];
    };

    r.step({
      lines: [1, 2, 3], views: views(null, null),
      html: `<p><b>Goal:</b> a robot walks from the top-left cell to the bottom-right cell of this ${m} × ${n} grid, stepping only right or down. ${nBlocked === 1 ? 'The cell marked 1 is an obstacle' : `The ${nBlocked} cells marked 1 are obstacles`} it may not enter. Count the different routes.</p>`
        + `<p><b>The plan:</b> write into every cell how many routes reach it, row by row, giving every obstacle the count 0.</p>`,
    });
    r.step({
      lines: [1, 2, 3], views: views(null, null),
      html: `<p><b>Reading the picture:</b> the top table <code>grid</code> is the input, with obstacles in red. The bottom table <code>dp</code> has the same shape: <code>dp[r][c]</code> will hold the number of different routes from the start ${at(0, 0)} to the cell in row r, column c, and an empty cell is not worked out yet. The chips show the loop variables <code>r</code> and <code>c</code>, the row and column being filled, and <code>up</code> and <code>left</code>, the two counts that get added. Blue is the cell being written, amber marks the cells it reads.</p>`,
    });

    const shown = {};
    const repeat = (kind, keep = 2) => (shown[kind] = (shown[kind] || 0) + 1) > keep;
    let saidRule = false, saidInner = false, saidObstacleRead = false, saidZero = false;

    for (let row = 0; row < m; row++) {
      for (let col = 0; col < n; col++) {
        const key = row + ',' + col;
        const last = row === m - 1 && col === n - 1;
        const rowStart = col === 0;                  /* the first cell of each row is always shown */
        if (grid[row][col] === 1) {
          dp[row][col] = 0;
          const firstObstacle = !shown.obstacle;
          r.step({
            routine: repeat('obstacle') && !rowStart && !last, recap: `obstacle at ${at(row, col)}: dp[${row}][${col}] = 0`,
            phase: 0, lines: [5, 6, 7], views: views(row, col, {}, { names: ['r', 'c'] }),
            html: `<p>Cell ${at(row, col)}: <code>grid[${row}][${col}]</code> is 1, <span class="no">an obstacle</span>. The robot can never stand here, so no route reaches this cell.</p><div class="calc">dp[${row}][${col}] = <b>0</b></div>`
              + (firstObstacle ? `<p>Writing 0 is the whole trick: any cell that later adds this cell adds nothing, so routes through the obstacle are never counted.</p>` : ''),
          });
          continue;
        }
        if (row === 0 && col === 0) {
          dp[0][0] = 1;
          r.step({
            phase: 0, lines: [4, 5, 6, 8, 9], views: views(0, 0, {}, { names: ['r', 'c'] }),
            html: `<p>Cell ${at(0, 0)} is the start and it is free. The robot is already standing here, and there is exactly one way to do that: do not move.</p><div class="calc">dp[0][0] = <b>1</b></div>`
              + `<p>A value that is known without any calculation is called a <b>base case</b>. ${L('In the code, <code>&amp;&amp;</code> means "and": both tests must be true.', 'In the code, <code>and</code> joins two tests: both must be true.')}</p>`,
          });
          continue;
        }
        const hasUp = row > 0, hasLeft = col > 0;
        const up = hasUp ? dp[row - 1][col] : 0, left = hasLeft ? dp[row][col - 1] : 0;
        const val = up + left;
        dp[row][col] = val;
        const marks = {};
        if (hasUp) marks[(row - 1) + ',' + col] = 'read';
        if (hasLeft) marks[row + ',' + (col - 1)] = 'read';
        const kind = (!hasUp ? 'top' : !hasLeft ? 'left' : 'inner') + (val === 0 ? '-zero' : '');
        const readsObstacle = (hasUp && grid[row - 1][col] === 1) || (hasLeft && grid[row][col - 1] === 1);
        const newObstacleRead = readsObstacle && !saidObstacleRead;
        if (newObstacleRead) saidObstacleRead = true;
        const newZero = val === 0 && !saidZero;
        if (newZero) saidZero = true;
        const firstRule = !saidRule;
        saidRule = true;
        const firstInner = hasUp && hasLeft && !saidInner;
        if (hasUp && hasLeft) saidInner = true;

        const upTxt = hasUp ? `dp[${row - 1}][${col}]` : '0', leftTxt = hasLeft ? `dp[${row}][${col - 1}]` : '0';
        let why;
        if (!hasUp) why = `Cell ${at(row, col)} is in the top row, so there is no cell above it and <code>up</code> stays 0. The robot can only arrive from the left, from ${from(row, col - 1)}.`;
        else if (!hasLeft) why = `Row ${row} begins. Cell ${at(row, 0)} is in the left column, so there is no cell on its left and <code>left</code> stays 0. The robot can only arrive from above, from ${from(row - 1, 0)}.`;
        else why = `Cell ${at(row, col)} is free. The last step into it comes down from ${from(row - 1, col)}, or right from ${from(row, col - 1)}. Add them.`;
        let extra = '';
        if (firstRule) extra += `<p>This is the <b>recurrence</b>, the rule that works out one cell from cells already filled: every route into a cell ends with a step from above or a step from the left, so the routes to the cell are the routes to those two neighbours added together. A neighbour outside the grid counts as 0.</p>`;
        else if (firstInner) extra += `<p>This is the first cell with both neighbours inside the grid. No route can end with both a down step and a right step, so nothing is counted twice.</p>`;
        if (newObstacleRead) extra += `<p>One of the cells read is an obstacle. Its 0 adds nothing, which is exactly how routes through it are left out.</p>`;
        if (newZero) extra += `<p><span class="no">0 routes:</span> this cell is free, but nothing can reach it, because every way in is blocked.</p>`;

        r.step({
          routine: repeat(kind, kind === 'inner' ? 3 : 2) && !rowStart && !last && !firstRule && !firstInner && !newObstacleRead && !newZero,
          recap: `dp[${row}][${col}] = ${up} + ${left} = ${val}`,
          phase: 0, lines: rowStart ? [4, 5, 11, 12, 13, 14] : [5, 11, 12, 13, 14],
          views: views(row, col, marks, { names: ['up', 'left'], up, left }),
          html: `<p>${why}</p><div class="calc">dp[${row}][${col}] = up + left = ${upTxt} + ${leftTxt} = ${up} + ${left} = <b>${val}</b></div>${extra}`,
        });
      }
    }

    const ans = dp[m - 1][n - 1];
    const endKey = (m - 1) + ',' + (n - 1);
    const endBlocked = grid[m - 1][n - 1] === 1;
    r.step({
      phase: 1, lines: [18], views: views(null, null, { [endKey]: ans > 0 ? 'match' : 'bad' }), done: true,
      answer: { label: 'Unique paths', text: ans },
      html: (ans > 0
        ? `<p><span class="eq">The bottom-right cell ${at(m - 1, n - 1)} holds ${ans}, so there ${ans === 1 ? 'is 1 route' : `are ${ans} different routes`} around the obstacles.</span></p>`
        : `<p><span class="no">The bottom-right cell ${at(m - 1, n - 1)} holds 0, so there is no route at all.</span> ${endBlocked ? 'The goal itself is an obstacle.' : grid[0][0] === 1 ? 'The start itself is an obstacle.' : 'The obstacles cut the goal off from the start.'}</p>`)
        + `<div class="calc">return dp[${m - 1}][${n - 1}] = <b>${ans}</b></div>`
        + `<p>This is correct because every route into a free cell ends with a step from above or from the left, so adding those two counts includes every route exactly once, and an obstacle's 0 removes every route that would pass through it.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'unique-paths-ii',
    category: '2-D DP',
    title: 'Unique Paths II',
    subtitle: 'Same counting, but an obstacle cell counts 0 routes',
    goal: 'Count the routes from the top-left to the bottom-right of a grid, stepping only right or down and never onto an obstacle.',
    complexity: 'O(m × n) time · O(m × n) space',
    idea: 'A robot walks from the top-left cell to the bottom-right cell, stepping only right or down, and some cells are obstacles. Trying every route one by one is far too slow. Instead, write down for each cell how many routes reach it: the cell above plus the cell on the left. An obstacle gets 0, and that 0 silently removes every route that would pass through it.',
    insight: `<span class="k">dp[r][c] = number of routes from (0, 0) to (r, c)</span>
grid[r][c] == 1  → dp[r][c] = 0   <span class="k">← obstacle</span>
dp[0][0] = 1                     <span class="k">← base case</span>
dp[r][c] = up + left             <span class="k">← outside the grid = 0</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int uniquePathsWithObstacles(int[][] grid) {',
        '    int m = grid.length, n = grid[0].length;',
        '    int[][] dp = new int[m][n];',
        '    for (int r = 0; r < m; r++) {',
        '        for (int c = 0; c < n; c++) {',
        '            if (grid[r][c] == 1) {',
        '                dp[r][c] = 0;',
        '            } else if (r == 0 && c == 0) {',
        '                dp[r][c] = 1;',
        '            } else {',
        '                int up = 0, left = 0;',
        '                if (r > 0) up = dp[r - 1][c];',
        '                if (c > 0) left = dp[r][c - 1];',
        '                dp[r][c] = up + left;',
        '            }',
        '        }',
        '    }',
        '    return dp[m - 1][n - 1];',
        '}',
      ],
    },
    presets: [
      { label: 'one obstacle (3 × 3)', values: { grid: [[0, 0, 0], [0, 1, 0], [0, 0, 0]] } },
      { label: 'several obstacles (4 × 5)', values: { grid: [[0, 0, 0, 0, 0], [0, 1, 0, 0, 0], [0, 0, 0, 1, 0], [1, 0, 0, 0, 0]] } },
      { label: 'obstacle in the top row', values: { grid: [[0, 1, 0, 0], [0, 0, 0, 0]] } },
      { label: 'goal walled off', values: { grid: [[0, 0, 0], [0, 0, 1], [0, 1, 0]] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the cell being written' },
      { tone: 'read', label: 'looked at: the cell above and the cell on the left, added together' },
      { tone: 'match', label: 'accepted: the answer cell' },
      { tone: 'bad', label: 'rejected: an obstacle, or a goal no route can reach' },
      { label: 'empty cell = not worked out yet' },
    ],
    answerHint: 'The bottom-right cell, once the table is full',
    openAt: 3,
    build,
  });
})();
