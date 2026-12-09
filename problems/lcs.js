/* Longest Common Subsequence. Copy this file to add another problem: only build() is real work. */
(function () {
  const { tracer, esc, quote: q } = DPLab;

  function build({ a, b }, L) {
    const m = a.length, n = b.length;
    const t = tracer({
      rows: [{ label: '∅', sub: 0 }, ...[...a].map((ch, k) => ({ label: ch, sub: k + 1 }))],
      cols: [{ label: '∅', sub: 0 }, ...[...b].map((ch, k) => ({ label: ch, sub: k + 1 }))],
      phases: ['Fill the table', 'Walk back'],
    });
    for (let i = 0; i <= m; i++) t.base(i, 0, 0);
    for (let j = 0; j <= n; j++) t.base(0, j, 0);

    t.note({
      phase: 0, lines: [2, 3],
      html: `<p>Goal: find the longest common subsequence (LCS) of a = <b>"${esc(a)}"</b> and b = <b>"${esc(b)}"</b>, the longest subsequence that both strings contain. A subsequence is what is left after deleting some letters without reordering the rest: "ACE" is a subsequence of "ABCDE".</p><p>Plan: fill a table of lengths one cell at a time, row by row, then walk back from the bottom-right corner to read off the letters.</p>`,
    });
    t.note({
      phase: 0, lines: [2, 3],
      html: `<p>Reading the picture: the table has one row per letter of a and one column per letter of b, plus a row and a column marked ∅ that mean "no letters yet". Cell <code>dp[i][j]</code> will hold the LCS length of the first <code>i</code> letters of a and the first <code>j</code> letters of b; such a starting piece of a string is called a <b>prefix</b>. With no letters there is nothing in common, so the ∅ row and column are already 0. These answers known in advance are called <b>base cases</b>.</p>`,
    });

    /* Pacing: a kind of move is routine once it has been shown in full twice. The first tie, the first cell where
       the value above is larger, the first where the left one is larger, the first match that builds on an earlier
       match, the first cell of every row, the bottom-right cell and every collected letter are always shown. */
    const shown = {};
    const repeat = (kind, keep = 2) => (shown[kind] = (shown[kind] || 0) + 1) > keep;
    let spelled = false;                         /* the first cell where up and left differ gets the long explanation */
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        const x = a[i - 1], y = b[j - 1];
        if (x === y) {
          const v = t.get(i - 1, j - 1) + 1;
          let routine = repeat('match') && !(i === m && j === n);
          if (v > 1 && !repeat('match builds', 1)) routine = false;
          if (j === 1) routine = false;              /* every row keeps its first cell */
          t.write(i, j, v, {
            routine, recap: 'letters match: diagonal + 1',
            from: 'diag', lines: [7, 8], reads: [[i - 1, j - 1]], hi: { row: i, col: j, tone: 'match' },
            html: `<p><span class="eq">${q(x)} matches ${q(y)}.</span> Both prefixes can end with this character, so take the best answer without it (the diagonal cell) and add one.${v > 1 && shown['match builds'] === 1 ? ` The diagonal cell already holds ${v - 1}, so this match extends an earlier one.` : ''}</p>
                   <div class="calc">dp[${i}][${j}] = dp[${i - 1}][${j - 1}] + 1 = ${v - 1} + 1 = <b>${v}</b></div>`,
          });
        } else {
          const up = t.get(i - 1, j), left = t.get(i, j - 1), v = Math.max(up, left);
          let more = '', routine = repeat('mismatch');
          if (!repeat(up === left ? 'tie' : up > left ? 'up larger' : 'left larger', 1) || (i === m && j === n) || j === 1) routine = false;
          if (up === left) {
            more = `<p>Both choices give ${up}. Both are equal, so the value is the same either way; the arrow is drawn to the one above.</p>`;
          } else if (!routine && shown[up > left ? 'up larger' : 'left larger'] === 1 && spelled) {
            more = `<p>This time the larger value is ${up > left ? 'above' : 'on the left'}: ${v} is larger than ${Math.min(up, left)}, so <code>dp[${i}][${j}]</code> takes ${v} from the cell ${up > left ? 'above' : 'on the left'}.</p>`;
          } else if (!spelled) {
            spelled = true;
            more = `<p>This is the first cell where the two choices give different results. Dropping ${q(x)} (the cell above) leaves a common subsequence of length ${up}. Dropping ${q(y)} (the cell on the left) leaves one of length ${left}. ${v} is larger than ${Math.min(up, left)}, so <code>dp[${i}][${j}]</code> takes ${v} from the cell ${up > left ? 'above' : 'on the left'}.</p>`;
          }
          t.write(i, j, v, {
            routine, recap: 'letters differ: copied the larger neighbour',
            from: up >= left ? 'up' : 'left', lines: [7, 9, 10], reads: [[i - 1, j], [i, j - 1]], hi: { row: i, col: j, tone: 'read' },
            html: `<p>${q(x)} and ${q(y)} differ, so they cannot both end the answer. Drop one of them and keep whichever choice was better: the cell <span class="rd">above</span> (drop ${q(x)}) or the cell on the <span class="rd">left</span> (drop ${q(y)}).</p>
                   <div class="calc">dp[${i}][${j}] = max(dp[${i - 1}][${j}], dp[${i}][${j - 1}]) = max(${up}, ${left}) = <b>${v}</b></div>${more}`,
          });
        }
      }
    }

    const len = t.get(m, n), out = [], taken = [];
    /* Slots fill from the right because the walk finds the last letter first. */
    const answer = extra => ({
      label: 'Answer, filled from the right',
      slots: Array.from({ length: len }, (_, k) => out[len - 1 - k] ?? null),
      extra,
    });

    let i = m, j = n;
    t.note({
      phase: 1, lines: [16, 17], cur: [m, n], walking: true, answer: answer(),
      html: `<p>The table is full. The bottom-right corner covers both whole strings, so the LCS length is <b>${len}</b>.</p><p>The table holds lengths, not letters. To get the letters, start at the corner and retrace how each value was made.</p>`,
    });
    while (i > 0 && j > 0) {
      const x = a[i - 1], y = b[j - 1], up = t.get(i - 1, j), left = t.get(i, j - 1);
      if (x === y) {
        out.push(x); taken.push([i - 1, j - 1]);
        t.visit(i, j, {
          take: true, lines: [19, 20, 21], hi: { row: i, col: j, tone: 'match' }, answer: answer(),
          html: `<p>At <code>dp[${i}][${j}]</code>, <span class="eq">${q(x)} matches ${q(y)},</span> so this value came from the diagonal and ${q(x)} is part of the answer. Collect it and move up-left to <code>dp[${i - 1}][${j - 1}]</code>.</p>`,
        });
        i--; j--;
      } else if (up >= left) {
        t.visit(i, j, {
          routine: repeat(up === left ? 'walk up tie' : 'walk up', 1), recap: `${esc(x)} and ${esc(y)} differ: moved up from dp[${i}][${j}] to dp[${i - 1}][${j}]`, lines: [19, 22, 23], hi: { row: i, col: j, tone: 'read' }, answer: answer(),
          html: `<p>At <code>dp[${i}][${j}]</code>, ${q(x)} and ${q(y)} differ. ${up === left ? `The cell above (${up}) and the cell on the left (${left}) are equal, so the test <code>dp[${i - 1}][${j}] &gt;= dp[${i}][${j - 1}]</code> is ${L('true', '<code>True</code>')} and the walk goes up, the way the arrow was drawn.` : `The cell above (${up}) is larger than the cell on the left (${left}), so this value was copied from above.`} Move up to <code>dp[${i - 1}][${j}]</code>.</p>`,
        });
        i--;
      } else {
        t.visit(i, j, {
          routine: repeat('walk left', 1), recap: `${esc(x)} and ${esc(y)} differ: moved left from dp[${i}][${j}] to dp[${i}][${j - 1}]`, lines: [19, 22, 24, 25], hi: { row: i, col: j, tone: 'read' }, answer: answer(),
          html: `<p>At <code>dp[${i}][${j}]</code>, ${q(x)} and ${q(y)} differ. The cell on the left (${left}) is larger than the cell above (${up}), so this value was copied from the left. Move left to <code>dp[${i}][${j - 1}]</code>.</p>`,
        });
        j--;
      }
    }

    const result = out.slice().reverse().join('');
    const ia = new Set(taken.map(p => p[0])), ib = new Set(taken.map(p => p[1]));
    const mark = (s, set) => [...s].map((c, k) => set.has(k) ? `<u>${esc(c)}</u>` : esc(c)).join('');
    t.note({
      lines: [28], cur: [i, j], walking: true, done: true,
      answer: { ...answer(len ? `<div class="strs">${mark(a, ia)}<br>${mark(b, ib)}</div>` : ''), label: 'LCS' },
      html: `<p>Reached ${i === 0 ? 'row 0' : 'column 0'}, where one prefix is empty and nothing more can match. The letters were collected back to front, so reverse them.</p>
             <div class="calc">LCS = <b>${result ? '"' + esc(result) + '"' : 'empty string'}</b>${L(`, length ${result.length}`, `, ${result.length} letter${result.length === 1 ? '' : 's'} long`)}</div>`,
    });
    return t.finish();
  }

  DPLab.register({
    id: 'lcs',
    category: '2-D DP',
    complexity: 'O(m·n) time · O(m·n) space',
    title: 'Longest Common Subsequence',
    subtitle: 'One table cell at a time',
    goal: 'Find the longest run of letters that appears in both strings in the same order, gaps allowed.',
    idea: 'Given two strings, find the longest sequence of characters that appears in both, in the same order, with gaps allowed. Trying every subsequence is exponential. Dynamic programming solves each <em>pair of prefixes</em> once and reuses the answer.',
    recurrence: `<span class="k">dp[i][j] = LCS length of the first i chars of a and first j of b</span>
dp[i][j] = dp[i-1][j-1] + 1               <span class="k">if a[i-1] == b[j-1]</span>
dp[i][j] = max(dp[i-1][j], dp[i][j-1])    <span class="k">otherwise</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static String lcs(String a, String b) {',
        '    int m = a.length(), n = b.length();',
        '    int[][] dp = new int[m + 1][n + 1];',
        '',
        '    for (int i = 1; i <= m; i++) {',
        '        for (int j = 1; j <= n; j++) {',
        '            if (a.charAt(i - 1) == b.charAt(j - 1)) {',
        '                dp[i][j] = dp[i - 1][j - 1] + 1;',
        '            } else {',
        '                dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);',
        '            }',
        '        }',
        '    }',
        '',
        '    // walk back from the corner to read the answer',
        '    StringBuilder out = new StringBuilder();',
        '    int i = m, j = n;',
        '    while (i > 0 && j > 0) {',
        '        if (a.charAt(i - 1) == b.charAt(j - 1)) {',
        '            out.append(a.charAt(i - 1));',
        '            i--; j--;',
        '        } else if (dp[i - 1][j] >= dp[i][j - 1]) {',
        '            i--;',
        '        } else {',
        '            j--;',
        '        }',
        '    }',
        '    return out.reverse().toString();',
        '}',
      ],
    },
    inputs: [
      { id: 'a', label: 'String a (rows, up to 10)', max: 10, value: 'AGGTAB' },
      { id: 'b', label: 'String b (columns, up to 10)', max: 10, value: 'GXTXAYB' },
    ],
    presets: [
      { label: 'AGGTAB / GXTXAYB', values: { a: 'AGGTAB', b: 'GXTXAYB' } },
      { label: 'ABCBDAB / BDCABA', values: { a: 'ABCBDAB', b: 'BDCABA' } },
      { label: 'HORSE / ROS', values: { a: 'HORSE', b: 'ROS' } },
      { label: 'STONE / LONGEST', values: { a: 'STONE', b: 'LONGEST' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the cell being written' },
      { tone: 'read', label: 'comparing: the cells it reads, and two letters that differ' },
      { tone: 'match', label: 'accepted: the two letters match' },
      { tone: 'path', label: 'remembered: the route walked back from the corner, including the cell being visited' },
      { label: '↖ ↑ ← where a value came from' },
    ],
    answerHint: 'The letters of the answer appear in phase 2, once the table is full.',
    build,
    openAt: 19, /* first load lands mid-fill so the table is shown at work */
  });
})();
