/* Palindrome Partitioning: backtracking over where to cut; a piece is kept only if it is a palindrome. */
(function () {
  const { recorder, esc, both } = AlgoLab;

  const CODE = [
    'static List<List<String>> res = new ArrayList<>();',
    '',
    'static List<List<String>> partition(String s) {',
    '    backtrack(s, 0, new ArrayList<>());',
    '    return res;',
    '}',
    '',
    'static void backtrack(String s, int start, List<String> parts) {',
    '    if (start == s.length()) {',
    '        res.add(new ArrayList<>(parts));',
    '        return;',
    '    }',
    '    for (int end = start; end < s.length(); end++) {',
    '        if (!isPalindrome(s, start, end)) continue;',
    '        parts.add(s.substring(start, end + 1));',
    '        backtrack(s, end + 1, parts);',
    '        parts.remove(parts.size() - 1);',
    '    }',
    '}',
    '',
    'static boolean isPalindrome(String s, int l, int r) {',
    '    while (l < r)',
    '        if (s.charAt(l++) != s.charAt(r--)) return false;',
    '    return true;',
    '}',
  ];
  const L = s => CODE.findIndex(l => l.includes(s)) + 1;
  const LN = {
    first: L('backtrack(s, 0'), ret: L('return res'), head: L('static void backtrack'), full: L('start == s.length()'),
    save: L('res.add'), back: L('        return;'), loop: L('for (int end'), test: L('if (!isPalindrome'), add: L('parts.add'),
    rec: L('backtrack(s, end + 1'), undo: L('parts.remove'), pal: L('static boolean isPalindrome'), cmp: L('s.charAt(l++)'),
  };

  function build({ s }, pick) {
    const isPal = pick('isPalindrome', 'is_palindrome');
    const ch = c => pick(`'${esc(c)}'`, `"${esc(c)}"`);
    s = String(s);
    const n = s.length;
    if (n < 1 || n > 4) throw new Error('Use 1 to 4 characters.');
    const r = recorder(['Backtrack']);
    const nodes = [{ id: 0, label: '•', children: [] }];
    const status = {}, edgeStatus = {}, notes = {}, stack = [0];
    const parts = [], res = [];
    const q = t => `"${esc(t)}"`;
    const fmt = xs => (xs.length ? '[' + xs.map(x => `"${x}"`).join(', ') + ']' : '[ ]');
    const fmtE = xs => esc(fmt(xs));
    let frame = { start: null, end: null }, extra = {}, hot = [];

    const views = () => {
      const marks = { ...status }, edgeMarks = { ...edgeStatus };
      stack.forEach((id, k) => {
        marks[id] = status[id] === 'match' ? 'match' : k === stack.length - 1 ? 'cur' : 'path';
        if (k) edgeMarks[stack[k - 1] + '>' + id] = 'path';
      });
      const found = {};
      res.forEach((p, k) => { found['#' + (k + 1)] = p.join(' | '); });
      return [
        { type: 'array', label: 's; the band is the piece being tested', items: s.split(''), marks: extra,
          pointers: { start: frame.start, end: frame.end }, window: frame.end == null ? undefined : [frame.start, frame.end] },
        { type: 'tree', label: 'decision tree: one circle per call, the piece it cut off inside', root: 0, nodes, marks, notes, edgeMarks },
        { type: 'vars', items: { parts: fmt(parts), start: frame.start ?? '–', end: frame.end ?? '–' }, hot },
        { type: 'vars', items: res.length ? found : { res: '(empty)' } },
      ];
    };
    const ans = () => ({ label: 'Ways so far', text: res.length });
    const child = (parent, label) => {
      const id = nodes.length;
      nodes.push({ id, label, children: [] });
      nodes[parent].children.push(id);
      return id;
    };
    /* The comparisons isPalindrome makes on s[l..r], and where it failed (or null). */
    const check = (l, rr) => {
      const pairs = [];
      while (l < rr) {
        const ok = s[l] === s[rr];
        pairs.push({ l, r: rr, ok });
        if (!ok) return { pairs, fail: { l, r: rr } };
        l++; rr--;
      }
      return { pairs, fail: null };
    };
    const calc = pairs => pairs.map(p => `s[${p.l}] = ${ch(s[p.l])}, s[${p.r}] = ${ch(s[p.r])} ${p.ok ? '<span class="eq">✓</span>' : '<span class="no">✗ differ</span>'}`).join('   ');

    r.step({
      lines: [LN.first], views: views(), answer: ans(),
      html: `<p>Goal: find every way to cut ${q(s)} into pieces so that each piece is a palindrome, a piece of text that reads the same forwards and backwards (a single letter always counts).</p><p>The obvious way tries all ${2 ** (n - 1)} ways to place cuts and then tests every piece of each, repeating many tests. Plan: use backtracking, which means <b>choose</b> the first piece, <b>explore</b> every way to cut the rest, then <b>undo</b> and try a longer first piece. A first piece that is not a palindrome is dropped at once, together with everything that would have followed it.</p>`,
    });
    r.step({
      lines: [LN.first], views: views(), answer: ans(),
      html: `<p>Reading the picture: the row <b>s</b> is the input with positions counted from 0; <code>start</code> is where the next piece begins, <code>end</code> is where the piece being tested stops, and the shaded band is that piece. In the <b>tree</b>, each circle is one call of <code>backtrack</code> and holds the piece it cut off; reading down from the top lists <code>parts</code>, the pieces chosen so far.</p><p>Blue is the call running now, purple circles are calls waiting for a call below them, grey ones are finished, green is a complete cut-up (numbered like the list at the bottom), and red is a piece that is not a palindrome.</p>`,
    });
    frame = { start: 0, end: null };
    r.step({
      lines: [LN.head, LN.full, LN.loop], views: views(), answer: ans(),
      html: `<p>The first call: <code>start = 0</code>, nothing has been cut off yet. The loop tries every possible first piece, from the shortest (<code>end = 0</code>, just ${q(s[0])}) to the longest (<code>end = ${n - 1}</code>, the whole string).</p>`,
    });

    let chooseShown = 0, undoShown = 0, badShown = 0, leafShown = false, singleSaid = false, multiSaid = false;

    function explore(id, start) {
      for (let end = start; end < n; end++) {
        const piece = s.slice(start, end + 1);
        const where = start === end ? `position ${start}` : `positions ${start} to ${end}`;
        const here = `In the call for ${fmtE(parts)} (start = ${start}), end = ${end}: the piece is ${q(piece)}, ${where}.`;
        const { pairs, fail } = check(start, end);
        frame = { start, end };
        if (fail) {
          const b = child(id, piece);
          status[b] = 'bad'; edgeStatus[id + '>' + b] = 'bad'; notes[b] = '✗';
          extra = { [fail.l]: 'read', [fail.r]: 'read' }; hot = ['end'];
          r.step({
            routine: badShown >= 2, recap: `"${piece}" is not a palindrome: branch dropped`,
            lines: [LN.loop, LN.test, LN.pal, LN.cmp], views: views(), answer: ans(),
            html: `<p>${here} <code>${isPal}</code> compares letters from the two ends, moving inwards.</p><div class="calc">${calc(pairs)}</div><p><span class="no">Not a palindrome.</span> ${badShown === 0 ? `No answer can contain this piece, so the branch is dropped without exploring how the rest could be cut. <code>continue</code> moves on to a longer piece.` : 'The branch is dropped.'}</p>`,
          });
          badShown++;
          continue;
        }
        parts.push(piece);
        const c = child(id, piece);
        const leaf = end + 1 === n;
        if (leaf) { res.push(parts.slice()); status[c] = 'match'; edgeStatus[id + '>' + c] = 'match'; notes[c] = '#' + res.length; }
        stack.push(c);
        extra = {};
        for (let k = start; k <= end; k++) extra[k] = leaf ? 'match' : 'cur';
        hot = ['parts'];
        let why;
        if (!pairs.length) {
          why = singleSaid ? 'A single letter is a palindrome.' : 'A single letter reads the same both ways, so it is always a palindrome and <code>' + isPal + '</code> has nothing to compare.';
          singleSaid = true;
        } else {
          why = `${multiSaid ? 'The ends match' : '<code>' + isPal + '</code> compares letters from the two ends, moving inwards, and they match'}: <span class="calc">${calc(pairs)}</span>`;
          multiSaid = true;
        }
        let html = `<p>${here} ${why}</p>`;
        if (chooseShown === 0) {
          html += `<p><b>Choose</b> it: <code>parts</code> = ${fmtE(parts)}.${leaf ? '' : ` <b>Explore</b>: call <code>backtrack</code> again with <code>start = ${end + 1}</code> to cut up the rest, ${q(s.slice(end + 1))}. This is recursion: the ${pick('method', 'function')} calls itself and comes back to this line when that call has finished.`}</p>`;
        } else {
          html += `<p>Choose it: <code>parts</code> = ${fmtE(parts)}.${leaf ? '' : ` The new call (start = ${end + 1}) cuts up the rest, ${q(s.slice(end + 1))}.`}</p>`;
        }
        if (leaf) {
          html += leafShown
            ? `<p><span class="eq">The piece reaches the end of the string.</span> The next call (start = ${n}) saves ${fmtE(parts)} as #${res.length} and returns.</p>`
            : `<p><span class="eq">The piece reaches the end of the string.</span> The next call has <code>start = ${n}</code>, the length of <code>s</code>, so nothing is left to cut: it saves a copy of ${fmtE(parts)} in <code>res</code> and returns at once. That stopping test is the base case. It must be a copy, because <code>parts</code> keeps changing afterwards.</p>`;
          leafShown = true;
        }
        r.step({
          lines: leaf ? [LN.test, LN.add, LN.rec, LN.full, LN.save, LN.back] : [LN.loop, LN.test, LN.add, LN.rec],
          views: views(), answer: ans(), html,
        });
        chooseShown++;

        const was = fmtE(parts);
        if (!leaf) explore(c, end + 1);
        stack.pop(); if (!leaf) status[c] = 'done';
        parts.pop();
        frame = { start, end }; extra = {}; hot = ['parts'];
        const next = end + 1 < n ? `The loop moves on to end = ${end + 1}, a piece one letter longer.` : `That was the longest possible piece, so the call for ${fmtE(parts)} is finished as well.`;
        r.step({
          routine: undoShown >= 2, recap: `removed "${piece}": parts back to ${fmt(parts)}`,
          lines: [LN.undo], views: views(), answer: ans(),
          html: undoShown === 0
            ? `<p>The call for ${was} has returned. <b>Undo</b>: remove the last piece, ${q(piece)}, so <code>parts</code> is ${fmtE(parts)} again, exactly as it was before the choice. That is what lets the loop try a different piece starting at position ${start}.</p><p>${next}</p>`
            : `<p>The call for ${was} has returned. Undo: remove ${q(piece)}, so <code>parts</code> = ${fmtE(parts)} again. ${next}</p>`,
        });
        undoShown++;
      }
    }
    explore(0, 0);

    stack.length = 0;
    status[0] = 'done';
    frame = { start: null, end: null }; extra = {}; hot = [];
    const dropped = nodes.filter(nd => status[nd.id] === 'bad').length;
    r.step({
      lines: [LN.ret], views: views(), done: true,
      answer: { label: 'Palindrome cut-ups', text: `${res.length}: ${res.map(p => p.join(' | ')).join('   ')}` },
      html: `<p><span class="eq">Done: ${res.length} way${res.length === 1 ? '' : 's'} to cut ${q(s)}.</span> Each green circle ends one of them${dropped ? `, and the ${dropped} red ${dropped === 1 ? 'circle is a piece' : 'circles are pieces'} that failed the test` : ''}.</p><p>Every listed piece passed the palindrome test before it was added, and none is missing because every possible length was tried for every piece.</p>`,
    });
    return r.finish();
  }

  const insight = (full, piece) => `<span class="k">${full} → every letter is used: save parts</span>
for each end from start: piece = ${piece}
not a palindrome <span class="k">→ skip the whole branch</span>
palindrome       <span class="k">→ add piece → recurse from end + 1 → remove piece</span>`;

  AlgoLab.register({
    id: 'palindrome-partitioning',
    category: 'Backtracking',
    title: 'Palindrome Partitioning',
    subtitle: 'Cut off a palindrome, then cut up the rest',
    goal: 'Find every way to cut a string into pieces that each read the same forwards and backwards.',
    complexity: 'O(n · 2ⁿ) time · O(n) extra space',
    idea: 'Find all ways to split a string so every piece is a palindrome. Trying every placement of cuts and testing all the pieces afterwards repeats work and explores hopeless splits to the end. Choose the first piece only if it is a palindrome, explore the rest of the string the same way, then undo and try a longer piece.',
    insight: both(insight('start == s.length()', 's[start..end]'), insight('start == len(s)', 's[start:end + 1]')),
    code: { lang: 'Java', lines: CODE },
    inputs: [
      { id: 's', label: 'String (up to 4)', type: 'text', max: 4, min: 1, value: 'aab' },
    ],
    presets: [
      { label: 'aab', values: { s: 'aab' } },
      { label: 'abba', values: { s: 'abba' } },
      { label: 'no repeats', values: { s: 'abc' } },
      { label: 'single letter', values: { s: 'a' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the call running now, and the piece just cut off' },
      { tone: 'read', label: 'comparing: the two letters that differ' },
      { tone: 'match', label: 'accepted: a complete cut-up into palindromes' },
      { tone: 'bad', label: 'rejected: a piece that is not a palindrome' },
      { tone: 'path', label: 'kept aside: calls waiting for a call below' },
      { tone: 'done', label: 'finished: a call that has returned' },
      { label: 'shaded band = the piece being tested · #k = number in the result list' },
    ],
    answerHint: 'The cut-ups appear as each one is completed',
    openAt: 8,
    build,
  });
})();
