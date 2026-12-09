/* Word Search II: put the words in a trie, then DFS from every cell, walking the trie in step with the board. */
(function () {
  const { recorder, esc, both } = AlgoLab;

  const RAW = [
    'List<String> res = new ArrayList<>();',
    '',
    'List<String> findWords(char[][] board, String[] words) {',
    ['    // a TrieNode has: TrieNode[26] next, String word', '    TrieNode root = new TrieNode();'],
    '    for (String w : words) {',
    '        TrieNode node = root;',
    '        for (char c : w.toCharArray()) {',
    '            if (node.next[c - \'a\'] == null)',
    '                node.next[c - \'a\'] = new TrieNode();',
    '            node = node.next[c - \'a\'];',
    '        }',
    '        node.word = w;',
    '    }',
    '    for (int r = 0; r < board.length; r++)',
    '        for (int c = 0; c < board[0].length; c++)',
    '            dfs(board, r, c, root);',
    '    return res;',
    '}',
    '',
    'void dfs(char[][] board, int r, int c, TrieNode node) {',
    ['    if (r < 0 || c < 0 || r == board.length', '            || c == board[0].length) return;'],
    '    char ch = board[r][c];',
    '    if (ch == \'#\' || node.next[ch - \'a\'] == null) return;',
    '    node = node.next[ch - \'a\'];',
    '    if (node.word != null) {',
    '        res.add(node.word);',
    '        node.word = null;   // report each word once',
    '    }',
    '    board[r][c] = \'#\';      // mark: in use on this path',
    '    dfs(board, r + 1, c, node);',
    '    dfs(board, r - 1, c, node);',
    '    dfs(board, r, c + 1, node);',
    '    dfs(board, r, c - 1, node);',
    '    board[r][c] = ch;       // un-mark: backtrack',
    '}',
  ];
  const CODE = RAW.flat();                 /* long lines are written as [first half, second half] */
  const LMAP = [];                         /* line number in RAW -> line numbers in CODE */
  RAW.reduce((at, x) => { const k = Array.isArray(x) ? x.length : 1; LMAP.push(Array.from({ length: k }, (_, j) => at + j)); return at + k; }, 1);
  const wrap = r0 => ({ step: o => r0.step({ ...o, lines: o.lines.flatMap(l => LMAP[l - 1]) }), finish: () => r0.finish() });
  const DIRS = [[1, 0, 'down', 30], [-1, 0, 'up', 31], [0, 1, 'right', 32], [0, -1, 'left', 33]];

  function build({ board, words }, L) {
    const HASH = L(`'#'`, `"#"`);
    const R = board.length, C = board[0].length;
    const r = wrap(recorder(['Build the trie', 'Search the board']));
    const nodes = [{ id: 0, label: '•', children: [], kids: {}, word: null }];
    const foundAt = {};                       /* trie node id -> word, once reported */
    const res = [];
    let pathCells = [], pathNodes = [0];
    let vr = '–', vc = '–', vch = '–';
    const q = w => `"${esc(w)}"`;
    const at = (a, b) => `(${a},${b})`;
    const spelled = () => pathCells.map(([a, b]) => board[a][b]).join('');

    /* o: { cell: [r, c, tone], trie: {id: tone}, tedge: {key: tone}, hot, resMark } */
    const views = (o = {}) => {
      const gm = {}, tm = {}, te = {}, notes = {};
      nodes.forEach(n => { if (n.word) notes[n.id] = n.word; });
      Object.keys(foundAt).forEach(id => { tm[id] = 'match'; notes[id] = 'found'; });
      pathCells.forEach(([a, b], k) => { gm[a + ',' + b] = k === pathCells.length - 1 ? 'cur' : 'path'; });
      pathNodes.forEach((id, k) => {
        if (k === 0) return;
        tm[id] = k === pathNodes.length - 1 ? 'cur' : 'path';
        te[pathNodes[k - 1] + '>' + id] = 'path';
      });
      if (o.cell) gm[o.cell[0] + ',' + o.cell[1]] = o.cell[2];
      Object.assign(tm, o.trie || {});
      Object.assign(te, o.tedge || {});
      const rm = {};
      if (o.resMark != null) rm[o.resMark] = 'match';
      return [
        { type: 'grid', label: 'board (purple = in use on the current path; the code writes # there)', cells: board,
          rowLabels: board.map((_, i) => 'r' + i), colLabels: board[0].map((_, i) => 'c' + i), marks: gm },
        { type: 'tree', label: 'trie of the words (text under a node = a word that ends there)', root: 0, wide: true,
          nodes: nodes.map(n => ({ id: n.id, label: n.label, children: n.children })), marks: tm, edgeMarks: te, notes },
        { type: 'array', label: 'res (words found)', items: res.slice(), marks: rm, showIndex: false, emptyText: '(none yet)' },
        { type: 'vars', items: { r: vr, c: vc, ch: vch, 'letters so far': pathCells.length ? `"${spelled()}"` : '–' }, hot: o.hot || [] },
      ];
    };

    r.step({
      phase: 0, lines: [3, 4], views: views(),
      html: `<p><b>Goal:</b> find which of the words ${words.map(q).join(', ')} can be spelled on this board by stepping from a cell to the cell above, below, left or right of it, never using the same cell twice in one word.</p>`
        + `<p><b>The plan:</b> searching the whole board once per word repeats the same walks over and over. Instead store all the words in one tree of letters and walk the board once, following the tree at the same time, so a path is dropped the moment no word continues that way.</p>`,
    });
    r.step({
      lines: [3, 4], views: views(),
      html: `<p><b>Reading the picture:</b> the grid is the board, with row numbers r0… on the left and column numbers c0… on top. Below it the <b>trie</b> will grow: a tree where each node is one letter and reading from the top dot downwards spells the beginning of a word, so words that start alike share nodes. <code>res</code> lists the words found. The chips show the cell <code>r</code>, <code>c</code> being looked at, its letter <code>ch</code>, and the letters the current path has spelled.</p>`,
    });

    /* ---- phase 1: insert each word ---- */
    words.forEach((w, wi) => {
      let node = nodes[0];
      const made = [], reused = [], tm = {}, te = {};
      for (const ch of w) {
        let child = node.kids[ch];
        if (child == null) {
          child = nodes.length;
          nodes.push({ id: child, label: ch, children: [], kids: {}, word: null });
          node.kids[ch] = child; node.children.push(child);
          made.push(ch);
        } else reused.push(ch);
        te[node.id + '>' + child] = 'cur'; tm[child] = 'cur';
        node = nodes[child];
      }
      node.word = w;
      r.step({
        lines: [5, 6, 7, 8, 9, 10, 12], views: views({ trie: tm, tedge: te }),
        html: `<p>Insert ${q(w)} letter by letter, starting at the top dot (the root).</p><p>${reused.length ? `The ${reused.length === 1 ? 'letter' : 'letters'} ${reused.map(x => `'${esc(x)}'`).join(', ')} already ${reused.length === 1 ? 'has a node' : 'have nodes'} from an earlier word, so ${reused.length === 1 ? 'it is' : 'they are'} reused. ` : ''}${made.length ? `New ${made.length === 1 ? 'node' : 'nodes'}: ${made.map(x => `'${esc(x)}'`).join(', ')}.` : 'No new node is needed.'} The last node stores the whole word in <code>node.word</code>, which marks "a word ends here".</p>${wi === 0 ? L(`<p>In the code each node has 26 slots, one per letter, and <code>c - 'a'</code> turns a letter into its slot number (a is 0, b is 1, …).</p>`, `<p>In the code each node has a dictionary (a <code>dict</code>, Python's hash map) called <code>next</code>. It maps a letter to the child node for that letter, and it holds only the letters that really follow. <code>c not in node.next</code> asks "is there no child for this letter yet?".</p>`) : ''}`,
      });
    });

    /* ---- phase 2: DFS from every cell ---- */
    const seen = {};
    const rep = kind => (seen[kind] = (seen[kind] || 0) + 1) > 2;
    let saidStep = false, saidRec = false, saidBack = false, saidFound = false, firstStart = true;
    const count = o => { r.step({ phase: 1, ...o }); };

    function dfs(a, b, nodeId, dir, lineNo) {
      const from = pathCells.length ? pathCells[pathCells.length - 1] : null;
      const node = nodes[nodeId];
      const sofar = spelled();
      const where = from ? `${dir[0].toUpperCase() + dir.slice(1)} from ${at(from[0], from[1])}` : '';
      if (a < 0 || b < 0 || a === R || b === C) {
        count({
          routine: rep('off'), recap: `${dir} from ${at(from[0], from[1])}: off the board`,
          lines: [lineNo, 21], views: views({ hot: [] }),
          html: `<p>${where} would be ${a < 0 || a === R ? `row ${a}` : `column ${b}`}, <span class="no">which is off the board.</span> That call returns at once.</p>`,
        });
        return;
      }
      const ch = board[a][b];
      const used = pathCells.some(([x, y]) => x === a && y === b);
      if (used) {
        vr = a; vc = b; vch = HASH;
        count({
          routine: rep('used'), recap: `${dir} from ${at(from[0], from[1])}: cell ${at(a, b)} already in use`,
          lines: [lineNo, 22, 23], views: views({ cell: [a, b, 'read'], hot: ['ch'] }),
          html: `<p>${where} is ${at(a, b)}. <span class="no">That cell is already part of this path</span> (the code reads ${HASH} there, not '${esc(ch)}'), and a cell may be used only once per word. Return.</p>`,
        });
        return;
      }
      const child = node.kids[ch];
      if (child == null) {
        vr = a; vc = b; vch = `'${ch}'`;
        const kidsTxt = node.children.length ? node.children.map(id => `'${esc(nodes[id].label)}'`).join(', ') : 'nothing';
        if (!from) {
          count({
            routine: rep('start-fail'), recap: `start ${at(a, b)} '${ch}': no word starts with '${ch}'`,
            lines: [14, 15, 16, 22, 23], views: views({ cell: [a, b, 'read'], trie: { 0: 'cur' }, hot: ['r', 'c', 'ch'] }),
            html: `<p>${firstStart ? 'The board is scanned cell by cell, each one tried as the first letter of a word. ' : ''}Start at ${at(a, b)}, letter '${esc(ch)}'. The root's children are ${kidsTxt}. <span class="no">No word starts with '${esc(ch)}',</span> so this start is dropped without looking at a single neighbour.</p>`,
          });
          firstStart = false;
        } else {
          count({
            routine: rep('nochild'), recap: `${dir} from ${at(from[0], from[1])}: '${ch}' does not continue "${sofar}"`,
            lines: [lineNo, 22, 23], views: views({ cell: [a, b, 'read'], hot: ['ch'] }),
            html: `<p>${where} is ${at(a, b)}, letter '${esc(ch)}'. ${node.children.length ? `After "${esc(sofar)}" the trie continues only with ${kidsTxt}.` : `The trie has no letters after "${esc(sofar)}".`} <span class="no">No word starts with "${esc(sofar + ch)}",</span> so return without going further.</p>`,
          });
        }
        return;
      }
      /* step onto the cell */
      pathCells.push([a, b]); pathNodes.push(child);
      vr = a; vc = b; vch = `'${ch}'`;
      const cn = nodes[child];
      const word = cn.word;
      let foundHtml = '', resMark = null;
      if (word) {
        res.push(word); cn.word = null; foundAt[child] = word; resMark = res.length - 1;
        foundHtml = `<p><span class="eq">This trie node holds the word ${q(word)}: found.</span> Add it to <code>res</code>${saidFound ? '' : L(' and wipe <code>node.word</code>, so the same word is not reported again if another path spells it', ' and set <code>node.word</code> back to <code>None</code>, so the same word is not reported again if another path spells it')}. ${cn.children.length ? 'The node has children, so a longer word may still continue from here.' : ''}</p>`;
        saidFound = true;
      }
      const lead = from
        ? `<p>${where} is ${at(a, b)}, letter '${esc(ch)}'. <span class="eq">The trie node for "${esc(sofar)}" has a child '${esc(ch)}',</span> so "${esc(sofar + ch)}" still begins a word. Step onto the cell and down to that trie node.</p>`
        : `<p>${firstStart ? 'The board is scanned cell by cell, each one tried as the first letter of a word. ' : ''}Start at ${at(a, b)}, letter '${esc(ch)}'. <span class="eq">The root has a child '${esc(ch)}',</span> so some word starts with it. Step onto the cell and down to that trie node.</p>`;
      if (!from) firstStart = false;
      const stepNote = saidStep ? '' : `<p>The cell is now marked as in use (the code writes ${HASH} into it) so this path cannot come back to it. Next the ${L('method', 'function')} tries the four neighbours by calling itself. That is <b>recursion</b>: each call goes one cell further and then comes back here. Going as deep as possible before trying the next direction is called <b>DFS</b> (depth-first search).</p>`;
      saidStep = true;
      count({
        lines: word ? [lineNo, 22, 23, 24, 25, 26, 27, 29] : [lineNo, 22, 23, 24, 29],
        views: views(word ? { trie: { [child]: 'match' }, cell: [a, b, 'match'], hot: ['ch', 'letters so far'], resMark } : { hot: ['ch', 'letters so far'] }),
        html: lead + foundHtml + stepNote,
      });
      DIRS.forEach(([da, db, name, ln]) => dfs(a + da, b + db, child, name, ln));
      /* backtrack */
      const was = spelled();
      pathCells.pop(); pathNodes.pop();
      const back = pathCells.length ? pathCells[pathCells.length - 1] : null;
      vr = a; vc = b; vch = `'${ch}'`;
      count({
        routine: rep('back'), recap: `all four directions from ${at(a, b)} tried: '${ch}' put back, path is "${spelled()}"`,
        lines: [34], views: views({ cell: [a, b, 'read'], hot: ['letters so far'] }),
        html: `<p>All four directions from ${at(a, b)} have been tried, so the path "${esc(was)}" is finished. Put '${esc(ch)}' back into the cell, which frees it for other paths, and return ${back ? `to ${at(back[0], back[1])}` : 'to the scan of start cells'}.</p>${saidBack ? '' : '<p>Undoing a step so that other choices can be tried is called <b>backtracking</b>.</p>'}`,
      });
      saidBack = true;
    }

    for (let a = 0; a < R; a++) for (let b = 0; b < C; b++) dfs(a, b, 0, '', 16);

    vr = '–'; vc = '–'; vch = '–';
    const missing = words.filter(w => !res.includes(w));
    r.step({
      phase: 1, lines: [17], done: true, views: views(),
      answer: { label: 'Words found', text: res.length ? `[${L(res, res.map(w => `"${w}"`)).join(', ')}]` : '[] (none)' },
      html: `<p>Every cell has been tried as a starting point.</p><p>${res.length ? `<span class="eq">Found: ${res.map(q).join(', ')}.</span>` : `<span class="no">No word can be spelled on this board.</span>`}${missing.length && res.length ? ` Not on the board: ${missing.map(q).join(', ')}.` : ''}</p><p>This is complete because a path was dropped only when its letters began no word, a cell was already in use, or the board ended, and none of those can lead to a word.</p>`,
    });
    return r.finish();
  }

  const insight = ends => `<span class="k">dfs(r, c, node): the path so far spells the letters from the root to node</span>
off the board, cell in use, or no child for this letter → return
${ends} → a whole word has been spelled: add it once
<span class="k">mark the cell before the 4 calls, un-mark it after (backtrack)</span>`;

  AlgoLab.register({
    id: 'word-search-ii',
    category: 'Tries',
    title: 'Word Search II',
    subtitle: 'Walk the board and a trie of the words together',
    goal: 'Find which words from a list can be traced on a letter board by moving between side-by-side cells, using each cell at most once per word.',
    complexity: 'O(R · C · 4 · 3^(L-1)) time · O(total letters) space  (L = longest word)',
    idea: 'Find every listed word that can be spelled along a path of neighbouring cells. Running a separate board search for each word repeats work. Store all words in a trie and run one depth-first search from each cell, moving down the trie with every step: if the trie has no child for the next letter, no word continues and the path is cut immediately.',
    insight: both(insight('node.word set'), insight('node.word is not None')),
    code: { lang: 'Java', lines: CODE },
    presets: [
      { label: 'oath, eat, oak', values: { board: [['o', 'a', 'a', 'n'], ['e', 't', 'a', 'e'], ['i', 'h', 'k', 'r']], words: ['oath', 'eat', 'oak'] } },
      { label: 'word inside a word', values: { board: [['c', 'a', 't'], ['x', 'r', 's']], words: ['cat', 'cats', 'car'] } },
      { label: 'cannot reuse a cell', values: { board: [['a', 'b']], words: ['ab', 'aba'] } },
      { label: 'nothing found', values: { board: [['a', 'b'], ['c', 'd']], words: ['ad', 'dab'] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the cell the path has reached, and its trie node' },
      { tone: 'read', label: 'comparing: the cell being checked or handed back' },
      { tone: 'match', label: 'accepted: a word found (its last cell, its trie node, its entry in res)' },
      { tone: 'path', label: 'remembered: earlier cells and trie nodes of the current path' },
    ],
    answerHint: 'The listed words that can be traced on the board.',
    openAt: 9,
    build,
  });
})();
