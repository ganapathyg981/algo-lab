/* Word Break II: backtracking over cut positions, drawn as a decision tree, collecting every sentence. */
(function () {
  const { recorder, esc, both } = AlgoLab;

  const CODE = [
    'static List<String> res = new ArrayList<>();',
    '',
    'static List<String> wordBreak(String s,',
    '                              List<String> wordDict) {',
    '    Set<String> words = new HashSet<>(wordDict);',
    '    backtrack(s, 0, words, new ArrayList<>());',
    '    return res;',
    '}',
    '',
    'static void backtrack(String s, int start,',
    '        Set<String> words, List<String> cur) {',
    '    if (start == s.length()) {',
    '        res.add(String.join(" ", cur));',
    '        return;',
    '    }',
    '    for (int end = start + 1; end <= s.length(); end++) {',
    '        String piece = s.substring(start, end);',
    '        if (!words.contains(piece)) continue;',
    '        cur.add(piece);                  // choose',
    '        backtrack(s, end, words, cur);   // explore',
    '        cur.remove(cur.size() - 1);      // undo',
    '    }',
    '}',
  ];
  const ln = t => CODE.findIndex(l => l.includes(t)) + 1;
  const LN = {
    res: 1, set: ln('new HashSet'), start: ln('backtrack(s, 0'), ret: ln('    return res;'),
    base: ln('start == s.length()'), add: ln('res.add'), back: ln('        return;'),
    loop: ln('for (int end'), piece: ln('String piece'), test: ln('continue;'), choose: ln('// choose'), explore: ln('// explore'), undo: ln('// undo'),
  };

  function build({ s, words }, L) {
    s = String(s).toLowerCase();
    if (!/^[a-z]+$/.test(s)) throw new Error('String: use letters a to z only.');
    const n = s.length, dict = new Set(words);
    const r = recorder(['Backtrack']);
    let count = 0;
    const step = o => { if (++count > 220) throw new Error('This input needs too many steps to show. Try a shorter string or fewer words.'); r.step(o); };

    const nodes = [{ id: 0, label: '0', children: [] }];
    const marks = {}, notes = {};
    const res = [], cur = [];
    const q = t => `"${esc(t)}"`;
    const list = xs => (xs.length > 1 ? xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1] : String(xs[0]));
    const curText = () => (cur.length ? '[' + cur.join(', ') + ']' : '[]');

    /* path = node ids from the root to the node being worked on. o: { end, tone (for the piece cells), node marks, hot } */
    const views = (start, path, o = {}) => {
      const cm = {};
      for (let i = 0; i < (start ?? 0); i++) cm[i] = 'path';
      if (o.end != null) for (let i = start; i < o.end; i++) cm[i] = o.tone || 'read';
      const m = { ...marks }, em = {};
      (path || []).forEach((id, k) => { m[id] = 'cur'; if (k) em[path[k - 1] + '>' + id] = 'cur'; });
      return [
        { type: 'array', label: 's', items: [...s], marks: cm, pointers: { start: start ?? null, end: o.end ?? null },
          window: o.end != null ? [start, o.end - 1] : undefined },
        { type: 'vars', items: [['start', start ?? '–'], ['end', o.end ?? '–'], ['piece', o.end != null ? `"${s.slice(start, o.end)}"` : '–'], ['cur', curText()]], hot: o.hot || [] },
        { type: 'tree', label: 'decision tree: a node is a cut position in s, the note is the word that led to it', root: 0, wide: true,
          nodes: nodes.map(x => ({ id: x.id, label: x.label, children: x.children })), marks: { ...m, ...(o.node || {}) }, edgeMarks: em, notes },
        { type: 'vars', items: [['res', res.length ? res.map(t => `"${t}"`).join(', ') : '(no sentence yet)']], hot: o.newest ? ['res'] : [] },
      ];
    };
    const ans = () => ({ label: 'Sentences so far', text: res.length });

    step({
      lines: [LN.res, LN.set, LN.start], views: views(null, [0]),
      html: `<p>Goal: cut <b>${q(s)}</b> into pieces so that every piece is a word from the dictionary (${words.map(q).join(', ')}), and list <b>every</b> way to do it, each as a sentence with spaces. A word may be used more than once.</p>`
        + `<p>Plan: <b>backtracking</b>, three moves repeated: <b>choose</b> a dictionary word that starts where the last one ended, <b>explore</b> the rest of the string after it, then <b>undo</b> the word and try a longer piece. Trying every way to put cuts into the ${n - 1} gap${n - 1 === 1 ? '' : 's'} between letters is ${Math.pow(2, n - 1).toLocaleString('en-US')} ways; this method only follows cuts whose pieces are real words.</p>`,
    });
    step({
      lines: [LN.res, LN.set, LN.start], views: views(null, [0]),
      html: `<p>Reading the picture: the row <code>s</code> is the string, with positions (indices) counted from 0; pointer <code>start</code> marks where the next word must begin, pointer <code>end</code> marks one place past where the piece being tested stops, and the shaded band is that <code>piece</code>. <code>cur</code> lists the words chosen so far, and <code>res</code> the finished sentences. In the <b>decision tree</b>, each node is a cut position: the top node is position 0, and choosing a word adds a node labelled with the position where that word ends. The dictionary is kept in ${L('a hash set', 'a <code>set</code> (Python\'s hash set)')}, a container that answers "is this word in here?" in one step.</p>`,
    });

    /* Pacing: choosing a word, completing a sentence and every undo are never routine. A piece that is not a word is
       routine once such a rejection has been shown in full twice, except the first rejection of every visit to a
       start position, so no position is tried entirely off-screen. */
    let shownRej = 0, saidRec = false, saidBase = false, saidUndo = false, saidSub = false, saidAgain = false;
    const visits = {};                    /* start position -> how many times a call has started there */

    function backtrack(start, path) {
      const node = path[path.length - 1];
      if (start === n) {
        res.push(cur.join(' '));
        marks[node] = 'match';
        const base = saidBase ? '' : ` This stopping test is called the <b>base case</b>.`;
        saidBase = true;
        step({
          lines: [LN.base, LN.add, LN.back], views: views(start, path, { node: { [node]: 'match' }, newest: true, hot: ['cur'] }), answer: ans(),
          html: `<p><code>start = ${n}</code> is the length of <code>s</code>: the whole string has been used up and every piece was a word.${base} <span class="eq">A sentence is complete.</span> <code>${L('String.join(" ", cur)', '" ".join(cur)')}</code> glues the words of <code>cur</code> together with spaces, and the result goes into <code>res</code>.</p><div class="calc">${curText()} → "${esc(cur.join(' '))}"</div>`,
        });
        return 1;
      }
      visits[start] = (visits[start] || 0) + 1;
      let made = 0, seen = false;
      const missed = [], chosen = [];
      for (let end = start + 1; end <= n; end++) {
        const piece = s.slice(start, end);
        if (!dict.has(piece)) {
          const routine = ++shownRej > 2 && seen;
          seen = true;
          missed.push(piece);
          const sub = saidSub ? '' : ` <code>${L(`s.substring(${start}, ${end})`, `s[${start}:${end}]`)}</code> copies the letters from index ${start} up to, but not including, index ${end}.`;
          saidSub = true;
          step({
            routine, recap: 'a piece that is not a dictionary word',
            lines: [LN.loop, LN.piece, LN.test], views: views(start, path, { end, tone: 'bad', hot: ['end', 'piece'] }), answer: ans(),
            html: `<p>From <code>start = ${start}</code>, try the piece ending before index ${end}: <b>${q(piece)}</b>.${sub} <span class="no">Not in the dictionary</span>, so it cannot be the next word. ${end < n ? `<code>continue</code>: make the piece one letter longer.` : `That was the longest possible piece from index ${start}.`}</p>`,
          });
          continue;
        }
        const child = { id: nodes.length, label: String(end), children: [] };
        nodes.push(child);
        nodes[node].children.push(child.id);
        notes[child.id] = piece;
        cur.push(piece);
        chosen.push(piece);
        const p2 = [...path, child.id];
        const rec = saidRec ? `<b>Explore</b>: call <code>backtrack</code> with <code>start = ${end}</code>${end < n ? ` to cut up the rest, ${q(s.slice(end))}` : ''}.`
          : `<b>Explore</b>: the ${L('method', 'function')} now calls itself with <code>start = ${end}</code>${end < n ? ` to cut up the rest, ${q(s.slice(end))}` : ''}. This is recursion: a ${L('method', 'function')} calling itself, and coming back to this spot when that call is finished.`;
        saidRec = true;
        step({
          lines: [LN.loop, LN.piece, LN.test, LN.choose, LN.explore], views: views(start, p2, { end, tone: 'match', hot: ['piece', 'cur'] }), answer: ans(),
          html: `<p>From <code>start = ${start}</code>, try the piece ending before index ${end}: <b>${q(piece)}</b>. <span class="eq">It is a dictionary word.</span> <b>Choose</b> it: <code>cur</code> becomes ${esc(curText())}, and the tree gets a node for cut position ${end}.</p><p>${rec}</p>`,
        });
        let again = '';
        if (end < n && visits[end] && !saidAgain) { saidAgain = true; again = true; }
        const got = backtrack(end, p2);
        made += got;
        cur.pop();
        if (marks[child.id] !== 'match') marks[child.id] = got ? 'done' : 'bad';
        const next = end < n ? `The loop goes on with a longer piece from index ${start}.` : `${q(piece)} was the longest possible piece from index ${start}, so this call ${start === 0 ? 'is finished' : 'returns too'}.`;
        const undoNote = saidUndo ? '' : ` Without the undo, the next word tried from index ${start} would be added after ${q(piece)} instead of replacing it.`;
        saidUndo = true;
        const why = end === n ? `The sentence ending in ${q(piece)} is stored.`
          : got ? `Everything after ${q(piece)} has been tried, and it produced ${got} sentence${got > 1 ? 's' : ''}.`
            : `<span class="no">Dead end.</span> ${subWhy.text}`;
        step({
          lines: [LN.explore, LN.undo], views: views(start, path, { end, tone: got ? 'cur' : 'bad', node: { [child.id]: marks[child.id] }, hot: ['cur'] }), answer: ans(),
          html: `<p>${why} <b>Undo</b>: remove ${q(piece)} from the end of <code>cur</code>, which is now ${esc(curText())}.${undoNote}${again === true ? ` Note that position ${end} was reached twice and searched from scratch both times; a faster version would remember what each position gave.` : ''} ${next}</p>`,
        });
      }
      /* what the caller says if nothing came out of this start position */
      subWhy.text = !chosen.length
        ? `No piece starting at index ${start} is a dictionary word (${missed.map(q).join(", ")} ${missed.length === 1 ? "is" : missed.length === 2 ? "are both" : "are all"} missing), so ${q(s.slice(start))} cannot be cut up.`
        : `From index ${start}, the word${chosen.length > 1 ? 's' : ''} ${list(chosen.map(q))} ${chosen.length > 1 ? 'were' : 'was'} tried but the rest could not be cut up, so ${q(s.slice(start))} leads nowhere.`;
      return made;
    }
    const subWhy = { text: '' };
    backtrack(0, [0]);

    step({
      lines: [LN.ret], views: views(null, [0]), done: true,
      answer: { label: 'Sentences', text: res.length ? `${res.length}: ${res.map(t => `"${t}"`).join(', ')}` : '0 (empty list)' },
      html: res.length
        ? `<p><span class="eq">Done: ${res.length} sentence${res.length > 1 ? 's' : ''}.</span> The list is complete because from every cut position every possible next piece was tested, and each path in the tree that reaches position ${n} is one sentence.</p><div class="calc">${res.map(t => `"${esc(t)}"`).join('<br>')}</div>`
        : `<p><span class="no">Done: no sentence at all.</span> ${subWhy.text} Every possible first piece was tested and every branch failed before reaching position ${n}, so the answer is the empty list.</p>`,
    });
    return r.finish();
  }

  const idea = fn => `A string of n letters has n - 1 gaps, and each gap is either cut or not, which gives 2ⁿ⁻¹ ways to split it. Backtracking only follows splits that can still work: from the current position it takes each piece that is a dictionary word, lets the ${fn} call itself on the rest, then removes the word and tries a longer piece. Every time the end of the string is reached, the chosen words form one sentence.`;

  AlgoLab.register({
    id: 'word-break-ii',
    category: 'Backtracking',
    title: 'Word Break II',
    subtitle: 'Choose a word, cut, explore the rest, undo',
    goal: 'List every way to add spaces to a string so that each piece is a word from a given dictionary.',
    complexity: 'O(2ⁿ · n) time worst case · O(n) extra space',
    idea: both(idea('method'), idea('function')),
    insight: both(`<span class="k">choose</span>   cur.add(piece)        <span class="k">only if piece is a dictionary word</span>
<span class="k">explore</span>  backtrack(s, end, …)  <span class="k">the next word starts where this one ended</span>
<span class="k">undo</span>     cur.remove(last)
<span class="k">a sentence is complete when start == s.length()</span>`, `<span class="k">choose</span>   cur.append(piece)    <span class="k">only if piece is a dictionary word</span>
<span class="k">explore</span>  backtrack(end, cur)  <span class="k">the next word starts where this one ended</span>
<span class="k">undo</span>     cur.pop()
<span class="k">a sentence is complete when start == len(s)</span>`),
    code: { lang: 'Java', lines: CODE },
    inputs: [
      { id: 's', label: 'String (up to 10 letters)', type: 'text', max: 10, min: 1, value: 'catsanddog' },
      { id: 'words', label: 'Dictionary (up to 6 words)', type: 'words', max: 6, maxLen: 10, value: ['cat', 'cats', 'and', 'sand', 'dog'] },
    ],
    presets: [
      { label: 'two sentences', values: { s: 'catsanddog', words: ['cat', 'cats', 'and', 'sand', 'dog'] } },
      { label: 'whole word or two words', values: { s: 'pineapple', words: ['pine', 'apple', 'pineapple', 'pin'] } },
      { label: 'repeated letters', values: { s: 'aaa', words: ['a', 'aa'] } },
      { label: 'no sentence', values: { s: 'catsandog', words: ['cats', 'dog', 'sand', 'and', 'cat'] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the cut positions chosen right now (the path from the top), or the word being undone' },
      { tone: 'match', label: 'accepted: a piece that is a dictionary word, or a position that completes a sentence' },
      { tone: 'bad', label: 'rejected: a piece that is not a word, or a position from which no sentence was found' },
      { tone: 'path', label: 'kept: letters already covered by the words in cur' },
      { tone: 'done', label: 'finished: a position that was explored and gave at least one sentence' },
      { label: 'shaded band = the piece being tested' },
    ],
    answerHint: 'Sentences appear each time a path reaches the end of the string',
    openAt: 4,
    build,
  });
})();
