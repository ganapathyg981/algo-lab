/* Count Negative Numbers in a Sorted Matrix: staircase walk from the bottom-left corner, one row or one column settled per step. */
(function () {
  const { recorder } = AlgoLab;

  function build({ grid }) {
    if (!Array.isArray(grid) || !grid.length || !Array.isArray(grid[0]) || !grid[0].length) throw new Error('The grid needs at least one cell.');
    const m = grid.length, n = grid[0].length;
    if (m > 6 || n > 6) throw new Error('The grid can have at most 6 rows and 6 columns.');
    if (grid.some(row => row.length !== n)) throw new Error('Every row needs the same length.');
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
      if (!Number.isInteger(grid[i][j])) throw new Error('Use whole numbers only.');
      if ((j > 0 && grid[i][j] > grid[i][j - 1]) || (i > 0 && grid[i][j] > grid[i - 1][j])) throw new Error('Numbers may never grow from left to right or from top to bottom.');
    }

    const r = recorder(['Walk the staircase']);
    const rowLabels = Array.from({ length: m }, (_, i) => String(i));
    const colLabels = Array.from({ length: n }, (_, i) => String(i));
    let row = m - 1, col = 0, count = 0;
    const marks = {};
    let negSeen = 0, posSeen = 0;
    const inside = () => row >= 0 && col < n;

    const views = (extra, hot) => [
      { type: 'grid', label: 'grid (row numbers on the left, column numbers on top)', cells: grid, marks: { ...marks, ...extra }, rowLabels, colLabels },
      { type: 'vars', items: { m, n, r: row, c: col, 'grid[r][c]': inside() ? grid[row][col] : '–', count }, hot: hot || [] },
    ];

    r.step({
      lines: [2, 3], views: views(),
      html: `<p><b>Goal:</b> count the negative numbers (numbers below 0) in this ${m} × ${n} grid. The grid is sorted in a special way: reading any row from left to right, or any column from top to bottom, the numbers never grow.</p>`
        + `<p><b>The plan:</b> checking all ${m * n} cells one by one is the slow way. Because of the sorting, the negative numbers are packed into the bottom-right, behind a border shaped like a staircase. Start in the bottom-left corner and walk along that border: each look settles a whole row or a whole column at once.</p>`,
    });
    r.step({
      lines: [2, 3], views: views({ [row + ',' + col]: 'cur' }, ['r', 'c']),
      html: `<p><b>Reading the picture:</b> the table is the input <code>grid</code>, with ${m} row${m > 1 ? 's' : ''} (<code>m</code>) and ${n} column${n > 1 ? 's' : ''} (<code>n</code>), numbered from 0. The chips <code>r</code> and <code>c</code> are the row and column of the cell the walk is standing on, shown in blue; it starts in the bottom-left corner, row ${row}, column 0. <code>count</code> is the number of negatives counted so far.</p>`,
    });

    while (inside()) {
      const v = grid[row][col];
      const key = row + ',' + col;
      r.step({
        lines: [4, 5], views: views({ [key]: 'read' }, ['grid[r][c]']),
        html: `<p>Look at the cell in row ${row}, column ${col}: <code>grid[${row}][${col}] = ${v}</code>. Is it negative?</p>`
          + `<div class="calc">${v} &lt; 0 → <b>${v < 0 ? 'yes' : 'no'}</b></div>`,
      });
      if (v < 0) {
        negSeen++;
        for (let j = col; j < n; j++) marks[row + ',' + j] = 'match';
        const add = n - col, old = count;
        count += add;
        const doneRow = row;
        row--;
        r.step({
          lines: [6, 7], views: views(inside() ? { [row + ',' + col]: 'cur' } : {}, ['count', 'r']),
          html: `<p>${v} is negative. `
            + (col === n - 1 ? `It is the last cell of row ${doneRow}, so exactly 1 cell is counted.</p>`
              : negSeen === 1 ? `A row never grows from left to right, so everything to the right of ${v} in row ${doneRow} is ${v} or smaller: negative too. The whole rest of the row is counted in one go, from column ${col} to the last column ${n - 1}.</p>`
              : `So is everything to its right in row ${doneRow}. Count the row from column ${col} to column ${n - 1}.</p>`)
            + `<div class="calc">count = ${old} + (n - c) = ${old} + (${n} - ${col}) = <b>${count}</b></div>`
            + `<p>Row ${doneRow} is finished, so move up one row: <code>r = ${row}</code>.`
            + (row < 0 ? ` That is above the top row, so the walk has left the grid.` : negSeen === 1 && col > 0 ? ` The column stays the same: the cells left of column ${col} in the rows above were already found to be 0 or more.` : negSeen === 1 ? ` The column stays the same.` : '')
            + `</p>`,
        });
      } else {
        posSeen++;
        for (let i = 0; i <= row; i++) marks[i + ',' + col] = 'dim';
        const doneCol = col;
        col++;
        r.step({
          lines: [8, 9], views: views(inside() ? { [row + ',' + col]: 'cur' } : {}, ['c']),
          html: `<p>${v} is not negative. `
            + (row === 0 ? `It is in the top row, so nothing above it needs a look, and column ${doneCol} is settled.</p>`
              : posSeen === 1 ? `A column never grows from top to bottom, so everything above ${v} in column ${doneCol} is ${v} or larger: not negative either. That part of the column holds nothing to count and is ruled out (faded).</p>` : `Neither is anything above it in column ${doneCol}, so that part of the column is ruled out.</p>`)
            + `<p>Move one column to the right: <code>c = ${col}</code>.`
            + (col >= n ? ` That is past the last column, so the walk has left the grid.` : '')
            + `</p>`,
        });
      }
    }
    r.step({
      lines: [4, 12], views: views(), done: true, answer: { label: 'Negative numbers', text: count },
      html: `<p>The loop stops because ${row < 0 ? `<code>r = ${row}</code> is above the top row` : `<code>c = ${col}</code> is past the last column`}. <span class="eq">Return count = ${count}.</span></p>`
        + `<p>This is correct because every cell was settled: each step either counted the rest of a row as negative (green) or ruled out the rest of a column as 0 or more (faded). The walk took at most m + n = ${m + n} looks instead of ${m * n}.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'count-negative-numbers-in-a-sorted-matrix',
    category: 'Binary Search',
    title: 'Count Negative Numbers in a Sorted Matrix',
    subtitle: 'Walk the staircase border from a corner',
    goal: 'Count the numbers below zero in a table whose rows and columns never grow.',
    complexity: 'O(m + n) time · O(1) space',
    idea: 'Every row and every column of the grid is sorted so the numbers never grow. Checking each cell takes m × n looks (a binary search in every row takes m × log n). The negatives form a staircase in the bottom-right, so start at the bottom-left corner: a negative cell means the rest of its row is negative, so count it and go up; otherwise go right. That is at most m + n looks.',
    insight: `<span class="k">start at the bottom-left corner (r = m - 1, c = 0)</span>
grid[r][c] &lt; 0    <span class="k">→ rest of row r is negative: count += n - c, go up</span>
grid[r][c] &gt;= 0   <span class="k">→ column c holds no negatives above: go right</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int countNegatives(int[][] grid) {',
        '    int m = grid.length, n = grid[0].length;',
        '    int r = m - 1, c = 0, count = 0;',
        '    while (r >= 0 && c < n) {',
        '        if (grid[r][c] < 0) {',
        '            count += n - c;',
        '            r--;',
        '        } else {',
        '            c++;',
        '        }',
        '    }',
        '    return count;',
        '}',
      ],
    },
    presets: [
      { label: 'staircase (4 × 4)', values: { grid: [[4, 3, 2, -1], [3, 2, 1, -1], [1, 1, -1, -2], [-1, -1, -2, -3]] } },
      { label: 'wide grid (3 × 5)', values: { grid: [[9, 6, 2, 0, -3], [7, 4, -1, -2, -5], [5, -2, -4, -6, -8]] } },
      { label: 'no negatives', values: { grid: [[3, 2], [1, 0]] } },
      { label: 'all negative', values: { grid: [[-1, -2, -3], [-2, -3, -4]] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the cell the walk stands on (row r, column c)' },
      { tone: 'read', label: 'comparing: the cell being checked against 0' },
      { tone: 'match', label: 'accepted: negative numbers that were counted' },
      { tone: 'dim', label: 'ruled out: cells known to be 0 or more' },
    ],
    openAt: 3,
    build,
  });
})();
