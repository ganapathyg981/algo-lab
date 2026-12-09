/* N-Queens II: count every solution by backtracking, one queen per row, with column and diagonal sets. */
(function () {
  const { recorder, both } = AlgoLab;

  const CODE = [
    'static boolean[] cols, diag, anti;',
    '',
    'static int totalNQueens(int n) {',
    '    cols = new boolean[n];',
    '    diag = new boolean[2 * n];',
    '    anti = new boolean[2 * n];',
    '    return count(0, n);',
    '}',
    '',
    'static int count(int row, int n) {',
    '    if (row == n) return 1;',
    '    int found = 0;',
    '    for (int col = 0; col < n; col++) {',
    '        int d = row - col + n, a = row + col;',
    '        if (cols[col] || diag[d] || anti[a]) continue;',
    '        cols[col] = diag[d] = anti[a] = true;  // choose',
    '        found += count(row + 1, n);            // explore',
    '        cols[col] = diag[d] = anti[a] = false; // undo',
    '    }',
    '    return found;',
    '}',
  ];
  const L = s => CODE.findIndex(l => l.includes(s)) + 1;
  const LN = {
    setup: [3, 4, 5, 6, 7], start: L('return count(0, n)'), base: L('if (row == n)'), found0: L('int found = 0'), loop: L('for (int col'),
    da: L('int d ='), test: L('continue;'), choose: L('// choose'), explore: L('// explore'), undo: L('// undo'), ret: L('    return found;'),
  };

  function build({ n }, pick) {
    if (n < 1 || n > 5) throw new Error('n must be between 1 and 5.');
    const r = recorder(['Backtrack and count']);
    const queens = Array(n).fill(null);             /* queens[row] = column, null if the row is empty */
    const tried = Array.from({ length: n + 1 }, () => []);   /* { col, why } for each column already tried in each open row */
    const labels = Array.from({ length: n }, (_, i) => String(i));
    const at = (row, col) => `(${row}, ${col})`;
    const sols = [];                                /* each solution as its list of columns by row */
    const pl = k => `${k} solution${k === 1 ? '' : 's'}`;

    const views = (row, col, extra, hot) => {
      const cells = queens.map(qc => labels.map((_, c) => (qc === c ? '♛' : '')));
      const marks = {};
      queens.forEach((qc, qr) => { if (qc != null) marks[qr + ',' + qc] = 'match'; });
      tried.slice(0, n).forEach((cs, tr) => cs.forEach(t => { if (queens[tr] !== t.col) marks[tr + ',' + t.col] = 'done'; }));
      const used = queens.filter(c => c != null).sort((x, y) => x - y);
      return [
        { type: 'grid', label: `board (${n} × ${n})`, cells, marks: { ...marks, ...extra }, rowLabels: labels, colLabels: labels },
        { type: 'vars', items: { row: row ?? '–', col: col ?? '–', 'used columns': '{' + used.join(', ') + '}', 'solutions found': sols.length }, hot: hot || [] },
        { type: 'vars', items: [['last solution (column of each row)', sols.length ? '[' + sols[sols.length - 1].join(', ') + ']' : 'none yet']] },
      ];
    };
    const between = (hit, row, col) => {
      const m = {}, dc = Math.sign(col - hit.qc);
      for (let rr = hit.qr + 1, cc = hit.qc + dc; rr < row; rr++, cc += dc) m[rr + ',' + cc] = 'read';
      return m;
    };
    const ans = () => ({ label: 'Solutions so far', text: sols.length });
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
      lines: LN.setup, views: views(null, null), answer: ans(),
      html: `<p>Goal: count <b>every</b> way to put ${n} queen${n > 1 ? 's' : ''} on a ${n} × ${n} board so that no two attack each other, which means no two share a row, a column or a diagonal. Only the number of ways is wanted, not the boards.</p><p>Plan: <b>backtracking</b>, three moves repeated: <b>choose</b> a safe column for the queen of this row, <b>explore</b> the rows below, then <b>undo</b> the queen and choose the next column. Unlike a search for one solution, this never stops at the first full board: it counts it, undoes, and carries on. Trying every way to drop ${n} queens on ${n * n} cells would be far slower.</p>`,
    });
    r.step({
      lines: LN.setup, views: views(null, null), answer: ans(),
      html: `<p>Reading the picture: the <b>board</b> shows the queens placed so far, with row numbers on the left and column numbers on top; grey cells are columns already tried in a row. The chips show <b>row</b>, the row being filled, <b>col</b>, the column being tried, <b>used columns</b>, and <b>solutions found</b>, the running count, with the last full board listed below. The code remembers taken columns and diagonals in three ${pick('true/false arrays', 'lists of <code>True</code> / <code>False</code> values')}, <code>cols</code>, <code>diag</code> and <code>anti</code>; in the code each call adds up its own <code>found</code> and returns it.</p>`,
    });

    /* Pacing. Placements and undos are always shown for n up to 4. A rejection is routine once its kind (column,
       diagonal) has been shown in full twice, except the first rejection of every visit to a row.
       n = 5 has 53 placements, 53 undos and 10 solutions, far past the 45-step limit, so there the whole first
       branch (queen at (0, 0)) is shown under the rules above, and in the four later branches only the row-0
       placement, every solution and the row-0 undo are shown; the placements and undos between them are routine
       with a recap that names the cell. */
    const shown = {};
    const repeat = (kind, keep = 2) => (shown[kind] = (shown[kind] || 0) + 1) > keep;
    let firstPlace = true, plusN = false, saidCount = false, saidKeep = false, quiet = false, saidQuiet = false;
    const list = xs => (xs.length > 1 ? xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1] : String(xs[0]));
    const reasons = row => {
      const of = why => tried[row].filter(t => t.why === why).map(t => t.col);
      const c = of('column'), d = of('diagonal'), u = of('undone'), parts = [];
      if (c.length) parts.push(`column${c.length > 1 ? 's' : ''} ${list(c)} ${c.length > 1 ? 'are' : 'is'} taken`);
      if (d.length) parts.push(`column${d.length > 1 ? 's' : ''} ${list(d)} ${d.length > 1 ? 'are' : 'is'} on a used diagonal`);
      if (u.length) parts.push(`the queen${u.length > 1 ? 's' : ''} tried in column${u.length > 1 ? 's' : ''} ${list(u)} led to a dead end`);
      return list(parts);
    };

    function count(row) {
      let found = 0, seen = false;
      let skippedCols = [];                         /* quiet mode: columns rejected since the last recorded step of this row */
      /* a row with no safe column at all keeps its first rejection on screen, so it is never tried entirely off-screen */
      const hopeless = n < 5 && labels.every((_, c) => attacker(row, c));
      for (let col = 0; col < n; col++) {
        const key = row + ',' + col, hit = attacker(row, col);
        let subFound = 0, subWhy = '';
        if (hit && quiet) { skippedCols.push(col); tried[row].push({ col, why: hit.how }); continue; }
        if (hit) {
          const routine = repeat(hit.how) && !(hopeless && !seen);
          seen = true;
          let note = '';
          if (hit.how === 'diagonal' && !plusN) { plusN = true; note = `<p>The code keeps the ↘ diagonal at index <code>row - col + n</code>; the <code>+ n</code> keeps the ${pick('array index from going negative', 'list index from going negative. A negative index would not fail in Python: it would count from the end of the list and read the wrong slot')}.</p>`; }
          r.step({
            routine, recap: hit.how === 'column' ? 'a cell in a column already used' : 'a cell on a diagonal already used', lines: [LN.loop, LN.da, LN.test],
            views: views(row, col, { ...between(hit, row, col), [key]: 'bad', [hit.qr + ',' + hit.qc]: 'read' }, ['col']), answer: ans(),
            html: `<p>Row ${row}: try cell ${at(row, col)}. <span class="no">Rejected.</span> Cell ${at(row, col)} is ${hit.how === 'column' ? 'in' : 'on'} the <b>same ${hit.how}</b> as the queen in row ${hit.qr}, at ${at(hit.qr, hit.qc)}, so that queen attacks it.${row - hit.qr > 1 ? ' The tinted cells show the line between them.' : ' The two cells touch.'}</p><div class="calc">${hit.line}</div>${note}<p>${col + 1 < n ? 'Skip it and try the next column.' : `Skip it. Column ${col} was the last one in row ${row}.`}</p>`,
          });
          tried[row].push({ col, why: hit.how });
          continue;
        }
        queens[row] = col;
        const lastRow = row === n - 1;
        const folded = skippedCols.length ? `column${skippedCols.length > 1 ? 's' : ''} ${list(skippedCols)} ${skippedCols.length > 1 ? 'are' : 'is'} attacked by the queens above, so ${skippedCols.length > 1 ? 'they are' : 'it is'} skipped. ` : '';
        skippedCols = [];
        const quietNote = quiet && row === 0 && !saidQuiet ? `<p>The rows below work exactly as they did under ${at(0, 0)}. From here on, rejected cells are no longer shown one by one: each step names the columns it skipped.</p>` : '';
        if (quietNote) saidQuiet = true;
        const tryIt = `Row ${row}: ${folded}${folded ? 'Try' : 'try'} cell ${at(row, col)}.`;
        const safe = row === 0 ? `The board is empty, so nothing can attack ${at(row, col)}.` : `No earlier queen shares column ${col} or a diagonal with ${at(row, col)}.`;
        if (lastRow) {
          sols.push(queens.slice());
          found += 1;
          const first = !saidCount;
          saidCount = true;
          r.step({
            lines: [LN.loop, LN.da, LN.test, LN.choose, LN.explore, LN.base], views: views(row, col, {}, ['solutions found']), answer: ans(),
            html: `<p>${tryIt} <span class="eq">Safe.</span> ${safe} <b>Choose</b> it: place the queen.</p><p><b>Explore</b>: the call for row ${n} finds <code>row == n</code>, so every row has a queen. ${first ? `This stopping test is called the base case. It returns 1, meaning "one full board found".` : 'It returns 1.'}</p><div class="calc">solutions found = ${sols.length - 1} + 1 = <b>${sols.length}</b>, columns by row = [${queens.join(', ')}]</div>`,
          });
        } else {
          const recurse = firstPlace ? `<b>Explore</b>: recurse into row ${row + 1}. The ${pick('method', 'function')} calls itself for the next row and comes back here when that row has tried all its columns.` : `<b>Explore</b>: recurse into row ${row + 1}.`;
          firstPlace = false;
          r.step({
            routine: quiet && row > 0, recap: `queen placed at ${at(row, col)}`,
            lines: [LN.loop, LN.da, LN.test, LN.choose, LN.explore], views: views(row, col, {}, ['used columns']), answer: ans(),
            html: `<p>${tryIt} <span class="eq">Safe.</span> ${safe} <b>Choose</b> it: place a queen here and mark its column and both diagonals as used.</p><p>${recurse}</p>${quietNote}`,
          });
          subFound = count(row + 1);
          found += subFound;
          subWhy = subFound ? '' : reasons(row + 1);
        }
        queens[row] = null;
        tried[row + 1] = [];
        const next = col + 1 < n ? `Row ${row} continues with column ${col + 1}.` : `Column ${col} was the last one in row ${row}.`;
        let html;
        if (lastRow) {
          const keep = saidKeep ? `The count stays at ${sols.length}.` : `A search for one solution would stop here. Counting must go on, because other boards may exist. The count stays at ${sols.length}; only the board is put back.`;
          saidKeep = true;
          html = `<p><b>Undo.</b> Remove the queen at ${at(row, col)} and free column ${col} and its two diagonals. ${keep}</p><p>${next}</p>`;
        } else if (subFound) {
          html = `<p>Row ${row + 1} has now tried every column below the queen at ${at(row, col)}, and <span class="eq">${pl(subFound)}</span> came out of it${row === 0 ? `, which brings the count to ${sols.length}` : ''}.</p><p><b>Undo.</b> Remove the queen at ${at(row, col)} and free column ${col} and its two diagonals, so row ${row} can try other columns.</p><p>${next}</p>`;
        } else {
          html = `<p><span class="no">Dead end.</span> Row ${row + 1} has no column that works: ${subWhy}. Nothing is added to the count.</p><p><b>Undo.</b> The queen at ${at(row, col)} made that happen, so remove it and free column ${col} and its two diagonals.</p><p>${next}</p>`;
        }
        r.step({
          routine: quiet && row > 0, recap: `queen removed from ${at(row, col)}`,
          lines: [LN.explore, LN.undo], views: views(row, col, { [key]: 'bad' }, ['used columns']), answer: ans(),
          html,
        });
        tried[row].push({ col, why: 'undone' });
        seen = false;
        if (row === 0 && n === 5) quiet = true;
      }
      return found;
    }
    const total = count(0);

    r.step({
      lines: [LN.ret, LN.start], views: views(null, null, {}, ['solutions found']), done: true, answer: { label: 'Solutions', text: total },
      html: `<p>Row 0 has tried every column, so the search is over. <span class="${total ? 'eq' : 'no'}">There ${total === 1 ? 'is 1 way' : `are ${total} ways`} to place ${n} queen${n > 1 ? 's' : ''}.</span> The count is right because every safe choice in every row was explored exactly once, each full board was counted when its last row was filled, and unsafe cells cannot be part of any solution.</p>${sols.length ? `<div class="calc">${sols.map(s => '[' + s.join(', ') + ']').join(' ')}</div>` : ''}`,
    });
    return r.finish();
  }

  const idea = arr => `Count the ways to place n queens on an n × n board so that none attacks another. Trying every way to drop n queens on n² cells is hopeless. Put one queen in each row, test each column in O(1) with three true/false ${arr}, and after every choice, whether it led to a full board or a dead end, remove the queen and try the next column. Each full board adds 1 to the count.`;

  AlgoLab.register({
    id: 'n-queens-ii',
    category: 'Backtracking',
    title: 'N Queens II',
    subtitle: 'Count every solution: place, explore, undo, keep counting',
    goal: 'Count how many ways n queens can stand on an n by n chessboard so that no queen can attack another.',
    complexity: 'O(n!) time · O(n) space',
    idea: both(idea('arrays'), idea('lists')),
    insight: `<span class="k">two cells share a ↘ diagonal when row - col is equal</span>
<span class="k">two cells share a ↙ diagonal when row + col is equal</span>
row == n  <span class="k">→ a full board: return 1</span>
<span class="k">place → found += count(row + 1) → always remove, then next column</span>`,
    code: { lang: 'Java', lines: CODE },
    inputs: [
      { id: 'n', label: 'n (1 to 5)', type: 'int', lo: 1, hi: 5, value: 4 },
    ],
    presets: [
      { label: 'n = 4 (2 solutions)', values: { n: 4 } },
      { label: 'n = 5 (10 solutions)', values: { n: 5 } },
      { label: 'n = 3 (none)', values: { n: 3 } },
      { label: 'n = 1', values: { n: 1 } },
    ],
    legend: [
      { tone: 'read', label: 'comparing: the attacking queen and its line of attack' },
      { tone: 'match', label: 'accepted: a queen placed safely' },
      { tone: 'bad', label: 'rejected: cell attacked by a queen above, or a queen removed on undo' },
      { tone: 'done', label: 'finished: column already tried in this row' },
    ],
    answerHint: 'The count grows each time the last row gets a queen',
    openAt: 10,
    build,
  });
})();
