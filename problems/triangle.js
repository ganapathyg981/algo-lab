/* Triangle: cheapest top-to-bottom path, filled bottom-up. dp[r][c] = cheapest total from cell (r, c) down to the last row. */
(function () {
  const { recorder } = AlgoLab;

  function build({ triangle }, L) {
    const t = triangle;
    if (!Array.isArray(t) || !t.length) throw new Error('The triangle needs at least one row.');
    const n = t.length;
    if (n > 5) throw new Error('The triangle can have at most 5 rows.');
    if (t.some((row, k) => !Array.isArray(row) || row.length !== k + 1 || row.some(v => !Number.isInteger(v) || v < -99 || v > 99)))
      throw new Error('Row k needs exactly k + 1 whole numbers from -99 to 99.');

    const r = recorder(['Last row', 'Rows above, bottom to top', 'Answer']);
    const dp = Array.from({ length: n }, () => Array(n).fill(null));
    const labels = Array.from({ length: n }, (_, k) => String(k));
    const at = (row, col) => `(${row}, ${col})`;
    const par = v => (v < 0 ? `(${v})` : String(v));
    const grey = {};                                   /* cells right of the diagonal are not part of the triangle */
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) grey[i + ',' + j] = 'done';
    const triCells = t.map(row => labels.map((_, c) => (c < row.length ? row[c] : '')));

    /* `both` marks go on the two grids (same cell, same colour); `dpOnly` only on dp. */
    const views = (row, col, both, dpOnly, hot) => [
      { type: 'grid', label: 'triangle: the cost of stepping on each cell (row r has r + 1 cells)', cells: triCells, marks: { ...grey, ...(both || {}) }, rowLabels: labels, colLabels: labels },
      { type: 'grid', label: 'dp[r][c] = cheapest total from cell (r, c) down to the last row', cells: dp.map(line => line.map(v => (v == null ? '' : v))),
        marks: { ...grey, ...(both || {}), ...(dpOnly || {}) }, rowLabels: labels, colLabels: labels },
      { type: 'vars', items: { r: row ?? '–', c: col ?? '–' }, hot: hot || [] },
    ];

    r.step({
      phase: 0, lines: [2, 3], views: views(null, null),
      html: `<p><b>Goal:</b> walk from the single cell at the top of this triangle to any cell of the last row, one row down per step, and make the sum of the numbers you stand on as small as possible. From the cell at position c of a row you may step to position c or position c + 1 of the row below.</p>`
        + `<p><b>The plan:</b> always stepping onto the smaller number below can walk into an expensive corner, and trying every path doubles the work with each row. Instead start at the <i>last</i> row and work upwards, writing into every cell the cheapest total from that cell to the bottom.</p>`,
    });
    r.step({
      lines: [2, 3], views: views(null, null),
      html: `<p><b>Reading the picture:</b> the triangle is drawn as a grid pushed to the left: row r has r + 1 numbers, and the grey cells are not part of it. So "position c or c + 1 of the row below" means <b>straight down</b> or <b>down and one to the right</b>. The second grid <code>dp</code> has the same shape: <code>dp[r][c]</code> will hold the smallest sum of a path that starts on cell ${at('r', 'c')} and ends on the last row, counting both ends. The chips show the row <code>r</code> and position <code>c</code> being filled.</p>`,
    });

    /* Base case: the last row. */
    const baseBoth = {};
    for (let c = 0; c < n; c++) { dp[n - 1][c] = t[n - 1][c]; baseBoth[(n - 1) + ',' + c] = 'cur'; }
    r.step({
      lines: [4, 5], views: views(n - 1, null, baseBoth, {}, ['r']),
      html: `<p>Start with row ${n - 1}, the last row. A path that starts there is already at the bottom: it stands on that one cell and stops. So each cell's cheapest total is just its own number.</p>`
        + `<div class="calc">${t[n - 1].map((v, c) => `dp[${n - 1}][${c}] = ${v}`).join('   ')}</div>`
        + `<p>Cells filled without looking at other cells are called the <b>base case</b>. In the code, <code>${L('triangle.get(r).get(c)', 'triangle[r][c]')}</code> reads the number at row r, position c.</p>`,
    });

    const shown = {};
    const repeat = (kind, keep) => (shown[kind] = (shown[kind] || 0) + 1) > keep;
    let first = true, saidTie = false;
    for (let row = n - 2; row >= 0; row--) {
      for (let col = 0; col <= row; col++) {
        const cost = t[row][col], down = dp[row + 1][col], diag = dp[row + 1][col + 1], best = Math.min(down, diag);
        dp[row][col] = cost + best;
        const key = row + ',' + col, top = row === 0;
        const tie = down === diag && !saidTie;
        if (tie) saidTie = true;
        const from = down === diag ? 'the two are equal, so either step will do' : down < diag ? 'stepping straight down is cheaper' : 'stepping down-right is cheaper';
        r.step({
          phase: 1, lines: [7, 8, 9, 10, 11],
          routine: repeat(down < diag ? 'down' : down > diag ? 'diag' : 'tie', 2) && col !== 0 && !top && !tie && !first,
          recap: `dp[${row}][${col}] = ${cost} + min(${down}, ${diag}) = ${cost + best}`,
          views: views(row, col, { [key]: 'cur' }, { [(row + 1) + ',' + col]: 'read', [(row + 1) + ',' + (col + 1)]: 'read' }, col === 0 ? ['r', 'c'] : ['c']),
          html: (first
            ? `<p>Now row ${row}, one row up. Take cell ${at(row, col)}, which costs ${cost}. A path from here must stand on this cell and then step to ${at(row + 1, col)} straight below or to ${at(row + 1, col + 1)} down-right. Those two cells already say the cheapest way to finish from them: ${down} and ${diag}. So pick the smaller one and add this cell's own cost. <code>${L('Math.min(a, b)', 'min(a, b)')}</code> gives the smaller of two numbers.</p>`
            : `<p>${col === 0 ? `Row ${row} begins. ` : ''}Cell ${at(row, col)} costs ${cost}. Finishing from straight below costs ${down}, from down-right ${diag}; ${from}.</p>`)
            + `<div class="calc">cost = ${cost}, down = dp[${row + 1}][${col}] = ${down}, ${L('downRight', 'down_right')} = dp[${row + 1}][${col + 1}] = ${diag}</div><div class="calc">dp[${row}][${col}] = ${par(cost)} + min(${down}, ${diag}) = <b>${cost + best}</b></div>`
            + (first ? `<p>A rule that works out one cell from cells already filled is called a <b>recurrence</b>. It is right because whatever the first step is, the rest of the path should be the cheapest way to finish from where that step lands, and that number is already in the row below.</p>` : '')
            + (tie && !first ? `<p>Both ways cost the same here, so two different paths are equally cheap.</p>` : ''),
        });
        first = false;
      }
    }

    /* Walk the cheapest path down from the top by following the smaller dp value each time. */
    const ans = dp[0][0];
    const route = [[0, 0]];
    for (let row = 0, col = 0; row < n - 1; row++) {
      if (dp[row + 1][col + 1] < dp[row + 1][col]) col++;
      route.push([row + 1, col]);
    }
    const green = Object.fromEntries(route.map(([a, b]) => [a + ',' + b, 'match']));
    const sum = route.map(([a, b]) => par(t[a][b])).join(' + ');
    r.step({
      phase: 2, lines: [14], views: views(0, 0, green, {}), done: true,
      answer: { label: 'Minimum path sum', text: ans },
      html: `<p><span class="eq">The cheapest path costs ${ans}</span>: it is <code>dp[0][0]</code>, the cheapest total from the top cell to the bottom.</p>`
        + (n > 1 ? `<p>The green cells are one such path: from each cell, step to whichever of the two cells below has the smaller <code>dp</code> value, because that is the one <code>${L('Math.min', 'min')}</code> picked.</p><div class="calc">${sum} = <b>${ans}</b></div>` : `<p>The triangle has a single cell, so the path is that cell alone.</p>`)
        + `<p>This is correct because every cell kept the cheaper of its only two ways down, so the top cell holds the cheapest total over all paths.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'triangle',
    category: '2-D DP',
    title: 'Triangle',
    subtitle: 'Bottom-up: cheapest way down = own cost + the cheaper of the two cells below',
    goal: 'Find the smallest sum of numbers on a path from the top of a triangle to its last row, moving to one of the two cells below at each step.',
    complexity: 'O(n²) time · O(n²) space',
    idea: 'A triangle of numbers has one number in the first row, two in the second, and so on. You walk from the top to the bottom, each step going to the cell directly below or the one to its right. Trying every path doubles the work with each row, and always stepping onto the smaller number can lead into an expensive corner. Instead, start from the bottom: for each cell write down the cheapest total from that cell to the last row, which is its own number plus the smaller of the two totals below it.',
    insight: `<span class="k">dp[r][c] = cheapest total from (r, c) down to the last row</span>
dp[n-1][c] = triangle[n-1][c]                      <span class="k">← base case</span>
dp[r][c] = triangle[r][c] + min(dp[r+1][c], dp[r+1][c+1])
<span class="k">answer = dp[0][0]</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int minimumTotal(List<List<Integer>> triangle) {',
        '    int n = triangle.size();',
        '    int[][] dp = new int[n][n];',
        '    for (int c = 0; c < n; c++) {',
        '        dp[n - 1][c] = triangle.get(n - 1).get(c);',
        '    }',
        '    for (int r = n - 2; r >= 0; r--) {',
        '        for (int c = 0; c <= r; c++) {',
        '            int cost = triangle.get(r).get(c);',
        '            int down = dp[r + 1][c], downRight = dp[r + 1][c + 1];',
        '            dp[r][c] = cost + Math.min(down, downRight);',
        '        }',
        '    }',
        '    return dp[0][0];',
        '}',
      ],
    },
    presets: [
      { label: 'classic (4 rows)', values: { triangle: [[2], [3, 4], [6, 5, 7], [4, 1, 8, 3]] } },
      { label: 'greedy goes wrong (4 rows)', values: { triangle: [[1], [2, 3], [9, 9, 1], [9, 9, 9, 1]] } },
      { label: 'five rows', values: { triangle: [[5], [9, 6], [4, 6, 8], [0, 7, 1, 5], [8, 3, 2, 6, 4]] } },
      { label: 'a single cell', values: { triangle: [[7]] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the cell being written' },
      { tone: 'read', label: 'looked at: the cell straight below and the cell down-right, compared' },
      { tone: 'match', label: 'accepted: the cheapest path' },
      { tone: 'done', label: 'will not change: cells that are not part of the triangle' },
      { label: 'empty cell = not worked out yet' },
    ],
    answerHint: 'The top cell of dp, once the table is full',
    openAt: 3,
    build,
  });
})();
