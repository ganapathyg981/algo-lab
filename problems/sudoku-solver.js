/* Sudoku Solver: fill the first empty cell with the first digit that fits, recurse, undo on a dead end.
   The picture is the 9 x 9 board the code works on. The grid view has no thick lines, so the board is drawn
   with one blank strip between the 3 x 3 boxes (an 11 x 11 grid whose rows and columns 3 and 7 are gaps). */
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
  const N = 9, B = 3;
  const g = i => i + Math.floor(i / B);               /* board index -> index in the drawn grid (skips the gaps) */
  const G = N + B - 1;                                /* drawn grid size: 9 cells + 2 gaps */
  const IDX = Array.from({ length: G }, (_, x) => (x % (B + 1) === B ? '' : String(x - Math.floor(x / (B + 1)))));
  const GAPS = {};
  for (let x = 0; x < G; x++) for (let y = 0; y < G; y++) if (x % (B + 1) === B || y % (B + 1) === B) GAPS[x + ',' + y] = 'dim';
  const corner = (r, c) => `(${B * Math.floor(r / B)}, ${B * Math.floor(c / B)})`;
  const at = (r, c) => `(${r}, ${c})`;
  const list = xs => (xs.length > 1 ? xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1] : String(xs[0]));

  function build({ board }, L) {
    if (!Array.isArray(board) || board.length !== N || board.some(row => !/^[1-9.]{9}$/.test(row))) throw new Error('The board must be 9 rows of 9 characters, each 1 to 9 or a dot.');
    const b = board.map(row => row.split(''));
    const given = b.map(row => row.map(ch => ch !== '.'));
    const empties = b.flat().filter(ch => ch === '.').length;
    const r = recorder(['Backtrack']);
    const tried = {};                                 /* "r,c" -> [{ d, why }] for the digits already tried in an open cell */
    const key = (row, col) => row + ',' + col;

    /* o: r, c, d (null hides), extra board marks keyed "r,c", cellText (shown in the current cell), dTone, hot */
    const views = (o = {}) => {
      const marks = { ...GAPS };
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (b[i][j] !== '.') marks[key(g(i), g(j))] = given[i][j] ? 'done' : 'match';
      Object.entries(o.extra || {}).forEach(([k, tone]) => { const [i, j] = k.split(',').map(Number); marks[key(g(i), g(j))] = tone; });
      const cells = Array.from({ length: G }, () => Array(G).fill(''));
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) cells[g(i)][g(j)] = b[i][j] === '.' ? '·' : b[i][j];
      if (o.cellText != null) cells[g(o.r)][g(o.c)] = o.cellText;
      const dMarks = {};
      if (o.r != null) (tried[key(o.r, o.c)] || []).forEach(t => { dMarks[t.d - 1] = 'done'; });
      if (o.d != null && o.dTone) dMarks[o.d - 1] = o.dTone;
      return [
        { type: 'grid', label: 'board (9 × 9): the blank strips separate the nine 3 × 3 boxes', cells, marks, rowLabels: IDX, colLabels: IDX },
        { type: 'array', label: 'digits to try in the current cell (grey = already tried here)', items: [1, 2, 3, 4, 5, 6, 7, 8, 9], marks: dMarks, pointers: { d: o.d == null ? null : o.d - 1 }, showIndex: false },
        { type: 'vars', items: { r: o.r ?? '–', c: o.c ?? '–', d: o.d ?? '–', 'empty cells': b.flat().filter(ch => ch === '.').length }, hot: o.hot || [] },
      ];
    };
    /* one slot per empty cell of the input, in reading order: the digit the solver has there now, or nothing */
    const holes = [];
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (!given[i][j]) holes.push([i, j]);
    const slots = () => holes.map(([i, j]) => (b[i][j] === '.' ? null : b[i][j]));
    const ans = () => (holes.length ? { label: 'Empty cells, in reading order', slots: slots() } : { label: 'Empty cells', text: 'none' });

    r.step({
      lines: [1], views: views(), answer: ans(),
      html: `<p><b>Goal:</b> fill the ${empties} empty cell${empties === 1 ? '' : 's'} so that every row, every column and every 3 × 3 box contains each digit from 1 to 9 exactly once.</p>`
        + `<p><b>The plan:</b> trying every digit in every empty cell means up to 9${empties === 1 ? '' : ' × 9 × ...'} = ${Math.pow(9, empties).toLocaleString('en-US')} boards here, so instead go to the first empty cell, write the first digit that breaks no rule, and move on. If a later cell has no digit left, come back, erase, and try the next digit: this place, explore, undo pattern is called backtracking.</p>`,
    });
    r.step({
      lines: [1], views: views(), answer: ans(),
      html: `<p><b>Reading the picture:</b> the <b>board</b> has row numbers on the left and column numbers on top, both counted from 0, so cell (1, 2) is row 1, column 2; the faint blank strips are not cells, they only separate the nine 3 × 3 boxes. Grey digits were given and never change, and a dot is an empty cell. The row <b>1 to 9</b> below shows the digits the loop tries in the current cell, with the pointer <code>d</code> on the current one. The chips show the cell being filled (<code>r</code>, <code>c</code>), the digit <code>d</code> and how many cells are still empty.</p>`,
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
        if (b[row][i] === ch) return { kind: 'row', r: row, c: i, i };
        if (b[i][col] === ch) return { kind: 'column', r: i, c: col, i };
        const br = B * Math.floor(row / B) + Math.floor(i / B), bc = B * Math.floor(col / B) + (i % B);
        if (b[br][bc] === ch) return { kind: 'box', r: br, c: bc, i };
      }
      return null;
    };
    const reasons = k => {
      const t = tried[k] || [], parts = [];
      [['row', 'already in its row'], ['column', 'already in its column'], ['box', 'already in its box'], ['undone', 'led to a dead end']].forEach(([why, text]) => {
        const ds = t.filter(x => x.why === why).map(x => x.d);
        if (ds.length) parts.push(`${list(ds)} ${why === 'undone' ? '' : ds.length > 1 ? 'are ' : 'is '}${text}`);
      });
      return parts.join('; ');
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
            const dv = L('/', '//'), top = B * Math.floor(row / B), left = B * Math.floor(col / B);
            note = `<p>The code finds the box from the cell. <code>3 * (r ${dv} 3)</code> is the top row of the box: 3 * (${row} ${dv} 3) = 3 * ${Math.floor(row / B)} = <b>${top}</b> (${L('dividing two <code>int</code>s drops the fraction', '<code>//</code> is integer division: it drops the fraction')}). In the same way <code>3 * (c ${dv} 3)</code> = 3 * (${col} ${dv} 3) = <b>${left}</b> is its left column, so the box starts at ${at(top, left)}.</p>`
              + `<p>As <code>i</code> goes from 0 to 8, <code>i ${dv} 3</code> steps down 0, 1 or 2 rows and <code>i % 3</code> (the remainder) steps right 0, 1 or 2 columns, so the nine values of <code>i</code> visit the nine cells of the box.</p>`
              + `<div class="calc">i = ${hit.i}: br = ${top} + ${hit.i} ${dv} 3 = <b>${hit.r}</b>, bc = ${left} + ${hit.i} % 3 = <b>${hit.c}</b></div>`;
          }
          const where = hit.kind === 'box' ? `in the same 3 × 3 box (the one that starts at ${corner(row, col)})` : `in the same ${hit.kind}`;
          r.step({
            routine, recap: `${d} cannot go in ${at(row, col)}: already in its ${hit.kind}`,
            lines: [ln('for (char d'), ln('!valid(b, r, c, d)'), ln(hit.kind === 'row' ? 'same row' : hit.kind === 'column' ? 'same column' : 'same 3×3 box')],
            views: views({ r: row, c: col, d, cellText: String(d), dTone: 'bad', extra: { [k]: 'bad', [key(hit.r, hit.c)]: 'read' }, hot: ['d'] }), answer: ans(),
            html: scan + `<p>Cell ${at(row, col)}: try <b>${d}</b>. <span class="no">Rejected.</span> There is already ${d === 8 ? 'an' : 'a'} ${d} ${where}, at ${at(hit.r, hit.c)}.</p>`
              + (firstReject ? `<p><code>valid</code> looks along the row, down the column and through the box of the cell, and answers ${L('false', '<code>False</code>')} as soon as it meets the same digit. <code>continue</code> then jumps to the next digit.</p>` : '')
              + note + (d === N ? `<p>9 was the last digit, so no digit fits here.</p>` : ''),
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
          html: scan + `<p>Cell ${at(row, col)}: try <b>${d}</b>. <span class="eq">It fits:</span> no ${d} in row ${row}, in column ${col} or in the 3 × 3 box that starts at ${corner(row, col)}. Write it in.</p>`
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
            + `<p>${d < N ? `Cell ${at(row, col)} continues with digit ${d + 1}.` : `9 was the last digit for ${at(row, col)}, so this cell has no digit either.`}</p>`,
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
        answer: holes.length ? { label: 'Solved, empty cells in reading order', slots: slots() } : { label: 'Solved', text: 'no cell was empty' },
        html: `<p>The scan reaches the end of the board without finding an empty cell, so <code>solve</code> returns <code>${L('true', 'True')}</code>. Every call that was waiting sees that <code>${L('true', 'True')}</code> and returns it at once, so nothing is erased.</p><p><span class="eq">Solved: all 81 cells are filled.</span> The board is correct because every digit was checked against its row, its column and its box at the moment it was written, and any digit that led to a dead end was taken back out.</p>`,
      });
    } else {
      r.step({
        lines: [ln('// no digit fits')], views: views(), done: true,
        answer: { label: 'Result', text: 'no solution' },
        html: `<p><span class="no">No digit from 1 to 9 works in the first empty cell</span>: each one is either already in its row, column or box, or led to a dead end. So this board has no solution and <code>solve</code> returns <code>${L('false', 'False')}</code>. That is certain because every digit that fits was tried in every cell.</p>`,
      });
    }
    return r.finish();
  }

  const insight = (div, next) => `d fits cell (r, c) when d is not in row r,
not in column c and not in the box of (r, c)
<span class="k">box top-left corner = (3 * (r ${div} 3), 3 * (c ${div} 3))</span>
place → solve the rest → <span class="k">if that fails, erase and try ${next}</span>`;

  AlgoLab.register({
    id: 'sudoku-solver',
    category: 'Backtracking',
    title: 'Sudoku Solver',
    subtitle: 'First empty cell, first digit that fits, undo on a dead end',
    goal: 'Fill the empty cells of a sudoku so that every row, column and box holds each digit exactly once.',
    complexity: 'O(9ᵐ) time worst case, m = empty cells · O(m) space',
    idea: 'Fill a sudoku so each digit appears once in every row, column and box. Trying every combination of digits for the empty cells is hopeless. Take the first empty cell, write the first digit that breaks no rule, and recurse; when a later cell has no digit left, come back, erase and try the next digit.',
    insight: both(insight('/', 'd + 1'), insight('//', 'the next d')),
    code: { lang: 'Java', lines: CODE },
    presets: [
      { label: 'two wrong guesses', values: { board: ['53.678912', '6721.5348', '...34.567', '8..7.1423', '42.85.79.', '71.924856', '961537284', '287419635', '345286179'] } },
      { label: 'no undo needed', values: { board: ['.34.78912', '67219534.', '1983.2567', '859761423', '4268537.1', '713924856', '96153728.', '287419.35', '..5286.79'] } },
      { label: 'one empty cell', values: { board: ['534678912', '672195348', '198342567', '859761423', '4268.3791', '713924856', '961537284', '287419635', '345286179'] } },
      { label: 'no solution', values: { board: ['534.78912', '672195..8', '.98342567', '859761423', '4.6853791', '.13924856', '961.37.8.', '287.19645', '345286179'] } },
    ],
    legend: [
      { tone: 'read', label: 'comparing: the cell that already holds the digit being tried' },
      { tone: 'match', label: 'accepted: a digit written by the solver' },
      { tone: 'bad', label: 'rejected: a digit that breaks a rule, or a digit erased on undo' },
      { tone: 'done', label: 'finished: given digits (never change), and digits already tried in this cell' },
      { tone: 'dim', label: 'not in play: the blank strips between the 3 × 3 boxes (they are not cells)' },
    ],
    answerHint: 'One slot per empty cell; each fills in as its digit is written',
    openAt: 4,
    build,
  });
})();
