/* Island Perimeter: visit every land cell and count each of its four sides that faces water or the edge of the grid. */
(function () {
  const { recorder } = AlgoLab;

  const CODE = [
    'static int islandPerimeter(int[][] grid) {',
    '    int rows = grid.length, cols = grid[0].length;',
    '    int perimeter = 0;',
    '    for (int r = 0; r < rows; r++) {',
    '        for (int c = 0; c < cols; c++) {',
    '            if (grid[r][c] == 0) continue;',
    '            if (r == 0 || grid[r - 1][c] == 0) perimeter++;',
    '            if (r == rows - 1 || grid[r + 1][c] == 0) perimeter++;',
    '            if (c == 0 || grid[r][c - 1] == 0) perimeter++;',
    '            if (c == cols - 1 || grid[r][c + 1] == 0) perimeter++;',
    '        }',
    '    }',
    '    return perimeter;',
    '}',
  ];
  const DIRS = [['up', -1, 0, 7, 'r == 0'], ['down', 1, 0, 8, 'r == rows - 1'], ['left', 0, -1, 9, 'c == 0'], ['right', 0, 1, 10, 'c == cols - 1']];

  function build({ grid }, L) {
    if (!Array.isArray(grid) || !grid.length || !Array.isArray(grid[0]) || !grid[0].length) throw new Error('The grid needs at least one cell.');
    const m = grid.length, n = grid[0].length;
    if (m > 5 || n > 6) throw new Error('The grid can have at most 5 rows and 6 columns.');
    if (grid.some(line => line.length !== n || line.some(v => v !== 0 && v !== 1))) throw new Error('Every row needs the same length and only 0s and 1s.');
    const lands = grid.reduce((s, line) => s + line.filter(v => v === 1).length, 0);
    if (!lands) throw new Error('The grid needs at least one land cell.');
    if (lands > 14) throw new Error('Use at most 14 land cells.');

    const r = recorder(['Count the sides', 'Answer']);
    const visited = {};                              /* "r,c" -> sides this land cell added */
    let perimeter = 0, at0 = null, sides = null;
    const rowLabels = Array.from({ length: m }, (_, i) => String(i));
    const colLabels = Array.from({ length: n }, (_, i) => String(i));
    const at = (row, col) => `(${row}, ${col})`;
    const inside = (row, col) => row >= 0 && col >= 0 && row < m && col < n;

    const views = (extra, hot) => {
      const marks = {};
      Object.keys(visited).forEach(k => { marks[k] = 'done'; });
      if (at0) marks[at0[0] + ',' + at0[1]] = 'cur';
      Object.assign(marks, extra || {});
      return [
        { type: 'grid', label: 'grid: 1 = land, 0 = water', cells: grid.map(line => line.map(String)), marks, rowLabels, colLabels },
        { type: 'vars', items: { r: at0 ? at0[0] : '–', c: at0 ? at0[1] : '–', 'sides from this cell': sides ?? '–', perimeter }, hot: hot || [] },
      ];
    };
    const ans = () => ({ label: 'Perimeter so far', text: perimeter });

    r.step({
      lines: [1, 2, 3], views: views(), answer: ans(),
      html: `<p><b>Goal:</b> this ${m} × ${n} grid holds one island, the 1s (land), surrounded by 0s (water). Every cell is a square with sides of length 1. Find the perimeter of the island: the total length of its outline.</p>`
        + `<p><b>The plan:</b> walking around the outline is fiddly. It is easier to notice that the outline is made of exactly those sides of land cells that have no land on the other side. So visit each land cell once and count how many of its four sides face water or the edge of the grid.</p>`,
    });
    r.step({
      lines: [1, 2, 3], views: views(), answer: ans(),
      html: `<p><b>Reading the picture:</b> the <b>grid</b> is the input, with row numbers on the left and column numbers on top, so ${at(0, 0)} is the top-left cell. The chips show <code>r</code> and <code>c</code>, the row and column of the cell being visited (blue in the grid), how many sides that cell has added, and <code>perimeter</code>, the running total. Neighbours being looked at turn amber, and a land cell that is finished turns grey.</p>`,
    });

    const shown = {};
    const repeat = (kind, keep) => (shown[kind] = (shown[kind] || 0) + 1) > keep;
    let firstLand = true, saidShared = false, saidOr = false;

    for (let row = 0; row < m; row++) {
      for (let col = 0; col < n; col++) {
        at0 = [row, col]; sides = null;
        if (grid[row][col] === 0) {
          const first = !shown.water;
          r.step({
            routine: repeat('water', 2), recap: 'a water cell: skipped',
            phase: 0, lines: [4, 5, 6], views: views(), answer: ans(),
            html: `<p>Cell ${at(row, col)} holds 0, water. Water has no outline to count, so the loop moves on.`
              + (first ? ` <code>continue</code> means "skip the rest of this round and go to the next cell".</p>` : `</p>`),
          });
          continue;
        }
        const checks = DIRS.map(([name, dr, dc, line, edgeTest]) => {
          const nr = row + dr, nc = col + dc;
          const kind = !inside(nr, nc) ? 'edge' : grid[nr][nc] === 0 ? 'water' : 'land';
          return { name, nr, nc, line, edgeTest, kind };
        });
        if (firstLand) {
          firstLand = false;
          sides = 0;
          r.step({
            phase: 0, lines: [4, 5, 6], views: views({}, ['r', 'c']), answer: ans(),
            html: `<p>Cell ${at(row, col)} holds 1: land. Its four sides are checked one at a time, in the order up, down, left, right. A side belongs to the outline when the cell beyond it is outside the grid or is water.</p>`,
          });
          for (const k of checks) {
            const nkey = k.nr + ',' + k.nc;
            const before = perimeter;
            if (k.kind !== 'land') { perimeter++; sides++; }
            const add = `<div class="calc">perimeter = ${before} + 1 = <b>${perimeter}</b></div>`;
            const html = k.kind === 'edge'
              ? `<p>Look ${k.name} from ${at(row, col)}: there is no cell there, because <code>${k.edgeTest}</code> is true and this cell sits on the edge of the grid. Beyond the grid counts as water, so this side is outline.</p>${add}` + (saidOr ? '' : L(`<p><code>||</code> means "or": when the first test is already true, Java does not evaluate the second one, which is what keeps the code from reading a cell that does not exist.</p>`, `<p><code>or</code> joins two tests: when the first test is already true, Python does not evaluate the second one, which is what keeps the code from reading a cell that does not exist.</p>`))
              : k.kind === 'water'
                ? `<p>Look ${k.name} from ${at(row, col)}: cell ${at(k.nr, k.nc)} holds 0, water. Land meets water along this side, so it is outline.</p>${add}`
                : `<p>Look ${k.name} from ${at(row, col)}: cell ${at(k.nr, k.nc)} holds 1, land. This side lies between two land cells, inside the island, so it is <span class="no">not</span> part of the outline. <code>perimeter</code> stays ${perimeter}.</p>`;
            if (k.kind === 'land') saidShared = true;
            if (k.kind === 'edge') saidOr = true;
            r.step({
              lines: [k.line], views: views(k.kind === 'edge' ? {} : { [nkey]: 'read' }, k.kind === 'land' ? [] : ['perimeter', 'sides from this cell']), answer: ans(),
              html,
            });
          }
          visited[row + ',' + col] = sides;
          continue;
        }
        /* Later land cells: the same four checks, shown as one step. */
        const extra = {};
        checks.forEach(k => { if (k.kind !== 'edge') extra[k.nr + ',' + k.nc] = 'read'; });
        const words = checks.map(k => `${k.name}: ${k.kind === 'edge' ? 'edge of the grid, +1' : k.kind === 'water' ? `water at ${at(k.nr, k.nc)}, +1` : `land at ${at(k.nr, k.nc)}, +0`}`).join(' · ');
        sides = checks.filter(k => k.kind !== 'land').length;
        const before = perimeter;
        perimeter += sides;
        const hasLand = checks.some(k => k.kind === 'land');
        const note = hasLand && !saidShared ? `<p>A side with land beyond it lies inside the island, so it is not part of the outline and adds nothing.</p>` : '';
        if (hasLand) saidShared = true;
        r.step({
          phase: 0, lines: [6, 7, 8, 9, 10], views: views(extra, ['perimeter', 'sides from this cell']), answer: ans(),
          html: `<p>Cell ${at(row, col)} is land. The same four checks, up, down, left, right:</p><div class="calc">${words}</div><div class="calc">perimeter = ${before} + ${sides} = <b>${perimeter}</b></div>${note}`,
        });
        visited[row + ',' + col] = sides;
      }
    }

    at0 = null; sides = null;
    const green = Object.fromEntries(Object.keys(visited).map(k => [k, 'match']));
    const parts = Object.values(visited);
    r.step({
      phase: 1, lines: [13], views: views(green, ['perimeter']), done: true,
      answer: { label: 'Perimeter', text: perimeter },
      html: `<p><span class="eq">The perimeter of the island is ${perimeter}.</span></p>`
        + (parts.length > 1 ? `<div class="calc">${parts.join(' + ')} = <b>${perimeter}</b></div>` : '')
        + `<p>This is correct because every piece of the outline is a side of exactly one land cell with no land beyond it, and each such side was counted once, when its cell was visited.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'island-perimeter',
    category: 'Graphs',
    title: 'Island Perimeter',
    subtitle: 'Count the sides of land cells that face water or the edge',
    goal: 'Find the length of the outline of the one island in a grid of land and water.',
    complexity: 'O(m × n) time · O(1) space',
    idea: 'A grid holds one island of 1s in a sea of 0s, and every cell is a 1 × 1 square. Tracing the outline step by step is awkward. The outline is simply every side of a land cell that does not touch another land cell, so look at each land cell and count the sides that face water or the edge of the grid.',
    insight: `<span class="k">each land cell has 4 sides: up, down, left, right</span>
beyond the side: outside the grid or 0  <span class="k">→ outline, +1</span>
beyond the side: 1                      <span class="k">→ inside the island, +0</span>`,
    code: { lang: 'Java', lines: CODE },
    inputs: [],
    presets: [
      { label: 'classic (4 × 4)', values: { grid: [[0, 1, 0, 0], [1, 1, 1, 0], [0, 1, 0, 0], [1, 1, 0, 0]] } },
      { label: 'solid 2 × 3 block', values: { grid: [[1, 1, 1], [1, 1, 1]] } },
      { label: 'one row', values: { grid: [[0, 1, 1, 1, 0]] } },
      { label: 'single cell', values: { grid: [[1]] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the cell being visited' },
      { tone: 'read', label: 'looked at: a neighbour beyond one of its sides' },
      { tone: 'match', label: 'accepted: the island whose outline was measured' },
      { tone: 'done', label: 'finished: a land cell whose four sides are counted' },
    ],
    answerHint: 'perimeter grows by the open sides of each land cell',
    openAt: 4,
    build,
  });
})();
