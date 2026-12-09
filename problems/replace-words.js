/* Replace Words: put the roots in a trie, then walk each sentence word down it and stop at the first end mark. */
(function () {
  const { recorder, esc, both } = AlgoLab;

  const CODE = [
    '// TrieNode: TrieNode[26] next, boolean end',
    'static String replaceWords(List<String> dictionary,',
    '                           String sentence) {',
    '    TrieNode trie = new TrieNode();',
    '    for (String root : dictionary) {',
    '        TrieNode node = trie;',
    '        for (char c : root.toCharArray()) {',
    '            if (node.next[c - \'a\'] == null)',
    '                node.next[c - \'a\'] = new TrieNode();',
    '            node = node.next[c - \'a\'];',
    '        }',
    '        node.end = true;',
    '    }',
    '    StringBuilder out = new StringBuilder();',
    '    for (String word : sentence.split(" ")) {',
    '        if (out.length() > 0) out.append(\' \');',
    '        out.append(shortestRoot(trie, word));',
    '    }',
    '    return out.toString();',
    '}',
    '',
    'static String shortestRoot(TrieNode trie, String word) {',
    '    TrieNode node = trie;',
    '    for (int i = 0; i < word.length(); i++) {',
    '        node = node.next[word.charAt(i) - \'a\'];',
    '        if (node == null) return word;',
    '        if (node.end) return word.substring(0, i + 1);',
    '    }',
    '    return word;',
    '}',
  ];
  const at = s => CODE.findIndex(l => l.includes(s)) + 1;
  const LN = {
    sig: at('static String replaceWords'), trie: at('TrieNode trie = new'), forRoot: at('for (String root'), insNode: at('        TrieNode node = trie;'),
    insFor: at('root.toCharArray'), ifNull: at('== null)'), make: at('] = new TrieNode()'), move: at('node = node.next[c'), end: at('node.end = true'),
    out: at('StringBuilder out'), forWord: at('sentence.split'), space: at('out.length()'), append: at('out.append(shortestRoot'), ret: at('return out.toString'),
    sr: at('static String shortestRoot'), srNode: CODE.lastIndexOf('    TrieNode node = trie;') + 1, srFor: at('i < word.length()'), srMove: at('word.charAt(i)'),
    srNull: at('if (node == null) return word'), srEnd: at('if (node.end) return'), srWord: CODE.lastIndexOf('    return word;') + 1,
  };

  function build({ dictionary, sentence }, L) {
    const dict = dictionary.slice(), words = sentence.slice();
    if (!dict.length) throw new Error('Give at least one root.');
    if (!words.length) throw new Error('Give at least one sentence word.');
    const r = recorder(['Build the trie of roots', 'Replace each word']);
    const nodes = [{ id: 0, label: '•', children: [], kids: {} }];
    const ends = {};
    const status = {};                 /* sentence index -> tone once the word is settled */
    const out = [];
    let wi = null, vars = { word: '–', i: '–', c: '–' }, hot = [];
    const q = s => `"${esc(s)}"`;

    const views = (extra, edges) => {
      const marks = {}, notes = {};
      Object.keys(ends).forEach(id => { marks[id] = 'match'; notes[id] = 'end'; });
      const sm = { ...status };
      if (wi != null && !(wi in sm)) sm[wi] = 'cur';
      return [
        { type: 'tree', label: 'trie of roots', root: 0,
          nodes: nodes.map(n => ({ id: n.id, label: n.label, children: n.children })),
          marks: { ...marks, ...(extra || {}) }, notes, edgeMarks: edges || {} },
        { type: 'array', label: 'sentence, cut into words', items: words, marks: sm, pointers: { word: wi }, showIndex: false },
        { type: 'array', label: L('out (the new sentence)', 'out (the words of the new sentence)'), items: out, marks: Object.fromEntries(out.map((_, k) => [k, status[k]])), showIndex: false, emptyText: '(empty so far)' },
        { type: 'vars', items: vars, hot },
      ];
    };
    const setVars = (word, i) => { vars = { word: `"${word}"`, i: i == null ? '–' : i, c: i == null ? '–' : `'${word[i]}'` }; hot = i == null ? [] : ['i', 'c']; };

    r.step({
      phase: 0, lines: [LN.sig, LN.trie], views: views({ 0: 'cur' }),
      html: `<p><b>Goal:</b> the dictionary holds ${dict.length === 1 ? 'the root' : 'the roots'} ${dict.map(q).join(', ')}. In the sentence ${q(words.join(' '))}, replace every word that starts with a root by that root. If several roots fit, use the shortest one.</p>`
        + `<p><b>The plan:</b> the obvious way tries every root against every word, letter by letter, which is slow when there are many roots. Instead store all roots in one tree of letters, called a trie. Then each word is walked down the tree once, and the first root it runs into is the shortest.</p>`,
    });
    r.step({
      phase: 0, lines: [LN.sig, LN.trie], views: views({ 0: 'cur' }),
      html: `<p><b>Reading the picture:</b> the <b>trie</b> so far has only its empty top node •. Each node added below it is one letter, and the path from the top down to a node spells the beginning of a root. A node gets the note <b>end</b> (green) when a whole root finishes there. The row <b>sentence</b> shows the words to check and the row <b>out</b> collects the new sentence. The chips show the <code>word</code> being handled, <code>i</code>, the position of its current letter counted from 0, and that letter <code>c</code>.</p>`,
    });

    const seen = {};
    const repeat = kind => (seen[kind] = (seen[kind] || 0) + 1) > 2;
    const under = s => (s ? `under "${esc(s)}"` : 'under the top node');
    let kSaid = false;
    const kNote = () => { if (kSaid) return ''; kSaid = true; return L(` In the code, <code>c - 'a'</code> turns the letter into a number from 0 to 25, the slot for that letter in the node's array <code>next</code>.`, ` In the code, each node's <code>next</code> is a <code>dict</code> (Python's hash map) from a letter to the child node. The letter itself is the key: <code>node.next[c]</code>.`); };
    const pl = k => `${k} ${k === 1 ? 'node' : 'nodes'}`;

    /* ---- phase 0: insert the roots ---- */
    dict.forEach((word, di) => {
      let node = 0, shared = 0, made = 0;
      setVars(word, null);
      r.step({
        phase: 0, lines: [LN.forRoot, LN.insNode], views: views({ 0: 'cur' }),
        html: `<p>Insert root <b>${q(word)}</b> (${di + 1} of ${dict.length}). Every insert starts at the top node and walks down one letter at a time.</p>`,
      });
      for (let i = 0; i < word.length; i++) {
        const c = word[i], from = node;
        setVars(word, i);
        if (nodes[node].kids[c] == null) {
          const n = { id: nodes.length, label: c, children: [], kids: {} };
          nodes.push(n);
          nodes[node].kids[c] = n.id;
          nodes[node].children = Object.keys(nodes[node].kids).sort().map(ch => nodes[node].kids[ch]);
          const quiet = repeat('create') && made > 0;
          made++;
          node = n.id;
          r.step({
            routine: quiet, recap: `created '${c}' ${under(word.slice(0, i))}`,
            lines: [LN.insFor, LN.ifNull, LN.make, LN.move], views: views({ [node]: 'cur' }, { [from + '>' + node]: 'cur' }),
            html: `<p>Letter ${i} is <b>'${c}'</b>. ${from === 0 ? 'The top node' : `The node for ${q(word.slice(0, i))}`} has no child for '${c}' yet, so create one and step down into it. The path from the top now spells ${q(word.slice(0, i + 1))}.${kNote()}</p>`,
          });
        } else {
          node = nodes[node].kids[c];
          shared++;
          r.step({
            routine: repeat('reuse') && shared > 1, recap: `reused the node for '${c}' ${under(word.slice(0, i))}`,
            lines: [LN.insFor, LN.ifNull, LN.move], views: views({ [node]: 'cur' }, { [from + '>' + node]: 'cur' }),
            html: `<p>Letter ${i} is <b>'${c}'</b>. A child for '${c}' already exists, because an earlier root also begins with ${q(word.slice(0, i + 1))}. Reuse it and step down. Roots with the same beginning share nodes.${kNote()}</p>`,
          });
        }
      }
      const already = !!ends[node];
      ends[node] = true;
      setVars(word, null);
      r.step({
        lines: [LN.end], views: views({}, {}),
        html: `<p>All ${word.length} letters of ${q(word)} are placed: ${pl(made)} created, ${pl(shared)} reused. ${already ? 'This node already carries the end mark, so nothing changes.' : `Mark the last node as the <span class="eq">end of a root</span>. Without the mark, the trie could not tell the whole root ${q(word)} apart from the first letters of a longer root.`}</p>`,
      });
    });

    /* ---- phase 1: walk every sentence word ---- */
    let outSaid = false;
    const outNote = () => { if (outSaid) return ''; outSaid = true; return L(` <code>out</code> is a <code>StringBuilder</code>, Java's tool for building a string piece by piece. A space is added before every word except the first.`, ` <code>out</code> is a list, and <code>out.append</code> adds the word at its end. When all words are in, <code>" ".join(out)</code> glues them into one string with a space between them.`); };
    const ansNow = () => ({ label: 'Sentence so far', text: out.length ? out.join(' ') : '(empty)' });
    const start = i => (i === 0 ? [LN.forWord, LN.sr, LN.srNode] : []);
    words.forEach((word, k) => {
      wi = k;
      let node = 0, settled = false;
      for (let i = 0; i < word.length && !settled; i++) {
        const c = word[i], from = node, next = nodes[node].kids[c];
        setVars(word, i);
        const intro = i === 0
          ? `<p>${k === 0 ? `The trie is ready. Now the sentence: <code>split(" ")</code> cuts it into its ${words.length} word${words.length === 1 ? '' : 's'}. ` : ''}Word ${k + 1} of ${words.length} is <b>${q(word)}</b>. <code>${L('shortestRoot', 'shortest_root')}</code> walks it down the trie from the top node.</p>`
          : '';
        if (next == null) {
          out.push(word); status[k] = 'done';
          r.step({
            phase: 1, lines: [...start(i), LN.srFor, LN.srMove, LN.srNull, LN.space, LN.append], views: views({ [from]: 'bad' }), answer: ansNow(),
            html: intro + `<p>Letter ${i} is <b>'${c}'</b>. ${from === 0 ? 'The top node' : `The node for ${q(word.slice(0, i))}`} has no child for '${c}'. <span class="no">No root begins with ${q(word.slice(0, i + 1))}</span>, so no root can start this word. It is kept as it is: ${q(word)} goes into <code>out</code>.${outNote()}</p>`,
          });
          settled = true;
        } else if (ends[next]) {
          node = next;
          const root = word.slice(0, i + 1);
          out.push(root); status[k] = 'match';
          r.step({
            phase: 1, lines: [...start(i), LN.srFor, LN.srMove, LN.srNull, LN.srEnd, LN.space, LN.append], views: views({ [node]: 'cur' }, { [from + '>' + node]: 'cur' }), answer: ansNow(),
            html: intro + `<p>Letter ${i} is <b>'${c}'</b>. The child exists, so step down, and this node carries the <b>end</b> mark: the letters walked so far, ${q(root)}, are a whole root.</p><div class="calc">"${esc(word)}"${L(`.substring(0, ${i} + 1)`, `[:${i} + 1]`)} = <b>"${esc(root)}"</b></div><p><span class="eq">${root === word ? `The word is the root itself, so ${q(root)} goes into <code>out</code>.` : `${q(word)} is replaced by ${q(root)}.`}</span> The walk stops at the first end mark it meets, and a longer root would lie further down, so this is the shortest root.${outNote()}</p>`,
          });
          settled = true;
        } else {
          node = next;
          r.step({
            phase: 1, routine: repeat('follow') && i > 0, recap: `"${word}": followed '${c}', ${`"${word.slice(0, i + 1)}"`} starts a root but is not a whole root`,
            lines: [...start(i), LN.srFor, LN.srMove, LN.srNull, LN.srEnd], views: views({ [node]: 'cur' }, { [from + '>' + node]: 'cur' }), answer: ansNow(),
            html: intro + `<p>Letter ${i} is <b>'${c}'</b>. The child exists, so step down: some root begins with ${q(word.slice(0, i + 1))}. This node has no <b>end</b> mark, so ${q(word.slice(0, i + 1))} is not a whole root yet. Keep walking.</p>`,
          });
        }
      }
      if (!settled) {
        out.push(word); status[k] = 'done';
        setVars(word, null);
        r.step({
          phase: 1, lines: [LN.srFor, LN.srWord, LN.space, LN.append], views: views({ [node]: 'read' }), answer: ansNow(),
          html: `<p>${q(word)} has run out of letters and the walk never met an <b>end</b> mark. The word is only the beginning of a root, not a root followed by more letters. <span class="no">Nothing to replace</span>: ${q(word)} goes into <code>out</code> unchanged.${outNote()}</p>`,
        });
      }
    });

    wi = null; vars = { word: '–', i: '–', c: '–' }; hot = [];
    const changed = words.filter((w, k) => status[k] === 'match' && out[k] !== w).length;
    r.step({
      phase: 1, lines: [LN.ret], views: views(), done: true, answer: { label: 'New sentence', text: out.join(' ') },
      html: `<p><span class="eq">The new sentence is ${q(out.join(' '))}.</span> ${changed ? `${changed} word${changed === 1 ? ' was' : 's were'} shortened to a root` : 'No word was shortened'}${words.some((w, k) => status[k] === 'done') ? '; the grey words had no root to start them' : ''}.</p><p>It is correct because a walk down the trie meets roots in order of length, so the first end mark it reaches belongs to the shortest root that starts the word. Each word costs at most one step per letter, however many roots there are.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'replace-words',
    category: 'Tries',
    title: 'Replace Words',
    subtitle: 'Walk each word down a trie of roots, stop at the first end mark',
    goal: 'Shorten every word of a sentence to the shortest dictionary root it starts with.',
    complexity: 'O(total letters) time and space',
    idea: 'A root is a short word, like "cat", that longer words such as "cattle" start with. Replace each sentence word by the shortest root that starts it. Testing every root against every word is slow when the dictionary is large. Put the roots in a trie (a tree with one letter per node), then walk each word down it: the first node marked as the end of a root gives the shortest root, and falling off the tree means no root fits.',
    insight: `<span class="k">walk the word down the trie, one letter per step</span>
no child for the letter   <span class="k">→ no root starts this word: keep it</span>
node marked end           <span class="k">→ shortest root found: use it</span>
letters run out           <span class="k">→ keep the word</span>`,
    code: { lang: 'Java', lines: CODE },
    inputs: [
      { id: 'dictionary', label: 'Roots (up to 4, each up to 5 letters)', type: 'words', max: 4, maxLen: 5, value: ['cat', 'bat', 'rat'] },
      { id: 'sentence', label: 'Sentence words (up to 7, each up to 8 letters)', type: 'words', max: 7, maxLen: 8, value: ['the', 'cattle', 'was', 'rattled', 'by', 'the', 'battery'] },
    ],
    presets: [
      { label: 'cat, bat, rat', values: { dictionary: ['cat', 'bat', 'rat'], sentence: ['the', 'cattle', 'was', 'rattled', 'by', 'the', 'battery'] } },
      { label: 'shortest root wins', values: { dictionary: ['cat', 'ca', 'bat'], sentence: ['cattle', 'battle', 'catch'] } },
      { label: 'nothing to replace', values: { dictionary: ['dog', 'cart'], sentence: ['the', 'car', 'do', 'cat'] } },
      { label: 'one-letter roots', values: { dictionary: ['a', 'b'], sentence: ['apple', 'banana', 'cherry', 'a'] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the trie node just stepped into, and the sentence word being walked' },
      { tone: 'read', label: 'looking at: the node where a word ran out of letters' },
      { tone: 'match', label: 'accepted: a whole root ends here, or a word replaced by its root' },
      { tone: 'bad', label: 'rejected: no child for the next letter, the walk fails here' },
      { tone: 'done', label: 'finished: a word kept unchanged' },
    ],
    answerHint: 'The new sentence grows one word at a time once the trie is built',
    openAt: 20,
    build,
  });
})();
