/* Set Matrix Zeroes: use the first row and first column of the matrix itself as the "this row / column has a zero" notes. */
(function () {
  const { recorder } = AlgoLab;

  function build({ matrix }, L) {
    const FRZ = L('firstRowZero', 'first_row_zero'), FCZ = L('firstColZero', 'first_col_zero');
    const T = L('true', 'True'), F = L('false', 'False');
    const bool = v => L(v, v ? 'True' : 'False');   /* chip value: Java prints true / false, Python True / False */
    if (!Array.isArray(matrix) || !matrix.length || !Array.isArray(matrix[0]) || !matrix[0].length) throw new Error('The matrix needs at least one cell.');
    const rows = matrix.length, cols = matrix[0].length;
    if (rows > 4 || cols > 4) throw new Error('The matrix can have at most 4 rows and 4 columns.');
    if (matrix.some(line => line.length !== cols)) throw new Error('Every row needs the same length.');

    const r = recorder(['Remember the first row and column', 'Leave notes', 'Write the zeroes']);
    const orig = matrix.map(line => line.slice());
    const m = matrix.map(line => line.slice());
    const rowLabels = Array.from({ length: rows }, (_, i) => String(i));
    const colLabels = Array.from({ length: cols }, (_, i) => String(i));
    const at = (a, b) => `[${a}][${b}]`;
    const show = g => g.map(line => '[' + line.join(', ') + ']').join(' ');
    let firstRowZero = false, firstColZero = false;
    let rv = '–', cv = '–';
    let notesOn = false;                            /* from phase 2 on, zero cells in the first row / column are drawn as notes */

    const notes = () => {
      const k = {};
      if (!notesOn) return k;
      for (let c = 1; c < cols; c++) if (m[0][c] === 0) k['0,' + c] = 'path';
      for (let rr = 1; rr < rows; rr++) if (m[rr][0] === 0) k[rr + ',0'] = 'path';
      return k;
    };
    const origZero = Object.fromEntries(orig.flatMap((line, i) => line.map((v, j) => (v === 0 ? [i + ',' + j, 'bad'] : null)).filter(Boolean)));
    const views = (marks, hot) => [
      { type: 'grid', label: 'original (kept here only for comparison; the code has no copy)', cells: orig, marks: origZero, rowLabels, colLabels },
      { type: 'grid', label: 'matrix: changed in place', cells: m, marks: { ...notes(), ...(marks || {}) }, rowLabels, colLabels },
      { type: 'vars', items: { [FRZ]: bool(firstRowZero), [FCZ]: bool(firstColZero), r: rv, c: cv }, hot: hot || [] },
    ];

    const zeros = Object.keys(origZero).length;
    r.step({
      lines: [1, 2, 3], views: views(),
      html: `<p><b>Goal:</b> wherever this ${rows} × ${cols} grid holds a 0, turn that cell's whole row and whole column into 0s. Only the 0s that are there at the start count (${zeros === 0 ? 'here there are none' : zeros === 1 ? 'here there is 1, shown red in the top grid' : `here there are ${zeros}, shown red in the top grid`}); a 0 written later must not spread further. The same grid must be changed, without a copy.</p>`
        + `<p><b>The plan:</b> first only take notes about which rows and columns need zeroing, then do the zeroing. The notes go into the grid's own first row and first column.</p>`,
    });
    r.step({
      lines: [1, 2, 3], views: views(),
      html: `<p><b>Reading the picture:</b> the top grid is the original, shown only so you can compare. The bottom grid <code>matrix</code> is the one the code changes. Row numbers are on the left and column numbers on top, counted from 0. The chips <code>${FRZ}</code> and <code>${FCZ}</code> are two ${L('<code>boolean</code>s, values that are either true or false', 'booleans, values that are either <code>True</code> or <code>False</code>')}; <code>r</code> and <code>c</code> are the row and column being looked at.</p>`,
    });

    /* Phase 0: does the first row / first column itself hold a zero? */
    firstRowZero = orig[0].some(v => v === 0);
    const rz = orig[0].indexOf(0);
    const rowMarks = Object.fromEntries(orig[0].map((v, c) => ['0,' + c, v === 0 ? 'bad' : 'read']));
    r.step({
      phase: 0, lines: [4, 5], views: views(rowMarks, [FRZ]),
      html: `<p><b>Why this saves space:</b> the obvious notes are two extra lists, one saying which rows hold a 0 and one for the columns. But the first cell of each row and the top cell of each column can hold the same yes/no. Those cells will be overwritten, so two booleans must first remember whether the first row and first column had a 0 of their own. Two booleans instead of two lists.</p>`
        + `<p>So look along the first row, row 0: ${orig[0].join(', ')}. ${firstRowZero ? `<span class="rd">There is a 0 at column ${rz}</span>, so <code>${FRZ}</code> becomes <b>${T}</b>.` : `No 0 here, so <code>${FRZ}</code> stays <b>${F}</b>.`}${L(' (A <code>for</code> or <code>if</code> written without braces controls just the one statement after it.)', '')}</p>`
        + (rz > 0 || orig[0].lastIndexOf(0) > 0 ? `<p>A 0 that is already in this row will also serve as the note for its own column later.</p>` : ''),
    });
    const col0 = orig.map(line => line[0]);
    firstColZero = col0.some(v => v === 0);
    const cz = col0.indexOf(0);
    const colMarks = Object.fromEntries(col0.map((v, i) => [i + ',0', v === 0 ? 'bad' : 'read']));
    r.step({
      phase: 0, lines: [6, 7], views: views(colMarks, [FCZ]),
      html: `<p>The same for the first column, column 0, top to bottom: ${col0.join(', ')}. ${firstColZero ? `<span class="rd">There is a 0 at row ${cz}</span>, so <code>${FCZ}</code> becomes <b>${T}</b>.` : `No 0 here, so <code>${FCZ}</code> stays <b>${F}</b>.`}</p>`
        + (cz > 0 || col0.lastIndexOf(0) > 0 ? `<p>A 0 that is already in this column will also serve as the note for its own row later.</p>` : ''),
    });

    /* Phase 1: every zero in the inner part leaves a note at the start of its row and the top of its column. */
    notesOn = true;
    if (rows === 1 || cols === 1) {
      r.step({
        phase: 1, lines: [8, 9], views: views(),
        html: `<p>The next two parts work on the cells outside the first row and first column. This grid has only ${rows === 1 ? 'one row' : 'one column'}, so there are no such cells and both parts do nothing.</p>`,
      });
    }
    let plain = 0, found = 0;
    for (let row = 1; row < rows; row++) {
      for (let col = 1; col < cols; col++) {
        rv = row; cv = col;
        const key = row + ',' + col;
        const firstCell = row === 1 && col === 1;
        const intro = firstCell ? `<p>Now scan every cell outside the first row and first column, starting at ${at(1, 1)}. From here on, a purple 0 in the first row or column is a note, not data.</p>` : '';
        if (m[row][col] === 0) {
          found++;
          const hadR = m[row][0] === 0, hadC = m[0][col] === 0;
          m[row][0] = 0; m[0][col] = 0;
          r.step({
            phase: 1, lines: [8, 9, 10, 11, 12], views: views({ [key]: 'bad', [row + ',0']: 'cur', ['0,' + col]: 'cur' }, ['r', 'c']),
            html: intro + `<p><span class="rd"><code>matrix${at(row, col)}</code> is 0.</span> Row ${row} and column ${col} must be zeroed later, so leave two notes: a 0 at the start of row ${row}, <code>matrix${at(row, 0)}</code>, and a 0 at the top of column ${col}, <code>matrix${at(0, col)}</code>.</p>`
              + `<div class="calc">matrix${at(row, 0)} = <b>0</b>${hadR ? ' (was 0 already)' : ''}${L('; ', '<br>')}matrix${at(0, col)} = <b>0</b>${hadC ? ' (was 0 already)' : ''}</div>`
              + (found === 1 ? `<p>Nothing is lost by overwriting those two cells: they sit in row ${row} and column ${col}, which are going to be all 0 in the end anyway.</p>` : ''),
          });
        } else {
          plain++;
          r.step({
            phase: 1, lines: [8, 9, 10], views: views({ [key]: 'read' }, ['r', 'c']),
            routine: plain > 2 && !firstCell, recap: 'a cell that is not 0: no note left',
            html: intro + `<p><code>matrix${at(row, col)}</code> is ${m[row][col]}, not 0, so it asks for nothing. No note.</p>`,
          });
        }
      }
    }

    /* Phase 2: zero inner cells from the notes, then the first row and column from the two booleans. */
    let zeroed = 0, kept = 0, firstP2 = true;
    for (let row = 1; row < rows; row++) {
      for (let col = 1; col < cols; col++) {
        rv = row; cv = col;
        const key = row + ',' + col;
        const nr = m[row][0] === 0, nc = m[0][col] === 0;
        const was = m[row][col];
        const intro = firstP2 ? `<p>The notes are complete. Go over the same cells again, and this time look only at the notes.</p>` : '';
        const reads = { [row + ',0']: 'read', ['0,' + col]: 'read' };
        const calc = `<div class="calc">matrix${at(row, 0)} = ${m[row][0]}, matrix${at(0, col)} = ${m[0][col]}</div>`;
        if (nr || nc) {
          zeroed++;
          m[row][col] = 0;
          const why = nr && nc ? `both notes are 0` : nr ? `the note at the start of row ${row} is 0` : `the note at the top of column ${col} is 0`;
          r.step({
            phase: 2, lines: [16, 17, 18, 19], views: views({ ...reads, [key]: 'cur' }, ['r', 'c']),
            routine: zeroed > 2 && !firstP2 && col !== 1, recap: `matrix${at(row, col)} set to 0 (${nr && nc ? 'both notes' : nr ? 'row note' : 'column note'})`,
            html: intro + `<p>Cell ${at(row, col)}${was === 0 ? ', already 0' : `, now ${was}`}: check the start of its row and the top of its column, the two amber cells. ${why[0].toUpperCase() + why.slice(1)}, so this cell becomes 0.${zeroed === 1 ? L(' <code>||</code> means "or": one note is enough.', ' The test uses <code>or</code>: one note is enough.') : ''}</p>` + calc,
          });
        } else {
          kept++;
          r.step({
            phase: 2, lines: [16, 17, 18], views: views({ ...reads, [key]: 'cur' }, ['r', 'c']),
            routine: kept > 2 && !firstP2 && col !== 1, recap: `matrix${at(row, col)} kept its ${was} (no note)`,
            html: intro + `<p>Cell ${at(row, col)}, now ${was}: check the start of its row and the top of its column, the two amber cells. Neither note is 0, so no 0 shares its row or column and it keeps its value.</p>` + calc,
          });
        }
        firstP2 = false;
      }
    }

    rv = '–'; cv = '–';
    const inner = rows > 1 && cols > 1;
    if (firstRowZero) for (let c = 0; c < cols; c++) m[0][c] = 0;
    r.step({
      phase: 2, lines: firstRowZero ? [22, 23] : [22], views: views(firstRowZero ? Object.fromEntries(colLabels.map((_, c) => ['0,' + c, 'cur'])) : {}, [FRZ]),
      html: (inner ? `<p>Only now is it safe to touch the first row and column: every cell that needed their notes has read them.</p>` : '')
        + (firstRowZero
          ? `<p><code>${FRZ}</code> is <b>${T}</b>: the first row had a 0 of its own at the start, so all of row 0 becomes 0.</p>`
          : `<p><code>${FRZ}</code> is <b>${F}</b>: the first row had no 0 of its own, so it is left alone. Any 0 in it now is a note, and a note at the top of a column is exactly what that column's top cell should be.</p>`),
    });
    if (firstColZero) for (let rr = 0; rr < rows; rr++) m[rr][0] = 0;
    r.step({
      phase: 2, lines: firstColZero ? [24, 25] : [24], views: views(firstColZero ? Object.fromEntries(rowLabels.map((_, i) => [i + ',0', 'cur'])) : {}, [FCZ]),
      html: firstColZero
        ? `<p><code>${FCZ}</code> is <b>${T}</b>: the first column had a 0 of its own at the start, so all of column 0 becomes 0.</p>`
        : `<p><code>${FCZ}</code> is <b>${F}</b>: the first column had no 0 of its own, so it is left alone. A note left at the start of a row is already the right final value for that cell.</p>`,
    });

    notesOn = false;
    const green = {};
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) if (m[i][j] === 0) green[i + ',' + j] = 'match';
    r.step({
      phase: 2, lines: [26], views: views(green), done: true, answer: { label: 'Result', text: show(m) },
      html: (zeros === 0
        ? `<p><span class="eq">The grid had no 0, so nothing changed.</span></p>`
        : `<p><span class="eq">Done. The green cells are 0</span>: every row and column that held one of the original red 0s, and nothing else.</p>`)
        + `<p>This is correct because every original 0 was recorded, either as a note in the first row and column or in one of the two booleans, before any cell was zeroed, so newly written 0s could never spread. The only extra memory was two booleans.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'set-matrix-zeroes',
    category: 'Math & Geometry',
    title: 'Set Matrix Zeroes',
    subtitle: 'The first row and column double as the note board',
    goal: 'Wherever a grid holds a 0, turn that whole row and that whole column into 0s, changing the same grid.',
    complexity: 'O(rows × cols) time · O(1) extra space',
    idea: 'If a cell is 0, its entire row and column must become 0. Zeroing straight away goes wrong: the new 0s look like original ones and spread everywhere. So first take notes, then zero. The notes could be two extra lists (rows, columns), but the first row and first column of the matrix can hold them instead, with two booleans to remember whether those two lines had a 0 of their own.',
    insight: `matrix[r][c] == 0  <span class="k">→ note: matrix[r][0] = 0 and matrix[0][c] = 0</span>
later: matrix[r][0] == 0 or matrix[0][c] == 0  <span class="k">→ matrix[r][c] = 0</span>
<span class="k">first row and column are zeroed last, from the two booleans</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static void setZeroes(int[][] matrix) {',
        '    int rows = matrix.length, cols = matrix[0].length;',
        '    boolean firstRowZero = false, firstColZero = false;',
        '    for (int c = 0; c < cols; c++)',
        '        if (matrix[0][c] == 0) firstRowZero = true;',
        '    for (int r = 0; r < rows; r++)',
        '        if (matrix[r][0] == 0) firstColZero = true;',
        '    for (int r = 1; r < rows; r++) {',
        '        for (int c = 1; c < cols; c++) {',
        '            if (matrix[r][c] == 0) {',
        '                matrix[r][0] = 0;',
        '                matrix[0][c] = 0;',
        '            }',
        '        }',
        '    }',
        '    for (int r = 1; r < rows; r++) {',
        '        for (int c = 1; c < cols; c++) {',
        '            if (matrix[r][0] == 0 || matrix[0][c] == 0)',
        '                matrix[r][c] = 0;',
        '        }',
        '    }',
        '    if (firstRowZero)',
        '        for (int c = 0; c < cols; c++) matrix[0][c] = 0;',
        '    if (firstColZero)',
        '        for (int r = 0; r < rows; r++) matrix[r][0] = 0;',
        '}',
      ],
    },
    presets: [
      { label: 'zero in the middle (3 × 3)', values: { matrix: [[1, 1, 1], [1, 0, 1], [1, 1, 1]] } },
      { label: 'zeroes in the first row (3 × 4)', values: { matrix: [[0, 1, 2, 0], [3, 4, 5, 2], [1, 3, 1, 5]] } },
      { label: 'first column and inside (4 × 4)', values: { matrix: [[1, 2, 3, 4], [5, 6, 0, 8], [0, 1, 2, 3], [4, 5, 6, 7]] } },
      { label: 'no zero (2 × 2)', values: { matrix: [[1, 2], [3, 4]] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the cell or cells being written' },
      { tone: 'read', label: 'looked at: cells being checked for a 0' },
      { tone: 'match', label: 'accepted: the cells that end up 0' },
      { tone: 'bad', label: 'rejected: an original 0, which forces its row and column to 0' },
      { tone: 'path', label: 'remembered: a note in the first row or column' },
    ],
    answerHint: 'The bottom grid, once the notes have been applied',
    openAt: 5,
    build,
  });
})();
