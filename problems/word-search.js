/* Word Search: depth-first search with backtracking from every cell, marking cells on the current path. */
(function () {
  const { recorder, esc, both } = AlgoLab;

  const CODE = [
    'static boolean exist(char[][] board, String word) {',
    '    for (int r = 0; r < board.length; r++)',
    '        for (int c = 0; c < board[0].length; c++)',
    '            if (dfs(board, word, r, c, 0)) return true;',
    '    return false;',
    '}',
    '',
    'static boolean dfs(char[][] b, String word, int r, int c, int i) {',
    '    if (i == word.length()) return true;',
    '    if (r < 0 || c < 0 || r >= b.length || c >= b[0].length) return false;',
    '    if (b[r][c] != word.charAt(i)) return false;',
    '    char keep = b[r][c];',
    "    b[r][c] = '#';",
    '    boolean found = dfs(b, word, r + 1, c, i + 1)',
    '                 || dfs(b, word, r - 1, c, i + 1)',
    '                 || dfs(b, word, r, c + 1, i + 1)',
    '                 || dfs(b, word, r, c - 1, i + 1);',
    '    b[r][c] = keep;',
    '    return found;',
    '}',
  ];
  const ln = s => CODE.findIndex(l => l.includes(s)) + 1;
  const LN = {
    rows: ln('for (int r'), cols: ln('for (int c'), start: ln('if (dfs(board'), no: ln('return false;'), head: ln('static boolean dfs'),
    end: ln('i == word.length()'), edge: ln('r < 0'), diff: ln('b[r][c] != word.charAt(i)'), keep: ln('char keep'), hash: ln("b[r][c] = '#'"),
    down: ln('r + 1, c'), up: ln('r - 1, c'), right: ln('r, c + 1'), left: ln('r, c - 1'), restore: ln('b[r][c] = keep'), ret: ln('return found'),
  };
  const DIRS = [['down', 1, 0], ['up', -1, 0], ['right', 0, 1], ['left', 0, -1]];
  const DEFAULT = [['A', 'B', 'C', 'E'], ['S', 'F', 'C', 'S'], ['A', 'D', 'E', 'E']];

  function build({ word, board }, L) {
    word = String(word).toUpperCase();
    if (!/^[A-Z]+$/.test(word)) throw new Error('Word: use letters A to Z only.');
    board = board || DEFAULT;
    const R = board.length, C = board[0].length, W = word.length;
    const r = recorder(['Search']);
    const path = [], used = new Set();
    const cell = (y, x) => `(${y}, ${x})`;
    const cap = t => t[0].toUpperCase() + t.slice(1);
    const rowLabels = board.map((_, k) => String(k)), colLabels = board[0].map((_, k) => String(k));
    let extra = {}, wextra = {}, vars = { r: '–', c: '–', i: '–' }, hot = [], won = false, count = 0;

    const views = () => {
      const marks = {}, wm = {};
      path.forEach(([y, x], k) => {
        const tone = won ? 'match' : k === path.length - 1 ? 'cur' : 'path';
        marks[y + ',' + x] = tone; wm[k] = tone;
      });
      return [
        { type: 'grid', label: `board (${R} × ${C})`, cells: board, marks: { ...marks, ...extra }, rowLabels, colLabels },
        { type: 'array', label: 'word', items: word.split(''), marks: { ...wm, ...wextra }, pointers: { i: typeof vars.i === 'number' && !won ? vars.i : null } },
        { type: 'vars', items: { ...vars, path: path.length ? path.map(([y, x]) => board[y][x]).join(' → ') : '(empty)' }, hot },
      ];
    };
    const step = s => {
      if (++count > 215) throw new Error('This word makes the search too long to show on this board. Try another word.');
      r.step({ views: views(), ...s });
    };
    const ans = () => ({ label: 'Letters matched', text: `${path.length} of ${W}` });

    step({
      lines: [LN.rows, LN.cols, LN.start], answer: ans(),
      html: `<p>Goal: decide whether the word <b>${esc(word)}</b> can be traced on this board by starting at any cell and stepping to a neighbour up, down, left or right for each next letter, never using the same cell twice.</p><p>There is no shortcut that avoids searching, but writing out every possible path first would be hopeless. Plan: use backtracking, which means <b>choose</b> a cell that holds the next letter, <b>explore</b> its neighbours for the letter after that, and <b>undo</b> the choice as soon as no neighbour works. A path is dropped at its first wrong letter.</p>`,
    });
    step({
      lines: [LN.rows, LN.cols, LN.start], answer: ans(),
      html: `<p>Reading the picture: the <b>board</b> has row numbers on the left and column numbers on top, so (1, 2) means row 1, column 2. The row <b>word</b> shows the letters to find, and <code>i</code> points at the letter wanted next. The chips show <code>r</code> and <code>c</code>, the cell being looked at, and the path so far.</p><p>Purple cells are on the current path, the blue cell is its newest end, a red cell has just been rejected, and green is the finished answer. The code writes <code>${L("'#'", '"#"')}</code> into a cell while it is on the path; the picture keeps showing its letter so the path stays readable.</p>`,
    });

    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    let pending = [], firstTake = true;
    const lead = () => { const t = pending.join(' '); pending = []; return t ? t + ' ' : ''; };
    const dirLine = d => (d === 'down' ? LN.down : d === 'up' ? LN.up : d === 'right' ? LN.right : LN.left);

    function dfs(y, x, i, from, dir) {
      if (y < 0 || x < 0 || y >= R || x >= C) {
        pending.push(`${cap(dir)} from ${cell(from[0], from[1])} is off the board.`);
        return false;
      }
      const ch = board[y][x], want = word[i], key = y + ',' + x;
      vars = { r: y, c: x, i };
      if (used.has(key) || ch !== want) {
        const onPath = used.has(key);
        const kind = !from ? 'start' : onPath ? 'used' : 'nbr';
        const routine = repeat(kind);
        extra = { [key]: 'bad' }; wextra = { [i]: 'read' }; hot = ['r', 'c'];
        const pre = lead();
        let html, recap;
        if (!from) {
          html = `<p>Start cell ${cell(y, x)} holds '${ch}', but the word begins with '${want}'. <span class="no">Not a start.</span> The scan moves on to the next cell.</p>`;
          recap = `start cell ${cell(y, x)} holds ${ch}, not ${want}`;
        } else if (onPath) {
          html = `<p>${pre}${cap(dir)} from ${cell(from[0], from[1])} is ${cell(y, x)}, which is already on the path. <span class="no">Rejected.</span> The code wrote <code>${L("'#'", '"#"')}</code> there when the cell was taken, and <code>${L("'#'", '"#"')}</code> never equals a letter, so a cell cannot be used twice${ch === want ? `, even though its own letter '${ch}' is the one wanted` : ''}.</p>`;
          recap = `${dir} from ${cell(from[0], from[1])}: ${cell(y, x)} is already on the path`;
        } else {
          html = `<p>${pre}${cap(dir)} from ${cell(from[0], from[1])} is ${cell(y, x)}, which holds '${ch}'. The word needs '${want}' next (letter ${i + 1}). <span class="no">Rejected</span>, so this call returns ${L('false', 'False')} and the next direction is tried.</p>`;
          recap = `${dir} from ${cell(from[0], from[1])}: ${cell(y, x)} holds ${ch}, not ${want}`;
        }
        step({ routine, recap, lines: from ? [dirLine(dir), LN.diff] : [LN.start, LN.diff], answer: ans(), html });
        return false;
      }

      used.add(key); path.push([y, x]);
      extra = {}; wextra = {}; hot = ['path'];
      const pre = lead();
      const whereFrom = from ? `${cap(dir)} from ${cell(from[0], from[1])} is ${cell(y, x)}, which` : `Start cell ${cell(y, x)}`;
      const last = i === W - 1;
      let html = `<p>${pre}${whereFrom} holds '${ch}', letter ${i + 1} of the word. <span class="eq">Take it.</span></p>`;
      if (last) {
        html += `<p>That was the last letter. The next call has <code>i = ${W}</code>, the length of the word, so nothing is left to find and it returns ${L('true', 'True')}.</p>`;
      } else if (firstTake) {
        html += `<p>The code remembers the letter in <code>keep</code> and overwrites the cell with <code>${L("'#'", '"#"')}</code>, so the path cannot come back to it. Then it asks the four neighbours, in the order down, up, right, left, for the next letter, '${word[i + 1]}'. Each question is a recursive call: the ${L('method', 'function')} calls itself and comes back here with ${L('true', 'True')} or ${L('false', 'False')}.</p>`;
        firstTake = false;
      } else {
        html += `<p>The cell is marked <code>${L("'#'", '"#"')}</code>. Now ask its neighbours for '${word[i + 1]}': down, up, right, left.</p>`;
      }
      step({ lines: last ? [LN.diff, LN.keep, LN.hash, LN.end] : [LN.diff, LN.keep, LN.hash, LN.down], answer: ans(), html });
      if (last) return true;

      const died = {};   /* directions whose cell matched but whose path then failed */
      for (const [d, dy, dx] of DIRS) {
        if (dfs(y + dy, x + dx, i + 1, [y, x], d)) return true;
        const ny = y + dy, nx = x + dx;
        if (ny >= 0 && nx >= 0 && ny < R && nx < C && !used.has(ny + ',' + nx) && board[ny][nx] === word[i + 1]) died[d] = true;
      }

      pending = [];
      path.pop(); used.delete(key);
      const seen = DIRS.map(([d, dy, dx]) => {
        const ny = y + dy, nx = x + dx;
        if (ny < 0 || nx < 0 || ny >= R || nx >= C) return `${d}: off the board`;
        if (used.has(ny + ',' + nx)) return `${d}: on the path`;
        return `${d}: '${board[ny][nx]}'${died[d] ? ', taken, then a dead end' : ''}`;
      }).join(' · ');
      vars = { r: y, c: x, i };
      extra = { [key]: 'bad' }; wextra = { [i + 1]: 'read' }; hot = ['path'];
      step({
        lines: [LN.restore, LN.ret], answer: ans(),
        html: `<p><span class="no">Dead end.</span> None of the four directions from ${cell(y, x)} worked for '${word[i + 1]}', letter ${i + 2} of the word.</p><div class="calc">${seen}</div><p><b>Undo</b>: put '${ch}' back in ${cell(y, x)}, take the cell off the path and return ${L('false', 'False')}. ${from ? `Control is back at ${cell(from[0], from[1])}, which tries its next direction.` : 'The scan moves on to the next start cell.'}</p>`,
      });
      return false;
    }

    let found = false;
    scan:
    for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) if (dfs(y, x, 0, null, null)) { found = true; break scan; }

    extra = {}; wextra = {}; hot = [];
    if (found) {
      won = true;
      const route = path.map(([y, x]) => cell(y, x)).join(' → ');
      step({
        lines: [LN.ret, LN.start], done: true, answer: { label: 'Word found', text: `${L('true', 'True')}, along ${route}` },
        html: `<p><span class="eq">Found.</span> The ${L('true', 'True')} travels back up through all ${W} waiting call${W === 1 ? '' : 's'}; each <code>${L('||', 'or')}</code> stops at the first ${L('true', 'True')}, so no other direction is tried, and <code>exist</code> returns ${L('true', 'True')}.</p><p>It is correct because the green cells hold ${esc(word.split('').join(', '))} in order, each one touches the one before, and no cell appears twice.</p>`,
      });
    } else {
      vars = { r: '–', c: '–', i: '–' };
      step({
        lines: [LN.no], done: true, answer: { label: 'Word found', text: L('false', 'False') },
        html: `<p><span class="no">Not found.</span> Every one of the ${R * C} cells was tried as a start, and every path was followed until its first wrong letter. None spelled ${esc(word)}, so <code>exist</code> returns ${L('false', 'False')}.</p>`,
      });
    }
    return r.finish();
  }

  AlgoLab.register({
    id: 'word-search',
    category: 'Backtracking',
    title: 'Word Search',
    subtitle: 'Walk the grid letter by letter, undo at a dead end',
    goal: 'Decide whether a word can be traced on a grid of letters by moving between touching cells.',
    complexity: 'O(rows · cols · 4^L) time · O(L) space, L = word length',
    idea: 'Decide whether a word can be spelled on a grid by stepping between neighbouring cells, using each cell at most once. Listing every path first is hopeless. Start from each cell, follow a path only while its letters match the word, mark the cells on the path so they are not reused, and unmark them when the path fails.',
    insight: both(`<span class="k">i == word.length() → every letter matched: true</span>
off the board, or b[r][c] != word[i] <span class="k">→ false</span>
mark b[r][c] = '#' → try down, up, right, left with i + 1
<span class="k">restore the letter before returning (undo)</span>`, `<span class="k">i == len(word) → every letter matched: True</span>
off the board, or b[r][c] != word[i] <span class="k">→ False</span>
mark b[r][c] = "#" → try down, up, right, left with i + 1
<span class="k">restore the letter before returning (undo)</span>`),
    code: { lang: 'Java', lines: CODE },
    inputs: [
      { id: 'word', label: 'word (up to 6 letters)', type: 'text', max: 6, min: 1, value: 'ABCCED' },
    ],
    presets: [
      { label: 'ABCCED (found)', values: { word: 'ABCCED', board: DEFAULT } },
      { label: 'SEE (second start)', values: { word: 'SEE', board: DEFAULT } },
      { label: 'ABCB (cell reuse)', values: { word: 'ABCB', board: DEFAULT } },
      { label: 'single cell', values: { word: 'A', board: [['A']] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the newest cell of the path' },
      { tone: 'read', label: 'comparing: the letter of the word wanted next' },
      { tone: 'match', label: 'accepted: the path that spells the word' },
      { tone: 'bad', label: 'rejected: wrong letter, a cell already used, or a dead end being undone' },
      { tone: 'path', label: 'kept aside: earlier cells of the current path' },
    ],
    answerHint: both('true or false appears when the search ends', 'True or False appears when the search ends'),
    openAt: 4,
    build,
  });
})();
