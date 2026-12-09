/* Alien Dictionary: read "x before y" rules from neighbouring words, then topological sort (Kahn's algorithm). */
(function () {
  const { recorder, esc } = AlgoLab;

  function build({ words }, L) {
    if (!Array.isArray(words) || !words.length) throw new Error('Give at least one word.');
    const letters = [];
    words.forEach(w => [...w].forEach(ch => { if (!letters.includes(ch)) letters.push(ch); }));
    if (letters.length > 8) throw new Error('Use at most 8 different letters, so the letter graph stays readable.');
    const maxLen = Math.max(...words.map(w => w.length));

    const r = recorder(['Read the rules', 'Line up the letters']);
    const adj = {}, indeg = {};
    letters.forEach(ch => { adj[ch] = []; });
    const edges = [];
    let queue = [], order = '', counted = false;
    const written = new Set();

    /* Letters sit on a circle, in the order they first appear. */
    const nodes = letters.map((ch, k) => {
      if (letters.length === 1) return { id: ch, x: 50, y: 50 };
      const ang = Math.PI + 0.35 + (2 * Math.PI * k) / letters.length;   /* tilted, so no arrow runs straight down into a label */
      return { id: ch, x: Math.round(50 + 48 * Math.cos(ang)), y: Math.round(50 + 44 * Math.sin(ang)) };
    });
    const q = s => `"${s}"`;
    /* order as the code holds it: a string being built in Java, a list of letters in Python */
    const ord = s => L(q(s), '[' + [...s].map(ch => `"${ch}"`).join(', ') + ']');
    const colLabels = Array.from({ length: maxLen }, (_, k) => String(k));

    /* One helper draws every step. o: { i, j, cmp: {a, b, marks}, nodeMarks, edgeMarks, c, hot } */
    const views = (o = {}) => {
      const marks = {}, em = {};
      written.forEach(ch => { marks[ch] = 'done'; adj[ch].forEach(y => { em[ch + '-' + y] = 'done'; }); });
      queue.forEach(ch => { marks[ch] = 'path'; });
      Object.assign(marks, o.nodeMarks || {});
      Object.assign(em, o.edgeMarks || {});
      const notes = {};
      if (counted) letters.forEach(ch => { notes[ch] = 'in ' + indeg[ch]; });
      const row = w => colLabels.map((_, k) => (w && w[k]) || '');
      const cmp = o.cmp || {};
      return [
        { type: 'array', label: 'words, in the order the alien dictionary lists them', items: words,
          marks: o.i == null ? {} : { [o.i]: 'read', [o.i + 1]: 'read' },
          pointers: o.i == null ? {} : { a: o.i, b: o.i + 1 } },
        { type: 'grid', label: 'the two words being compared, letter by letter (column = position j)', colLabels, rowLabels: ['a', 'b'],
          cells: [row(cmp.a), row(cmp.b)], marks: cmp.marks || {} },
        { type: 'graph', label: 'letter graph: an arrow x → y means "x comes before y"; "in" = arrows pointing into the letter', height: 230,
          nodes, edges, marks, edgeMarks: em, notes },
        { type: 'array', kind: 'queue', label: 'queue: letters with nothing left that must come before them', items: queue,
          marks: Object.fromEntries(queue.map((_, k) => [k, 'path'])), showIndex: false, emptyText: '(empty)' },
        { type: 'vars', items: { j: o.j ?? '–', c: o.c ?? '–', order: ord(order) }, hot: o.hot || [] },
      ];
    };

    r.step({
      phase: 0, lines: [1, 2, 3], views: views(),
      html: `<p><b>Goal:</b> these ${words.length} word${words.length === 1 ? ' is' : 's are'} sorted the way an alien dictionary sorts them, but we do not know the alien alphabet. Work out an order of the letters that makes this list sorted, or report that no order can.</p>`
        + `<p><b>The plan:</b> trying every possible alphabet is hopeless (${letters.length} letters already have ${fact(letters.length)} orders, 26 letters have more than 10<sup>26</sup>). Instead, each pair of neighbouring words gives away one rule "this letter comes before that one". Collect the rules as arrows, then line the letters up so that every arrow points forward.</p>`,
    });
    r.step({
      lines: [1, 2, 3], views: views(),
      html: `<p><b>Reading the picture:</b> the top row is the word list; <code>a</code> and <code>b</code> will mark the two neighbouring words being compared, and the small table spells them out with one column per position <code>j</code>. The circles are the letters. A circle is a <b>node</b>, an arrow between two nodes is an <b>edge</b>, and the whole drawing is a <b>graph</b>. In the code, <code>adj</code> is ${L('a <code>LinkedHashMap</code> (a hash map, that is a lookup table, which also remembers the order its keys were added)', 'a dictionary (a <code>dict</code>, Python\'s hash map: a lookup table that also remembers the order its keys were added)')} from a letter to the letters its arrows point to, kept in ${L('a <code>LinkedHashSet</code>, a set that remembers the order things were added', 'an inner <code>dict</code> used as a set: only its keys matter, and they stay in the order they were added')}. <code>indeg</code> maps a letter to how many arrows point into it.</p>`
        + `<p>The <b>queue</b> is a waiting line: letters join at the back and leave from the front.${L('', ' In the code it is <code>q</code>, a <code>deque</code>: a list that is quick at both ends.')} The chips show <code>j</code>, the letter <code>c</code> just taken from the queue, and <code>order</code>, ${L('the alphabet built so far', 'the list of letters written so far, joined into one string at the end')}.</p>`,
    });

    letters.forEach(ch => { indeg[ch] = 0; });
    counted = true;
    r.step({
      lines: [4, 5, 6, 7], views: views(),
      html: `<p>First, give every letter that appears in any word a node with no arrows yet. There are ${letters.length}: <b>${letters.join(', ')}</b>.</p><p>The label above each node, <code>in 0</code>, is its entry in <code>indeg</code>: the number of arrows pointing into it, which is the number of letters known to come before it. ${L('<code>putIfAbsent</code>', '<code>setdefault</code>')} adds an entry only when the letter has none yet.</p><p>${L('Both maps are <code>LinkedHashMap</code>s, so they hold', 'A <code>dict</code> keeps its keys in the order they were added, so both hold')} the letters in the order they first appear in the words: <b>${letters.join(', ')}</b>. Every later loop over the letters goes in this order, on every run.${L(' A plain <code>HashMap</code> would also give a right answer, but it hands its keys back in an order of its own.', ' A <code>set</code> of letters would also give a right answer, but its order can change from one run to the next.')}</p>`,
    });

    const seen = {};
    const repeat = (kind, keep = 2) => (seen[kind] = (seen[kind] || 0) + 1) > keep;
    let saidRule = false, saidPrefix = false, saidDup = false;

    if (words.length === 1) {
      r.step({
        lines: [9], views: views(),
        html: `<p>There is only one word, so there are no neighbouring words to compare and no rule to learn. The letters may go in any order.</p>`,
      });
    }

    for (let i = 0; i + 1 < words.length; i++) {
      const a = words[i], b = words[i + 1], n = Math.min(a.length, b.length);
      let j = 0;
      while (j < n && a[j] === b[j]) j++;
      const cm = {};
      for (let k = 0; k < j; k++) { cm['0,' + k] = 'dim'; cm['1,' + k] = 'dim'; }
      const same = j === 0 ? 'They differ at the very first letter, position 0' : `Position${j > 1 ? 's 0 to ' + (j - 1) : ' 0'} hold${j > 1 ? '' : 's'} the same letter${j > 1 ? 's' : ''} in both (<b>${esc(a.slice(0, j))}</b>), which tells us nothing. The first difference is at position <b>${j}</b>`;

      if (j === n) {
        if (a.length > b.length) {
          r.step({
            lines: [10, 11, 12, 13, 14], views: views({ i, j, cmp: { a, b, marks: cm }, hot: ['j'] }), done: true,
            answer: { label: 'Alien order', text: '"" (no valid order)' },
            html: `<p>Compare <b>${esc(a)}</b> with the next word <b>${esc(b)}</b>. All ${n} letters of ${esc(b)} match the start of ${esc(a)}, so <code>j</code> ran to ${n}, the length of the shorter word, without finding a difference.</p>`
              + `<p><span class="no">${esc(b)} is the beginning of ${esc(a)}, yet the longer word is listed first.</span> In every dictionary, whatever its alphabet, a word comes before any longer word that starts with it ("ab" before "abc"). No alphabet can repair this, so the answer is the empty string <code>""</code>.</p>`,
          });
          return r.finish();
        }
        r.step({
          routine: repeat('prefix'), recap: `${esc(a)} is the start of ${esc(b)}: no rule learned`,
          lines: [10, 11, 12, 13, 15], views: views({ i, j, cmp: { a, b, marks: cm }, hot: ['j'] }),
          html: `<p>Compare <b>${esc(a)}</b> with the next word <b>${esc(b)}</b>. Every letter of ${esc(a)} matches the start of ${esc(b)}, so <code>j</code> reached ${n}, the length of the shorter word, with no difference found.</p>`
            + `<p><span class="rd">No rule to learn here.</span> ${saidPrefix ? 'The shorter word is listed first, which is fine.' : 'The shorter word is listed first, which every dictionary does ("ab" before "abc"), so this pair is fine. <code>continue</code> jumps to the next pair.'}</p>`,
        });
        saidPrefix = true;
        continue;
      }

      const x = a[j], y = b[j];
      cm['0,' + j] = 'read'; cm['1,' + j] = 'read';
      r.step({
        routine: repeat('compare'), recap: `${esc(a)} vs ${esc(b)}: first difference at position ${j}, ${x} vs ${y}`,
        lines: [10, 11, 12], views: views({ i, j, cmp: { a, b, marks: cm }, nodeMarks: { [x]: 'read', [y]: 'read' }, hot: ['j'] }),
        html: `<p>Compare <b>${esc(a)}</b> with the next word <b>${esc(b)}</b>, one position at a time. ${same}: <b>${x}</b> in ${esc(a)}, <b>${y}</b> in ${esc(b)}.</p>`
          + `<div class="calc">${L(`j = ${j}: a.charAt(${j}) = '${x}', b.charAt(${j}) = '${y}'`, `j = ${j}: a[${j}] = "${x}", b[${j}] = "${y}"`)}</div>`
          + (saidRule ? '' : `<p>The <code>while</code> loop moves <code>j</code> forward as long as both words have the same letter there.</p>`),
      });

      const isNew = !adj[x].includes(y);
      if (isNew) { adj[x].push(y); edges.push({ a: x, b: y, directed: true }); indeg[y]++; }
      r.step({
        lines: isNew ? [17, 18, 19] : [17, 18],
        views: views({ i, j, cmp: { a, b, marks: cm }, nodeMarks: { [x]: 'read', [y]: 'read' }, edgeMarks: { [x + '-' + y]: 'cur' }, hot: ['j'] }),
        html: (saidRule
          ? `<p><b>${esc(a)}</b> is listed before <b>${esc(b)}</b>, and their first different letters are <b>${x}</b> and <b>${y}</b> at position ${j}. So <b>${x}</b> comes before <b>${y}</b>.</p>`
          : `<p>A dictionary decides the order of two words at their <b>first different letter</b> and nowhere else. In English, "cat" comes before "cow" because a comes before o; the t and w are never looked at.</p><p>Here <b>${esc(a)}</b> is listed before <b>${esc(b)}</b> and they first differ at <b>${x}</b> vs <b>${y}</b>. So in the alien alphabet <b>${x}</b> comes before <b>${y}</b>.</p>`)
          + (isNew
            ? `<p><span class="eq">New rule: draw the arrow ${x} → ${y}.</span> One more arrow now points into ${y}.</p><div class="calc">indeg[${y}] = ${indeg[y] - 1} + 1 = <b>${indeg[y]}</b></div>`
            : `<p><span class="rd">The arrow ${x} → ${y} is already there.</span> ${saidDup ? '' : L(`<code>add</code> on a set returns <code>false</code> when the item was already in it, so the <code>if</code> is skipped and `, `<code>y not in adj[x]</code> is <code>False</code>, because <code>adj["${x}"]</code> already has ${y} as a key. The <code>if</code> is skipped and `)}<code>indeg[${y}]</code> stays ${indeg[y]}. Counting the same rule twice would make ${y} wait for a letter that never comes.</p>`),
      });
      saidRule = true;
      if (!isNew) saidDup = true;
    }

    /* ---- phase 2: topological sort ---- */
    letters.forEach(ch => { if (indeg[ch] === 0) queue.push(ch); });
    const ruleList = edges.length ? edges.map(e => `${e.a} → ${e.b}`).join(', ') : 'none';
    r.step({
      phase: 1, lines: [21, 22, 23], views: views(),
      html: `<p>All neighbouring pairs are read. The rules are: <b>${ruleList}</b>. Now line the letters up so that every arrow points from an earlier letter to a later one. Such a line-up of a graph's nodes is called a <b>topological order</b>.</p>`
        + `<p>Which letter can go first? One with <code>in 0</code>: no arrow points into it, so nothing has to come before it. ${queue.length ? `Put every such letter in the queue: <b>${queue.join(', ')}</b> (purple = waiting).${queue.length > 1 ? ` The loop meets the letters in the order they first appeared in the words, so they join in that order.` : ''}` : `<span class="no">No letter has in 0</span>, so the queue starts empty.`}</p>`,
    });

    let saidPoll = false, saidDec = false, saidMany = false;
    while (queue.length) {
      const c = queue.shift();
      order += c;
      written.add(c);
      const outs = adj[c];
      r.step({
        lines: [25, 26, 27], views: views({ c, nodeMarks: { [c]: 'cur' }, edgeMarks: Object.fromEntries(outs.map(y => [c + '-' + y, 'cur'])), hot: ['c', 'order'] }),
        html: `<p>Take the front letter out of the queue (${L('<code>poll</code>', '<code>q.popleft()</code>')}): <b>${c}</b>. Nothing unwritten has to come before it, so it is safe to write it next.</p><div class="calc">order = ${ord(order)}</div>`
          + `<p>${outs.length
            ? `${c} has ${outs.length === 1 ? 'an arrow' : 'arrows'} to <b>${outs.join(', ')}</b>${outs.length > 1 && !saidMany ? `, listed in the order the rules were learned, which is the order ${L('the <code>LinkedHashSet</code>', `the keys of <code>adj["${c}"]</code>`)} will give them back` : ''}. ${saidPoll ? (outs.length === 1 ? 'That rule is now satisfied, so the arrow is crossed off next.' : 'Those rules are now satisfied, so the arrows are crossed off next.') : `Now that ${c} is written, the rule${outs.length === 1 ? '' : 's'} "${c} before …" ${outs.length === 1 ? 'is' : 'are'} satisfied, so ${outs.length === 1 ? 'that arrow' : 'those arrows'} can be crossed off next.`}`
            : `${c} has no arrows going out, so no other letter was waiting for it.`}</p>`,
      });
      saidPoll = true;
      if (outs.length > 1) saidMany = true;
      for (const y of outs) {
        indeg[y]--;
        const free = indeg[y] === 0;
        if (free) queue.push(y);
        r.step({
          routine: repeat(free ? 'free' : 'still'),
          recap: free ? `crossed off ${c} → ${y}: ${y} has in 0 and joined the queue` : `crossed off ${c} → ${y}: ${y} still has in ${indeg[y]}`,
          lines: [28, 29, 30],
          views: views({ c, nodeMarks: { [c]: 'cur', [y]: 'read' }, edgeMarks: { [c + '-' + y]: 'cur' }, hot: [] }),
          html: `<p>Cross off the arrow ${c} → ${y}: ${c} is already written, so ${y} no longer waits for it.</p><div class="calc">indeg[${y}] = ${indeg[y] + 1} - 1 = <b>${indeg[y]}</b></div>`
            + `<p>${free
              ? `<span class="eq">${y} has in 0 now</span>: every letter that must come before it is written. It joins the back of the queue (${L('<code>offer</code>', '<code>q.append(y)</code>')}).`
              : `<span class="rd">${y} still has ${indeg[y]} arrow${indeg[y] === 1 ? '' : 's'} pointing in</span>, so some letter that must come before it is not written yet. It keeps waiting.`}${saidDec ? '' : ' Grey arrows are the ones already crossed off.'}</p>`,
        });
        saidDec = true;
      }
    }

    if (order.length < letters.length) {
      const stuck = letters.filter(ch => !written.has(ch));
      r.step({
        lines: [33], views: views({ nodeMarks: Object.fromEntries(stuck.map(ch => [ch, 'bad'])) }), done: true,
        answer: { label: 'Alien order', text: '"" (no valid order)' },
        html: `<p>The queue is empty, but only ${order.length} of ${letters.length} letters ${order.length === 1 ? 'was' : 'were'} written. <span class="no">${stuck.join(', ')} never reached in 0.</span> Each of them waits for another one of them, round in a circle. A circle of arrows is called a <b>cycle</b>.</p>`
          + `<div class="calc">${L(`order.length() = ${order.length} &lt; ${letters.length} letters → return ""`, `len(order) = ${order.length} &lt; len(indeg) = ${letters.length} letters → return ""`)}</div>`
          + `<p>The rules contradict each other, so no alphabet can make this word list sorted. That is correct because any alphabet would have to put one letter of the circle first, and the circle says some other letter comes before it.</p>`,
      });
      return r.finish();
    }
    r.step({
      lines: [33, 34], views: views({ nodeMarks: Object.fromEntries(letters.map(ch => [ch, 'match'])) }), done: true,
      answer: { label: 'Alien order', text: q(order) },
      html: `<p>The queue is empty and all ${letters.length} letters are written.</p><div class="calc">${L('order', '"".join(order)')} = <b>${q(order)}</b></div>`
        + `<p><span class="eq">This alphabet makes the word list sorted.</span> It is correct because a letter was written only after its in-count fell to 0, that is, after every letter that must come before it. When several letters wait in the queue at once, any of them could go first, so other answers can be just as right. This code always takes them in the order they joined, so it gives the same answer on every run.</p>`,
    });
    return r.finish();
  }

  function fact(n) { let f = 1; for (let k = 2; k <= n; k++) f *= k; return f; }

  AlgoLab.register({
    id: 'alien-dictionary',
    category: 'Advanced Graphs',
    title: 'Alien Dictionary',
    subtitle: 'Neighbouring words give "before" rules; topological sort lines the letters up',
    goal: 'Given words sorted by an unknown alphabet, work out an order of the letters that fits, or report that none exists.',
    complexity: 'O(total letters) time · O(letters + rules) space',
    idea: 'A list of words is sorted by an alphabet we cannot see. Trying every alphabet is hopeless: 26 letters have more than 10<sup>26</sup> orders. But two neighbouring words are ordered by their <b>first different letter</b>, so each pair gives one rule "x before y". Draw each rule as an arrow, then repeatedly write down a letter that no arrow points into and cross off its arrows. That line-up is a topological order.',
    insight: `<span class="k">neighbours a, b: first j where a[j] != b[j]  →  arrow a[j] → b[j]</span>
<span class="k">no difference and a is longer than b  →  invalid, return ""</span>
write a letter only when its in-count is 0,
then lower the in-count of every letter it points to
<span class="k">letters left over at the end  →  a cycle, return ""</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static String alienOrder(String[] words) {',
        '    Map<Character, Set<Character>> adj = new LinkedHashMap<>();  // keeps insertion order',
        '    Map<Character, Integer> indeg = new LinkedHashMap<>();',
        '    for (String w : words)',
        '        for (char c : w.toCharArray()) {',
        '            adj.putIfAbsent(c, new LinkedHashSet<>());',
        '            indeg.putIfAbsent(c, 0);',
        '        }',
        '    for (int i = 0; i + 1 < words.length; i++) {',
        '        String a = words[i], b = words[i + 1];',
        '        int n = Math.min(a.length(), b.length()), j = 0;',
        '        while (j < n && a.charAt(j) == b.charAt(j)) j++;',
        '        if (j == n) {  // one word is the start of the other',
        '            if (a.length() > b.length()) return "";',
        '            continue;',
        '        }',
        '        char x = a.charAt(j), y = b.charAt(j);',
        '        if (adj.get(x).add(y))  // false if already there',
        '            indeg.put(y, indeg.get(y) + 1);',
        '    }',
        '    Queue<Character> q = new LinkedList<>();',
        '    for (char c : indeg.keySet())',
        '        if (indeg.get(c) == 0) q.offer(c);',
        '    StringBuilder order = new StringBuilder();',
        '    while (!q.isEmpty()) {',
        '        char c = q.poll();',
        '        order.append(c);',
        '        for (char y : adj.get(c)) {',
        '            indeg.put(y, indeg.get(y) - 1);',
        '            if (indeg.get(y) == 0) q.offer(y);',
        '        }',
        '    }',
        '    if (order.length() < indeg.size()) return "";',
        '    return order.toString();',
        '}',
      ],
    },
    inputs: [
      { id: 'words', label: 'Words in alien order (up to 6, at most 8 different letters)', type: 'words', max: 6, maxLen: 5, value: ['wrt', 'wrf', 'er', 'ett', 'rftt'] },
    ],
    presets: [
      { label: 'classic', values: { words: ['wrt', 'wrf', 'er', 'ett', 'rftt'] } },
      { label: 'repeated rule, free letter', values: { words: ['ba', 'bc', 'ac', 'cab', 'cabd'] } },
      { label: 'rules form a cycle', values: { words: ['ab', 'bc', 'ca', 'ab'] } },
      { label: 'longer word first', values: { words: ['abc', 'ab'] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the letter just written, the arrow being added or crossed off' },
      { tone: 'read', label: 'comparing: the two words, their first different letters, the letter an arrow points to' },
      { tone: 'match', label: 'accepted: the finished alphabet' },
      { tone: 'bad', label: 'rejected: letters stuck in a cycle' },
      { tone: 'path', label: 'remembered: letters waiting in the queue' },
      { tone: 'done', label: 'finished: letters already written, arrows crossed off' },
      { tone: 'dim', label: 'ruled out: equal letters, which tell nothing' },
    ],
    answerHint: 'The order appears once every letter has left the queue.',
    openAt: 4,
    build,
  });
})();
