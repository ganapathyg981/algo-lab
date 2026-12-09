/* Distinct Subsequences. A count table: each cell adds "skip this letter" and, on a match, "use this letter". */
(function () {
  const { recorder, esc, quote: q } = AlgoLab;
  const sub = k => String(k).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);

  function build({ s, t }, L) {
    const m = s.length, n = t.length;
    const r = recorder(['Base cases', 'Fill the table']);
    const pre = x => (x ? `"${esc(x)}"` : 'the empty string ∅');
    const earlier = x => (x ? `the earlier letters "${esc(x)}"` : 'no letters at all (the empty string ∅)');
    const ways = k => `${k} way${k === 1 ? '' : 's'}`;

    /* dp[0][j] for j > 0 is 0 from the start, exactly as a new Java int array is. Other cells appear when written. */
    const dp = Array.from({ length: m + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => (i === 0 && j > 0 ? 0 : null)));
    const rowLabels = ['∅' + sub(0), ...[...s].map((ch, k) => ch + sub(k + 1))];
    const colLabels = ['∅' + sub(0), ...[...t].map((ch, k) => ch + sub(k + 1))];
    const views = (i, j, marks, hot) => [
      { type: 'grid', label: 'dp table: rows = letters of s available, columns = letters of t to spell', cells: dp.map(row => row.map(v => (v == null ? '' : v))), marks: marks || {}, rowLabels, colLabels },
      { type: 'vars', items: { i: i ?? '–', j: j ?? '–', 'letter of s': i > 0 ? s[i - 1] : '–', 'letter of t': j > 0 ? t[j - 1] : '–' }, hot: hot || [] },
    ];

    r.step({
      phase: 0, lines: [2, 3], views: views(null, null),
      html: `<p><b>Goal:</b> count the different ways to get t = <b>${pre(t)}</b> out of s = <b>${pre(s)}</b> by deleting letters of s without reordering the rest. What is left after such deleting is called a <b>subsequence</b> of s; two ways differ when they keep different positions of s.</p><p><b>The plan:</b> count the ways for every pair of shorter starting pieces first, store the counts in a table, and build up to the whole strings.</p>`,
    });
    r.step({
      phase: 0, lines: [2, 3], views: views(null, null),
      html: `<p><b>Reading the picture:</b> the table has one row per letter of s and one column per letter of t, plus a row and a column marked ∅ for "no letters yet" (the empty string). A starting piece of a string is called a <b>prefix</b>. Cell <code>dp[i][j]</code> will hold the number of ways to spell the first <code>j</code> letters of t using only the first <code>i</code> letters of s. Row ∅ already shows 0 beyond its first cell: with no letters of s nothing can be spelled, and ${L('Java fills a new <code>int</code> table with 0', 'the code creates the table full of 0s')}. The chips show <code>i</code>, <code>j</code> and the two letters they point at.</p>`,
    });

    for (let i = 0; i <= m; i++) {
      dp[i][0] = 1;
      r.step({
        phase: 0, lines: [4], views: views(i, 0, { [i + ',0']: 'cur' }, ['i']),
        routine: i >= 2, recap: 'base column: one way to spell the empty string (keep nothing)',
        html: i === 0
          ? `<p>Fill in the answers that need no thinking, called <b>base cases</b>. Column ∅ asks for the empty string. There is exactly one way to spell nothing: keep no letters at all.</p><div class="calc">dp[0][0] = <b>1</b></div>`
          : `<p>Column ∅ again: spell the empty string using the first ${i} letter${i === 1 ? '' : 's'} of s, ${pre(s.slice(0, i))}. Still exactly one way: delete every letter.</p><div class="calc">dp[${i}][0] = <b>1</b></div>`,
      });
    }

    const shown = {};
    const repeat = (kind, keep = 2) => (shown[kind] = (shown[kind] || 0) + 1) > keep;
    let first = true, saidSkip = false, saidUse = false;
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        const x = s[i - 1], y = t[j - 1], S = s.slice(0, i), T = t.slice(0, j), last = i === m && j === n;
        const skip = dp[i - 1][j];
        const ask = `<p>Cell <code>dp[${i}][${j}]</code>: how many ways can ${pre(S)} spell ${pre(T)}? Decide what to do with the last letter of the s prefix, ${q(x)}.${first ? ` Row <code>i</code> stands for letter number <code>i</code> of s, but ${L('Java', 'Python')} counts positions from 0, so the code reads it with <code>${L('charAt(i - 1)', 's[i - 1]')}</code>; the same goes for <code>j</code> and t.` : ''}</p>`;
        first = false;
        const skipText = saidSkip
          ? `<p><b>Skip</b> ${q(x)}: the cell <span class="rd">above</span> says ${pre(s.slice(0, i - 1))} spells ${pre(T)} in ${ways(skip)}.</p>`
          : `<p><b>Skip</b> ${q(x)}: delete it. Then ${pre(T)} must come entirely from ${earlier(s.slice(0, i - 1))}, and that count is already in the cell <span class="rd">above</span>: ${skip}. Skipping is always allowed, so every cell starts from the cell above.</p>`;
        saidSkip = true;
        if (x === y) {
          const use = dp[i - 1][j - 1], v = skip + use;
          dp[i][j] = v;
          const fresh = skip > 0 && use > 0 && !repeat('both', 1);
          const again = repeat('match');
          const useText = saidUse
            ? `<p><span class="eq">${q(x)} matches ${q(y)}</span>, so it can also be <b>used</b> as the last letter of ${pre(T)}: the <span class="rd">diagonal</span> cell says ${pre(s.slice(0, i - 1))} spells ${pre(t.slice(0, j - 1))} in ${ways(use)}.</p>`
            : `<p><span class="eq">${q(x)} matches ${q(y)}</span>, the last letter of ${pre(T)}, so there is a second choice: <b>use</b> it as that last letter. Then ${earlier(s.slice(0, i - 1))} must spell the rest, ${pre(t.slice(0, j - 1))}, and that count is in the <span class="rd">diagonal</span> cell (up and to the left): ${use}. A way either skips this letter or uses it, never both, so the two counts are added.</p>`;
          saidUse = true;
          r.step({
            phase: 1, lines: [8, 9, 10],
            views: views(i, j, { [(i - 1) + ',' + j]: 'read', [(i - 1) + ',' + (j - 1)]: 'read', [i + ',' + j]: last ? (v ? 'match' : 'bad') : 'cur' }, ['i', 'j']),
            routine: again && !fresh && j !== 1 && !last, recap: skip > 0 && use > 0 ? `letters match, both choices count: dp[${i}][${j}] = ${skip} + ${use} = ${v}` : 'letters match: cell above + diagonal cell',
            html: `${ask}${skipText}${useText}${fresh ? `<p>This is the first cell where both choices have ways of their own, so the count really grows here.</p>` : ''}
                   <div class="calc">dp[${i}][${j}] = dp[${i - 1}][${j}] + dp[${i - 1}][${j - 1}] = ${skip} + ${use} = <b>${v}</b></div>`,
          });
        } else {
          dp[i][j] = skip;
          const again = repeat('differ');
          r.step({
            phase: 1, lines: [8, 9],
            views: views(i, j, { [(i - 1) + ',' + j]: 'read', [i + ',' + j]: last ? (skip ? 'match' : 'bad') : 'cur' }, ['i', 'j']),
            routine: again && j !== 1 && !last, recap: 'letters differ: copied the cell above',
            html: `${ask}${skipText}<p>${q(x)} is not ${q(y)}, the last letter of ${pre(T)}, so it cannot be used there. Skipping is the only choice.</p>
                   <div class="calc">dp[${i}][${j}] = dp[${i - 1}][${j}] = <b>${skip}</b></div>`,
          });
        }
      }
    }

    const ans = dp[m][n];
    r.step({
      lines: [14], done: true, answer: { label: 'Distinct subsequences', text: ans },
      views: views(m, n, { [m + ',' + n]: ans ? 'match' : 'bad' }),
      html: `<p>${n === 0 ? 'There is nothing to spell, so only the base column was needed. ' : m === 0 ? 'There are no letters in s, so only row ∅ was needed. ' : 'The table is full. '}The bottom-right cell covers all of ${pre(s)} and all of ${pre(t)}: ${ans ? `<span class="eq">${pre(t)} can be made in <b>${ans}</b> way${ans === 1 ? '' : 's'}.</span>` : `<span class="no">${pre(t)} cannot be made from ${pre(s)} at all: <b>0</b> ways.</span>`}</p>
             <p>It is correct because every way either skips or uses each letter of s, and each cell counted both groups exactly once.</p>
             <div class="calc">dp[${m}][${n}] = <b>${ans}</b></div>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'distinct-subsequences',
    category: '2-D DP',
    title: 'Distinct Subsequences',
    subtitle: 'Count the ways: skip a letter, or use it',
    goal: 'Count how many different ways the second word can be made by crossing out letters of the first.',
    complexity: 'O(m·n) time · O(m·n) space',
    idea: 'Count the ways to obtain t from s by deleting letters of s. Trying every set of deletions doubles the work with each letter. The trick: for the last letter of a prefix of s there are only two choices, <em>skip it</em> or (when it matches) <em>use it</em>, and both lead to smaller prefixes whose counts are already known.',
    insight: `<span class="k">dp[i][j] = ways the first i letters of s can spell the first j letters of t</span>
dp[i][0] = 1                               <span class="k">one way to spell nothing</span>
dp[i][j] = dp[i-1][j]                      <span class="k">skip s[i-1]: always allowed</span>
         + dp[i-1][j-1]                    <span class="k">use it: only if s[i-1] == t[j-1]</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int numDistinct(String s, String t) {',
        '    int m = s.length(), n = t.length();',
        '    int[][] dp = new int[m + 1][n + 1];',
        '    for (int i = 0; i <= m; i++) dp[i][0] = 1;',
        '',
        '    for (int i = 1; i <= m; i++) {',
        '        for (int j = 1; j <= n; j++) {',
        '            dp[i][j] = dp[i - 1][j];',
        '            if (s.charAt(i - 1) == t.charAt(j - 1)) {',
        '                dp[i][j] += dp[i - 1][j - 1];',
        '            }',
        '        }',
        '    }',
        '    return dp[m][n];',
        '}',
      ],
    },
    inputs: [
      { id: 's', label: 's (rows, up to 7)', type: 'text', max: 7, value: 'rabbbit' },
      { id: 't', label: 't (columns, up to 6)', type: 'text', max: 6, value: 'rabbit' },
    ],
    presets: [
      { label: 'rabbbit / rabbit', values: { s: 'rabbbit', t: 'rabbit' } },
      { label: 'babgbag / bag', values: { s: 'babgbag', t: 'bag' } },
      { label: 'aaa / aa', values: { s: 'aaa', t: 'aa' } },
      { label: 't longer than s', values: { s: 'ab', t: 'abc' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the cell being written' },
      { tone: 'read', label: 'comparing: the cells it reads (above = skip, diagonal = use)' },
      { tone: 'match', label: 'accepted: the answer cell, when there is at least one way' },
      { tone: 'bad', label: 'rejected: the answer cell, when there is no way' },
      { label: 'small numbers on the labels are i and j' },
    ],
    answerHint: 'The answer is the bottom-right cell, once the table is full.',
    openAt: 10, /* dp[1][1] of rabbbit / rabbit: the first cell that applies the recurrence */
    build,
  });
})();
