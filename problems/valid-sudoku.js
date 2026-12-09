/* Valid Sudoku: one pass over the board with a set of seen digits for every row, column and 3 × 3 box. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ board }, L) {
    const ch = x => L(`'${x}'`, `"${x}"`);          /* a character as each language writes it */
    if (!Array.isArray(board) || board.length !== 9 || board.some(line => typeof line !== 'string' || !/^[1-9.]{9}$/.test(line))) {
      throw new Error('The board needs 9 rows of 9 characters, each a digit 1-9 or a dot.');
    }
    const g = board.map(line => line.split(''));
    const r = recorder(['Check every filled cell']);
    const rows = Array.from({ length: 9 }, () => []), cols = Array.from({ length: 9 }, () => []), boxes = Array.from({ length: 9 }, () => []);
    const doneCells = {};                            /* board cells already checked and accepted */
    const idx = Array.from({ length: 9 }, (_, i) => String(i));
    const at = (a, b) => `(${a}, ${b})`;
    const boxName = b => `rows ${Math.floor(b / 3) * 3}-${Math.floor(b / 3) * 3 + 2}, columns ${(b % 3) * 3}-${(b % 3) * 3 + 2}`;
    const show = a => (a.length ? a.join(' ') : '');

    /* o: bMarks (board), sMarks (sets), vars, hot */
    const views = (o = {}) => [
      { type: 'grid', label: 'board', cells: g.map(line => line.map(ch => (ch === '.' ? '·' : ch))), marks: { ...doneCells, ...(o.bMarks || {}) }, rowLabels: idx, colLabels: idx },
      { type: 'grid', label: 'the 27 sets: digits seen so far in each row, column and box', rowLabels: idx,
        colLabels: ['rows[i]', 'cols[i]', 'boxes[i]'], cells: idx.map((_, i) => [show(rows[i]), show(cols[i]), show(boxes[i])]), marks: o.sMarks || {} },
      { type: 'vars', items: { r: '–', c: '–', d: '–', b: '–', ...(o.vars || {}) }, hot: o.hot || [] },
    ];

    const filled = g.flat().filter(ch => ch !== '.').length;
    r.step({
      lines: [1, 2, 3, 4], views: views(),
      html: `<p><b>Goal:</b> decide whether this Sudoku board, with ${filled} of its 81 cells filled, breaks a rule. The rules: no digit may appear twice in a row, twice in a column, or twice in one of the nine 3 × 3 boxes. Empty cells (shown as ·) do not matter, and the puzzle does not have to be solvable.</p>`
        + `<p><b>The plan:</b> comparing every filled cell with every other cell of its row, column and box repeats a lot of looking. The trick: walk over the board once and keep a note of the digits already seen in each row, each column and each box. A digit that is already in one of its three notes is a repeat.</p>`,
    });
    r.step({
      lines: [1, 2, 3, 4, 5, 6, 7, 8], views: views(),
      html: `<p><b>Reading the picture:</b> the top table is the <code>board</code>, with rows and columns counted from 0. The second table shows the notes: 27 ${L('<b>hash sets</b>. A hash set', '<b>sets</b>. A <code>set</code> (Python\'s hash set)')} is a collection that holds each value at most once and can say "do I contain this?" in one step. Line <code>i</code> of that table shows <code>rows[i]</code>, <code>cols[i]</code> and <code>boxes[i]</code>: the digits seen so far in row i, column i and box i. Boxes are numbered 0 to 8, left to right, top to bottom. The chips show the cell being checked, <code>r</code> and <code>c</code>, its digit <code>d</code>, and its box number <code>b</code>.</p>`,
    });

    let shownFull = 0, saidDot = false, saidDiv = false, skipped = 0, bad = null;
    outer:
    for (let a = 0; a < 9; a++) {
      let rowShown = false;
      for (let c = 0; c < 9; c++) {
        const d = g[a][c];
        if (d === '.') {
          if (!saidDot) {
            saidDot = true;
            r.step({
              lines: [10, 11, 12, 13], views: views({ bMarks: { [a + ',' + c]: 'cur' }, vars: { r: a, c, d: ch('.') }, hot: ['r', 'c', 'd'] }),
              html: `<p>Cell ${at(a, c)} holds <code>${ch('.')}</code>, which means empty. An empty cell cannot break a rule, so <code>continue</code> jumps straight to the next cell without doing the rest of the loop body. Empty cells will be passed over like this from now on, without a step of their own.</p>`,
            });
          } else skipped++;
          continue;
        }
        const b = Math.floor(a / 3) * 3 + Math.floor(c / 3);
        const key = a + ',' + c;
        const vars = { r: a, c, d: ch(d), b };
        const inRow = rows[a].includes(d), inCol = cols[c].includes(d), inBox = boxes[b].includes(d);
        const skipNote = skipped ? `After ${skipped} more empty cell${skipped > 1 ? 's' : ''}: ` : '';
        const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
        const had = arr => (arr.length ? `{${show(arr)}}` : 'nothing');
        skipped = 0;
        const dv = L('/', '//');
        const calcB = `<div class="calc">b = (r ${dv} 3) * 3 + c ${dv} 3 = (${a} ${dv} 3) * 3 + ${c} ${dv} 3 = ${Math.floor(a / 3)} * 3 + ${Math.floor(c / 3)} = <b>${b}</b>   (${boxName(b)})</div>`;

        if (inRow || inCol || inBox) {
          /* the earlier cell that holds the same digit */
          let other = null;
          if (inRow) { for (let x = 0; x < c; x++) if (g[a][x] === d) other = [a, x]; }
          else if (inCol) { for (let y = 0; y < a; y++) if (g[y][c] === d) other = [y, c]; }
          else { for (let y = Math.floor(a / 3) * 3; y <= a && !other; y++) for (let x = (b % 3) * 3; x < (b % 3) * 3 + 3; x++) if ((y < a || x < c) && g[y][x] === d) { other = [y, x]; break; } }
          const where = inRow ? `row ${a}` : inCol ? `column ${c}` : `box ${b}`;
          const setName = inRow ? `rows[${a}]` : inCol ? `cols[${c}]` : `boxes[${b}]`;
          const setKey = inRow ? a + ',0' : inCol ? c + ',1' : b + ',2';
          const sMarks = { [a + ',0']: 'read', [c + ',1']: 'read', [b + ',2']: 'read', [setKey]: 'bad' };
          r.step({
            lines: [12, 14, 15, 16, 17], views: views({ bMarks: { [key]: 'bad', [other[0] + ',' + other[1]]: 'read' }, sMarks, vars, hot: ['r', 'c', 'd', 'b'] }),
            html: `<p>${cap(`${skipNote}cell`)} ${at(a, c)} holds <b>${d}</b>. It belongs to row ${a}, column ${c} and box ${b}.</p>${calcB}`
              + `<p><span class="no"><code>${setName}</code> already contains ${d}</span>: it was put there by cell ${at(other[0], other[1])}, shown in amber. So ${d} appears twice in ${where}. ${L('In the code, <code>||</code> means "or": one "yes" from the three sets is enough to return <code>false</code>.', 'In the code, the three <code>in</code> checks are joined by <code>or</code>: one "yes" from the three sets is enough to return <code>False</code>.')}</p>`,
          });
          bad = { d, where, a, c, other };
          break outer;
        }

        rows[a].push(d); cols[c].push(d); boxes[b].push(d);
        const sMarks = { [a + ',0']: 'cur', [c + ',1']: 'cur', [b + ',2']: 'cur' };
        const first = shownFull === 0;
        const explainDiv = !saidDiv && (a % 3 !== 0 || c % 3 !== 0);     /* first time integer division actually rounds */
        const visible = shownFull < 2 || !rowShown || explainDiv;
        if (visible) shownFull++;
        if (explainDiv) saidDiv = true;
        rowShown = true;
        doneCells[key] = 'done';
        r.step({
          lines: [10, 11, 12, 14, 15, 16, 19, 20, 21], routine: !visible, recap: `${d} at ${at(a, c)} was new to row ${a}, column ${c} and box ${b}`,
          views: views({ bMarks: { [key]: 'cur' }, sMarks, vars, hot: ['r', 'c', 'd', 'b'] }),
          html: (first
            ? `<p>${cap(`${skipNote}cell`)} ${at(a, c)} holds the digit <b>${d}</b>. It belongs to three groups: row ${a}, column ${c}, and one 3 × 3 box. Which box? Number them 0 to 8; the formula below turns a row and a column into that number.</p>${calcB}`
              + `<p>Ask the three sets <code>rows[${a}]</code>, <code>cols[${c}]</code> and <code>boxes[${b}]</code> whether they contain ${d}. None does, so ${d} is not a repeat. Add it to all three (blue), so that a later ${d} in the same row, column or box will be caught.</p>`
            : `<p>${cap(`${skipNote}${!rows[a].slice(0, -1).length ? `row ${a}, ` : ''}cell`)} ${at(a, c)} holds <b>${d}</b>.</p>${calcB}`
              + `<p>So far row ${a} has ${had(rows[a].slice(0, -1))}, column ${c} has ${had(cols[c].slice(0, -1))} and box ${b} has ${had(boxes[b].slice(0, -1))}: no ${d} in any of them. Add ${d} to all three.</p>`)
            + (explainDiv ? `<p>${L('Dividing two <code>int</code> values in Java drops the fraction', 'In Python, <code>//</code> divides and drops the fraction')}: ${a} ${dv} 3 is ${Math.floor(a / 3)} and ${c} ${dv} 3 is ${Math.floor(c / 3)}. So rows 0-2 all give 0, rows 3-5 give 1, rows 6-8 give 2, and the same for columns. That groups the cells three by three, which is exactly what a box is.</p>` : ''),
        });
      }
    }

    if (bad) {
      r.step({
        lines: [17], done: true, answer: { label: 'Valid', text: `${L('false', 'False')} (${bad.d} twice in ${bad.where})` },
        views: views({ bMarks: { [bad.a + ',' + bad.c]: 'bad', [bad.other[0] + ',' + bad.other[1]]: 'bad' }, vars: { r: bad.a, c: bad.c, d: ch(bad.d) } }),
        html: `<p><span class="no">The board is not valid.</span> The digit ${bad.d} appears at ${at(bad.other[0], bad.other[1])} and again at ${at(bad.a, bad.c)}, both in ${bad.where}.</p>`
          + `<p>This is correct because one broken rule is enough, so the ${L('method', 'function')} can stop here without looking at the rest of the board.</p>`,
      });
    } else {
      const all = {};
      for (const k in doneCells) all[k] = 'match';
      r.step({
        lines: [24], done: true, answer: { label: 'Valid', text: L('true', 'True') },
        views: views({ bMarks: all }),
        html: `<p><span class="eq">The board is valid.</span> ${filled ? `All ${filled} filled cells were checked${skipped ? ' (the last empty cells were passed over)' : ''}, and none found its digit already in its row, column or box.` : 'There is no filled cell, so no rule can be broken.'}</p>`
          + `<p>This is correct because any repeated digit would have a second copy, and that second copy would have found the first one waiting in a set. One pass over the 81 cells, one look into three sets per cell.</p>`,
      });
    }
    return r.finish();
  }

  const idea = set => `A partly filled 9 × 9 board is valid when no digit repeats in a row, a column or a 3 × 3 box. Comparing each cell with every other cell of its row, column and box looks at the same cells many times. Instead keep ${set} of the digits seen so far for each of the 9 rows, 9 columns and 9 boxes, and check each filled cell against its three sets once.`;
  const insight = (box, no) => `b = ${box}          <span class="k">box number (integer division)</span>
d in rows[r], cols[c] or boxes[b]  <span class="k">→ repeat: return ${no}</span>
otherwise add d to all three       <span class="k">→ catches later copies</span>`;
  const valid = ['53..7....', '6..195...', '.98....6.', '8...6...3', '4..8.3..1', '7...2...6', '.6....28.', '...419..5', '....8..79'];
  AlgoLab.register({
    id: 'valid-sudoku',
    category: 'Arrays & Hashing',
    title: 'Valid Sudoku',
    subtitle: 'One set of seen digits per row, column and box',
    goal: 'Decide whether a partly filled Sudoku board has the same digit twice in any row, column or 3 × 3 box.',
    complexity: 'O(81) time · O(81) space: one pass over the board',
    idea: both(idea('a hash set'), idea('a set (Python\'s hash set)')),
    insight: both(insight('(r / 3) * 3 + c / 3  ', 'false'), insight('(r // 3) * 3 + c // 3', 'False')),
    code: {
      lang: 'Java',
      lines: [
        'static boolean isValidSudoku(char[][] board) {',
        '    Set<Character>[] rows = new HashSet[9];',
        '    Set<Character>[] cols = new HashSet[9];',
        '    Set<Character>[] boxes = new HashSet[9];',
        '    for (int i = 0; i < 9; i++) {',
        '        rows[i] = new HashSet<>();',
        '        cols[i] = new HashSet<>();',
        '        boxes[i] = new HashSet<>();',
        '    }',
        '    for (int r = 0; r < 9; r++) {',
        '        for (int c = 0; c < 9; c++) {',
        '            char d = board[r][c];',
        "            if (d == '.') continue;",
        '            int b = (r / 3) * 3 + c / 3;',
        '            if (rows[r].contains(d) || cols[c].contains(d)',
        '                    || boxes[b].contains(d)) {',
        '                return false;',
        '            }',
        '            rows[r].add(d);',
        '            cols[c].add(d);',
        '            boxes[b].add(d);',
        '        }',
        '    }',
        '    return true;',
        '}',
      ],
    },
    presets: [
      { label: 'valid board', values: { board: valid } },
      { label: 'repeat inside a box', values: { board: ['53..7....', '6..195...', '.98....6.', '8...6...3', '4..8.3..1', '7...2...6', '.6....28.', '...419.25', '....8..79'] } },
      { label: 'repeat in a column', values: { board: ['53..7....', '6..195...', '.98....6.', '8...6...3', '4..8.3..1', '7...2...6', '.6....28.', '5..419...', '....8..79'] } },
      { label: 'repeat in a row', values: { board: ['53..7....', '6..195..6', '.98....6.', '8...6...3', '4..8.3..1', '7...2...6', '.6....28.', '...419..5', '....8..79'] } },
      { label: 'empty board', values: { board: Array(9).fill('.........') } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the cell being checked, and the three sets it is added to' },
      { tone: 'read', label: 'looked at to decide: the sets that were asked, and the earlier cell holding the same digit' },
      { tone: 'match', label: 'accepted: every filled cell passed' },
      { tone: 'bad', label: 'rejected: the repeated digit and the set that already had it' },
      { tone: 'done', label: 'finished: a cell already checked and recorded' },
      { label: '· = empty cell, passed over' },
    ],
    answerHint: 'Known when a repeat is found or the last cell is passed',
    openAt: 6,
    build,
  });
})();
