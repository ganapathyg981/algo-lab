/* Trie: insert words, then search a word and test it as a prefix. */
(function () {
  const { recorder, esc, both } = AlgoLab;

  const CODE = [
    'class Trie {',
    '    // TrieNode: TrieNode[26] next, boolean end',
    '    TrieNode root = new TrieNode();',
    '',
    '    void insert(String word) {',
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
    '        TrieNode node = walk(word);',
    '        return node != null && node.end;',
    '    }',
    '',
    '    boolean startsWith(String prefix) {',
    '        return walk(prefix) != null;',
    '    }',
    '',
    '    TrieNode walk(String s) {',
    '        TrieNode node = root;',
    '        for (char c : s.toCharArray()) {',
    '            node = node.next[c - \'a\'];',
    '            if (node == null) return null;',
    '        }',
    '        return node;',
    '    }',
    '}',
  ];
  const at = s => CODE.findIndex(l => l.includes(s)) + 1;
  const LN = {
    insert: at('void insert'), insRoot: at('TrieNode node = root;'), insFor: at('word.toCharArray'), k: at('int k'),
    create: at('if (node.next[k] == null)'), make: at('node.next[k] = new TrieNode()'), move: at('node = node.next[k]'), end: at('node.end = true'),
    search: at('boolean search'), sWalk: at('walk(word)'), sRet: at('node != null && node.end'),
    starts: at('boolean startsWith'), pRet: at('walk(prefix)'),
    walk: at('TrieNode walk'), wRoot: CODE.lastIndexOf('        TrieNode node = root;') + 1, wFor: at('s.toCharArray'),
    wMove: at("node.next[c - 'a']"), wNull: at('return null'), wRet: at('return node;'),
  };

  function build({ words, query }, L) {
    const NIL = L('null', 'None'), SW = L('startsWith', 'starts_with');
    const B = v => L(String(v), v ? 'True' : 'False');
    query = String(query).toLowerCase();
    if (!/^[a-z]+$/.test(query)) throw new Error('Query: use letters a to z only.');

    const r = recorder(['Insert words', 'Search word', 'Starts with prefix']);
    const nodes = [{ id: 0, label: '•', children: [], kids: {} }];
    const ends = {};                       /* node id -> true once a word ends there */
    let vars = {}, hot = [];

    const views = (extra, edges) => {
      const marks = {}, notes = {};
      Object.keys(ends).forEach(id => { marks[id] = 'match'; notes[id] = 'end'; });
      return [
        { type: 'tree', label: 'trie', root: 0,
          nodes: nodes.map(n => ({ id: n.id, label: n.label, children: n.children })),
          marks: { ...marks, ...extra }, notes, edgeMarks: edges || {} },
        { type: 'vars', items: vars, hot },
      ];
    };
    const setVars = (op, word, i) => {
      vars = { call: op, word: `"${word}"`, 'letter number': i == null ? '–' : i, c: i == null ? '–' : `'${word[i]}'` };
      hot = i == null ? [] : ['c'];
    };
    const spelled = (word, i) => `"${esc(word.slice(0, i + 1))}"`;

    setVars('–', '', null); vars.word = '–';
    r.step({
      phase: 0, lines: [at('class Trie'), at('TrieNode root')], views: views({ 0: 'cur' }),
      html: `<p>Goal: store the ${words.length === 1 ? 'word' : words.length + ' words'} ${words.map(w => `"${esc(w)}"`).join(', ')}, then answer two questions about <b>"${esc(query)}"</b>: is it one of the stored words, and does any stored word start with it? The start of a word is called a prefix.</p><p>Plan: insert each word one letter at a time, reusing nodes that already exist, then walk "${esc(query)}" down the same paths.</p>`,
    });
    r.step({
      phase: 0, lines: [at('class Trie'), at('TrieNode root')], views: views({ 0: 'cur' }),
      html: `<p>Reading the picture: the <b>trie</b> is a tree that so far has only its empty top node •, called the root. Each node added below it is one letter, and the path from the top down to a node spells a prefix. A node gets the note <b>end</b> when a whole word finishes there. The chips show <code>call</code> (the operation running), <code>word</code>, and <code>letter number</code> and <code>c</code>, the position (counted from 0) and the letter being handled.</p>`,
    });

    /* Pacing: each kind of letter move (create a node, step into it, reuse a node, follow a child in a walk) is
       shown in full twice; later repeats are routine. Always shown: word starts, the first reuse and the first
       created node of every word, the first letter of every walk, end marks, phase starts and results. */
    const seen = {};
    const repeat = kind => (seen[kind] = (seen[kind] || 0) + 1) > 2;
    const under = s => s ? `under "${esc(s)}"` : 'under the root';
    let kSaid = false;
    const kNote = () => { if (kSaid) return ''; kSaid = true; return L(` In the code, <code>k = c - 'a'</code> turns the letter into a number from 0 to 25, used as the slot in <code>next[]</code>.`, ` In the code, each node's <code>next</code> is a dictionary (a <code>dict</code>, Python's hash map) from a letter to the child node. The letter itself is the key: <code>node.next[c]</code>.`); };

    /* ---- insert ---- */
    words.forEach((word, wi) => {
      let node = 0;
      let shared = 0, lastQuiet = false;   /* letters that reused a node; was the last letter step routine? */
      let made = 0;                        /* nodes this word created */
      setVars('insert', word, null);
      r.step({
        phase: 0, lines: [LN.insert, LN.insRoot], views: views({ 0: 'cur' }),
        html: `<p>Insert <b>"${esc(word)}"</b> (word ${wi + 1} of ${words.length}). Every insert starts at the root and walks down one letter at a time.</p>`,
      });
      for (let i = 0; i < word.length; i++) {
        const c = word[i], from = node;
        setVars('insert', word, i);
        if (nodes[node].kids[c] == null) {
          const n = { id: nodes.length, label: c, children: [], kids: {} };
          nodes.push(n);
          nodes[node].kids[c] = n.id;
          /* keep children in alphabetical order so the drawing is stable */
          nodes[node].children = Object.keys(nodes[node].kids).sort().map(ch => nodes[node].kids[ch]);
          const quiet = repeat('create') && made > 0;   /* a word's first new node is always shown */
          made++;
          r.step({
            routine: quiet, recap: `created '${c}' ${under(word.slice(0, i))}`,
            lines: [LN.insFor, LN.k, LN.create, LN.make], views: views({ [from]: 'cur', [n.id]: 'cur' }, { [from + '>' + n.id]: 'cur' }),
            html: `<p>Letter ${i} is <b>'${c}'</b>. ${from === 0 ? 'The root' : `The node for "${esc(word.slice(0, i))}"`} has no child for '${c}', so no stored word begins with ${spelled(word, i)} yet. Create a new node for it.${kNote()}</p>`,
          });
          node = n.id;
          r.step({
            routine: lastQuiet = quiet, recap: 'stepped down into the new node',
            lines: [LN.move], views: views({ [node]: 'cur' }, { [from + '>' + node]: 'cur' }),
            html: `<p>Step down into the new node. The path from the root now spells ${spelled(word, i)}.</p>`,
          });
        } else {
          node = nodes[node].kids[c];
          shared++;
          r.step({
            routine: lastQuiet = repeat('reuse') && shared > 1, recap: `reused the node for '${c}' ${under(word.slice(0, i))}`,
            lines: [LN.insFor, LN.k, LN.create, LN.move], views: views({ [node]: 'cur' }, { [from + '>' + node]: 'cur' }),
            html: `<p>Letter ${i} is <b>'${c}'</b>. A child for '${c}' already exists, because an earlier word also begins with ${spelled(word, i)}. Reuse it and step down. This sharing is what saves space.${kNote()}</p>`,
          });
        }
      }
      /* if letter steps were skipped, the end-of-word step says with real values what they did */
      const fresh = word.length - shared, pl = k => `${k} ${k === 1 ? 'node' : 'nodes'}`;
      const recap = !lastQuiet ? ''
        : !shared ? `None of its letters had a node yet, so ${pl(fresh)} ${fresh === 1 ? 'was' : 'were'} created. `
          : !fresh ? `Every letter reused an existing node. `
            : `It reused the ${pl(shared)} already spelling "${esc(word.slice(0, shared))}" and created ${pl(fresh)} for "${esc(word.slice(shared))}". `;
      const already = !!ends[node];
      ends[node] = true;
      setVars('insert', word, null);
      r.step({
        lines: [LN.end], views: views({}, {}),
        html: `<p>All letters of "${esc(word)}" are placed. ${recap}${already ? 'This node is already marked as the end of a word, so inserting the same word again changes nothing.' : `Mark this node as the <span class="eq">end of a word</span>. Without the mark, the trie could not tell the word "${esc(word)}" apart from a mere prefix of a longer word.`}</p>`,
      });
    });

    /* ---- shared walk for search and startsWith ---- */
    function walk(phase, op) {
      let node = 0;
      setVars(op, query, null);
      r.step({
        phase, lines: [phase === 1 ? LN.search : LN.starts, phase === 1 ? LN.sWalk : LN.pRet, LN.walk, LN.wRoot],
        views: views({ 0: 'cur' }), answer: phase === 2 ? ansSearch : undefined,
        html: phase === 1
          ? `<p>Now <code>search("${esc(query)}")</code>: is "${esc(query)}" one of the inserted words? Walk down from the root, following one child per letter.</p>`
          : `<p>Now <code>${SW}("${esc(query)}")</code>: does any inserted word begin with "${esc(query)}"? It is the same walk from the root. Only the final test differs.</p>`,
      });
      for (let i = 0; i < query.length; i++) {
        const c = query[i], from = node, next = nodes[node].kids[c];
        setVars(op, query, i);
        if (next == null) {
          r.step({
            lines: [LN.wFor, LN.wMove, LN.wNull], views: views({ [from]: 'bad' }), answer: phase === 2 ? ansSearch : undefined,
            html: `<p>Letter ${i} is <b>'${c}'</b>. ${from === 0 ? 'The root' : `The node for "${esc(query.slice(0, i))}"`} has no child for '${c}'. <span class="no">No inserted word begins with ${spelled(query, i)}</span>, so the walk returns ${NIL}.</p>`,
          });
          return null;
        }
        node = next;
        r.step({
          routine: repeat('follow') && i > 0, recap: `followed the child for '${c}' to the node for ${spelled(query, i)}`,
          lines: [LN.wFor, LN.wMove, LN.wNull], views: views({ [node]: 'cur' }, { [from + '>' + node]: 'cur' }), answer: phase === 2 ? ansSearch : undefined,
          html: `<p>Letter ${i} is <b>'${c}'</b>. The child exists, so step down. At least one inserted word begins with ${spelled(query, i)}.</p>`,
        });
      }
      return node;
    }

    /* ---- search ---- */
    let ansSearch;
    const s = walk(1, 'search');
    const found = s != null && !!ends[s];
    ansSearch = { label: 'Result', text: `search("${query}") = ${B(found)}` };
    setVars('search', query, null);
    r.step({
      phase: 1, lines: s == null ? [LN.sRet] : [LN.wRet, LN.sRet], views: views(s == null ? {} : { [s]: found ? 'cur' : 'bad' }), answer: ansSearch,
      html: s == null
        ? `<p>The walk fell off the trie, so <code>node</code> is ${NIL}. <span class="no">search("${esc(query)}") returns ${B(false)}.</span></p>`
        : found
          ? `<p>The walk used every letter and stopped on the node for "${esc(query)}", the one highlighted now. That node is marked as the end of a word: it carries the note <b>end</b>. <span class="eq">"${esc(query)}" was inserted as a whole word, so search returns ${B(true)}.</span></p>`
          : `<p>The walk used every letter, so the node for "${esc(query)}" exists. But it is <b>not</b> marked as the end of a word: it has no <b>end</b> note. "${esc(query)}" is only the beginning of a longer word. <span class="no">search("${esc(query)}") returns ${B(false)}.</span></p>`,
    });

    /* ---- startsWith ---- */
    const p = walk(2, SW);
    const pre = p != null;
    setVars(SW, query, null);
    r.step({
      phase: 2, lines: pre ? [LN.wRet, LN.pRet] : [LN.pRet], views: views(pre ? { [p]: 'cur' } : {}), done: true,
      answer: { label: 'Result', text: `search("${query}") = ${B(found)} · ${SW}("${query}") = ${B(pre)}` },
      html: pre
        ? `<p>The walk used every letter without falling off and stopped on the node for "${esc(query)}", the one highlighted now. ${ends[p] ? 'That node happens to be marked as the end of a word (note <b>end</b>).' : 'That node exists but is not marked as the end of a word.'} For a prefix that is enough: the end mark does not matter, because any node on a path has at least one word below it or ending at it. <span class="eq">${SW}("${esc(query)}") returns ${B(true)}.</span></p>`
        : `<p>The walk returned ${NIL}, so no path spells "${esc(query)}". <span class="no">${SW}("${esc(query)}") returns ${B(false)}.</span></p>`,
    });
    return r.finish();
  }

  const insight = sw => `<span class="k">the path from the root to a node spells a prefix of some inserted word</span>
search(w)      <span class="k">→ path exists AND last node is marked end</span>
${sw} <span class="k">→ path exists</span>`;

  AlgoLab.register({
    id: 'trie',
    category: 'Tries',
    title: 'Trie (Prefix Tree)',
    subtitle: both('Insert, search and startsWith, one node per letter', 'Insert, search and starts_with, one node per letter'),
    goal: 'Store a set of words so you can quickly tell whether a word is in the set and whether any word starts with given letters.',
    complexity: 'O(L) time per operation, L = word length',
    idea: 'Store a set of words so that you can ask "is this word present?" and "does any word start with this prefix?". A hash set answers the first question but not the second without scanning every word. A trie shares common beginnings between words, so both questions become one walk down from the root.',
    insight: both(insight('startsWith(p) '), insight('starts_with(p)')),
    code: { lang: 'Java', lines: CODE },
    inputs: [
      { id: 'words', label: 'Words to insert (up to 5, each up to 5 letters)', type: 'words', max: 5, maxLen: 5, value: ['app', 'apple', 'bat', 'bad'] },
      { id: 'query', label: 'Query (up to 5 letters)', type: 'text', max: 5, min: 1, value: 'app' },
    ],
    presets: [
      { label: 'word found', values: { words: ['app', 'apple', 'bat', 'bad'], query: 'app' } },
      { label: 'prefix only', values: { words: ['app', 'apple', 'bat', 'bad'], query: 'ba' } },
      { label: 'missing', values: { words: ['app', 'apple', 'bat', 'bad'], query: 'cat' } },
      { label: 'nothing shared', values: { words: ['dog', 'cat', 'sun'], query: 'dot' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: node being visited or just created' },
      { tone: 'match', label: 'accepted: a whole word ends here' },
      { tone: 'bad', label: 'rejected: the search fails at this node' },
    ],
    answerHint: both('search and startsWith results appear after the inserts', 'search and starts_with results appear after the inserts'),
    openAt: 30,
    build,
  });
})();
