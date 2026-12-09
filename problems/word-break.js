/* Word Break: dp[i] = can the first i letters be split into dictionary words. */
(function () {
  const { recorder, esc, both } = AlgoLab;

  function build({ s, words }, L) {
    const T = L('true', 'True'), F = L('false', 'False');   /* how the code in use spells the two values */
    const a = [...s], n = a.length, dict = words.slice(), W = dict.length;
    const r = recorder(['Fill dp']);
    const dp = Array(n + 1).fill(null);              /* null = not reached yet, drawn as an empty cell */
    const from = Array(n + 1).fill(-1);              /* where the matching last word starts, to show one split at the end */
    const show = v => (v == null ? '' : v ? 'T' : 'F');
    const piece = (x, y) => `"${esc(a.slice(x, y).join(''))}"`;
    const wq = w => `"${esc(w)}"`;
    const seen = {};                                 /* kind of failed try -> times shown, for pacing */
    let saidRule = false, saidSub = false, saidShort = false, saidBreak = false;

    /* i = cell being decided; cells before it are settled; the band covers the piece compared with the word */
    const views = (i, o = {}) => {
      const dm = {};
      for (let k = 0; k <= n; k++) if (dp[k] != null && (i == null || k < i)) dm[k] = 'done';
      Object.assign(dm, o.dp);
      return [
        { type: 'array', label: 's', items: a, marks: o.s || {}, window: o.win },
        { type: 'array', label: 'dp (dp[i] = T when the first i letters can be split into words)', items: dp.map(show), marks: dm,
          pointers: { start: o.start != null && o.start >= 0 ? o.start : null, i: i ?? null } },
        { type: 'array', label: L('wordDict (the dictionary)', 'word_dict (the dictionary: the list of allowed words)'), items: dict, marks: o.dict || {}, showIndex: false },
        { type: 'vars', items: { i: i ?? '–', w: o.w != null ? `"${o.w}"` : '–', start: o.start ?? '–' }, hot: o.hot || [] },
      ];
    };

    r.step({
      lines: [2, 3], views: views(null),
      html: `<p><b>Goal:</b> decide whether "${esc(s)}" can be cut into pieces so that every piece is a word from the dictionary (${dict.map(wq).join(', ')}). A word may be used more than once, and no letter may be left over.</p>`
        + `<p><b>The plan:</b> work left to right and, for each length <code>i</code>, decide whether just the first <code>i</code> letters can be cut into words, using the answers already found for shorter lengths.</p>`,
    });
    r.step({
      lines: [2, 3], views: views(null),
      html: `<p><b>Reading the picture:</b> the top row is the string <code>s</code>, one letter per cell, with positions (indices) counted from 0, and a shaded band will cover the piece being compared with a word. The row <code>dp</code> has one cell more than <code>s</code>: <code>dp[i]</code> will hold T (${T}) when the first <code>i</code> letters can be split into words and F (${F}) when they cannot, with pointer <code>i</code> on the cell being decided and pointer <code>start</code> on the earlier cell it relies on. ${L('Java starts every cell of a new <code>boolean</code> array at false', '<code>[False] * (n + 1)</code> starts every cell at <code>False</code>')}, but the cells are drawn empty until the loop reaches them. The third row is the dictionary${L('', ', <code>word_dict</code>. Here "dictionary" just means the list of allowed words: it is a plain list, not a Python <code>dict</code>')}, and the chips show <code>i</code>, <code>w</code> (the word being tried) and <code>start</code>.</p>`,
    });

    dp[0] = true;
    r.step({
      lines: [4], views: views(0, { dp: { 0: 'cur' } }),
      html: `<p>One cell is filled by hand before the loop. <code>dp[0]</code> asks whether the first 0 letters, nothing at all, can be split into words. Yes: with no letters there is nothing left over.</p>`
        + `<div class="calc">dp[0] = <b>${T}</b></div>`
        + `<p>A starting value like this is called a <b>base case</b>: every later cell is built on it. It lets a word that begins at the very first letter count as a good start.</p>`,
    });

    for (let i = 1; i <= n; i++) {
      let matched = false;
      for (let k = 0; k < W && !matched; k++) {
        const w = dict[k], len = w.length, start = i - len, last = k === W - 1;
        let say = `<p><code>dp[${i}]</code>: can the first ${i} letter${i === 1 ? '' : 's'}, ${piece(0, i)}, be split into words? Try ${wq(w)} as the <b>last</b> word.</p>`;
        if (!saidRule) {
          saidRule = true;
          say += `<p>Why the last word? If ${piece(0, i)} can be split, the split ends with some dictionary word, and whatever is in front of that word must itself be splittable. So <code>dp[i]</code> is ${T} exactly when some word <code>w</code> fits at the end and <code>dp[start]</code> is ${T}, where <code>${L('start = i - w.length()', 'start = i - len(w)')}</code> is the index where that word would begin. The line <code>${L('for (String w : wordDict)', 'for w in word_dict')}</code> means "take each dictionary word in turn and call it <code>w</code>".</p>`;
        }
        const span = len === 1 ? `index ${start}` : `index ${start} to ${i - 1}`;
        const calcStart = `start = ${i} - ${len} = ${start}`;
        let kind, recap, marks, lines = [6, 7, 8];
        if (start < 0) {
          kind = 'long';
          say += `<p><span class="no">${wq(w)} has ${len} letters, more than the ${i} we are looking at</span>, so it cannot be the last word here.</p>`
            + `<div class="calc">${calcStart} <span class="no">below 0, the word does not fit</span></div>`;
          recap = `i = ${i}: ${wq(w)} is longer than ${i} letter${i === 1 ? '' : 's'}`;
          marks = { dict: { [k]: 'bad' } };
        } else if (!dp[start]) {
          kind = 'front';
          say += `<p>As the last word, ${wq(w)} would cover ${span} and leave the first ${start} letter${start === 1 ? '' : 's'}, ${piece(0, start)}, in front. <span class="no"><code>dp[${start}]</code> is ${F}</span>: that front part cannot be split, so this choice fails.`
            + (saidShort ? '' : ` ${L('Java checks conditions joined by <code>&amp;&amp;</code>', 'Python checks conditions joined by <code>and</code>')} from left to right and stops at the first false one, so the letters are not even compared.`) + `</p>`
            + `<div class="calc">${calcStart} · dp[${start}] = <span class="no">${F}</span></div>`;
          saidShort = true;
          recap = `i = ${i}: ${wq(w)} would need dp[${start}], which is ${F}`;
          marks = { dict: { [k]: 'read' }, dp: { [start]: 'bad' }, win: [start, i - 1] };
        } else {
          const same = a.slice(start, i).join('') === w;
          say += `<p>As the last word, ${wq(w)} would cover ${span}. In front of it ${start ? `${start === 1 ? 'is the first letter' : `are the first ${start} letters`}, ${piece(0, start)}, and <code>dp[${start}]</code> is ${T}, so that front part can be split` : `is nothing, and <code>dp[0]</code> is ${T}`}.`
            + (saidSub ? '' : ` ${L('<code>s.substring(start, i)</code> is Java for', '<code>s[start:i]</code> is a slice, Python for')} "the piece of <code>s</code> from index <code>start</code> up to, but not including, index <code>i</code>", and <code>${L('.equals(w)', '== w')}</code> asks whether that piece spells exactly <code>w</code>.`) + `</p>`;
          saidSub = true;
          if (same) {
            matched = true;
            dp[i] = true; from[i] = start;
            lines = [6, 7, 8, 9, 10];
            say += `<p><span class="eq">The piece ${piece(start, i)} is exactly the word ${wq(w)}.</span> So the first ${i} letters can be split: <code>dp[${i}] = ${T}</code>.`
              + (saidBreak ? '' : ` One word that works is enough, so <code>break</code> stops trying other words for this <code>i</code>.`) + `</p>`
              + `<div class="calc">${calcStart} · dp[${start}] = ${T} · ${piece(start, i)} = ${wq(w)} → dp[${i}] = <b>${T}</b></div>`;
            saidBreak = true;
            marks = { dict: { [k]: 'match' }, dp: { [start]: 'read', [i]: 'cur' }, s: Object.fromEntries(a.slice(start, i).map((_, x) => [start + x, 'match'])), win: [start, i - 1] };
          } else {
            kind = 'differ';
            say += `<p><span class="no">But the piece ${piece(start, i)} is not ${wq(w)}</span>, so this choice fails.</p>`
              + `<div class="calc">${calcStart} · dp[${start}] = ${T} · ${piece(start, i)} <span class="no">≠</span> ${wq(w)}</div>`;
            recap = `i = ${i}: the piece ${piece(start, i)} is not ${wq(w)}`;
            marks = { dict: { [k]: 'read' }, dp: { [start]: 'read' }, s: Object.fromEntries(a.slice(start, i).map((_, x) => [start + x, 'bad'])), win: [start, i - 1] };
          }
        }
        const decided = !matched && last;            /* last word failed: dp[i] is settled as false */
        if (decided) {
          dp[i] = false;
          say += `<p>That was the last word in the dictionary and none of them can end here, so <code>dp[${i}]</code> stays <b>${F}</b>: ${piece(0, i)} cannot be split.</p>`;
          marks.dp = { ...marks.dp, [i]: 'cur' };
        }
        const routine = !matched && !decided && (seen[kind] || 0) >= 2;
        if (!matched) seen[kind] = (seen[kind] || 0) + 1;
        r.step({
          routine, recap, lines,
          views: views(i, { ...marks, w, start, hot: matched || decided ? ['i'] : [] }),
          html: say,
        });
      }
    }

    const res = dp[n];
    const parts = [];
    if (res) for (let k = n; k > 0; k = from[k]) parts.unshift(a.slice(from[k], k).join(''));
    r.step({
      lines: [14], done: true,
      views: views(null, { dp: { [n]: res ? 'match' : 'bad' }, s: res ? Object.fromEntries(a.map((_, x) => [x, 'match'])) : {} }),
      answer: { label: 'Can be split', text: res ? T : F },
      html: `<p>The loop is over. <code>dp[${n}]</code> is about the first ${n} letter${n === 1 ? '' : 's'}, and that is the whole string.</p>`
        + `<div class="calc">return dp[${n}] = <b>${res ? T : F}</b></div>`
        + (res
          ? `<p><span class="eq">"${esc(s)}" can be split: ${parts.map(wq).join(' + ')}.</span> This is correct because a cell only became ${T} when a real dictionary word ended there and the letters in front of it were already known to be splittable, all the way back to the empty start.</p>`
          : `<p><span class="no">"${esc(s)}" cannot be split into dictionary words.</span> This is correct because any split must end with some dictionary word, and every word was tried as the last word for every length: none could finish the whole string.</p>`),
    });
    return r.finish();
  }

  const insight = (T, start, test) => `<span class="k">dp[i] = ${T} when the first i letters can be split into words</span>
dp[0] = ${T}                       <span class="k">base case: nothing left over</span>
for each word w, ${start}
${test} <span class="k">→ dp[i] = ${T}</span>`;

  AlgoLab.register({
    id: 'word-break',
    category: '1-D DP',
    title: 'Word Break',
    subtitle: 'Can the string be cut into dictionary words?',
    goal: 'Decide whether a string of letters can be cut into pieces that are all words from a given list.',
    complexity: 'O(n · words · word length) time · O(n) space',
    idea: 'Can "leetcode" be cut into words from a list such as "leet" and "code"? Trying every way to place the cuts can double the work with every letter. Instead, look only at the <b>last</b> word of a split: if it fits at the end, all that matters is whether the letters in front of it can be split, and that was already answered for a shorter length.',
    insight: both(insight('true', 'start = i - w.length()', 'dp[start] and s[start..i-1] is w  '), insight('True', 'start = i - len(w)', 'dp[start] and s[start:i] == w     ')),
    code: {
      lang: 'Java',
      lines: [
        'static boolean wordBreak(String s, List<String> wordDict) {',
        '    int n = s.length();',
        '    boolean[] dp = new boolean[n + 1];',
        '    dp[0] = true;',
        '    for (int i = 1; i <= n; i++) {',
        '        for (String w : wordDict) {',
        '            int start = i - w.length();',
        '            if (start >= 0 && dp[start] && s.substring(start, i).equals(w)) {',
        '                dp[i] = true;',
        '                break;',
        '            }',
        '        }',
        '    }',
        '    return dp[n];',
        '}',
      ],
    },
    inputs: [
      { id: 's', label: 'String (up to 10)', type: 'text', max: 10, min: 1, value: 'leetcode' },
      { id: 'words', label: 'Dictionary (up to 5 words)', type: 'words', max: 5, maxLen: 8, value: ['leet', 'code'] },
    ],
    presets: [
      { label: 'two words', values: { s: 'leetcode', words: ['leet', 'code'] } },
      { label: 'no split', values: { s: 'catsandog', words: ['cats', 'dog', 'sand', 'and', 'cat'] } },
      { label: 'word reused', values: { s: 'catdogcat', words: ['cat', 'dog'] } },
      { label: 'one letter, no word', values: { s: 'a', words: ['b'] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the dp cell being decided' },
      { tone: 'read', label: 'looked at: the word being tried and the earlier dp cell it relies on' },
      { tone: 'match', label: 'accepted: the word that fits and the letters it covers (and the answer at the end)' },
      { tone: 'bad', label: both('rejected: the reason a word fails (too long, a false dp cell, or letters that differ)', 'rejected: the reason a word fails (too long, a dp cell that is False, or letters that differ)') },
      { tone: 'done', label: 'finished: dp cells that will not change again' },
      { label: both('shaded band = the piece the word would cover · T = true, F = false', 'shaded band = the piece the word would cover · T = True, F = False') },
    ],
    answerHint: 'Not decided yet',
    openAt: 9,
    build,
  });
})();
