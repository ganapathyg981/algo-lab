/* Extra Characters in a String: dp[i] = fewest leftover letters in s from position i to the end, filled right to left. */
(function () {
  const { recorder, esc, both } = AlgoLab;

  const CODE = [
    'static int minExtraChar(String s, String[] dictionary) {',
    '    Set<String> words = new HashSet<>(Arrays.asList(dictionary));',
    '    int n = s.length();',
    '    int[] dp = new int[n + 1];',
    '    for (int i = n - 1; i >= 0; i--) {',
    '        dp[i] = 1 + dp[i + 1];',
    '        for (int j = i; j < n; j++) {',
    '            if (words.contains(s.substring(i, j + 1)))',
    '                dp[i] = Math.min(dp[i], dp[j + 1]);',
    '        }',
    '    }',
    '    return dp[0];',
    '}',
  ];

  function build({ s, words }, L) {
    s = String(s).toLowerCase();
    if (!/^[a-z]+$/.test(s)) throw new Error('String: use letters a to z only.');
    const a = [...s], n = a.length, dict = words.slice(), set = new Set(dict);
    const r = recorder(['Fill dp from the right']);
    const dp = Array(n + 1).fill(null);
    const pick = Array(n + 1).fill(-1);            /* j + 1 when a word starting at i gives dp[i]; -1 = letter i is extra */
    const wq = w => `"${esc(w)}"`;
    const piece = (x, y) => a.slice(x, y + 1).join('');

    const views = (i, o = {}) => {
      const dm = {};
      for (let k = 0; k <= n; k++) if (dp[k] != null && (i == null || k > i)) dm[k] = 'done';
      Object.assign(dm, o.dp);
      const wm = {};
      if (o.word != null) dict.forEach((w, k) => { if (w === o.word) wm[k] = 'match'; });
      return [
        { type: 'array', label: 's', items: a, marks: o.s || {}, window: o.win, pointers: { i: i ?? null, j: o.j ?? null } },
        { type: 'array', label: 'dp (dp[i] = fewest extra letters in the part of s from index i to the end)', items: dp.map(v => (v == null ? '' : v)), marks: dm,
          pointers: { i: i ?? null, 'j+1': o.j != null ? o.j + 1 : null } },
        { type: 'array', label: 'dictionary (kept in the set words)', items: dict, marks: wm, showIndex: false },
        { type: 'vars', items: { i: i ?? '–', j: o.j ?? '–', piece: o.j != null ? `"${piece(i, o.j)}"` : '–' }, hot: o.hot || [] },
      ];
    };

    r.step({
      lines: [2, 3, 4], views: views(null),
      html: `<p><b>Goal:</b> cut "${esc(s)}" into pieces so that as many letters as possible belong to dictionary words (${dict.map(wq).join(', ')}). Words may not overlap, and letters that end up in no word are <b>extra</b>. Find the smallest possible number of extra letters.</p>`
        + `<p><b>The plan:</b> trying every way of cutting the string doubles the work with each added letter. Instead answer a small question for every position <code>i</code>, starting from the right end: what is the fewest extra letters in the part of <code>s</code> from <code>i</code> to the end? Each answer reuses the answers already found to its right.</p>`,
    });
    r.step({
      lines: [2, 3, 4], views: views(null),
      html: `<p><b>Reading the picture:</b> the top row is <code>s</code>, one letter per cell, with positions (indices) counted from 0. Pointer <code>i</code> marks where the current part starts, pointer <code>j</code> marks where a tried piece ends, and the shaded band covers that piece. The row <code>dp</code> has one cell more than <code>s</code>; <code>dp[i]</code> will hold the answer for the part starting at <code>i</code>. The third row is the dictionary${L('', ', the given list of words (a word list, not a Python <code>dict</code>)')}. The code copies it into <code>words</code>, ${L('a hash set', 'a <code>set</code> (Python\'s hash set)')}: a collection that can say almost instantly whether it contains a given string.</p>`
        + `<p>This problem is often solved with a trie (a tree of letters in which each path from the top spells the beginning of a word) so that pieces are checked letter by letter. The set does the same job and is easier to read.</p>`,
    });

    dp[n] = 0;
    r.step({
      lines: [4], views: views(n, { dp: { [n]: 'cur' } }),
      html: `<p><code>dp[${n}]</code> stands for the part that starts after the last letter: an empty part, with nothing in it that could be extra.</p><div class="calc">dp[${n}] = <b>0</b></div>`
        + `<p>${L('Java fills a new <code>int</code> array with zeros', '<code>[0] * (n + 1)</code> already filled the list with zeros')}, so the code does not need to write it. A starting value like this is called a <b>base case</b>: every other cell is built on it. The other cells are drawn empty until the loop reaches them.</p>`,
    });

    let misses = 0, hits = 0, saidSkip = 0;
    for (let i = n - 1; i >= 0; i--) {
      dp[i] = 1 + dp[i + 1];
      saidSkip++;
      r.step({
        lines: [5, 6], views: views(i, { s: { [i]: 'cur' }, dp: { [i]: 'cur', [i + 1]: 'read' }, hot: ['i'] }),
        html: `<p><code>i = ${i}</code>: the part "${esc(piece(i, n - 1))}". Start with the choice that always works: count '${a[i]}' as an extra letter, then do the best possible with the rest, which is already known as <code>dp[${i + 1}]</code>.</p>`
          + `<div class="calc">dp[${i}] = 1 + dp[${i + 1}] = 1 + ${dp[i + 1]} = <b>${dp[i]}</b></div>`
          + (saidSkip === 1 ? `<p>Next, every piece that starts at index ${i} is tried as a word, to see whether it gives a smaller number.</p>` : saidSkip === 2 ? `<p>Then try each piece that starts at index ${i}: "${esc(piece(i, i))}"${i + 1 < n ? `, "${esc(piece(i, i + 1))}"` : ''}${i + 2 < n ? ', and so on up to the end of the string' : ''}.</p>` : ''),
      });
      for (let j = i; j < n; j++) {
        const p = piece(i, j);
        if (set.has(p)) {
          const before = dp[i], better = dp[j + 1] < before;
          if (better) { dp[i] = dp[j + 1]; pick[i] = j + 1; }
          const sm = {};
          for (let k = i; k <= j; k++) sm[k] = 'match';
          hits++;
          r.step({
            lines: [7, 8, 9], views: views(i, { j, win: [i, j], s: sm, word: p, dp: { [i]: 'cur', [j + 1]: 'read' }, hot: ['j', 'piece'] }),
            html: `<p><span class="eq">The piece from index ${i} to ${j}, ${wq(p)}, is in the dictionary.</span> If it is used as a word, none of its letters are extra, and what remains is the part starting at index ${j + 1}, whose best count is <code>dp[${j + 1}]</code> = ${dp[j + 1]}.</p>`
              + `<div class="calc">dp[${i}] = min(${before}, dp[${j + 1}]) = min(${before}, ${dp[j + 1]}) = <b>${dp[i]}</b></div>`
              + `<p>${better ? `That beats ${before}, so <code>dp[${i}]</code> drops to ${dp[i]}.` : `That is not smaller than ${before}, so <code>dp[${i}]</code> stays ${dp[i]}.`}${hits === 1 ? ` <code>${L('s.substring(i, j + 1)', 's[i:j + 1]')}</code> is the piece of <code>s</code> from index <code>i</code> up to and including <code>j</code>, and <code>${L('Math.min', 'min')}</code> gives the smaller of two numbers.` : ''}</p>`,
          });
        } else {
          misses++;
          r.step({
            routine: misses > 2, recap: 'a piece that is not in the dictionary: dp unchanged',
            lines: [7, 8], views: views(i, { j, win: [i, j], s: { [i]: 'cur' }, dp: { [i]: 'cur' }, hot: ['j', 'piece'] }),
            html: `<p>Try the piece from index ${i} to ${j}: ${wq(p)}. <code>${L('words.contains', 'in words')}</code> says it is not in the dictionary, so it cannot be used as a word and <code>dp[${i}]</code> stays ${dp[i]}.</p>`
              + (misses === 2 ? `<p>Every piece that is not a word ends like this: nothing changes. The code still checks each one.</p>` : ''),
          });
        }
      }
    }

    /* trace one best cutting for the final picture */
    const sm = {}, parts = [];
    for (let i = 0; i < n;) {
      if (pick[i] > 0) { for (let k = i; k < pick[i]; k++) sm[k] = 'match'; parts.push(`[${piece(i, pick[i] - 1)}]`); i = pick[i]; }
      else { sm[i] = 'bad'; parts.push(a[i]); i++; }
    }
    r.step({
      lines: [12], views: views(null, { s: sm, dp: { 0: 'match' } }), done: true, answer: { label: 'Fewest extra letters', text: dp[0] },
      html: `<p><code>dp[0]</code> covers the whole string. <span class="eq">Return ${dp[0]}.</span> One best cutting is shown on <code>s</code>: letters inside words are green, extra letters are red.</p>`
        + `<div class="calc">${esc(parts.join(' '))}</div>`
        + `<p>It is correct because at every position the code compared both possibilities, "this letter is extra" and "a word starts here", for every word that fits, and kept the smallest count.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'extra-characters-in-a-string',
    category: '1-D DP',
    title: 'Extra Characters in a String',
    subtitle: 'Fewest leftover letters, filled right to left',
    goal: 'Cut a string into dictionary words so that as few letters as possible are left over.',
    complexity: both('O(n²) pieces checked (O(n³) with substring; a trie brings it to O(n²)) · O(n) space', 'O(n²) pieces checked (O(n³) with slicing; a trie brings it to O(n²)) · O(n) space'),
    idea: 'Break a string into non-overlapping dictionary words, leaving as few extra letters as possible. Trying every cutting is exponential. Dynamic programming from the right: for each start position, either the letter there is extra, or some word starts there, and the rest was already solved. A trie (a tree of letters, one path per word beginning) can replace the word set to check pieces faster.',
    insight: `dp[n] = 0   <span class="k">nothing left, nothing extra</span>
dp[i] = 1 + dp[i+1]   <span class="k">→ letter i is extra</span>
dp[i] = min(dp[i], dp[j+1])   <span class="k">→ when s[i..j] is a word</span>`,
    code: { lang: 'Java', lines: CODE },
    inputs: [
      { id: 's', label: 'String (letters, up to 10)', type: 'text', max: 10, min: 1, value: 'leetscode' },
      { id: 'words', label: 'Dictionary (up to 5 words)', type: 'words', max: 5, maxLen: 8, value: ['leet', 'code', 'leetcode'] },
    ],
    presets: [
      { label: 'leetscode', values: { s: 'leetscode', words: ['leet', 'code', 'leetcode'] } },
      { label: 'shorter word wins', values: { s: 'abcdexy', words: ['abc', 'abcde', 'dexy'] } },
      { label: 'no extras', values: { s: 'catsanddog', words: ['cat', 'cats', 'and', 'sand', 'dog'] } },
      { label: 'no word fits', values: { s: 'xyz', words: ['ab', 'cd'] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the start letter and the dp cell being decided' },
      { tone: 'read', label: 'reading: the dp cell to the right that this choice relies on' },
      { tone: 'match', label: 'accepted: a piece that is a dictionary word, and the final answer' },
      { tone: 'bad', label: 'rejected: a letter left over as extra' },
      { tone: 'done', label: 'finished: dp cells already decided' },
      { label: 'shaded band = the piece being tried' },
    ],
    openAt: 16,
    build,
  });
})();
