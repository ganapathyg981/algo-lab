/* N-Queens: first solution by backtracking, one queen per row, with column and diagonal sets. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ n }, pick) {
    if (n < 4 || n > 5) throw new Error('n must be 4 or 5.');
    const r = recorder(['Backtrack']);
    const queens = Array(n).fill(null);             /* queens[row] = column, null if the row is empty */
    const tried = Array.from({ length: n }, () => []);   /* { col, why } for each column already tried in each open row */
    const labels = Array.from({ length: n }, (_, i) => String(i));
    const at = (row, col) => `(${row}, ${col})`;

    const views = (row, col, extra, hot) => {
      const cells = queens.map(qc => labels.map((_, c) => (qc === c ? '♛' : '')));
      const marks = {};
      queens.forEach((qc, qr) => { if (qc != null) marks[qr + ',' + qc] = 'match'; });
      tried.forEach((cs, tr) => cs.forEach(t => { marks[tr + ',' + t.col] = 'done'; }));
      const used = queens.filter(c => c != null).sort((x, y) => x - y);
      return [
        { type: 'grid', label: `board (${n} × ${n})`, cells, marks: { ...marks, ...extra }, rowLabels: labels, colLabels: labels },
        { type: 'vars', items: { row: row ?? '–', col: col ?? '–', 'used columns': '{' + used.join(', ') + '}' }, hot: hot || [] },
      ];
    };
    /* Cells strictly between the attacking queen and the tried cell, along the shared column or diagonal. */
    const between = (hit, row, col) => {
      const m = {}, dc = Math.sign(col - hit.qc);
      for (let rr = hit.qr + 1, cc = hit.qc + dc; rr < row; rr++, cc += dc) m[rr + ',' + cc] = 'read';
      return m;
    };
    const ans = () => ({ label: 'Queen column per row', slots: queens.slice() });

    /* Which earlier queen attacks (row, col), and how. Column is checked first, like the code. */
    const attacker = (row, col) => {
      for (let qr = 0; qr < row; qr++) if (queens[qr] === col) return { qr, qc: col, how: 'column', line: `same column ${col}` };
      for (let qr = 0; qr < row; qr++) {
        const qc = queens[qr];
        if (qr - qc === row - col) return { qr, qc, how: 'diagonal', line: `same ↘ diagonal: row - col = ${row - col} for both` };
        if (qr + qc === row + col) return { qr, qc, how: 'diagonal', line: `same ↙ diagonal: row + col = ${row + col} for both` };
      }
      return null;
    };

    r.step({
      lines: [3, 4, 5, 6, 7, 8], views: views(null, null), answer: ans(),
      html: `<p>Goal: put ${n} queens on a ${n} × ${n} board so that no two attack each other, which means no two share a row, a column or a diagonal.</p><p>Plan: place one queen per row, so rows never clash, going row by row and putting each queen in the first safe column. If a row has no safe column, go back up and move the queen above, which is called backtracking.</p>`,
    });
    r.step({
      lines: [3, 4, 5, 6, 7, 8], views: views(null, null), answer: ans(),
      html: `<p>Reading the picture: the <b>board</b> shows the queens placed so far, with row numbers on the left and column numbers on top. The chips show <b>row</b>, the row being filled, <b>col</b>, the column being tried, and <b>used columns</b>, the columns that already hold a queen. The code remembers taken columns and diagonals in three ${pick('true/false arrays', 'lists of <code>True</code> / <code>False</code> values')}, <code>cols</code>, <code>diag</code> and <code>anti</code>. The chips list only the columns; the diagonals you can read off the board.</p>`,
    });

    /* Pacing: a placement or an undo is never routine. A rejection is routine once its kind (column, diagonal) has
       been shown in full twice, except the first rejection of every visit to a row (on entering it, and again after
       an undo in it), so no row is ever tried entirely off-screen. */
    const shown = {};
    const repeat = (kind, keep = 2) => (shown[kind] = (shown[kind] || 0) + 1) > keep;
    let firstPlace = true, plusN = false;
    const list = xs => (xs.length > 1 ? xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1] : String(xs[0]));
    /* Why every column of a row failed, in the words of the rejection recaps. */
    const reasons = row => {
      const of = why => tried[row].filter(t => t.why === why).map(t => t.col);
      const c = of('column'), d = of('diagonal'), u = of('undone'), parts = [];
      if (c.length) parts.push(`column${c.length > 1 ? 's' : ''} ${list(c)} ${c.length > 1 ? 'are' : 'is'} taken`);
      if (d.length) parts.push(`column${d.length > 1 ? 's' : ''} ${list(d)} ${d.length > 1 ? 'are' : 'is'} on a used diagonal`);
      if (u.length) parts.push(`the queen${u.length > 1 ? 's' : ''} tried in column${u.length > 1 ? 's' : ''} ${list(u)} led to a dead end`);
      return list(parts);
    };

    function place(row) {
      if (row === n) {
        r.step({
          lines: [12], views: views(row, null, {}, ['row']), done: true,
          answer: { label: 'Queen columns', slots: queens.slice() },
          html: `<p><span class="eq">row = ${n}, so every row has a queen.</span> No two queens attack each other because each one passed the column and diagonal tests when it was placed.</p><div class="calc">columns by row = [${queens.join(', ')}]</div>`,
        });
        return true;
      }
      let seen = false;                             /* a rejection has been shown in this visit to the row */
      for (let col = 0; col < n; col++) {
        const key = row + ',' + col, hit = attacker(row, col);
        if (hit) {
          const routine = repeat(hit.how) && seen;
          seen = true;
          let note = '';
          if (hit.how === 'diagonal' && !plusN) { plusN = true; note = `<p>The code keeps the ↘ diagonal at index <code>row - col + n</code>; the <code>+ n</code> keeps the ${pick('array index from going negative', 'list index from going negative. A negative index would not fail in Python: it would count from the end of the list and read the wrong slot')}.</p>`; }
          r.step({
            routine, recap: hit.how === 'column' ? 'a cell in a column already used' : 'a cell on a diagonal already used', lines: [13, 14, 15], views: views(row, col, { ...between(hit, row, col), [key]: 'bad', [hit.qr + ',' + hit.qc]: 'read' }, ['col']), answer: ans(),
            html: `<p>Row ${row}: try cell ${at(row, col)}. <span class="no">Rejected.</span> Cell ${at(row, col)} is ${hit.how === 'column' ? 'in' : 'on'} the <b>same ${hit.how}</b> as the queen in row ${hit.qr}, at ${at(hit.qr, hit.qc)}, so that queen attacks it.${row - hit.qr > 1 ? ' The tinted cells show the line between them.' : ' The two cells touch.'}</p><div class="calc">${hit.line}</div>${note}<p>${col + 1 < n ? 'Skip it and try the next column.' : `Skip it. Column ${col} was the last one in row ${row}.`}</p>`,
          });
          tried[row].push({ col, why: hit.how });
          continue;
        }
        queens[row] = col;
        const recurse = firstPlace ? `Recurse into row ${row + 1}: the ${pick('method', 'function')} calls itself for the next row and comes back here if that row fails.` : `Recurse into row ${row + 1}.`;
        firstPlace = false;
        r.step({
          lines: [13, 14, 15, 16, 17, 18], views: views(row, col, {}, ['used columns']), answer: ans(),
          html: `<p>Row ${row}: try cell ${at(row, col)}. <span class="eq">Safe.</span> No earlier queen shares column ${col} or a diagonal with ${at(row, col)}. Place a queen here and mark its column and both diagonals as used.</p><p>${row + 1 < n ? recurse : 'That was the last row, so recurse once more to confirm.'}</p>`,
        });
        if (place(row + 1)) return true;
        queens[row] = null;
        const why = reasons(row + 1);
        tried[row + 1] = [];
        r.step({
          lines: [18, 19], views: views(row, col, { [key]: 'bad' }, ['used columns']), answer: ans(),
          html: `<p><span class="no">Dead end.</span> Row ${row + 1} has no safe column: ${why}. </p><p><span class="no">Undo.</span> The queen at ${at(row, col)} made that happen, so remove it and free column ${col} and its two diagonals.</p><p>${col + 1 < n ? `Row ${row} continues with column ${col + 1}.` : `Column ${col} was the last one in row ${row}.`}</p>`,
        });
        tried[row].push({ col, why: 'undone' });
        seen = false;
      }
      return false;
    }
    place(0);
    return r.finish();
  }

  const insight = no => `<span class="k">two cells share a ↘ diagonal when row - col is equal</span>
<span class="k">two cells share a ↙ diagonal when row + col is equal</span>
safe when cols[col], diag[row - col + n]
and anti[row + col] are all ${no}
<span class="k">place → recurse → if it fails, remove and try the next column</span>`;

  AlgoLab.register({
    id: 'n-queens',
    category: 'Backtracking',
    title: 'N-Queens',
    subtitle: 'One queen per row, undo when a row has no safe column',
    goal: 'Place n queens on an n by n chessboard so that no queen can attack another.',
    complexity: 'O(n!) time · O(n) space',
    idea: 'Place n queens on an n × n board so that none attacks another. Trying every way to drop n queens on n² cells is hopeless. Put one queen in each row instead, test each column in O(1) with three sets, and the moment a row has no safe column, undo the last queen and try its next column.',
    insight: both(insight('false'), insight('False')),
    code: {
      lang: 'Java',
      lines: [
        'static int[] queens;',
        'static boolean[] cols, diag, anti;',
        'static int[] solveNQueens(int n) {',
        '    queens = new int[n];',
        '    cols = new boolean[n];',
        '    diag = new boolean[2 * n];',
        '    anti = new boolean[2 * n];',
        '    return place(0, n) ? queens : new int[0];',
        '}',
        '',
        'static boolean place(int row, int n) {',
        '    if (row == n) return true;',
        '    for (int col = 0; col < n; col++) {',
        '        int d = row - col + n, a = row + col;',
        '        if (cols[col] || diag[d] || anti[a]) continue;',
        '        queens[row] = col;',
        '        cols[col] = diag[d] = anti[a] = true;',
        '        if (place(row + 1, n)) return true;',
        '        cols[col] = diag[d] = anti[a] = false;',
        '    }',
        '    return false;',
        '}',
      ],
    },
    inputs: [
      { id: 'n', label: 'n (4 or 5)', type: 'int', lo: 4, hi: 5, value: 5 },
    ],
    presets: [
      { label: 'n = 4 (backtracks)', values: { n: 4 } },
      { label: 'n = 5 (no undo)', values: { n: 5 } },
    ],
    legend: [
      { tone: 'read', label: 'comparing: the attacking queen and its line of attack' },
      { tone: 'match', label: 'accepted: a queen placed safely' },
      { tone: 'bad', label: 'rejected: cell attacked by a queen above, or a queen removed on undo' },
      { tone: 'done', label: 'finished: column already tried in this row' },
    ],
    answerHint: 'One column per row, filled as queens are placed',
    openAt: 8,
    build,
  });
})();
