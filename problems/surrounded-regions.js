/* Surrounded Regions: flood-fill from every O on the border to mark the safe ones, then flip every O that was not marked. */
(function () {
  const { recorder } = AlgoLab;

  const CODE = [
    'static void solve(char[][] board) {',
    '    int rows = board.length, cols = board[0].length;',
    '    for (int r = 0; r < rows; r++) {',
    '        dfs(board, r, 0);',
    '        dfs(board, r, cols - 1);',
    '    }',
    '    for (int c = 0; c < cols; c++) {',
    '        dfs(board, 0, c);',
    '        dfs(board, rows - 1, c);',
    '    }',
    '    for (int r = 0; r < rows; r++) {',
    '        for (int c = 0; c < cols; c++) {',
    "            if (board[r][c] == 'O') board[r][c] = 'X';",
    "            else if (board[r][c] == 'T') board[r][c] = 'O';",
    '        }',
    '    }',
    '}',
    '',
    'static void dfs(char[][] board, int r, int c) {',
    '    if (r < 0 || r >= board.length) return;',
    '    if (c < 0 || c >= board[0].length) return;',
    "    if (board[r][c] != 'O') return;",
    "    board[r][c] = 'T';",
    '    dfs(board, r + 1, c);',
    '    dfs(board, r - 1, c);',
    '    dfs(board, r, c + 1);',
    '    dfs(board, r, c - 1);',
    '}',
  ];
  const DIRS = [['down', 1, 0, 24], ['up', -1, 0, 25], ['right', 0, 1, 26], ['left', 0, -1, 27]];

  function build({ board }, L) {
    if (!Array.isArray(board) || !board.length || !board[0] || !board[0].length) throw new Error('The board needs at least one cell.');
    const g = board.map(line => (Array.isArray(line) ? line.slice() : String(line).split('')));
    const m = g.length, n = g[0].length;
    if (m > 5 || n > 6) throw new Error('The board can have at most 5 rows and 6 columns.');
    if (g.some(line => line.length !== n || line.some(v => v !== 'X' && v !== 'O'))) throw new Error('Every row needs the same length and only the letters X and O.');

    const r = recorder(['Mark safe O\'s from the border', 'Flip the rest', 'Answer']);
    const safe = {};                                 /* "r,c" -> true for O's reached from the border */
    const captured = {};                             /* "r,c" -> true for O's flipped to X */
    const stack = [];
    let loopAt = null;
    const rowLabels = Array.from({ length: m }, (_, i) => String(i));
    const colLabels = Array.from({ length: n }, (_, i) => String(i));
    const at = (row, col) => `(${row}, ${col})`;
    const inside = (row, col) => row >= 0 && col >= 0 && row < m && col < n;
    const cells = k => `${k} cell${k === 1 ? '' : 's'}`;

    const views = (extra) => {
      const marks = {};
      Object.keys(safe).forEach(k => { marks[k] = 'path'; });
      Object.keys(captured).forEach(k => { marks[k] = 'match'; });
      const top = stack[stack.length - 1];
      if (top) marks[top.r + ',' + top.c] = 'cur';
      else if (loopAt) marks[loopAt[0] + ',' + loopAt[1]] = 'cur';
      Object.assign(marks, extra || {});
      return [
        { type: 'grid', label: 'board', cells: g, marks, rowLabels, colLabels },
        { type: 'vars', items: { 'main loop at': loopAt ? at(loopAt[0], loopAt[1]) : '–', 'safe (T) so far': Object.keys(safe).length, 'flipped to X': Object.keys(captured).length }, hot: [] },
        { type: 'array', kind: 'stack', label: 'call stack: dfs calls that are running or paused', items: stack.map(f => `dfs${at(f.r, f.c)}`),
          marks: Object.fromEntries(stack.map((_, k) => [k, k === stack.length - 1 ? 'cur' : 'path'])), showIndex: false, emptyText: '(no dfs call running)' },
      ];
    };
    const rowsText = () => g.map(line => line.join('')).join(' / ');

    r.step({
      lines: [1, 2], views: views(),
      html: `<p><b>Goal:</b> on this ${m} × ${n} board of X's and O's, a group of O's joined up, down, left or right is <b>surrounded</b> when none of its cells lies on the border of the board. Change every surrounded O into an X, and leave the other O's alone.</p>`
        + `<p><b>The plan:</b> checking each group of O's for "does it touch the border?" is awkward, because a group can wind a long way before it does. Turn the question around: start from the O's that sit on the border and mark everything joined to them as safe. Whatever O is not marked afterwards must be surrounded.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(),
      html: `<p><b>Reading the picture:</b> the <b>board</b> is the input and is changed in place, with row numbers on the left and column numbers on top, so ${at(0, 0)} is the top-left cell. Safe O's are temporarily rewritten as the letter T and shown in purple. The chips show where the main loop is and how many cells are safe or flipped so far. The <b>call stack</b> lists the <code>dfs</code> calls in progress: the top one is running (blue), the ones under it are paused and waiting.</p>`,
    });

    const shown = {};
    const repeat = (kind, keep) => (shown[kind] = (shown[kind] || 0) + 1) > keep;
    const inFull = {};
    const hide = (kind, full) => { if (full || !inFull[kind]) { inFull[kind] = true; return false; } return true; };
    let firstCall = true, saidCircles = false, groups = 0, size = 0;

    function dfs(row, col, full) {
      for (const [name, dr, dc, line] of DIRS) {
        const nr = row + dr, nc = col + dc, nkey = nr + ',' + nc;
        const lead = `From ${at(row, col)}, look ${name}: <code>dfs${at(nr, nc)}</code>.`;
        if (!inside(nr, nc)) {
          r.step({
            routine: hide('outside', full), recap: 'a neighbour outside the board: returned at once',
            lines: [line, nr < 0 || nr >= m ? 20 : 21], views: views(),
            html: `<p>${lead} ${at(nr, nc)} is outside the board, so the call returns at once: there is nothing there to mark.</p>`,
          });
          continue;
        }
        if (g[nr][nc] !== 'O') {
          const was = g[nr][nc] === 'T';
          const circles = was && !saidCircles;
          if (was) saidCircles = true;
          r.step({
            routine: hide(was ? 'visited' : 'x', full), recap: was ? 'a neighbour already marked T: returned at once' : 'an X neighbour: returned at once',
            lines: [line, 22], views: views({ [nkey]: 'read' }),
            html: `<p>${lead} ${at(nr, nc)} holds ${was ? 'T: it is already marked safe' : 'X, which is not part of any group of O\'s'}. The call returns at once.`
              + (circles ? ` Because a marked cell is no longer an O, the search never walks in circles.</p>` : `</p>`),
          });
          continue;
        }
        stack.push({ r: nr, c: nc });
        g[nr][nc] = 'T'; safe[nkey] = true; size++;
        r.step({
          routine: !full && repeat('land', 2), recap: `dfs${at(row, col)} paused; dfs${at(nr, nc)} marked ${at(nr, nc)} as T`,
          lines: [line, 22, 23], views: views(),
          html: `<p>${lead} ${at(nr, nc)} holds O. It is joined to an O that reaches the border, so it is safe as well. <code>dfs${at(row, col)}</code> pauses, and the new call writes T into ${at(nr, nc)} and tries its own four directions.</p>`,
        });
        dfs(nr, nc, false);
        stack.pop();
        r.step({
          routine: repeat('return', 2), recap: `dfs${at(nr, nc)} finished and returned to dfs${at(row, col)}`,
          lines: [28, line], views: views({ [nkey]: 'read' }),
          html: `<p><code>dfs${at(nr, nc)}</code> has tried all four directions, so it ends and leaves the call stack. <code>dfs${at(row, col)}</code> wakes up exactly where it paused, having just looked ${name}, and goes on with its next direction.</p>`,
        });
      }
    }

    /* The border calls, in the order the code makes them. */
    const border = [];
    for (let row = 0; row < m; row++) { border.push([row, 0, 4]); border.push([row, n - 1, 5]); }
    for (let col = 0; col < n; col++) { border.push([0, col, 8]); border.push([m - 1, col, 9]); }
    let saidLoops = false;
    for (const [row, col, line] of border) {
      loopAt = [row, col];
      const key = row + ',' + col;
      const loops = saidLoops ? '' : `<p>The first loop calls <code>dfs</code> on the left and right end of every row, and the second loop on the top and bottom of every column. Together they visit every border cell.</p>`;
      saidLoops = true;
      if (g[row][col] !== 'O') {
        const was = g[row][col] === 'T';
        r.step({
          routine: repeat(was ? 'border-T' : 'border-X', was ? 1 : 2), recap: was ? 'a border cell already marked T: nothing to do' : 'a border cell holding X: nothing to do',
          phase: 0, lines: [line < 6 ? 3 : 7, line, 22], views: views(),
          html: `<p>Border cell ${at(row, col)} holds ${was ? 'T: it was already marked safe, either by an earlier search or because this corner or edge cell is visited twice' : 'X'}. <code>dfs${at(row, col)}</code> returns at once, because it only acts on an O.</p>${loops}`,
        });
        continue;
      }
      groups++; size = 1;
      stack.push({ r: row, c: col });
      g[row][col] = 'T'; safe[key] = true;
      const first = firstCall;
      firstCall = false;
      r.step({
        phase: 0, lines: [line < 6 ? 3 : 7, line, 22, 23], views: views(),
        html: `<p>Border cell ${at(row, col)} holds O. An O on the border can never be surrounded, so it is safe, and so is every O joined to it.</p>${loops}`
          + (first
            ? `<p><code>dfs${at(row, col)}</code> marks the cell as <b>visited</b> by writing the letter T over it, a temporary mark that means "safe, and already handled".</p>`
              + `<p>Spreading from one cell to everything joined to it is called a <b>flood fill</b>. Here it is done by <b>depth-first search (DFS)</b>: keep stepping to a neighbour as far as possible, and only then come back and try the other directions. <code>dfs</code> does this with <b>recursion</b>: the ${L('method', 'function')} calls itself for a neighbour and comes back here when that call has finished. It looks down, up, right and left, in that order.</p>`
            : `<p><code>dfs${at(row, col)}</code> writes T into it and flood-fills from here in the same way: down, up, right, left.</p>`),
      });
      dfs(row, col, first);
      stack.pop();
      r.step({
        lines: [28, line], views: views(),
        html: `<p><code>dfs${at(row, col)}</code> has tried all four directions and returns to the main loop. <span class="eq">This border group is fully marked: ${cells(size)} now ${size === 1 ? 'holds' : 'hold'} T.</span></p>`,
      });
    }

    /* Phase 1: the sweep that flips what is left. */
    loopAt = null;
    const leftO = g.reduce((s, line) => s + line.filter(v => v === 'O').length, 0);
    const marked = Object.keys(safe).length;
    r.step({
      phase: 1, lines: [11, 12], views: views(),
      html: `<p>Every border cell has been tried. ${marked ? `${cells(marked)} ${marked === 1 ? 'holds' : 'hold'} T` : 'No cell holds T'}, and ${leftO ? `${leftO} O${leftO === 1 ? ' is' : '\'s are'} still on the board` : 'no O is left on the board'}.</p>`
        + `<p>An O that is still an O was not reached from any border cell, so its group is surrounded. Now two loops sweep every cell: an O becomes X, and a T goes back to O. Cells holding X are left as they are.</p>`,
    });
    let saidElse = false;
    for (let row = 0; row < m; row++) {
      for (let col = 0; col < n; col++) {
        const key = row + ',' + col;
        if (g[row][col] === 'O') {
          loopAt = [row, col];
          g[row][col] = 'X'; captured[key] = true;
          r.step({
            routine: repeat('flip', 3), recap: `${at(row, col)} was a surrounded O: flipped to X`,
            lines: [13], views: views({ [key]: 'match' }),
            html: `<p>Cell ${at(row, col)} still holds O: no search from the border reached it, so it is surrounded. <span class="eq">It is flipped to X.</span></p>`,
          });
        } else if (g[row][col] === 'T') {
          loopAt = [row, col];
          g[row][col] = 'O';
          const note = saidElse ? '' : ` <code>${L('else if', 'elif')}</code> means this test is only made when the first one was false, so a T that has just become O is not flipped to X by mistake.`;
          saidElse = true;
          r.step({
            routine: repeat('restore', 2), recap: `${at(row, col)} was T, a safe cell: restored to O`,
            lines: [14], views: views({ [key]: 'cur' }),
            html: `<p>Cell ${at(row, col)} holds T: it was marked safe, so it gets its O back.${note}</p>`,
          });
        }
      }
    }

    loopAt = null;
    const cap = Object.keys(captured).length;
    r.step({
      phase: 2, lines: [17], views: views(), done: true,
      answer: { label: 'Board', text: rowsText() },
      html: `<p><span class="eq">${cap ? `${cap} surrounded O${cap === 1 ? ' was' : '\'s were'} flipped to X (green)` : 'No O was surrounded, so nothing was flipped'}</span>${marked ? `, and the ${marked} safe O${marked === 1 ? '' : '\'s'} (purple) ${marked === 1 ? 'is' : 'are'} back as before` : ''}.</p>`
        + `<p>This is correct because an O escapes being surrounded exactly when it is joined to an O on the border, and the flood fills from the border marked all of those and nothing else.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'surrounded-regions',
    category: 'Graphs',
    title: 'Surrounded Regions',
    subtitle: 'Mark the O\'s joined to the border first, then flip all the others',
    goal: 'Turn every group of O\'s that is completely fenced in by X\'s into X\'s.',
    complexity: 'O(m × n) time · O(m × n) space',
    idea: 'A group of O\'s is surrounded when none of its cells is on the border of the board. Deciding that group by group is fiddly. It is easier to find the O\'s that are <b>not</b> surrounded: <b>flood-fill</b> from every O on the border and mark what you reach with a temporary letter T. Then every O left is surrounded and becomes X, and every T turns back into O.',
    insight: `<span class="k">safe = joined to an O on the border</span>
1. dfs from each border O: O → T
2. sweep: O → X  <span class="k">(never reached, so surrounded)</span>
          T → O  <span class="k">(safe, restored)</span>`,
    code: { lang: 'Java', lines: CODE },
    inputs: [],
    presets: [
      { label: 'classic (4 × 4)', values: { board: ['XXXX', 'XOOX', 'XXOX', 'XOXX'] } },
      { label: 'long way to the border', values: { board: ['XXXXX', 'XOOOX', 'XXXOX', 'XOXOX', 'XXXOX'] } },
      { label: 'nothing surrounded', values: { board: ['XOX', 'OOO', 'XOX'] } },
      { label: 'one O in the middle', values: { board: ['XXX', 'XOX', 'XXX'] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the cell of the running dfs call (or of the main loop)' },
      { tone: 'read', label: 'looked at: the neighbour being checked' },
      { tone: 'match', label: 'accepted: a surrounded O, flipped to X' },
      { tone: 'path', label: 'remembered: an O joined to the border, kept safe (T while marked)' },
    ],
    answerHint: 'The board is changed in place',
    openAt: 13,
    build,
  });
})();
