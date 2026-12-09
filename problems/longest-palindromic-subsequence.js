/* Longest Palindromic Subsequence: interval DP by length. dp[i][j] = longest palindromic subsequence inside s[i..j]. */
(function () {
  const { recorder, esc } = AlgoLab;

  function build({ s }, L) {
    const n = s.length, ch = [...s];
    const r = recorder(['One letter', 'Longer stretches', 'Answer']);
    const dp = Array.from({ length: n }, () => Array(n).fill(null));
    const idx = ch.map((_, k) => String(k));
    const rowLabels = idx.map(k => 'i=' + k), colLabels = idx.map(k => 'j=' + k);
    const q = c => `'${esc(c)}'`;
    const sub = (i, j) => `"${esc(s.slice(i, j + 1))}"`;
    const grey = {};
    for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) grey[i + ',' + j] = 'done';

    /* o: { i, j, len, sm: marks on the string, gm: marks on the table, hot } */
    const views = (o = {}) => [
      { type: 'array', label: 's', items: ch, marks: o.sm || {}, pointers: { i: o.i ?? null, j: o.j ?? null },
        window: o.i != null ? [o.i, o.j] : undefined },
      { type: 'grid', label: 'dp[i][j] = length of the longest palindromic subsequence inside s[i..j]',
        cells: dp.map(row => row.map(v => (v == null ? '' : v))), marks: { ...grey, ...(o.gm || {}) }, rowLabels, colLabels },
      { type: 'vars', items: { [L('len', 'length')]: o.len ?? '–', i: o.i ?? '–', j: o.j ?? '–', 's[i]': o.i != null ? ch[o.i] : '–', 's[j]': o.j != null ? ch[o.j] : '–' }, hot: o.hot || [] },
    ];

    r.step({
      phase: 0, lines: [2, 3], views: views(),
      html: `<p><b>Goal:</b> find the length of the longest palindromic subsequence of "${esc(s)}". A <b>subsequence</b> is what is left after deleting any letters you like (possibly none) without reordering the rest. A <b>palindrome</b> reads the same forwards and backwards, like "aba".</p>`
        + `<p><b>The plan:</b> a string of n letters has 2ⁿ subsequences, far too many to check. Instead answer the same question for every stretch of neighbouring letters, shortest stretches first, so each answer is built from shorter ones already known.</p>`,
    });
    r.step({
      lines: [2, 3], views: views(),
      html: `<p><b>Reading the picture:</b> the row <code>s</code> is the string, with positions counted from 0. Pointers <code>i</code> and <code>j</code> and the shaded band will mark the stretch being solved, from letter i to letter j, called an <b>interval</b>. In the table, the cell in row <code>i</code>, column <code>j</code> belongs to that interval. Grey cells have j left of i, which is not an interval: they are never written, and ${L('in Java they keep the starting value 0', 'they keep the 0 the table was created with')}. The chips show the interval length <code>${L('len', 'length')}</code>, its ends, and the two end letters.</p>`,
    });

    /* Base case: one letter. */
    const gm0 = {}, sm0 = {};
    for (let i = 0; i < n; i++) { dp[i][i] = 1; gm0[i + ',' + i] = 'cur'; sm0[i] = 'read'; }
    r.step({
      lines: [4], views: views({ gm: gm0, sm: sm0, len: 1 }),
      html: `<p>What a cell means: <code>dp[i][j]</code> is the length of the longest palindrome you can get by deleting letters from the stretch <code>s[i..j]</code> only.</p>`
        + `<p>Start with the <b>base case</b>, the cells that need no other cell: intervals of one letter, where i = j. A single letter reads the same both ways, so it is a palindrome of length 1. These are the cells on the diagonal.</p>`
        + `<div class="calc">${ch.map((_, k) => `dp[${k}][${k}] = 1`).join('   ')}</div>`,
    });

    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    let saidMatch = false, saidDiff = false, saidEmpty = false, saidOrder = false;
    for (let len = 2; len <= n; len++) {
      for (let i = 0; i + len - 1 < n; i++) {
        const j = i + len - 1, cur = i + ',' + j, whole = len === n;
        const startLen = i === 0;
        const intro = (!saidOrder ? `Now intervals of length ${len}, and after them longer ones, so that every cell needed is already filled. ` : startLen ? `Intervals of length ${len} begin. ` : '')
          + `Interval ${i}..${j} is ${sub(i, j)}${whole ? ', the whole string' : ''}.`;
        saidOrder = true;
        if (ch[i] === ch[j]) {
          const inner = len === 2 ? 0 : dp[i + 1][j - 1], val = inner + 2;
          dp[i][j] = val;
          const emptyNew = len === 2 && !saidEmpty, firstMatch = !saidMatch;
          saidMatch = true; if (len === 2) saidEmpty = true;
          const innerKey = (i + 1) + ',' + (j - 1);
          r.step({
            phase: 1, lines: [5, 6, 7, 8, 9],
            routine: repeat(len === 2 ? 'match2' : 'match') && !startLen && !whole && !emptyNew && !firstMatch,
            recap: `dp[${i}][${j}] = ${val}, the ends ${q(ch[i])} match`,
            views: views({ i, j, len, sm: { [i]: 'match', [j]: 'match' }, gm: { [innerKey]: 'read', [cur]: 'cur' }, hot: ['s[i]', 's[j]'] }),
            html: `<p>${intro} Its two end letters are both ${q(ch[i])}: <span class="eq">they match</span>.</p>`
              + (firstMatch ? `<p>Two equal ends can wrap around any palindrome found strictly between them and keep it a palindrome, 2 letters longer. The best one in between is in <code>dp[${i + 1}][${j - 1}]</code>, the cell one row down and one column left. Using both ends is never worse than dropping one, so no other option needs checking.</p>` : '')
              + (len === 2
                ? `<p>${emptyNew ? `Here nothing lies between the ends: <code>dp[${i + 1}][${j - 1}]</code> is a grey cell, which holds 0. An empty middle has length 0, so that is the right value.` : `Nothing lies between them, so the grey cell <code>dp[${i + 1}][${j - 1}]</code> gives 0.`}</p>`
                : (firstMatch ? '' : `<p>Wrap them around the best palindrome in between, ${sub(i + 1, j - 1)}, whose length is <code>dp[${i + 1}][${j - 1}]</code> = ${inner}.</p>`))
              + `<div class="calc">dp[${i}][${j}] = dp[${i + 1}][${j - 1}] + 2 = ${inner} + 2 = <b>${val}</b></div>`,
          });
        } else {
          const down = dp[i + 1][j], left = dp[i][j - 1], val = Math.max(down, left);
          dp[i][j] = val;
          const firstDiff = !saidDiff;
          saidDiff = true;
          const pick = down > left ? `dropping the left end ${q(ch[i])} is better` : left > down ? `dropping the right end ${q(ch[j])} is better` : 'both give the same';
          r.step({
            phase: 1, lines: [5, 6, 7, 8, 10, 11],
            routine: repeat(down > left ? 'diff-down' : left > down ? 'diff-left' : 'diff-tie') && !startLen && !whole && !firstDiff,
            recap: `dp[${i}][${j}] = max(${down}, ${left}) = ${val}, ends ${q(ch[i])} and ${q(ch[j])} differ`,
            views: views({ i, j, len, sm: { [i]: 'bad', [j]: 'bad' }, gm: { [(i + 1) + ',' + j]: 'read', [i + ',' + (j - 1)]: 'read', [cur]: 'cur' }, hot: ['s[i]', 's[j]'] }),
            html: `<p>${intro} Its end letters are ${q(ch[i])} and ${q(ch[j])}: <span class="no">they differ</span>.</p>`
              + (firstDiff
                ? `<p>A palindrome starts and ends with the same letter, so it cannot use both of these ends. At least one end must be deleted. Delete the left end and the best that remains is <code>dp[${i + 1}][${j}]</code> = ${down}, the cell below. Delete the right end and the best is <code>dp[${i}][${j - 1}]</code> = ${left}, the cell to the left. Keep the larger. <code>${L('Math.max(a, b)', 'max(a, b)')}</code> gives the larger of two numbers.</p>`
                : `<p>One end must go. Without the left end: <code>dp[${i + 1}][${j}]</code> = ${down} (cell below). Without the right end: <code>dp[${i}][${j - 1}]</code> = ${left} (cell to the left); ${pick}.</p>`)
              + `<div class="calc">dp[${i}][${j}] = max(${down}, ${left}) = <b>${val}</b></div>`,
          });
        }
      }
    }

    /* Rebuild one longest palindrome by walking back from dp[0][n-1]. */
    let a = 0, b = n - 1, leftPart = '', mid = '';
    const used = {};
    while (a <= b) {
      if (a === b) { mid = ch[a]; used[a] = 'match'; break; }
      if (ch[a] === ch[b]) { leftPart += ch[a]; used[a] = 'match'; used[b] = 'match'; a++; b--; }
      else if (dp[a + 1][b] >= dp[a][b - 1]) a++;
      else b--;
    }
    const pal = leftPart + mid + [...leftPart].reverse().join('');
    const ans = dp[0][n - 1];
    r.step({
      phase: 2, lines: [15], views: views({ i: 0, j: n - 1, len: n, sm: used, gm: { ['0,' + (n - 1)]: 'match' } }), done: true,
      answer: { label: 'Longest palindromic subsequence', text: ans },
      html: `<p>The cell for the whole string, interval 0..${n - 1}, is <code>dp[0][${n - 1}]</code> = <b>${ans}</b>.</p>`
        + `<p><span class="eq">The longest palindromic subsequence has length ${ans}.</span> One of that length is "${esc(pal)}", made of the green letters${ans < n ? ' (the other letters are deleted)' : ''}.</p>`
        + `<p>It is correct because every interval was solved from its two ends: equal ends are both kept around the best middle, different ends force one to be dropped, and those are the only possibilities.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'longest-palindromic-subsequence',
    category: '2-D DP',
    title: 'Longest Palindromic Subsequence',
    subtitle: 'Solve every stretch of the string, shortest first, by looking at its two ends',
    goal: 'Find the most letters you can keep from a string, in their original order, so that what is left reads the same forwards and backwards.',
    complexity: 'O(n²) time · O(n²) space',
    idea: 'Delete letters from a string so that the rest is a palindrome, and keep as many letters as possible. Checking every way to delete letters means 2ⁿ candidates. The trick is to look only at the two ends of a stretch: if they are equal, keep both and solve the middle; if they differ, one of them has to go, so take the better of the two shorter stretches. Solving stretches from short to long means the shorter answers are always ready.',
    insight: `dp[i][j] = longest palindromic subsequence inside s[i..j]
dp[i][i] = 1                                  <span class="k">one letter</span>
s[i] == s[j]:  dp[i][j] = dp[i+1][j-1] + 2    <span class="k">keep both ends</span>
otherwise:     dp[i][j] = max(dp[i+1][j], dp[i][j-1])   <span class="k">drop one end</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int longestPalindromeSubseq(String s) {',
        '    int n = s.length();',
        '    int[][] dp = new int[n][n];',
        '    for (int i = 0; i < n; i++) dp[i][i] = 1;',
        '    for (int len = 2; len <= n; len++) {',
        '        for (int i = 0; i + len - 1 < n; i++) {',
        '            int j = i + len - 1;',
        '            if (s.charAt(i) == s.charAt(j)) {',
        '                dp[i][j] = dp[i + 1][j - 1] + 2;',
        '            } else {',
        '                dp[i][j] = Math.max(dp[i + 1][j], dp[i][j - 1]);',
        '            }',
        '        }',
        '    }',
        '    return dp[0][n - 1];',
        '}',
      ],
    },
    inputs: [
      { id: 's', label: 'String (up to 8)', type: 'text', max: 8, min: 1, value: 'bbbab' },
    ],
    presets: [
      { label: 'bbbab', values: { s: 'bbbab' } },
      { label: 'agbdba', values: { s: 'agbdba' } },
      { label: 'no letter repeats', values: { s: 'abcd' } },
      { label: 'a single letter', values: { s: 'a' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the cell being written' },
      { tone: 'read', label: 'looked at: the cells for the shorter stretches this step uses' },
      { tone: 'match', label: 'accepted: end letters that are equal, and at the end the letters kept' },
      { tone: 'bad', label: 'rejected: end letters that differ, so both cannot be kept' },
      { tone: 'done', label: 'will not change: unused cells, where j is left of i (they hold 0)' },
      { label: 'shaded band = the interval i..j being solved' },
    ],
    answerHint: 'Known once the cell for the whole string is filled',
    openAt: 3,
    build,
  });
})();
