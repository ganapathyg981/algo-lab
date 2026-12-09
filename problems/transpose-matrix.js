/* Transpose Matrix: rows become columns. res[c][r] = matrix[r][c] for every cell. */
(function () {
  const { recorder } = AlgoLab;

  function build({ matrix }, L) {
    if (!Array.isArray(matrix) || !matrix.length || !Array.isArray(matrix[0]) || !matrix[0].length) throw new Error('The matrix needs at least one cell.');
    const rows = matrix.length, cols = matrix[0].length;
    if (rows > 4 || cols > 4) throw new Error('The matrix can have at most 4 rows and 4 columns.');
    if (matrix.some(line => line.length !== cols)) throw new Error('Every row needs the same length.');

    const r = recorder(['Copy every cell']);
    const res = Array.from({ length: cols }, () => Array(rows).fill(''));
    const labels = k => Array.from({ length: k }, (_, i) => String(i));
    const at = (a, b) => `[${a}][${b}]`;
    const show = g => g.map(line => '[' + line.join(', ') + ']').join(' ');

    const views = (row, col, inMarks, outMarks, hot) => [
      { type: 'grid', label: `matrix: the input, ${rows} row${rows === 1 ? '' : 's'} × ${cols} column${cols === 1 ? '' : 's'}`, cells: matrix, marks: inMarks || {}, rowLabels: labels(rows), colLabels: labels(cols) },
      { type: 'grid', label: `res: the output, ${cols} row${cols === 1 ? '' : 's'} × ${rows} column${rows === 1 ? '' : 's'}`, cells: res, marks: outMarks || {}, rowLabels: labels(cols), colLabels: labels(rows) },
      { type: 'vars', items: { r: row ?? '–', c: col ?? '–' }, hot: hot || [] },
    ];

    r.step({
      lines: [1, 2, 3], views: views(null, null),
      html: `<p><b>Goal:</b> build the <b>transpose</b> of this ${rows} × ${cols} matrix: a new matrix where the first row of the input is the first column, the second row is the second column, and so on.</p>`
        + `<p><b>The plan:</b> there is no slow way to avoid here; every number has to be copied once. The whole trick is knowing where each one goes: the number in row r, column c of the input lands in row c, column r of the output. The two positions just trade places.</p>`,
    });
    r.step({
      lines: [1, 2, 3], views: views(null, null),
      html: `<p><b>Reading the picture:</b> the top grid <code>matrix</code> is the input, with row numbers down the left side and column numbers along the top, both counted from 0. The bottom grid <code>res</code> is the output. Its shape is flipped, ${cols} row${cols === 1 ? '' : 's'} × ${rows} column${rows === 1 ? '' : 's'}, which is why the code writes ${L('<code>new int[cols][rows]</code>', '<code>[[0] * rows for _ in range(cols)]</code> (<code>cols</code> rows, each a list of <code>rows</code> places)')}; its cells are empty until written. The chips <code>r</code> and <code>c</code> are the row and column of the input cell being copied.</p>`,
    });

    let count = 0;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        count++;
        const v = matrix[row][col];
        res[col][row] = v;
        const rowStart = col === 0;
        const last = row === rows - 1 && col === cols - 1;
        r.step({
          lines: rowStart ? [4, 5, 6] : [5, 6],
          views: views(row, col, { [row + ',' + col]: 'read' }, { [col + ',' + row]: 'cur' }, rowStart ? ['r', 'c'] : ['c']),
          routine: count > 2 && !rowStart && !last, recap: `res${at(col, row)} = matrix${at(row, col)} = ${v}`,
          html: (count === 1
            ? `<p>Start at row 0, column 0. Read <code>matrix[0][0]</code>, which is <b>${v}</b>, and write it into <code>res</code> with the two positions traded. Here both are 0, so it stays in the corner.</p>`
            : count === 2 || (rowStart && row === 1 && cols === 1)
              ? `<p>Read <code>matrix${at(row, col)}</code>: row ${row}, column ${col}, value <b>${v}</b>. Trade the two positions: it goes to row ${col}, column ${row} of <code>res</code>. ${row === 0 ? 'A step to the right in the input became a step down in the output.' : 'A step down in the input became a step to the right in the output.'}</p>`
              : rowStart
                ? `<p>Row ${row} of the input begins. Its first number, <b>${v}</b> at ${at(row, col)}, goes to <code>res${at(col, row)}</code>: input row ${row} is filling output column ${row}, top to bottom.</p>`
                : `<p><code>matrix${at(row, col)}</code> is <b>${v}</b>. It goes to <code>res${at(col, row)}</code>, the next cell down in column ${row} of the output.</p>`)
            + `<div class="calc">res${at(col, row)} = matrix${at(row, col)} = <b>${v}</b></div>`,
        });
      }
    }

    const green = {};
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) green[i + ',' + j] = 'match';
    r.step({
      lines: [9], views: views(null, null, {}, green), done: true, answer: { label: 'Transpose', text: show(res) },
      html: `<p><span class="eq">All ${rows * cols} cell${rows * cols === 1 ? '' : 's'} are copied. Return <code>res</code>.</span> Read row ${0} of the input left to right, then column 0 of the output top to bottom: they are the same numbers, ${matrix[0].join(', ')}.</p>`
        + `<p>This is correct because every input cell (r, c) was written to output cell (c, r) exactly once, which is the definition of a transpose.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'transpose-matrix',
    category: 'Math & Geometry',
    title: 'Transpose Matrix',
    subtitle: 'Rows become columns: res[c][r] = matrix[r][c]',
    goal: 'Flip a grid of numbers so that its rows become its columns.',
    complexity: 'O(rows × cols) time · O(rows × cols) space',
    idea: 'The transpose of a matrix turns every row into a column. Every number must be copied once, so there is nothing to speed up; the point is the rule for where each number lands. The number at row r, column c moves to row c, column r. A matrix with 2 rows and 3 columns therefore becomes one with 3 rows and 2 columns.',
    insight: `res[c][r] = matrix[r][c]   <span class="k">→ row and column trade places</span>
<span class="k">shape flips too: rows × cols becomes cols × rows</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int[][] transpose(int[][] matrix) {',
        '    int rows = matrix.length, cols = matrix[0].length;',
        '    int[][] res = new int[cols][rows];',
        '    for (int r = 0; r < rows; r++) {',
        '        for (int c = 0; c < cols; c++) {',
        '            res[c][r] = matrix[r][c];',
        '        }',
        '    }',
        '    return res;',
        '}',
      ],
    },
    presets: [
      { label: '2 × 3', values: { matrix: [[1, 2, 3], [4, 5, 6]] } },
      { label: '3 × 3', values: { matrix: [[2, 4, -1], [-10, 5, 11], [18, -7, 6]] } },
      { label: 'one row (1 × 4)', values: { matrix: [[7, 8, 9, 10]] } },
      { label: '4 × 2', values: { matrix: [[1, 2], [3, 4], [5, 6], [7, 8]] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the output cell being written' },
      { tone: 'read', label: 'looked at: the input cell being read' },
      { tone: 'match', label: 'accepted: the finished transpose' },
      { label: 'empty cell = not written yet' },
    ],
    answerHint: 'The output grid, once every cell is copied',
    openAt: 3,
    build,
  });
})();
