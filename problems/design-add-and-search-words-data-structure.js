/* Design Add And Search Words Data Structure: a trie whose search treats '.' as "any one letter" by trying every child. */
(function () {
  const { recorder, esc, both } = AlgoLab;

  const CODE = [
    'class WordDictionary {',
    '    // TrieNode: TrieNode[26] next, boolean end',
    '    TrieNode root = new TrieNode();',
    '',
    '    void addWord(String word) {',
    '        TrieNode node = root;',
    '        for (char c : word.toCharArray()) {',
    '            int k = c - \'a\';',
    '            if (node.next[k] == null)',
    '                node.next[k] = new TrieNode();',
    '            node = node.next[k];',
    '        }',
    '        node.end = true;',
    '    }',
    '',
    '    boolean search(String word) {',
    '        return dfs(word, 0, root);',
    '    }',
    '',
    '    boolean dfs(String word, int i, TrieNode node) {',
    '        if (i == word.length()) return node.end;',
    '        char c = word.charAt(i);',
    '        if (c == \'.\') {',
    '            for (TrieNode child : node.next)',
    '                if (child != null && dfs(word, i + 1, child))',
    '                    return true;',
    '            return false;',
    '        }',
    '        TrieNode child = node.next[c - \'a\'];',
    '        return child != null && dfs(word, i + 1, child);',
    '    }',
    '}',
  ];
  const ln = t => CODE.findIndex(l => l.includes(t)) + 1;
  const LN = {
    cls: ln('class WordDictionary'), root: ln('TrieNode root'), add: ln('void addWord'), aRoot: ln('TrieNode node = root'), aFor: ln('word.toCharArray'),
    k: ln('int k'), make: ln('if (node.next[k] == null)'), move: ln('node = node.next[k]'), end: ln('node.end = true'),
    search: ln('boolean search'), sCall: ln('return dfs(word, 0, root)'), dfs: ln('boolean dfs'), base: ln('i == word.length()'), ch: ln('word.charAt(i)'),
    dot: ln('if (c == \'.\')'), forc: ln('for (TrieNode child'), rec: ln('return true;'), retF: ln('return false;'), get: ln('node.next[c - \'a\']'), ret: ln('return child != null'),
  };

  function build({ words, searches }, L) {
    const TRUE = L('true', 'True'), FALSE = L('false', 'False'), ADD = L('addWord', 'add_word'), DFS = L('dfs', 'self.dfs');
    const B = v => (v ? TRUE : FALSE);
    const queries = String(searches).toLowerCase().split(',').filter(Boolean);
    if (!queries.length || queries.length > 4) throw new Error('Searches: enter 1 to 4 patterns separated by commas.');
    if (queries.some(q => !/^[a-z.]+$/.test(q))) throw new Error('Searches: use letters a to z and dots only.');
    if (queries.some(q => q.length > 6)) throw new Error('Searches: keep each pattern to 6 characters.');

    const r = recorder(['Add words', 'Search']);
    const nodes = [{ id: 0, label: '•', children: [], kids: {}, spell: '' }];
    const ends = {};
    const results = [];                    /* true / false per finished search */
    let vars = { call: '–', word: '–', i: '–', c: '–' }, hot = [];
    let dead = {}, path = [];              /* per search: ruled-out nodes, edges on the current route */
    let qi = -1;
    const setVars = (call, word, i) => {
      vars = { call, word: `"${word}"`, i: i == null ? '–' : i, c: i == null || i >= word.length ? '–' : `'${word[i]}'` };
      hot = i == null ? [] : ['i', 'c'];
    };
    const views = (extra = {}, edges) => {
      const marks = {}, notes = {}, em = {};
      Object.keys(ends).forEach(id => { marks[id] = 'match'; notes[id] = 'end'; });
      Object.keys(dead).forEach(id => { marks[id] = 'dim'; });
      path.forEach(([a, b]) => { em[a + '>' + b] = 'path'; });
      const qm = {};
      queries.forEach((_, j) => { if (j < results.length) qm[j] = results[j] ? 'match' : 'bad'; else if (j === qi) qm[j] = 'cur'; });
      return [
        { type: 'tree', label: 'trie', root: 0, nodes: nodes.map(n => ({ id: n.id, label: n.label, children: n.children })),
          marks: { ...marks, ...extra }, notes, edgeMarks: { ...em, ...(edges || {}) } },
        { type: 'array', label: 'searches ("." stands for any one letter)', items: queries, marks: qm, showIndex: false },
        { type: 'vars', items: vars, hot },
      ];
    };
    const ans = () => (results.length ? { label: 'Results', text: results.map((v, j) => `${queries[j]} → ${B(v)}`).join(',  ') } : undefined);
    const at = n => (n.id === 0 ? 'the root' : `the node for "${esc(n.spell)}"`);
    const At = n => (n.id === 0 ? 'The root' : `The node for "${esc(n.spell)}"`);
    const q = w => `"${esc(w)}"`;

    r.step({
      phase: 0, lines: [LN.cls, LN.root], views: views({ 0: 'cur' }),
      html: `<p><b>Goal:</b> build a dictionary that stores the word${words.length === 1 ? '' : 's'} ${words.map(q).join(', ')} and then answers the search${queries.length === 1 ? '' : 'es'} ${queries.map(q).join(', ')}. In a search, a dot <b>.</b> may stand for any one letter.</p>`
        + `<p><b>The plan:</b> comparing a pattern with every stored word, letter by letter, gets slow when there are many words. Store the words in a trie instead, so words with the same beginning share one path, and let a dot try every branch below the current node.</p>`,
    });
    r.step({
      phase: 0, lines: [LN.cls, LN.root], views: views({ 0: 'cur' }),
      html: `<p><b>Reading the picture:</b> a <b>trie</b> is a tree of letters in which the path from the top down to a node spells the beginning of a word. So far it has only its empty top node •, called the root. A node gets the note <b>end</b> when a whole word finishes there. ${L('In the code each node has <code>next</code>, 26 slots (one per letter) that are <code>null</code>, meaning empty, until a child is created.', 'In the code each node has <code>next</code>, a dictionary (a <code>dict</code>, Python\'s hash map) from a letter to the child node for that letter. It is empty until a child is created.')}</p>`
        + `<p>The row <code>searches</code> lists the patterns to look up later. The chips show <code>call</code> (the method running), <code>word</code>, and <code>i</code> and <code>c</code>: the position in the word, counted from 0, and the character there.</p>`,
    });

    /* ---- addWord ---- */
    const seen = {};
    const repeat = kind => (seen[kind] = (seen[kind] || 0) + 1) > 2;
    words.forEach((word, wi) => {
      let node = nodes[0], made = 0, shared = 0, lastQuiet = false;
      for (let i = 0; i < word.length; i++) {
        const c = word[i], from = node;
        setVars(ADD, word, i);
        const head = i === 0 ? `<p><code>${ADD}(${q(word)})</code> (word ${wi + 1} of ${words.length}): start at the root and walk down one letter at a time.</p>` : '';
        if (from.kids[c] == null) {
          const n = { id: nodes.length, label: c, children: [], kids: {}, spell: from.spell + c };
          nodes.push(n);
          from.kids[c] = n.id;
          from.children = Object.keys(from.kids).sort().map(x => from.kids[x]);
          node = n;
          const firstEver = !seen.create;
          lastQuiet = repeat('create') && made > 0 && i > 0;
          made++;
          r.step({
            phase: 0, routine: lastQuiet, recap: `created '${c}' under ${at(from)}`,
            lines: i === 0 ? [LN.add, LN.aRoot, LN.aFor, LN.k, LN.make, LN.make + 1, LN.move] : [LN.aFor, LN.k, LN.make, LN.make + 1, LN.move],
            views: views({ [n.id]: 'cur' }, { [from.id + '>' + n.id]: 'cur' }),
            html: `${head}<p>Letter ${i} is <b>'${c}'</b>. ${At(from)} has no child for '${c}', so create one and step down into it. The path now spells ${q(n.spell)}.</p>`
              + (firstEver ? L(`<p>In the code, <code>k = c - 'a'</code> turns the letter into a number from 0 to 25, the slot of <code>next</code> where that letter's child lives.</p>`, `<p>In the code the letter itself is the key: <code>node.next[c]</code> is where that letter's child lives.</p>`) : ''),
          });
        } else {
          node = nodes[from.kids[c]];
          lastQuiet = repeat('reuse') && shared > 0 && i > 0;
          shared++;
          r.step({
            phase: 0, routine: lastQuiet, recap: `reused the node for '${c}' under ${at(from)}`,
            lines: i === 0 ? [LN.add, LN.aRoot, LN.aFor, LN.k, LN.make, LN.make + 1, LN.move] : [LN.aFor, LN.k, LN.make, LN.make + 1, LN.move],
            views: views({ [node.id]: 'cur' }, { [from.id + '>' + node.id]: 'cur' }),
            html: `${head}<p>Letter ${i} is <b>'${c}'</b>. ${At(from)} already has a child for '${c}', because an earlier word also begins with ${q(node.spell)}. Reuse it and step down: nothing new is created.</p>`,
          });
        }
      }
      const already = !!ends[node.id];
      ends[node.id] = true;
      setVars(ADD, word, null);
      r.step({
        phase: 0, lines: [LN.end], views: views(),
        html: `<p>All letters of ${q(word)} are in place${lastQuiet ? `: ${shared ? `${shared} reused, ` : ''}${made} created` : ''}. ${already ? 'This node already carries <b>end</b>, so adding the same word again changes nothing.' : `Mark the last node as the <span class="eq">end of a word</span>. Without the mark, the trie could not tell the word ${q(word)} from the mere beginning of a longer word.`}</p>`,
      });
    });

    /* ---- search ---- */
    let saidRec = false, saidBase = false, saidDot = false, lead = '';
    const take = () => { const t = lead; lead = ''; return t; };
    const kill = id => { dead[id] = true; nodes[id].children.forEach(kill); };

    function dfs(word, i, node) {
      setVars('search', word, i);
      if (i === word.length) {
        const ok = !!ends[node.id];
        const first = !saidBase; saidBase = true;
        r.step({
          phase: 1, lines: [LN.dfs, LN.base], views: views({ [node.id]: ok ? 'match' : 'bad' }), answer: ans(),
          html: `<p>${take()}<code>i = ${i}</code> equals the length of ${q(word)}: every character has been matched, and we stand on ${at(node)}. ${ok
            ? `<span class="eq">It carries <b>end</b>, so a stored word finishes exactly here.</span> This call returns ${TRUE}.`
            : `<span class="no">It has no <b>end</b> note</span>, so "${esc(node.spell)}" is only the beginning of a longer word. This call returns ${FALSE}.`}</p>`
            + (first ? `<p>This test is the <b>base case</b>: the situation where the method can answer at once, without calling itself again.</p>` : ''),
        });
        return ok;
      }
      const c = word[i];
      if (c === '.') {
        const kids = node.children.slice();
        if (!kids.length) {
          r.step({
            phase: 1, lines: [LN.ch, LN.dot, LN.forc, LN.retF], views: views({ [node.id]: 'bad' }), answer: ans(),
            html: `<p>${take()}Character ${i} is <b>'.'</b>, which needs some letter here. <span class="no">But ${at(node)} has no children at all</span>, so no stored word continues past this point. This call returns ${FALSE}.</p>`,
          });
          return false;
        }
        const km = {};
        kids.forEach(id => { km[id] = 'read'; });
        const first = !saidDot; saidDot = true;
        r.step({
          phase: 1, lines: [LN.ch, LN.dot, LN.forc], views: views({ [node.id]: 'cur', ...km }), answer: ans(),
          html: `<p>${take()}Character ${i} is <b>'.'</b>: any letter fits. ${kids.length === 1
            ? `${At(node)} has one child, '${nodes[kids[0]].label}', so that is the only letter the dot can be here. Try it, asking: do the remaining characters match below this child?`
            : `${At(node)} has ${kids.length} children, ${kids.map(id => `'${nodes[id].label}'`).join(', ')}, and the search cannot know which one is right. So it tries each in turn, asking: do the remaining characters match below this child?`}</p>`
            + (first ? L(`<p>The <code>for</code> loop looks at all 26 slots of <code>node.next</code> and skips the empty ones (<code>child != null</code> means "this slot holds a child").</p>`, `<p>The <code>for</code> loop visits only the children that exist. <code>node.next.items()</code> gives (letter, child) pairs, and <code>sorted</code> puts them in alphabetical order.</p>`) : ''),
        });
        for (let n = 0; n < kids.length; n++) {
          const kid = nodes[kids[n]];
          path.push([node.id, kid.id]);
          setVars('search', word, i);
          const why = !saidRec;
          saidRec = true;
          r.step({
            phase: 1, lines: [LN.forc, LN.rec - 1, LN.rec, LN.dfs], views: views({ [kid.id]: 'cur' }), answer: ans(),
            html: `<p>${take()}Let the dot be <b>'${kid.label}'</b>: call <code>${DFS}(word, ${i + 1}, child)</code> to match the rest of the pattern, from position ${i + 1}, below the node for "${esc(kid.spell)}".</p>`
              + (why ? `<p>Here <code>dfs</code> calls itself. That is <b>recursion</b>: the method calls itself and, when that inner call has its answer, comes back to this exact spot in the loop. If the answer is ${FALSE}, the loop simply moves on to the next child.</p>` : ''),
          });
          if (dfs(word, i + 1, kid)) return true;
          path.pop();
          kill(kid.id);
          setVars('search', word, i);
          if (n < kids.length - 1) lead = `The branch under '${kid.label}' returned ${FALSE}, so we are back at ${at(node)}, still inside its loop for character ${i}. `;
          else {
            r.step({
              phase: 1, lines: [LN.forc, LN.retF], views: views({ [node.id]: 'bad' }), answer: ans(),
              html: `<p>The branch under '${kid.label}' returned ${FALSE}${kids.length === 1 ? ', and it was the only child' : ' too, and it was the last child'} of ${at(node)}. <span class="no">No letter works for the dot at position ${i}</span>, so this call returns ${FALSE}.</p>`,
            });
          }
        }
        return false;
      }
      const next = node.kids[c];
      if (next == null) {
        r.step({
          phase: 1, lines: [LN.ch, LN.get, LN.ret], views: views({ [node.id]: 'bad' }), answer: ans(),
          html: `<p>${take()}Character ${i} is <b>'${c}'</b>. <span class="no">${At(node)} has no child for '${c}'</span>: no stored word continues this way. This call returns ${FALSE}.</p>`,
        });
        return false;
      }
      const kid = nodes[next];
      path.push([node.id, kid.id]);
      const had = !!lead;
      r.step({
        phase: 1, routine: repeat('follow') && !had, recap: `followed '${c}' down to the node for "${kid.spell}"`,
        lines: [LN.ch, LN.get, LN.ret, LN.dfs], views: views({ [kid.id]: 'cur' }), answer: ans(),
        html: `<p>${take()}Character ${i} is the plain letter <b>'${c}'</b>. ${At(node)} has a child for it, so step down and go on with character ${i + 1}: <code>${DFS}(word, ${i + 1}, child)</code>.</p>`,
      });
      if (dfs(word, i + 1, kid)) return true;
      path.pop();
      return false;
    }

    queries.forEach((word, j) => {
      qi = j; dead = {}; path = []; lead = '';
      setVars('search', word, 0);
      r.step({
        phase: 1, lines: [LN.search, LN.sCall, LN.dfs], views: views({ 0: 'cur' }), answer: ans(),
        html: `<p><code>search(${q(word)})</code>: ${word.includes('.') ? `the pattern has ${word.split('.').length - 1 === 1 ? 'a dot' : 'dots'}, so some positions accept any letter.` : 'no dots, so every character must match exactly.'} It calls <code>${L('dfs(word, 0, root)', 'self.dfs(word, 0, self.root)')}</code>.</p>`
          + (j === 0 ? `<p><code>dfs(word, i, node)</code> answers one question: starting at <code>node</code>, can the characters of <code>word</code> from position <code>i</code> to the end be matched by walking down, finishing on a node marked <b>end</b>?</p>` : ''),
      });
      const ok = dfs(word, 0, nodes[0]);
      results.push(ok);
      setVars('search', word, null);
      const last = path.length ? path[path.length - 1][1] : 0;
      const pm = {};
      if (ok) path.forEach(([, b]) => { pm[b] = 'match'; });
      r.step({
        phase: 1, lines: [LN.sCall], views: views(pm), answer: ans(),
        html: ok
          ? `<p>Every call on the way back up passes the ${TRUE} along. <span class="eq">search(${q(word)}) returns ${TRUE}</span>: the purple route spells "${esc(nodes[last].spell)}", a stored word that fits the pattern.</p>`
          : `<p>The ${FALSE} travels back up to the first call. <span class="no">search(${q(word)}) returns ${FALSE}</span>: no stored word fits the pattern.</p>`,
      });
    });

    qi = -1; dead = {}; path = [];
    vars = { call: '–', word: '–', i: '–', c: '–' }; hot = [];
    const yes = results.filter(Boolean).length;
    r.step({
      phase: 1, lines: [LN.search, LN.sCall], views: views(), done: true, answer: ans(),
      html: `<p>All searches are answered: <span class="eq">${yes} ${TRUE}</span>, <span class="no">${results.length - yes} ${FALSE}</span>.</p><div class="calc">${results.map((v, j) => `${esc(queries[j])} → <b>${B(v)}</b>`).join(' &nbsp; ')}</div>`
        + `<p>The answers are correct because a plain letter can only follow its own child, a dot tries every child, and ${TRUE} is returned only when the walk uses up the whole pattern on a node marked <b>end</b>.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'design-add-and-search-words-data-structure',
    category: 'Tries',
    title: 'Design Add And Search Words Data Structure',
    subtitle: 'A trie where "." tries every branch',
    goal: 'Store words, then answer whether a pattern matches a stored word, where a dot can be any one letter.',
    complexity: both('addWord O(length) · search O(length) without dots, up to O(26^dots · length) with dots', 'add_word O(length) · search O(length) without dots, up to O(26^dots · length) with dots'),
    idea: 'Store words and search for patterns in which <code>.</code> matches any single letter. Comparing the pattern with every stored word is slow. A trie (a tree of letters where each path from the top spells the beginning of a word) lets plain letters follow one child each; at a dot the search tries every child and comes back if a branch fails.',
    insight: both(`i == word.length()   <span class="k">→ answer is node.end</span>
c is a letter        <span class="k">→ follow that one child, or false if it is missing</span>
c is '.'             <span class="k">→ try every child; true as soon as one succeeds</span>`,
    `i == len(word)       <span class="k">→ answer is node.end</span>
c is a letter        <span class="k">→ follow that one child, or False if it is missing</span>
c is "."             <span class="k">→ try every child; True as soon as one succeeds</span>`),
    code: { lang: 'Java', lines: CODE },
    inputs: [
      { id: 'words', label: 'Words to add (up to 4)', type: 'words', max: 4, maxLen: 5, value: ['bad', 'dad', 'mad'] },
      { id: 'searches', label: 'Searches, comma separated (up to 4, "." = any letter)', type: 'text', max: 27, min: 1, value: 'pad,bad,.ad,b..' },
    ],
    presets: [
      { label: 'bad dad mad', values: { words: ['bad', 'dad', 'mad'], searches: 'pad,bad,.ad,b..' } },
      { label: 'dot backs out of a branch', values: { words: ['cat', 'car', 'dog'], searches: 'c.t,..g,do' } },
      { label: 'only dots', values: { words: ['a', 'ab'], searches: '.,..,...' } },
      { label: 'every branch fails', values: { words: ['hat', 'hit', 'hot'], searches: 'h.t,h.d' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the node the search or insert stands on' },
      { tone: 'read', label: 'looking at: the children a dot may try' },
      { tone: 'match', label: both('accepted: a node where a word ends, a route that matched, a search that returned true', 'accepted: a node where a word ends, a route that matched, a search that returned True') },
      { tone: 'bad', label: both('rejected: the node where a walk failed, a search that returned false', 'rejected: the node where a walk failed, a search that returned False') },
      { tone: 'path', label: 'remembered: the route of the calls still waiting for an answer' },
      { tone: 'dim', label: both('ruled out: a branch that already returned false in this search', 'ruled out: a branch that already returned False in this search') },
    ],
    openAt: 24,
    build,
  });
})();
