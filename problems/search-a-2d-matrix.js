/* Search a 2D Matrix: one binary search over the matrix read row by row; mid is turned back into (row, column). */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ matrix, target }, L) {
    const DIV = L('/', '//');
    if (!Array.isArray(matrix) || !matrix.length || !Array.isArray(matrix[0]) || !matrix[0].length) throw new Error('The matrix needs at least one cell.');
    const m = matrix.length, n = matrix[0].length;
    if (m * n > 16) throw new Error('The matrix can have at most 16 cells.');
    if (matrix.some(row => row.length !== n)) throw new Error('Every row needs the same length.');
    const flat = matrix.flat();
    if (flat.some((v, i) => !Number.isInteger(v) || (i > 0 && v <= flat[i - 1]))) throw new Error('Read row by row, the numbers must keep growing.');

    const r = recorder(['Search']);
    const rowLabels = Array.from({ length: m }, (_, i) => String(i));
    const colLabels = Array.from({ length: n }, (_, i) => String(i));
    let lo = 0, hi = m * n - 1, found = false;
    let saidRounding = false, saidMap = false;
    const marks = {};                                   /* flat index -> tone */
    const toGrid = mk => Object.fromEntries(Object.entries(mk).map(([i, t]) => [Math.floor(i / n) + ',' + (i % n), t]));

    const views = (mid, extra) => {
      const mk = { ...marks, ...extra };
      return [
        { type: 'grid', label: 'matrix (row numbers on the left, column numbers on top)', cells: matrix, marks: toGrid(mk), rowLabels, colLabels },
        { type: 'array', label: 'the same numbers read row by row, numbered 0, 1, 2, … (the code never builds this list)', items: flat, marks: mk,
          pointers: { lo, hi: hi >= 0 ? hi : null, mid }, window: lo <= hi ? [lo, hi] : undefined },
        { type: 'vars', items: { target, lo, hi, mid: mid ?? '–', r: mid == null ? '–' : Math.floor(mid / n), c: mid == null ? '–' : mid % n },
          hot: mid == null ? [] : ['mid', 'r', 'c'] },
      ];
    };

    r.step({
      lines: [2, 3], views: views(null),
      html: `<p><b>Goal:</b> decide whether <b>${target}</b> appears in this ${m} × ${n} matrix (a table of numbers). Each row is sorted from left to right, and each row starts with a number larger than the end of the row above.</p>`
        + `<p><b>The plan:</b> checking all ${m * n} cells one by one is the slow way. Because of the two rules, reading the rows one after another gives one long sorted list, so ordinary binary search works on it: look at the middle, throw away the half that cannot hold ${target}.</p>`,
    });
    r.step({
      lines: [2, 3], views: views(null),
      html: `<p><b>Reading the picture:</b> the table is the input <code>matrix</code>, with ${m} row${m > 1 ? 's' : ''} (<code>m</code>) and ${n} column${n > 1 ? 's' : ''} (<code>n</code>). The row below it shows the same numbers laid end to end, with their position in that long list under each cell, 0 to ${m * n - 1}. <code>lo</code> and <code>hi</code> are pointers (markers) on the first and last position still being searched, the shaded band is that window, and <code>mid</code> will mark its middle. The chips <code>r</code> and <code>c</code> will show which row and column of the table <code>mid</code> stands for.</p>`,
    });

    while (lo <= hi) {
      const mid = lo + Math.floor((hi - lo) / 2);
      const rounds = (hi - lo) % 2 === 1 && !saidRounding;
      if (rounds) saidRounding = true;
      const row = Math.floor(mid / n), col = mid % n, v = matrix[row][col];
      const first = !saidMap;
      saidMap = true;
      r.step({
        lines: [4, 5, 6], views: views(mid, { [mid]: 'read' }),
        html: `<p>${lo === hi ? `The window is down to position ${lo} of the long list. Work out which table cell it is.` : `The window is positions ${lo} to ${hi} of the long list. Take the middle position and work out which table cell it is.`}</p>`
          + `<div class="calc">${L(`mid = ${lo} + (${hi} - ${lo}) / 2`, `mid = (${lo} + ${hi}) // 2`)} = <b>${mid}</b>${rounds ? ' (integer division rounds down)' : ''}</div>`
          + `<div class="calc">r = ${mid} ${DIV} ${n} = <b>${row}</b>, c = ${mid} % ${n} = <b>${col}</b>, matrix[${row}][${col}] = <b>${v}</b></div>`
          + (first ? `<p>Every row holds ${n} number${n > 1 ? 's' : ''}. So position ${mid} has ${row} full row${row === 1 ? '' : 's'} before it (${L(`<code>${mid} / ${n}</code>, where integer division drops the fraction`, `<code>${mid} // ${n}</code>: <code>//</code> is integer division, which drops the fraction`)}), and is ${col} step${col === 1 ? '' : 's'} into its own row (<code>${mid} % ${n}</code>: <code>%</code> gives the remainder of the division). This is how the code reads the long list without ever building it.</p>`
            : rounds ? L(`<p>${hi - lo} / 2 is ${(hi - lo) / 2}, but dividing two <code>int</code> values in Java drops the fraction, so it counts as ${Math.floor((hi - lo) / 2)}.</p>`,
              `<p>${lo + hi} / 2 is ${(lo + hi) / 2}, but <code>//</code> drops the fraction, so the result is ${mid}.</p>`) : ''),
      });
      if (v === target) {
        found = true;
        r.step({
          lines: [7], views: views(mid, { [mid]: 'match' }), done: true, answer: { label: 'Target in matrix', text: L('true', 'True') },
          html: `<p><span class="eq">matrix[${row}][${col}] = ${v} is the target. Return <code>${L('true', 'True')}</code>.</span> This is correct because the number itself was found, in row ${row}, column ${col}.</p>`,
        });
        break;
      }
      if (v < target) {
        for (let k = lo; k <= mid; k++) marks[k] = 'dim';
        lo = mid + 1;
        r.step({
          lines: [7, 8], views: views(mid, { [mid]: 'read' }),
          html: `<p>${v} is smaller than ${target}. Everything before it in the long list is smaller too: the rest of its row to the left, and every row above. Drop them all: <code>lo = ${mid} + 1 = ${lo}</code>.</p>`,
        });
      } else {
        for (let k = mid; k <= hi; k++) marks[k] = 'dim';
        hi = mid - 1;
        r.step({
          lines: [7, 8, 9], views: views(mid, { [mid]: 'read' }),
          html: `<p>${v} is larger than ${target}. Everything after it in the long list is larger too: the rest of its row to the right, and every row below. Drop them all: <code>hi = ${mid} - 1 = ${hi}</code>.</p>`
            + (hi < 0 ? `<p><code>hi</code> is now -1, one step before the first cell, so it has no cell to stand under.</p>` : ''),
        });
      }
    }
    if (!found) {
      r.step({
        lines: [11], views: views(null), done: true, answer: { label: 'Target in matrix', text: L('false', 'False') },
        html: `<p><span class="no">The window is empty</span> (<code>lo = ${lo}</code> has passed <code>hi = ${hi}</code>). <span class="no">Return <code>${L('false', 'False')}</code>: ${target} is not in the matrix.</span></p>`
          + `<p>This is correct because every cell was ruled out for being smaller or larger than ${target}, so no cell can be equal to it.</p>`,
      });
    }
    return r.finish();
  }

  const idea = div => `Each row of the matrix is sorted, and each row starts above where the previous row ended. Checking every cell takes m × n looks. Read row after row, the numbers form one sorted list of m × n items, so a single binary search works: position <code>mid</code> of that list is the cell in row <code>mid ${div} n</code>, column <code>mid % n</code>.`;
  const insight = div => `<span class="k">position p in the long list  ↔  cell (p ${div} n, p % n)</span>
matrix[r][c] &lt; target   <span class="k">→ answer is after mid</span>
matrix[r][c] &gt; target   <span class="k">→ answer is before mid</span>`;

  AlgoLab.register({
    id: 'search-a-2d-matrix',
    category: 'Binary Search',
    title: 'Search a 2D Matrix',
    subtitle: 'Treat the rows as one long sorted list',
    goal: 'Decide whether a number appears in a table whose rows are sorted and stacked in increasing order.',
    complexity: 'O(log(m × n)) time · O(1) space',
    idea: both(idea('/'), idea('//')),
    insight: both(insight('/'), insight('//')),
    code: {
      lang: 'Java',
      lines: [
        'static boolean searchMatrix(int[][] matrix, int target) {',
        '    int m = matrix.length, n = matrix[0].length;',
        '    int lo = 0, hi = m * n - 1;',
        '    while (lo <= hi) {',
        '        int mid = lo + (hi - lo) / 2;',
        '        int r = mid / n, c = mid % n;',
        '        if (matrix[r][c] == target) return true;',
        '        if (matrix[r][c] < target) lo = mid + 1;',
        '        else hi = mid - 1;',
        '    }',
        '    return false;',
        '}',
      ],
    },
    inputs: [
      { id: 'target', label: 'target', type: 'int', value: 16 },
    ],
    presets: [
      { label: 'found (3 × 4)', values: { matrix: [[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], target: 16 } },
      { label: 'not found', values: { matrix: [[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], target: 13 } },
      { label: 'last cell (4 × 3)', values: { matrix: [[2, 4, 6], [8, 9, 12], [15, 17, 21], [25, 28, 40]], target: 40 } },
      { label: 'single cell, smaller target', values: { matrix: [[5]], target: 2 } },
    ],
    legend: [
      { tone: 'read', label: 'comparing: the middle cell, checked against the target (same cell in both pictures)' },
      { tone: 'match', label: 'accepted: the target, found' },
      { tone: 'dim', label: 'ruled out: cells that cannot hold the target' },
      { label: 'shaded band = current window of the long list' },
    ],
    openAt: 2,
    build,
  });
})();
