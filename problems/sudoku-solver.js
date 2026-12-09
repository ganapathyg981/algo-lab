/* Sudoku Solver: fill the first empty cell with the first digit that fits, recurse, undo on a dead end.
   The code shown is the real 9 x 9 solver; the picture runs the same logic on a 4 x 4 board with 2 x 2 boxes. */
(function () {
  const { recorder, both } = AlgoLab;

  const CODE = [
    'static boolean solve(char[][] b) {',
    '    for (int r = 0; r < 9; r++) {',
    '        for (int c = 0; c < 9; c++) {',
    '            if (b[r][c] != \'.\') continue;  // already filled',
    '            for (char d = \'1\'; d <= \'9\'; d++) {',
    '                if (!valid(b, r, c, d)) continue;',
    '                b[r][c] = d;  // place',
    '                if (solve(b)) return true;  // explore',
    '                b[r][c] = \'.\';  // undo',
    '            }',
    '            return false;  // no digit fits',
    '        }',
    '    }',
    '    return true;  // no empty cell left',
    '}',
    '',
    'static boolean valid(char[][] b, int r, int c, char d) {',
    '    for (int i = 0; i < 9; i++) {',
    '        if (b[r][i] == d) return false;  // same row',
    '        if (b[i][c] == d) return false;  // same column',
    '        int br = 3 * (r / 3) + i / 3;',
    '        int bc = 3 * (c / 3) + i % 3;',
    '        if (b[br][bc] == d) return false;  // same 3×3 box',
    '    }',
    '    return true;',
    '}',
  ];
  const ln = s => CODE.findIndex(l => l.includes(s)) + 1;
  const N = 4, B = 2;
  const IDX = ['0', '1', '2', '3'];
  const BOXMAP = [['A', 'A', 'B', 'B'], ['A', 'A', 'B', 'B'], ['C', 'C', 'D', 'D'], ['C', 'C', 'D', 'D']];
  const at = (r, c) => `(${r}, ${c})`;
  const list = xs => (xs.length > 1 ? xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1] : String(xs[0]));

  function build({ board }, L) {
    if (!Array.isArray(board) || board.length !== N || board.some(row => !/^[1-4.]{4}$/.test(row))) throw new Error('The board must be 4 rows of 4 characters, each 1 to 4 or a dot.');
    const b = board.map(row => row.split(''));
    const given = b.map(row => row.map(ch => ch !== '.'));
    const empties = b.flat().filter(ch => ch === '.').length;
    const r = recorder(['Backtrack']);
    const tried = {};                                 /* "r,c" -> [{ d, why }] for the digits already tried in an open cell */
    const key = (row, col) => row + ',' + col;

    /* o: r, c, d (null hides), extra board marks, cellText (shown in the current cell), dTone, hot */
    const views = (o = {}) => {
      const marks = {};
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (b[i][j] !== '.') marks[key(i, j)] = given[i][j] ? 'done' : 'match';
      Object.assign(marks, o.extra || {});
      const cells = b.map(row => row.map(ch => (ch === '.' ? '·' : ch)));
      if (o.cellText != null) cells[o.r][o.c] = o.cellText;
      const dMarks = {};
      if (o.r != null) (tried[key(o.r, o.c)] || []).forEach(t => { dMarks[t.d - 1] = 'done'; });
      if (o.d != null && o.dTone) dMarks[o.d - 1] = o.dTone;
      return [
        { type: 'grid', label: 'board (4 × 4, digits 1 to 4)', cells, marks, rowLabels: IDX, colLabels: IDX },
        { type: 'grid', label: 'the four 2 × 2 boxes: cells with the same letter share a box', cells: BOXMAP, marks: o.extra || {}, rowLabels: IDX, colLabels: IDX },
        { type: 'array', label: 'digits to try in the current cell (grey = already tried here)', items: [1, 2, 3, 4], marks: dMarks, pointers: { d: o.d == null ? null : o.d - 1 }, showIndex: false },
        { type: 'vars', items: { r: o.r ?? '–', c: o.c ?? '–', d: o.d ?? '–', 'empty cells': b.flat().filter(ch => ch === '.').length }, hot: o.hot || [] },
      ];
    };
    const rows = () => b.map(row => row.join('')).join(' / ');
    const ans = () => ({ label: 'Board so far', text: rows().replace(/\./g, '·') });

    r.step({
      lines: [1], views: views(), answer: ans(),
      html: `<p><b>Goal:</b> fill the ${empties} empty cell${empties === 1 ? '' : 's'} so that every row, every column and every box contains each digit exactly once.</p>`
        + `<p><b>Important:</b> the code on the left is the real solver for a 9 × 9 sudoku (digits 1 to 9, 3 × 3 boxes). A 9 × 9 run has far too many steps to watch, so the picture runs exactly the same logic on a <b>4 × 4 sudoku</b>: digits 1 to 4, and 2 × 2 boxes. Wherever the code says 9, read 4; wherever it says 3, read 2.</p>`
        + `<p><b>The plan:</b> trying every way to fill ${empties} cells means up to 4 × 4 × ... choices, ${Math.pow(4, empties).toLocaleString('en-US')} boards here and hopelessly many on 9 × 9. Instead: go to the first empty cell, write the first digit that breaks no rule, and move on. If some later cell has no digit left, come back, erase, and try the next digit. This place, explore, undo pattern is called backtracking.</p>`,
    });
    r.step({
      lines: [1], views: views(), answer: ans(),
      html: `<p><b>Reading the picture:</b> the <b>board</b> has row numbers on the left and column numbers on top, both counted from 0, so cell (1, 2) is row 1, column 2. Grey digits were given and never change; a dot is an empty cell. The second grid shows the <b>boxes</b>: the four cells marked A form one box, and so on. The row <b>1 2 3 4</b> shows the digits the loop tries in the current cell, with the pointer <code>d</code> on the current one. The chips show the cell being filled (<code>r</code>, <code>c</code>), the digit <code>d</code> and how many cells are still empty.</p>`,
    });

    /* Pacing: a placement or an undo is never routine. A rejection is routine once its kind (row, column, box) has
       been shown in full twice, except the first rejection of every visit to a cell (on reaching it, and again after
       an undo in it), so no cell is ever tried entirely off-screen. */
    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    let firstPlace = true, firstScan = true, firstUndo = true, firstBox = true, firstReject = true;

    /* The first cell that already holds d and sees (row, col), in the order the code checks. */
    const conflict = (row, col, d) => {
      const ch = String(d);
      for (let i = 0; i < N; i++) {
        if (b[row][i] === ch) return { kind: 'row', r: row, c: i };
        if (b[i][col] === ch) return { kind: 'column', r: i, c: col };
        const br = B * Math.floor(row / B) + Math.floor(i / B), bc = B * Math.floor(col / B) + (i % B);
        if (b[br][bc] === ch) return { kind: 'box', r: br, c: bc };
      }
      return null;
    };
    const reasons = k => {
      const t = tried[k] || [], parts = [];
      t.forEach(x => { parts.push(x.why === 'undone' ? `${x.d} led to a dead end` : `${x.d} is already in its ${x.why}`); });
      return parts.join(', ');
    };

    function solve() {
      let row = -1, col = -1;
      outer: for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (b[i][j] === '.') { row = i; col = j; break outer; }
      if (row < 0) return true;
      const k = key(row, col);
      tried[k] = [];
      let seen = false, fresh = true;
      for (let d = 1; d <= N; d++) {
        const scan = fresh
          ? (firstScan
            ? `<p>The two outer loops walk over the board row by row from the top-left and skip filled cells. The first empty cell is <b>${at(row, col)}</b>.</p>`
            : `<p>The scan from the top-left stops at the first empty cell, <b>${at(row, col)}</b>.</p>`)
          : '';
        const hit = conflict(row, col, d);
        if (hit) {
          const routine = repeat(hit.kind) && seen;
          seen = true;
          let note = '';
          if (hit.kind === 'box' && firstBox) {
            firstBox = false;
            note = `<p>The code finds the box from the cell: <code>${L('3 * (r / 3)', '3 * (r // 3)')}</code> is the top row of the box (${L('integer division drops the fraction', '<code>//</code> is integer division: it drops the fraction')}), and <code>${L('i / 3', 'i // 3')}</code>, <code>i % 3</code> walk through its cells. On this small board that is 2 × (${row} ${L('/', '//')} 2) = ${B * Math.floor(row / B)} and 2 × (${col} ${L('/', '//')} 2) = ${B * Math.floor(col / B)}: the box whose top-left corner is ${at(B * Math.floor(row / B), B * Math.floor(col / B))}, box ${BOXMAP[row][col]}.</p>`;
          }
          const where = hit.kind === 'box' ? `in the same box (box ${BOXMAP[row][col]})` : `in the same ${hit.kind}`;
          r.step({
            routine, recap: `${d} cannot go in ${at(row, col)}: already in its ${hit.kind}`,
            lines: [ln('for (char d'), ln('!valid(b, r, c, d)'), ln(hit.kind === 'row' ? 'same row' : hit.kind === 'column' ? 'same column' : 'same 3×3 box')],
            views: views({ r: row, c: col, d, cellText: String(d), dTone: 'bad', extra: { [k]: 'bad', [key(hit.r, hit.c)]: 'read' }, hot: ['d'] }), answer: ans(),
            html: scan + `<p>Cell ${at(row, col)}: try <b>${d}</b>. <span class="no">Rejected.</span> There is already a ${d} ${where}, at ${at(hit.r, hit.c)}.</p>`
              + (firstReject ? `<p><code>valid</code> looks along the row, down the column and through the box of the cell, and answers ${L('false', '<code>False</code>')} as soon as it meets the same digit. <code>continue</code> then jumps to the next digit.</p>` : '')
              + note + (d === N ? `<p>4 was the last digit, so no digit fits here.</p>` : ''),
          });
          firstReject = false;
          if (fresh) { firstScan = false; fresh = false; }
          tried[k].push({ d, why: hit.kind });
          continue;
        }
        b[row][col] = String(d);
        const left = b.flat().filter(ch => ch === '.').length;
        r.step({
          lines: [ln('for (char d'), ln('!valid(b, r, c, d)'), ln('// place'), ln('// explore')],
          views: views({ r: row, c: col, d, dTone: 'match', extra: { [k]: 'match' }, hot: ['d', 'empty cells'] }), answer: ans(),
          html: scan + `<p>Cell ${at(row, col)}: try <b>${d}</b>. <span class="eq">It fits:</span> no ${d} in row ${row}, in column ${col} or in box ${BOXMAP[row][col]}. Write it in.</p>`
            + (firstPlace
              ? `<p>This ${d} is a guess that only fits so far; a later cell may prove it wrong. To find out, <code>solve(b)</code> calls itself on the board as it is now. That is recursion: a ${L('method', 'function')} calling itself, and when the inner call finishes, the code comes back to this exact line. The inner call answers <code>${L('true', 'True')}</code> if it managed to fill everything else.</p>`
              : `<p>${left ? `Call <code>solve</code> again for the ${left} cell${left === 1 ? '' : 's'} still empty.` : 'No cell is empty any more; one more call to <code>solve</code> will confirm it.'}</p>`),
        });
        firstPlace = false;
        if (fresh) { firstScan = false; fresh = false; }
        tried[k].push({ d, why: 'placed' });
        if (solve()) return true;
        /* the next empty cell had no digit: find it again to say why */
        let fr = -1, fc = -1;
        outer2: for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (b[i][j] === '.') { fr = i; fc = j; break outer2; }
        const why = reasons(key(fr, fc));
        delete tried[key(fr, fc)];
        b[row][col] = '.';
        tried[k][tried[k].length - 1].why = 'undone';
        r.step({
          lines: [ln('// no digit fits'), ln('// explore'), ln('// undo')],
          views: views({ r: row, c: col, d, cellText: '·', dTone: 'bad', extra: { [k]: 'bad' }, hot: ['empty cells'] }), answer: ans(),
          html: `<p><span class="no">Dead end.</span> Cell ${at(fr, fc)} has no digit that fits: ${why}. Its call returns <code>${L('false', 'False')}</code>.</p>`
            + (firstUndo
              ? `<p><span class="no">Undo.</span> Back in the call for cell ${at(row, col)}: the ${d} written here is what made that happen, so erase it (<code>${L("b[r][c] = '.'", 'b[r][c] = "."')}</code>). The board is now exactly as it was before the guess, which is what lets the next digit be tried cleanly.</p>`
              : `<p><span class="no">Undo.</span> Erase the ${d} at ${at(row, col)}, so the board is as it was before that guess.</p>`)
            + `<p>${d < N ? `Cell ${at(row, col)} continues with digit ${d + 1}.` : `4 was the last digit for ${at(row, col)}, so this cell has no digit either.`}</p>`,
        });
        firstUndo = false;
        seen = false;
      }
      return false;
    }
    const solved = solve();

    if (solved) {
      r.step({
        lines: [ln('// no empty cell left'), ln('// explore')], views: views(), done: true,
        answer: { label: 'Solved board, row by row', text: rows() },
        html: `<p>The scan reaches the end of the board without finding an empty cell, so <code>solve</code> returns <code>${L('true', 'True')}</code>. Every call that was waiting sees that <code>${L('true', 'True')}</code> and returns it at once, so nothing is erased.</p><p><span class="eq">Solved: ${rows()}.</span> The board is correct because every digit was checked against its row, its column and its box at the moment it was written, and any digit that led to a dead end was taken back out.</p><p>The 9 × 9 code does exactly this, with 9 digits per cell and 3 × 3 boxes.</p>`,
      });
    } else {
      r.step({
        lines: [ln('// no digit fits')], views: views(), done: true,
        answer: { label: 'Result', text: 'no solution' },
        html: `<p><span class="no">Every digit in the first empty cell led to a dead end</span>, so this board has no solution and <code>solve</code> returns <code>${L('false', 'False')}</code>. That is certain because every digit that fits was tried in every cell.</p>`,
      });
    }
    return r.finish();
  }

  const insight = (div, next) => `d fits cell (r, c) when d is not in row r,
not in column c and not in the box of (r, c)
<span class="k">box top-left corner = (3 * (r ${div} 3), 3 * (c ${div} 3))</span>
place → solve the rest → <span class="k">if that fails, erase and try ${next}</span>
<span class="k">picture: 4 × 4 board, so read 9 as 4 and 3 as 2</span>`;

  AlgoLab.register({
    id: 'sudoku-solver',
    category: 'Backtracking',
    title: 'Sudoku Solver',
    subtitle: 'First empty cell, first digit that fits, undo on a dead end (shown on a 4 × 4 board)',
    goal: 'Fill the empty cells of a sudoku so that every row, column and box holds each digit exactly once.',
    complexity: 'O(9ᵐ) time worst case, m = empty cells · O(m) space',
    idea: 'Fill a sudoku so each digit appears once in every row, column and box. Trying every combination of digits for the empty cells is hopeless. Take the first empty cell, write the first digit that breaks no rule, and recurse; when a later cell has no digit left, come back, erase and try the next digit. <b>The code is the real 9 × 9 solver. The picture runs it on a 4 × 4 board with 2 × 2 boxes</b>, so the run is short enough to follow.',
    insight: both(insight('/', 'd + 1'), insight('//', 'the next d')),
    code: { lang: 'Java', lines: CODE },
    presets: [
      { label: 'two wrong guesses', values: { board: ['..23', '...4', '.341', '.4.2'] } },
      { label: 'only 4 digits given', values: { board: ['1...', '..3.', '.4..', '...2'] } },
      { label: 'no undo needed', values: { board: ['1.3.', '.4.2', '2.4.', '.3.1'] } },
      { label: 'one empty cell', values: { board: ['1234', '3412', '2143', '43.1'] } },
    ],
    legend: [
      { tone: 'read', label: 'comparing: the cell that already holds the digit being tried' },
      { tone: 'match', label: 'accepted: a digit written by the solver' },
      { tone: 'bad', label: 'rejected: a digit that breaks a rule, or a digit erased on undo' },
      { tone: 'done', label: 'finished: given digits (never change), and digits already tried in this cell' },
      { label: 'picture = 4 × 4 sudoku with 2 × 2 boxes; code = the real 9 × 9 solver' },
    ],
    answerHint: 'The board fills in as digits are placed',
    openAt: 4,
    build,
  });
})();
