/* Word Ladder: BFS over words, one changed letter per move. The word graph and its layout come from presets. */
(function () {
  const { recorder, esc } = AlgoLab;

  const RAW = [
    ['int ladderLength(String begin, String end,', '        List<String> wordList) {'],
    '    Set<String> words = new HashSet<>(wordList);',
    '    if (!words.contains(end)) return 0;',
    '    Queue<String> queue = new LinkedList<>();',
    '    queue.offer(begin);',
    '    words.remove(begin);',
    '    int level = 1;',
    '    while (!queue.isEmpty()) {',
    '        int size = queue.size();',
    '        for (int k = 0; k < size; k++) {',
    '            String word = queue.poll();',
    '            if (word.equals(end)) return level;',
    '            char[] cs = word.toCharArray();',
    '            for (int i = 0; i < cs.length; i++) {',
    '                char old = cs[i];',
    '                for (char c = \'a\'; c <= \'z\'; c++) {',
    '                    cs[i] = c;',
    '                    String next = new String(cs);',
    '                    if (words.remove(next)) queue.offer(next);',
    '                }',
    '                cs[i] = old;',
    '            }',
    '        }',
    '        level++;',
    '    }',
    '    return 0;',
    '}',
  ];
  const CODE = RAW.flat();                 /* long lines are written as [first half, second half] */
  const LMAP = [];                         /* line number in RAW -> line numbers in CODE */
  RAW.reduce((at, x) => { const k = Array.isArray(x) ? x.length : 1; LMAP.push(Array.from({ length: k }, (_, j) => at + j)); return at + k; }, 1);
  const wrap = r0 => ({ step: o => r0.step({ ...o, lines: o.lines.flatMap(l => LMAP[l - 1]) }), finish: () => r0.finish() });
  const oneApart = (a, b) => a.length === b.length && [...a].filter((ch, i) => ch !== b[i]).length === 1;

  function build({ begin, end, wordList, pos }, L) {
    const all = [begin, ...wordList.filter(w => w !== begin)];
    const nodes = all.map(w => ({ id: w, x: pos[w][0], y: pos[w][1] }));
    const edges = [];
    all.forEach((a, i) => all.slice(i + 1).forEach(b => { if (oneApart(a, b)) edges.push({ a, b }); }));

    const r = wrap(recorder(['Set up', 'Search level by level']));
    let words = [], queue = [], level = '–', size = '–', word = '–';
    const lvl = {};                          /* word -> level at which it was reached */
    const finished = new Set();
    const q = w => `"${esc(w)}"`;

    /* o: { nodeMarks, edgeMarks, hot } */
    const views = (o = {}) => {
      const marks = {}, wm = {}, qm = {};
      finished.forEach(w => { marks[w] = 'done'; });
      queue.forEach(w => { marks[w] = 'path'; });
      Object.assign(marks, o.nodeMarks || {});
      queue.forEach((w, i) => { qm[i] = marks[w]; });
      words.forEach((w, i) => { if (marks[w]) wm[i] = marks[w]; });
      const notes = {};
      Object.keys(lvl).forEach(w => { notes[w] = 'level ' + lvl[w]; });
      return [
        { type: 'graph', label: `word graph (a line joins two words that differ in exactly one letter; goal: ${begin} → ${end})`, height: 230,
          nodes, edges, marks, edgeMarks: o.edgeMarks || {}, notes },
        { type: 'array', kind: 'queue', label: 'queue (words reached, waiting for their turn)', items: queue.slice(), marks: qm, showIndex: false, emptyText: '(empty)' },
        { type: 'array', label: 'words (the set of words not reached yet)', items: words.slice(), marks: wm, showIndex: false, emptyText: '(empty)' },
        { type: 'vars', items: { begin, end, level, size, word }, hot: o.hot || [] },
      ];
    };

    words = wordList.slice();
    r.step({
      phase: 0, lines: [1, 2], views: views(),
      html: `<p><b>Goal:</b> turn ${q(begin)} into ${q(end)} by changing one letter at a time, where every word on the way must be in the word list. Count the words in the shortest such chain, both ends included, or answer 0 if there is none.</p>`
        + `<p><b>The plan:</b> trying every possible chain grows out of control, because each word can branch to several others. Instead explore in rings: first every word 1 change away, then every word 2 changes away, and so on. The first ring that contains ${q(end)} gives the shortest chain.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(),
      html: `<p><b>Reading the picture:</b> the drawing is a graph: each circle is a <b>node</b> (here a word) and each line is an <b>edge</b> joining two words that differ in exactly one letter. The code never builds this drawing; it is here so you can see where the search can go. <code>queue</code> is a waiting line, first in, first out${L('', ' (a <code>deque</code>, a list that is fast at both ends)')}. <code>words</code> is the set of list words not reached yet${L('', ' (a <code>set</code> answers "is this word in here?" in one step)')}. The chips show <code>level</code> (how many words long the chain is so far), <code>size</code> (words in the current ring) and <code>word</code> (the one taken from the queue).</p>`,
    });

    if (!wordList.includes(end)) {
      r.step({
        lines: [2, 3], done: true, views: views(), answer: { label: 'Shortest chain', text: '0 (the end word is not in the list)' },
        html: `<p>Before searching, check that ${q(end)} is in the word list at all.</p><p><span class="no">It is not.</span> Every word of a chain must come from the list, and that includes the last one, so no chain can ever end at ${q(end)}. Return 0 without searching.</p>`,
      });
      return r.finish();
    }

    queue = [begin]; words = words.filter(w => w !== begin); level = 1; lvl[begin] = 1;
    r.step({
      lines: [3, 4, 5, 6, 7], views: views({ hot: ['level'] }),
      html: `<p>${q(end)} is in the list, so a chain may exist. Put ${q(begin)} in the queue as the only word of the first ring, and start <code>level</code> at <b>1</b> because a chain that is just ${q(begin)} has 1 word.</p><p>This ring-by-ring search is called <b>BFS</b> (breadth-first search): finish everything at one distance before touching anything farther away.</p>`,
    });

    const seen = {};
    const rep = kind => (seen[kind] = (seen[kind] || 0) + 1) > 2;
    let firstScan = true, answer = 0, saidRemove = false;

    outer:
    while (queue.length) {
      const sz = queue.length;
      size = sz; word = '–';
      r.step({
        phase: 1, lines: [8, 9, 10], views: views({ hot: ['size', 'level'] }),
        html: `<p>The queue holds ${sz} ${sz === 1 ? 'word' : 'words'}: ${queue.map(q).join(', ')}. ${sz === 1 ? 'It is the whole of' : 'Together they are'} level ${level}, which means reachable with a chain of ${level} ${level === 1 ? 'word' : 'words'}.</p><div class="calc">size = <b>${sz}</b></div><p>${level === 1 ? `Remembering <code>size</code> matters: words found during this level join the same queue, and <code>size</code> tells the loop where this level stops and the next begins.` : `Handle exactly ${sz === 1 ? 'this one' : 'these ' + sz}; anything ${sz === 1 ? 'it adds' : 'they add'} belongs to level ${level + 1}.`}</p>`,
      });
      for (let k = 0; k < sz; k++) {
        const w = queue.shift();
        word = w;
        if (w === end) {
          answer = level;
          r.step({
            lines: [11, 12], done: true, views: views({ nodeMarks: { [w]: 'match' }, hot: ['word', 'level'] }),
            answer: { label: 'Shortest chain', text: `${level} words` },
            html: `<p>Take ${q(w)} from the front of the queue. <span class="eq">It is the end word.</span> It sits in level ${level}, so the shortest chain has <b>${level}</b> words.</p><p>This is the shortest possible because BFS finished every chain of fewer than ${level} words first, and none of them reached ${q(end)}.</p>`,
          });
          break outer;
        }
        /* neighbours in the order the code finds them: position by position, letter a..z */
        const found = [];
        for (let i = 0; i < w.length; i++) {
          for (let c = 97; c <= 122; c++) {
            const nx = w.slice(0, i) + String.fromCharCode(c) + w.slice(i + 1);
            const at = words.indexOf(nx);
            if (at >= 0) { words.splice(at, 1); found.push({ nx, i }); }
          }
        }
        words.push(...found.map(f => f.nx));               /* restore, then remove one per step */
        words = wordList.filter(x => words.includes(x));
        const pats = [...w].map((_, i) => w.slice(0, i) + '_' + w.slice(i + 1));
        const scanHtml = firstScan
          ? `<p>To find its neighbours, the code swaps each letter of ${q(w)} for every letter from a to z, one position at a time, and asks the set whether the new spelling is a word still waiting.</p><div class="calc">${pats.map(esc).join(', ')}  (26 tries each)</div>`
          : `<div class="calc">tries: ${pats.map(esc).join(', ')}</div>`;
        if (!found.length) {
          finished.add(w);
          r.step({
            routine: rep('dead'), recap: `${w} ${L('polled', 'taken out')}: none of its spellings is still in the set`,
            lines: [11, 12, 13, 14, 16, 19], views: views({ nodeMarks: { [w]: 'cur' }, hot: ['word'] }),
            html: `<p>Take ${q(w)} from the front of the queue. It is not ${q(end)}.</p>${scanHtml}<p><span class="rd">None of these spellings is in the set.</span> Every word next to ${q(w)} was already reached earlier, so ${q(w)} adds nothing and is finished.</p>`,
          });
          firstScan = false;
          continue;
        }
        r.step({
          routine: !firstScan && rep('poll'), recap: `${w} ${L('polled', 'taken out')}, not the end word`,
          lines: [11, 12, 13, 14, 15, 16, 17, 18], views: views({ nodeMarks: { [w]: 'cur' }, hot: ['word'] }),
          html: `<p>Take ${q(w)} from the front of the queue (<code>${L('poll', 'popleft')}</code>). It is not ${q(end)}, so look for words one letter away.</p>${scanHtml}`,
        });
        firstScan = false;
        found.forEach(({ nx, i }) => {
          words = words.filter(x => x !== nx);
          queue.push(nx);
          lvl[nx] = level + 1;
          const ek = edges.some(e => e.a === w && e.b === nx) ? w + '-' + nx : nx + '-' + w;
          r.step({
            routine: nx !== end && rep('add'), recap: `${w} → ${nx}: ${nx} left the set and joined the queue for level ${level + 1}`,
            lines: [17, 18, 19], views: views({ nodeMarks: { [w]: 'cur', [nx]: 'read' }, edgeMarks: { [ek]: 'cur' }, hot: ['word'] }),
            html: `<p>Changing letter ${i + 1} of ${q(w)} from '${esc(w[i])}' to '${esc(nx[i])}' spells ${q(nx)}, and <span class="eq">${q(nx)} is in the set.</span></p><div class="calc">${esc(w)} → ${esc(nx)}</div><p>${saidRemove ? `Remove it from the set and add it to the back of the queue, for level ${level + 1}.${nx === end ? ' That is the end word: it will be recognised when its turn comes.' : ''}` : `${L('<code>words.remove(next)</code> takes it out of the set and answers <code>true</code> because it was there, so the word joins', '<code>nxt in words</code> is <code>True</code>, so <code>words.remove(nxt)</code> takes it out of the set and the word joins')} the back of the queue, for level ${level + 1}. Removing it guarantees no later word can add it again: its first visit is already its shortest.`}</p>`,
          });
          saidRemove = true;
        });
        finished.add(w);
      }
      level++;
      word = '–';
      if (!queue.length) break;
      r.step({
        routine: rep('level'), recap: `level ${level - 1} finished: level = ${level}`,
        lines: [24], views: views({ hot: ['level'] }),
        html: `<p>${sz === 1 ? 'The one word' : 'All ' + sz + ' words'} of level ${level - 1} ${sz === 1 ? 'has' : 'have'} had ${sz === 1 ? 'its' : 'their'} turn, and ${q(end)} was not among them. Whatever is in the queue now needs one more word in its chain.</p><div class="calc">level = ${level - 1} + 1 = <b>${level}</b></div>`,
      });
    }

    if (!answer) {
      size = '–';
      r.step({
        phase: 1, lines: [8, 26], done: true, views: views({ nodeMarks: { [end]: 'bad' } }),
        answer: { label: 'Shortest chain', text: '0 (no chain exists)' },
        html: `<p><span class="no">The queue is empty and ${q(end)} was never reached.</span> Every word that can be reached from ${q(begin)} has had its turn, and none of them is one letter away from ${q(end)}.</p><p>No chain exists, so return 0.</p>`,
      });
    }
    return r.finish();
  }

  AlgoLab.register({
    id: 'word-ladder',
    category: 'Graphs',
    title: 'Word Ladder',
    subtitle: 'Search outward in rings, one changed letter per ring',
    goal: 'Find the fewest words needed to change one word into another, changing one letter at a time and using only words from a list.',
    complexity: 'O(n · L · 26) time · O(n) space  (n words of length L; building each new spelling costs another L)',
    idea: 'Change <code>begin</code> into <code>end</code> one letter at a time, every step being a listed word; return the length of the shortest chain. Trying all chains explodes. Treat words as nodes and "one letter apart" as edges, then search in rings from <code>begin</code> (BFS): the first time <code>end</code> comes out of the queue, its ring number is the answer.',
    insight: `<span class="k">level = number of words in the chain so far</span>
neighbours of a word: swap each letter for a..z, keep spellings still in the set
remove a word from the set the moment it is reached
<span class="k">first visit = shortest chain, so it never needs a second visit</span>`,
    code: { lang: 'Java', lines: CODE },
    presets: [
      { label: 'hit → cog', values: { begin: 'hit', end: 'cog', wordList: ['hot', 'dot', 'dog', 'lot', 'log', 'cog'],
        pos: { hit: [0, 50], hot: [22, 50], dot: [48, 8], lot: [48, 100], dog: [76, 8], log: [76, 100], cog: [100, 50] } } },
      { label: 'dead end on the way', values: { begin: 'cat', end: 'dog', wordList: ['cot', 'cab', 'cog', 'dog'],
        pos: { cat: [0, 50], cab: [20, 100], cot: [33, 15], cog: [66, 15], dog: [100, 50] } } },
      { label: 'no chain', values: { begin: 'hit', end: 'cog', wordList: ['hot', 'dot', 'cog'],
        pos: { hit: [0, 50], hot: [30, 50], dot: [60, 50], cog: [100, 50] } } },
      { label: 'end word not in list', values: { begin: 'hit', end: 'cog', wordList: ['hot', 'dot', 'dog', 'lot', 'log'],
        pos: { hit: [0, 50], hot: [25, 50], dot: [60, 8], lot: [60, 100], dog: [100, 8], log: [100, 100] } } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the word taken from the queue, the edge being followed' },
      { tone: 'read', label: 'comparing: the neighbour spelling just found in the set' },
      { tone: 'match', label: 'accepted: the end word, reached' },
      { tone: 'bad', label: 'rejected: the end word, when it cannot be reached' },
      { tone: 'path', label: 'remembered: words waiting in the queue' },
      { tone: 'done', label: 'finished: word whose neighbours have all been tried' },
      { label: 'small text above a word = the level at which it was reached' },
    ],
    answerHint: 'The level at which the end word comes out of the queue.',
    openAt: 5,
    build,
  });
})();
