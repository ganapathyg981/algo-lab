/* Longest Increasing Path in a Matrix: depth-first search from every cell, with a memo grid of remembered answers. */
(function () {
  const { recorder } = AlgoLab;

  const DIRS = [['up', -1, 0], ['down', 1, 0], ['left', 0, -1], ['right', 0, 1]];

  function build({ matrix }, L) {
    if (!Array.isArray(matrix) || !matrix.length || !Array.isArray(matrix[0]) || !matrix[0].length) throw new Error('The matrix needs at least one cell.');
    const m = matrix.length, n = matrix[0].length;
    if (m > 3 || n > 4) throw new Error('The matrix can have at most 3 rows and 4 columns.');
    if (matrix.some(line => line.length !== n || line.some(v => !Number.isInteger(v) || v < 0 || v > 99))) throw new Error('Every row needs the same length and whole numbers from 0 to 99.');

    const r = recorder(['Search every cell', 'Answer']);
    const memo = Array.from({ length: m }, () => Array(n).fill(0));
    const stack = [];                                /* running and paused dfs calls: { r, c, longest } */
    let best = 0, top = 1;                           /* top = largest `longest` any call has reached so far */
    const rowLabels = Array.from({ length: m }, (_, i) => String(i));
    const colLabels = Array.from({ length: n }, (_, i) => String(i));
    const at = (row, col) => `(${row}, ${col})`;
    const cell = (row, col) => `${at(row, col)} = ${matrix[row][col]}`;
    const inside = (row, col) => row >= 0 && col >= 0 && row < m && col < n;

    /* The same marks go on both grids: paused calls purple, the running call blue, then this step's extras. */
    const views = (extra, hot) => {
      const marks = {};
      stack.forEach(f => { marks[f.r + ',' + f.c] = 'path'; });
      const top = stack[stack.length - 1];
      if (top) marks[top.r + ',' + top.c] = 'cur';
      Object.assign(marks, extra || {});
      const waiting = stack.slice(0, -1).map(f => at(f.r, f.c)).join(' → ') || 'none';
      return [
        { type: 'grid', label: 'matrix: the input numbers', cells: matrix, marks, rowLabels, colLabels },
        { type: 'grid', label: 'memo: longest increasing path that starts at each cell (empty = not known yet)',
          cells: memo.map(line => line.map(v => v || '')), marks, rowLabels, colLabels },
        { type: 'vars', items: { r: top ? top.r : '–', c: top ? top.c : '–', longest: top ? top.longest : '–', best, 'paused calls': waiting }, hot: hot || [] },
      ];
    };
    const ans = () => ({ label: 'Best so far', text: best });

    r.step({
      lines: [4, 5, 6], views: views(), answer: ans(),
      html: `<p><b>Goal:</b> in this ${m} × ${n} matrix, find the longest path that moves up, down, left or right and steps onto a strictly larger number every time. The answer is the number of cells on that path.</p>`
        + `<p><b>The plan:</b> for every cell, work out the longest increasing path that starts there, and write each result down so that it is never worked out twice.</p>`,
    });
    r.step({
      lines: [4, 5, 6], views: views(), answer: ans(),
      html: `<p><b>Reading the picture:</b> the top table <code>matrix</code> is the input. The bottom table <code>memo</code> has the same shape: <code>memo[r][c]</code> will hold the length of the longest increasing path that starts at row r, column c, and an empty cell (0 in the code) means "not known yet". A <b>memo</b> is simply a table of remembered answers. The chips show <code>r</code> and <code>c</code>, the cell being explored, <code>longest</code>, the best path found from that cell so far, <code>best</code>, the best over the whole matrix, and the <b>paused calls</b>, cells whose search is waiting for another cell's answer (purple).</p>`,
    });

    const shown = {};
    const repeat = (kind, keep) => (shown[kind] = (shown[kind] || 0) + 1) > keep;
    let saidDirs = false, saidContinue = false, saidRecursion = false, saidMemo = false, saidHit = false, saidReturn = false, saidOuterHit = false;

    /* Words for the neighbours of a cell that lie inside the matrix, in the order the code tries them. */
    const neighbours = (row, col) => DIRS.filter(([, dr, dc]) => inside(row + dr, col + dc))
      .map(([name, dr, dc]) => `${name} ${cell(row + dr, col + dc)}`).join(', ');

    /* Runs dfs for a cell whose memo is empty. The step that announces the call is recorded by the caller. */
    function dfs(row, col) {
      const f = stack[stack.length - 1];
      for (const [name, dr, dc] of DIRS) {
        const nr = row + dr, nc = col + dc;
        if (!inside(nr, nc)) continue;
        const nkey = nr + ',' + nc;
        if (matrix[nr][nc] <= matrix[row][col]) {
          const note = saidContinue ? '' : `<p><code>continue</code> means "skip the rest and go on with the next move".</p>`;
          saidContinue = true;
          r.step({
            routine: repeat('reject', 2), recap: 'a neighbour that is not larger: skipped',
            lines: [18, 19, 22], views: views({ [nkey]: 'bad' }), answer: ans(),
            html: `<p>From ${cell(row, col)}, look ${name}: ${cell(nr, nc)}. <span class="no">${matrix[nr][nc]} is not larger than ${matrix[row][col]}</span>, and a path must go up at every step, so it cannot continue there. <code>longest</code> stays ${f.longest}.</p>${note}`,
          });
          continue;
        }
        if (memo[nr][nc]) {
          const k = memo[nr][nc], before = f.longest;
          f.longest = Math.max(f.longest, 1 + k);
          const record = f.longest > top;            /* a new longest path overall is never hidden */
          top = Math.max(top, f.longest);
          const note = saidHit ? '' : `<p>This is the memo paying off: the answer for ${at(nr, nc)} is read from the table instead of being searched again.</p>`;
          saidHit = true;
          r.step({
            routine: repeat('hit', 3) && !record, recap: `dfs${at(row, col)} read memo[${nr}][${nc}] = ${k}: longest is ${f.longest}`,
            lines: [22, 23, 24, 16], views: views({ [nkey]: 'read' }, ['longest']), answer: ans(),
            html: `<p>From ${cell(row, col)}, look ${name}: ${cell(nr, nc)}. ${matrix[nr][nc]} is larger, so the path may go there. <code>memo[${nr}][${nc}]</code> already holds ${k}, so the call returns it at once. A path from ${at(row, col)} through ${at(nr, nc)} has this cell, which counts 1, and then the ${k} cell${k > 1 ? 's' : ''} of the best path from ${at(nr, nc)}:</p><div class="calc">longest = max(${before}, 1 + memo[${nr}][${nc}]) = max(${before}, 1 + ${k}) = <b>${f.longest}</b></div>${note}`,
          });
          continue;
        }
        /* Unknown neighbour: pause this call and run dfs on the neighbour. */
        stack.push({ r: nr, c: nc, longest: 1 });
        const note = saidRecursion ? '' : `<p>This is <b>recursion</b>: ${L('the method calls itself for another cell and comes back here, to line 23,', 'the function calls itself for another cell and comes back here, to the line <code>nxt = dfs(nr, nc)</code>,')} when that call has finished. The paused cell turns purple and waits.</p>`;
        saidRecursion = true;
        r.step({
          routine: repeat('call', 3), recap: `dfs${at(row, col)} paused and called dfs${at(nr, nc)}`,
          lines: [23, 15, 16, 17], views: views({}, ['r', 'c', 'longest']), answer: ans(),
          html: `<p>From ${cell(row, col)}, look ${name}: ${cell(nr, nc)}. ${matrix[nr][nc]} is larger, so the path may go there, but <code>memo[${nr}][${nc}]</code> is empty: its answer is not known yet. So <code>dfs${at(row, col)}</code> pauses and calls <code>dfs${at(nr, nc)}</code>.</p>${note}<p><code>dfs${at(nr, nc)}</code> starts with <code>longest = 1</code>, the cell on its own. Its neighbours: ${neighbours(nr, nc)}.</p>`,
        });
        const k = dfs(nr, nc);
        const before = f.longest;
        f.longest = Math.max(f.longest, 1 + k);
        const record = f.longest > top;
        top = Math.max(top, f.longest);
        const rnote = saidReturn ? '' : `<p>In 1 + ${k}, the 1 counts the cell ${at(row, col)} itself, and the ${k} is the length of the best path that starts at ${at(nr, nc)}.</p>`;
        saidReturn = true;
        r.step({
          routine: repeat('return', 2) && !record, recap: `back in dfs${at(row, col)}: longest = max(${before}, 1 + ${k}) = ${f.longest}`,
          lines: [23, 24], views: views({ [nkey]: 'read' }, ['longest']), answer: ans(),
          html: `<p>Back in <code>dfs${at(row, col)}</code>, at ${cell(row, col)}: the call for ${cell(nr, nc)} returned ${k}.</p><div class="calc">longest = max(${before}, 1 + ${k}) = <b>${f.longest}</b></div>${rnote}`,
        });
      }
      /* Every move tried: remember the answer and return it. */
      memo[row][col] = f.longest;
      const outer = stack.length === 1;
      const before = best;
      if (outer) best = Math.max(best, f.longest);
      const note = saidMemo ? '' : `<p>Writing the answer into <code>memo</code> is what makes this fast: whenever another cell asks about ${at(row, col)} later, the answer is read from the table and nothing is explored again. The answer never changes, because it depends only on the matrix.</p>`;
      saidMemo = true;
      r.step({
        lines: outer ? [26, 27, 9] : [26, 27], views: views({}, outer ? ['longest', 'best'] : ['longest']), answer: ans(),
        html: `<p>Every move from ${cell(row, col)} has been tried, and <code>longest</code> is ${f.longest}${f.longest === 1 ? ': no neighbour is larger, so the path is this cell alone' : ''}. Remember it and return it.</p><div class="calc">memo[${row}][${col}] = <b>${f.longest}</b></div>${note}`
          + (outer ? `<p>This call was started by the main loop, which keeps the largest answer seen.</p><div class="calc">best = max(${before}, ${f.longest}) = <b>${best}</b></div>` : ''),
      });
      stack.pop();
      return f.longest;
    }

    for (let row = 0; row < m; row++) {
      for (let col = 0; col < n; col++) {
        if (memo[row][col]) {
          const k = memo[row][col], before = best;
          best = Math.max(best, k);
          const note = saidOuterHit ? '' : `<p>This cell was already solved while an earlier cell was being explored, so the main loop gets its answer for free.</p>`;
          saidOuterHit = true;
          r.step({
            routine: repeat('outer-hit', 2) && best === before, recap: `main loop read memo[${row}][${col}] = ${k}: best stays ${best}`,
            phase: 0, lines: [7, 8, 9, 16], views: views({ [row + ',' + col]: 'read' }, ['best']), answer: ans(),
            html: `<p>The main loop reaches ${cell(row, col)}. <code>memo[${row}][${col}]</code> already holds ${k}, so <code>dfs</code> returns it ${L('on its first line', 'right at its start')}.</p><div class="calc">best = max(${before}, ${k}) = <b>${best}</b></div>${note}`,
          });
          continue;
        }
        stack.push({ r: row, c: col, longest: 1 });
        const note = saidDirs ? '' : `<p><code>DIRS</code> lists the four moves up, down, left and right as ${L('a change of row and a change of column', 'pairs: a change of row and a change of column')}. <code>${L('for (int[] d : DIRS)', 'for d in DIRS')}</code> means "do this once for each of the four moves", and a move that leaves the matrix is skipped.</p>`;
        saidDirs = true;
        r.step({
          phase: 0, lines: [7, 8, 9, 15, 16, 17], views: views({}, ['r', 'c', 'longest']), answer: ans(),
          html: `<p>The main loop reaches ${cell(row, col)}. <code>memo[${row}][${col}]</code> is empty, so <code>dfs${at(row, col)}</code> has to explore. It starts with <code>longest = 1</code>: the cell on its own is a path of 1 cell.</p><p>Its neighbours inside the matrix: ${neighbours(row, col) || 'none'}.</p>${note}`,
        });
        dfs(row, col);
      }
    }

    /* Rebuild one longest path from the memo: start where memo equals best, keep stepping to a larger
       neighbour whose memo is exactly one less. */
    const path = [];
    outer: for (let row = 0; row < m; row++) for (let col = 0; col < n; col++) if (memo[row][col] === best) { path.push([row, col]); break outer; }
    for (;;) {
      const [row, col] = path[path.length - 1];
      const next = DIRS.map(([, dr, dc]) => [row + dr, col + dc])
        .find(([a, b]) => inside(a, b) && matrix[a][b] > matrix[row][col] && memo[a][b] === memo[row][col] - 1);
      if (!next) break;
      path.push(next);
    }
    const green = Object.fromEntries(path.map(([a, b]) => [a + ',' + b, 'match']));
    r.step({
      phase: 1, lines: [12], views: views(green, ['best']), done: true,
      answer: { label: 'Longest increasing path', text: best },
      html: `<p><span class="eq">The longest increasing path has ${best} cell${best > 1 ? 's' : ''}.</span> ${best > 1 ? 'One such path is shown in green' : 'No cell has a larger neighbour, so any single cell is a longest path; one is shown in green'}:</p><div class="calc">${path.map(([a, b]) => matrix[a][b]).join(' → ')}</div>`
        + `<p>This is correct because every cell was tried as a starting point, and each memo value is 1 plus the best value among its larger neighbours, so <code>best</code> is the largest of all of them.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'longest-increasing-path',
    category: '2-D DP',
    title: 'Longest Increasing Path in a Matrix',
    subtitle: 'Search from every cell, remember each answer in a memo grid',
    goal: 'Find the longest path through a grid of numbers that moves up, down, left or right and always steps onto a larger number.',
    complexity: 'O(m × n) time · O(m × n) space',
    idea: 'From a cell you may step up, down, left or right onto a strictly larger number. Exploring every path from every cell repeats the same work again and again, because many paths run through the same cells. The longest path that starts at a cell never changes, so work it out once, store it in a <b>memo</b> grid, and read it from there every other time.',
    insight: `<span class="k">memo[r][c] = longest increasing path that starts at (r, c)</span>
memo[r][c] = 1 + the largest memo among larger neighbours
memo[r][c] = 1          <span class="k">← no larger neighbour</span>
<span class="k">values only go up, so a search never loops back</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int[][] DIRS = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};',
        'static int[][] memo;',
        '',
        'static int longestIncreasingPath(int[][] matrix) {',
        '    memo = new int[matrix.length][matrix[0].length];',
        '    int best = 0;',
        '    for (int r = 0; r < matrix.length; r++) {',
        '        for (int c = 0; c < matrix[0].length; c++) {',
        '            best = Math.max(best, dfs(matrix, r, c));',
        '        }',
        '    }',
        '    return best;',
        '}',
        '',
        'static int dfs(int[][] matrix, int r, int c) {',
        '    if (memo[r][c] != 0) return memo[r][c];',
        '    int longest = 1;',
        '    for (int[] d : DIRS) {',
        '        int nr = r + d[0], nc = c + d[1];',
        '        if (nr < 0 || nr >= matrix.length) continue;',
        '        if (nc < 0 || nc >= matrix[0].length) continue;',
        '        if (matrix[nr][nc] <= matrix[r][c]) continue;',
        '        int next = dfs(matrix, nr, nc);',
        '        longest = Math.max(longest, 1 + next);',
        '    }',
        '    memo[r][c] = longest;',
        '    return longest;',
        '}',
      ],
    },
    presets: [
      { label: 'classic (3 × 3)', values: { matrix: [[9, 9, 4], [6, 6, 8], [2, 1, 1]] } },
      { label: 'spiral (3 × 3)', values: { matrix: [[3, 4, 5], [3, 2, 6], [2, 2, 1]] } },
      { label: 'snake (3 × 4)', values: { matrix: [[1, 2, 3, 4], [8, 7, 6, 5], [9, 10, 11, 12]] } },
      { label: 'all equal', values: { matrix: [[7, 7], [7, 7]] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the cell whose search is running' },
      { tone: 'read', label: 'looked at: a larger neighbour whose answer is being used' },
      { tone: 'match', label: 'accepted: one longest increasing path' },
      { tone: 'bad', label: 'rejected: a neighbour that is not larger' },
      { tone: 'path', label: 'remembered: a paused search, waiting for another cell\'s answer' },
      { label: 'empty memo cell = not known yet' },
    ],
    answerHint: 'The largest memo value, once every cell is known',
    openAt: 17,
    build,
  });
})();
