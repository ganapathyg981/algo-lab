/* Search a 2D Matrix II: staircase walk from the top-right corner; every look rules out one whole row or one whole column. */
(function () {
  const { recorder } = AlgoLab;

  function build({ matrix, target }, L) {
    if (!Array.isArray(matrix) || !matrix.length || !Array.isArray(matrix[0]) || !matrix[0].length) throw new Error('The matrix needs at least one cell.');
    const m = matrix.length, n = matrix[0].length;
    if (m > 6 || n > 6) throw new Error('The matrix can have at most 6 rows and 6 columns.');
    if (matrix.some(row => row.length !== n)) throw new Error('Every row needs the same length.');
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
      if (!Number.isInteger(matrix[i][j])) throw new Error('Use whole numbers only.');
      if ((j > 0 && matrix[i][j] < matrix[i][j - 1]) || (i > 0 && matrix[i][j] < matrix[i - 1][j])) throw new Error('Every row must be sorted left to right and every column top to bottom.');
    }

    const r = recorder(['Walk the staircase']);
    const rowLabels = Array.from({ length: m }, (_, i) => String(i));
    const colLabels = Array.from({ length: n }, (_, i) => String(i));
    let row = 0, col = n - 1, found = false;
    const marks = {};
    let bigSeen = 0, smallSeen = 0;
    const inside = () => row < m && col >= 0;

    const views = (extra, hot) => [
      { type: 'grid', label: 'matrix (row numbers on the left, column numbers on top)', cells: matrix, marks: { ...marks, ...extra }, rowLabels, colLabels },
      { type: 'vars', items: { target, r: row, c: col, 'matrix[r][c]': inside() ? matrix[row][col] : '–' }, hot: hot || [] },
    ];

    r.step({
      lines: [1, 2], views: views(),
      html: `<p><b>Goal:</b> decide whether <b>${target}</b> appears in this ${m} × ${n} matrix (a table of numbers). Every row is sorted from left to right and every column is sorted from top to bottom. Unlike the first "Search a 2D Matrix" problem, a row may start with a number smaller than the end of the row above, so the rows do not form one long sorted list.</p>`
        + `<p><b>The plan:</b> checking all ${m * n} cells is the slow way. Start in the <b>top-right corner</b>. That cell is the largest of its row and the smallest of its column, so comparing it with ${target} always rules out a whole row or a whole column.</p>`,
    });
    r.step({
      lines: [1, 2], views: views({ [row + ',' + col]: 'cur' }, ['r', 'c']),
      html: `<p><b>Reading the picture:</b> the table is the input <code>matrix</code>, with rows and columns numbered from 0. The chips <code>r</code> and <code>c</code> are the row and column of the cell the walk is standing on, shown in blue; it starts in the top-right corner, row 0, column ${col}. Cells that have been ruled out will fade.</p>`,
    });

    while (inside()) {
      const v = matrix[row][col];
      const key = row + ',' + col;
      if (v === target) {
        found = true;
        marks[key] = 'match';
        r.step({
          lines: [3, 4], views: views({}, ['matrix[r][c]']), done: true, answer: { label: 'Target in matrix', text: L('true', 'True') },
          html: `<p>Look at the cell in row ${row}, column ${col}.</p><div class="calc">matrix[${row}][${col}] = <b>${v}</b>, target = <b>${target}</b> → equal</div>`
            + `<p><span class="eq">${v} is the target. Return <code>${L('true', 'True')}</code>.</span> This is correct because the number itself was found, in row ${row}, column ${col}.</p>`,
        });
        break;
      }
      r.step({
        lines: [3, 4, 5], views: views({ [key]: 'read' }, ['matrix[r][c]']),
        html: `<p>Look at the cell in row ${row}, column ${col}, and compare it with the target.</p>`
          + `<div class="calc">matrix[${row}][${col}] = <b>${v}</b>, target = <b>${target}</b> → ${v} is ${v > target ? 'larger' : 'smaller'}</div>`,
      });
      if (v > target) {
        bigSeen++;
        for (let i = row; i < m; i++) marks[i + ',' + col] = 'dim';
        const doneCol = col;
        col--;
        r.step({
          lines: [5], views: views(inside() ? { [row + ',' + col]: 'cur' } : {}, ['c']),
          html: `<p>${v} is larger than ${target}. `
            + (row === m - 1 ? `It is the last cell of column ${doneCol} still in play, so that column is ruled out.`
              : bigSeen === 1 ? `Columns grow from top to bottom, so everything below ${v} in column ${doneCol} is ${v} or larger: too large as well. The whole column is ruled out with one look.`
              : `Everything below it in column ${doneCol} is larger still, so the whole column is ruled out.`)
            + ` Move one column to the left: <code>c = ${col}</code>.`
            + (col < 0 ? ` That is before the first column, so the walk has left the matrix.` : '') + `</p>`,
        });
      } else {
        smallSeen++;
        for (let j = 0; j <= col; j++) marks[row + ',' + j] = 'dim';
        const doneRow = row;
        row++;
        r.step({
          lines: [5, 6], views: views(inside() ? { [row + ',' + col]: 'cur' } : {}, ['r']),
          html: `<p>${v} is smaller than ${target}. `
            + (col === 0 ? `It is the last cell of row ${doneRow} still in play, so that row is ruled out.`
              : smallSeen === 1 ? `Rows grow from left to right, so everything left of ${v} in row ${doneRow} is ${v} or smaller: too small as well. The whole rest of the row is ruled out with one look.`
              : `Everything left of it in row ${doneRow} is smaller still, so the rest of the row is ruled out.`)
            + ` Move one row down: <code>r = ${row}</code>.`
            + (row >= m ? ` That is below the last row, so the walk has left the matrix.` : '') + `</p>`,
        });
      }
    }
    if (!found) {
      r.step({
        lines: [3, 8], views: views(), done: true, answer: { label: 'Target in matrix', text: L('false', 'False') },
        html: `<p>The loop stops because ${row >= m ? `<code>r = ${row}</code> is below the last row` : `<code>c = ${col}</code> is before the first column`}. <span class="no">Return <code>${L('false', 'False')}</code>: ${target} is not in the matrix.</span></p>`
          + `<p>This is correct because every cell has faded: each one was ruled out as part of a column that was too large or a row that was too small, so no cell can be equal to ${target}.</p>`,
      });
    }
    return r.finish();
  }

  AlgoLab.register({
    id: 'search-a-2d-matrix-ii',
    category: 'Binary Search',
    title: 'Search a 2D Matrix II',
    subtitle: 'Staircase walk from the top-right corner',
    goal: 'Decide whether a number appears in a table whose rows and columns are each sorted.',
    complexity: 'O(m + n) time · O(1) space',
    idea: 'Every row is sorted left to right and every column top to bottom, but the rows do not join into one sorted list, so a single binary search does not work. Checking every cell takes m × n looks. The top-right cell is the largest in its row and the smallest in its column: if it is too large, its whole column is out; if it is too small, its whole row is out. Repeating this from the new corner takes at most m + n looks.',
    insight: `<span class="k">start at the top-right corner (r = 0, c = n - 1)</span>
matrix[r][c] &gt; target   <span class="k">→ column below is larger: go left</span>
matrix[r][c] &lt; target   <span class="k">→ row to the left is smaller: go down</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static boolean searchMatrix(int[][] matrix, int target) {',
        '    int r = 0, c = matrix[0].length - 1;',
        '    while (r < matrix.length && c >= 0) {',
        '        if (matrix[r][c] == target) return true;',
        '        if (matrix[r][c] > target) c--;',
        '        else r++;',
        '    }',
        '    return false;',
        '}',
      ],
    },
    inputs: [
      { id: 'target', label: 'target', type: 'int', lo: -99, hi: 99, value: 5 },
    ],
    presets: [
      { label: 'found (5 × 5)', values: { matrix: [[1, 4, 7, 11, 15], [2, 5, 8, 12, 19], [3, 6, 9, 16, 22], [10, 13, 14, 17, 24], [18, 21, 23, 26, 30]], target: 5 } },
      { label: 'not found', values: { matrix: [[1, 4, 7, 11, 15], [2, 5, 8, 12, 19], [3, 6, 9, 16, 22], [10, 13, 14, 17, 24], [18, 21, 23, 26, 30]], target: 20 } },
      { label: 'bottom-left corner (3 × 4)', values: { matrix: [[2, 6, 10, 14], [4, 8, 12, 16], [5, 9, 13, 20]], target: 5 } },
      { label: 'single cell, smaller target', values: { matrix: [[5]], target: 2 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the cell the walk stands on (row r, column c)' },
      { tone: 'read', label: 'comparing: the cell being checked against the target' },
      { tone: 'match', label: 'accepted: the target, found' },
      { tone: 'dim', label: 'ruled out: cells that cannot hold the target' },
    ],
    openAt: 3,
    build,
  });
})();
