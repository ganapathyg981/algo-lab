/* Rotate Image: turn a square matrix 90° clockwise in place. Transpose (swap across the diagonal), then reverse each row. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ matrix }, L) {
    if (!Array.isArray(matrix) || !matrix.length) throw new Error('The matrix needs at least one cell.');
    const n = matrix.length;
    if (n > 4) throw new Error('The matrix can be at most 4 × 4.');
    if (matrix.some(line => !Array.isArray(line) || line.length !== n)) throw new Error('The matrix must be square: as many columns as rows.');

    const r = recorder(['Transpose', 'Reverse each row']);
    const orig = matrix.map(line => line.slice());
    const m = matrix.map(line => line.slice());
    const labels = Array.from({ length: n }, (_, i) => String(i));
    const at = (a, b) => `[${a}][${b}]`;
    const show = g => g.map(line => '[' + line.join(', ') + ']').join(' ');
    const diag = () => Object.fromEntries(labels.map((_, i) => [i + ',' + i, 'path']));
    let vars = { r: '–', c: '–', lo: '–', hi: '–' };

    const views = (marks, hot) => [
      { type: 'grid', label: 'original (kept here only for comparison; the code has no copy)', cells: orig, rowLabels: labels, colLabels: labels },
      { type: 'grid', label: 'matrix: changed in place', cells: m, marks: marks || {}, rowLabels: labels, colLabels: labels },
      { type: 'vars', items: vars, hot: hot || [] },
    ];

    r.step({
      lines: [1, 2], views: views(),
      html: `<p><b>Goal:</b> turn this ${n} × ${n} picture a quarter turn clockwise, so the top row ${orig[0].join(', ')} becomes the right-hand column, top to bottom. It must be done <b>in place</b>: change the same grid, without building a second one.</p>`
        + `<p><b>The plan:</b> copying into a new grid is easy but uses extra memory. Two simple moves give the same result using only swaps: first <b>transpose</b> (rows become columns), then <b>reverse every row</b>.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(diag()),
      html: `<p><b>Reading the picture:</b> the top grid is the original, shown only so you can compare. The bottom grid <code>matrix</code> is the one the code changes; row numbers are on the left and column numbers on top, counted from 0. The purple cells are the <b>diagonal</b>, where the row number equals the column number. The chips <code>r</code> and <code>c</code> are the row and column used in the first part, and <code>lo</code> and <code>hi</code> are two column positions used in the second part.</p>`,
    });

    /* Part 1: transpose by swapping each cell above the diagonal with its mirror image below it. */
    let k = 0;
    for (let row = 0; row < n; row++) {
      for (let col = row + 1; col < n; col++) {
        k++;
        const x = m[row][col], y = m[col][row];
        m[row][col] = y; m[col][row] = x;
        vars = { r: row, c: col, lo: '–', hi: '–' };
        const rowStart = col === row + 1;
        r.step({
          phase: 0, lines: rowStart ? [3, 4, 5, 6, 7] : [4, 5, 6, 7],
          views: views({ ...diag(), [row + ',' + col]: 'cur', [col + ',' + row]: 'cur' }, rowStart ? ['r', 'c'] : ['c']),
          routine: k > 2 && !rowStart, recap: `swapped ${x} and ${y} across the diagonal`,
          html: (k === 1
            ? `<p>Transposing means the cell at row r, column c trades places with the cell at row c, column r: its mirror image across the purple diagonal. Start with <code>matrix${at(row, col)}</code> and <code>matrix${at(col, row)}</code>, the two blue cells. They held ${x} and ${y}; now they hold ${y} and ${x}.</p>`
              + `<p>${L('A swap needs a spare variable, <code>tmp</code>, to hold one value while the other is copied over it.', 'Python swaps two values in one line, <code>a, b = b, a</code>: it reads both values on the right first, then stores them on the left, so no spare variable is needed.')} <code>c</code> starts at <code>r + 1</code> so that only cells to the right of the diagonal are visited: each pair is swapped once, never swapped back.</p>`
            : `<p>${rowStart ? `Row ${row}: start just right of the diagonal, at column ${col}. ` : ''}Swap <code>matrix${at(row, col)}</code> with its mirror image <code>matrix${at(col, row)}</code>. They held ${x} and ${y}; now they hold ${y} and ${x}.</p>`)
            + `<div class="calc">${L(`tmp = ${x}; matrix${at(row, col)} = <b>${y}</b>; matrix${at(col, row)} = <b>${x}</b>`, `matrix${at(row, col)}, matrix${at(col, row)} = <b>${y}</b>, <b>${x}</b>`)}</div>`,
        });
      }
    }

    vars = { r: '–', c: '–', lo: '–', hi: '–' };
    const colNow = m.map(line => line[0]).join(', ');
    r.step({
      phase: 1, lines: [10], views: views(diag()),
      html: n === 1
        ? `<p>A 1 × 1 grid has only its diagonal cell, so the first part, the transpose, had no pair to swap. The second part reverses every row.</p>`
        : `<p>The transpose is done: the original top row ${orig[0].join(', ')} is now the left column (${colNow}), and the purple diagonal never moved.</p>`
        + `<p>A clockwise turn should put that row in the <b>right</b> column instead. Reversing every row moves the left column to the right, the right to the left, and so on.</p>`
        + `<div class="calc">(r, c) → transpose → (c, r) → reverse the row → (c, ${n - 1} - r)</div><p>That last position is exactly where a quarter turn clockwise sends cell (r, c).</p>`,
    });

    /* Part 2: reverse each row with two positions walking inward. */
    k = 0;
    for (let row = 0; row < n; row++) {
      let first = true;
      for (let lo = 0, hi = n - 1; lo < hi; lo++, hi--) {
        k++;
        const x = m[row][lo], y = m[row][hi];
        m[row][lo] = y; m[row][hi] = x;
        vars = { r: row, c: '–', lo, hi };
        r.step({
          phase: 1, lines: first ? [10, 11, 12, 13, 14] : [11, 12, 13, 14],
          views: views({ [row + ',' + lo]: 'cur', [row + ',' + hi]: 'cur' }, first ? ['r', 'lo', 'hi'] : ['lo', 'hi']),
          routine: k > 2 && !first, recap: `row ${row}: swapped ${x} and ${y}`,
          html: (k === 1
            ? `<p>Reverse row ${row}. <code>lo</code> starts at the first column, 0, and <code>hi</code> at the last, ${n - 1}. Swap the two blue cells: they held ${x} and ${y}; now they hold ${y} and ${x}. After each swap <code>lo</code> steps right and <code>hi</code> steps left, and the loop stops when they meet, because a middle cell has nothing to swap with.</p>`
            : `<p>${first ? `Reverse row ${row}: <code>lo = ${lo}</code>, <code>hi = ${hi}</code>.` : `Still row ${row}: <code>lo</code> and <code>hi</code> have stepped inward to ${lo} and ${hi}.`} Swap the two blue cells. They held ${x} and ${y}; now they hold ${y} and ${x}.</p>`)
            + `<div class="calc">${L(`tmp = ${x}; matrix${at(row, lo)} = <b>${y}</b>; matrix${at(row, hi)} = <b>${x}</b>`, `matrix${at(row, lo)}, matrix${at(row, hi)} = <b>${y}</b>, <b>${x}</b>`)}</div>`
            + (lo + 1 >= hi - 1 ? `<p>Row ${row} now reads ${m[row].join(', ')}.</p>` : ''),
        });
        first = false;
      }
    }

    vars = { r: '–', c: '–', lo: '–', hi: '–' };
    const green = {};
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) green[i + ',' + j] = 'match';
    r.step({
      phase: 1, lines: [17], views: views(green), done: true, answer: { label: 'Rotated', text: show(m) },
      html: (n === 1
        ? `<p>With one column, <code>lo</code> and <code>hi</code> start on the same cell, so the second part made no swaps either. <span class="eq">A single cell turned a quarter turn is itself.</span></p>`
        : `<p><span class="eq">Every row is reversed, so the grid is rotated.</span> Compare with the original: its top row ${orig[0].join(', ')} is now the right-hand column, read top to bottom, and its left column ${orig.map(line => line[0]).join(', ')} is now the top row, read right to left.</p>`)
        + (n === 1 ? `<p>This is correct because the only cell is its own mirror image in both parts, and the loops rightly found nothing to swap.</p>` : `<p>This is correct because transpose then row-reverse sends every cell (r, c) to (c, ${n - 1} - r), the quarter-turn position, and only swaps were used, so no second grid was needed.</p>`),
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'rotate-image',
    category: 'Math & Geometry',
    title: 'Rotate Image',
    subtitle: 'Transpose, then reverse each row, all with swaps',
    goal: 'Turn a square grid of numbers a quarter turn clockwise without using a second grid.',
    complexity: 'O(n²) time · O(1) extra space',
    idea: both('Rotate an n × n matrix 90° clockwise in place. Writing each number into a fresh grid is easy but costs a whole extra grid. The same turn is two mirror flips: swap every cell with its mirror image across the diagonal (a transpose), then reverse each row. Both are done with swaps, so the only extra memory is one spare variable.',
      'Rotate an n × n matrix 90° clockwise in place. Writing each number into a fresh grid is easy but costs a whole extra grid. The same turn is two mirror flips: swap every cell with its mirror image across the diagonal (a transpose), then reverse each row. Both are done with swaps, so no second grid is ever built.'),
    insight: `transpose:      (r, c) ↔ (c, r)        <span class="k">→ only for c &gt; r, or pairs swap back</span>
reverse rows:   (r, c) ↔ (r, n-1-c)
together:       (r, c) → (c, n-1-r)    <span class="k">→ 90° clockwise</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static void rotate(int[][] matrix) {',
        '    int n = matrix.length;',
        '    for (int r = 0; r < n; r++) {',
        '        for (int c = r + 1; c < n; c++) {',
        '            int tmp = matrix[r][c];',
        '            matrix[r][c] = matrix[c][r];',
        '            matrix[c][r] = tmp;',
        '        }',
        '    }',
        '    for (int r = 0; r < n; r++) {',
        '        for (int lo = 0, hi = n - 1; lo < hi; lo++, hi--) {',
        '            int tmp = matrix[r][lo];',
        '            matrix[r][lo] = matrix[r][hi];',
        '            matrix[r][hi] = tmp;',
        '        }',
        '    }',
        '}',
      ],
    },
    presets: [
      { label: '3 × 3', values: { matrix: [[1, 2, 3], [4, 5, 6], [7, 8, 9]] } },
      { label: '4 × 4', values: { matrix: [[5, 1, 9, 11], [2, 4, 8, 10], [13, 3, 6, 7], [15, 14, 12, 16]] } },
      { label: '2 × 2', values: { matrix: [[1, 2], [3, 4]] } },
      { label: 'one cell', values: { matrix: [[7]] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the two cells being swapped' },
      { tone: 'match', label: 'accepted: the rotated grid' },
      { tone: 'path', label: 'kept aside: the diagonal, which the transpose never moves' },
    ],
    answerHint: 'The bottom grid, once both parts are done',
    openAt: 2,
    build,
  });
})();
