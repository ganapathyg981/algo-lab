/* Interleaving String. A true/false table: rows = letters of s1 used, columns = letters of s2 used. */
(function () {
  const { recorder, both, esc, quote: q } = AlgoLab;
  const sub = k => String(k).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);

  function build({ s1, s2, s3 }, L) {
    const m = s1.length, n = s2.length;
    const r = recorder(['Set up', 'Fill the table']);
    const pre = x => (x ? `"${esc(x)}"` : 'the empty string ∅');
    const tf = v => (v ? 'T' : 'F');

    const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(null));
    const rowLabels = ['∅' + sub(0), ...[...s1].map((ch, k) => ch + sub(k + 1))];
    const colLabels = ['∅' + sub(0), ...[...s2].map((ch, k) => ch + sub(k + 1))];
    /* Every finished cell keeps its verdict colour (T green, F red); this step's cells are drawn over that. */
    const views = (i, j, extra, hot) => {
      const marks = {};
      dp.forEach((row, a) => row.forEach((v, b) => { if (v != null) marks[a + ',' + b] = v ? 'match' : 'bad'; }));
      const k = i != null && i + j > 0 ? i + j - 1 : null;
      return [
        { type: 'grid', label: 'dp table: rows = letters of s1 used, columns = letters of s2 used', cells: dp.map(row => row.map(v => (v == null ? '' : tf(v)))), marks: { ...marks, ...extra }, rowLabels, colLabels },
        { type: 'array', label: 's3 (the band is the part being built)', items: [...s3], marks: k != null && k < s3.length ? { [k]: 'read' } : {}, pointers: { 'i+j-1': k != null && k < s3.length ? k : null }, window: k != null && k < s3.length ? [0, k] : undefined, emptyText: '(empty)' },
        { type: 'vars', items: { i: i ?? '–', j: j ?? '–', 's1 letter': i > 0 ? s1[i - 1] : '–', 's2 letter': j > 0 ? s2[j - 1] : '–', 's3 letter': k != null && k < s3.length ? s3[k] : '–' }, hot: hot || [] },
      ];
    };

    r.step({
      phase: 0, lines: [2, 3], views: views(null, null),
      html: `<p><b>Goal:</b> decide whether s3 = <b>${pre(s3)}</b> can be made by <b>interleaving</b> s1 = <b>${pre(s1)}</b> and s2 = <b>${pre(s2)}</b>: shuffling the two together like two halves of a deck of cards, so that the letters of each string keep their own order.</p><p><b>The plan:</b> for every pair "some first letters of s1, some first letters of s2", record whether they can build the start of s3, and grow from no letters to all of them.</p>`,
    });
    r.step({
      phase: 0, lines: [2, 3], views: views(null, null),
      html: `<p><b>Reading the picture:</b> the table has one row per letter of s1 and one column per letter of s2, plus a row and a column marked ∅ for "no letters used yet" (the empty string). A starting piece of a string is called a <b>prefix</b>. Cell <code>dp[i][j]</code> will be T (${L('true', '<code>True</code>')}) if the first <code>i</code> letters of s1 and the first <code>j</code> letters of s2 can be interleaved into the first <code>i + j</code> letters of s3, and F (${L('false', '<code>False</code>')}) if not. The row under the table is s3, with a band over the part being built and the letter being placed marked. The chips show <code>i</code>, <code>j</code> and the letters being compared.</p>`,
    });

    if (m + n !== s3.length) {
      r.step({
        phase: 0, lines: [3], done: true, answer: { label: 'Interleaving', text: L('false', 'False') }, views: views(null, null),
        html: `<p><span class="no">The lengths do not add up.</span> An interleaving uses every letter of both strings exactly once, so s3 would need ${m} + ${n} = ${m + n} letters, but it has ${s3.length}. The answer is <b>${L('false', 'False')}</b>, and it is correct without filling any cell because no shuffle can add or lose letters.</p>
               <div class="calc">${m} + ${n} = ${m + n} ≠ ${s3.length} → return ${L('false', 'False')}</div>`,
      });
      return r.finish();
    }

    dp[0][0] = true;
    r.step({
      phase: 0, lines: [4, 5], views: views(0, 0, { '0,0': 'cur' }),
      html: `<p>The lengths fit: ${m} + ${n} = ${s3.length}. Now the one answer that needs no thinking, called the <b>base case</b>: using no letters of s1 and no letters of s2 builds the empty start of s3, so <code>dp[0][0]</code> is ${L('true', '<code>True</code>')}. Every other cell starts as F, because ${L('Java fills a new <code>boolean</code> table with false', 'the code creates the table full of <code>False</code>')}, and becomes T only if one of the two checks in the loop succeeds.</p><div class="calc">dp[0][0] = <b>T</b></div>`,
    });

    const shown = {};
    const repeat = (kind, keep = 1) => (shown[kind] = (shown[kind] || 0) + 1) > keep;
    let first = true;
    for (let i = 0; i <= m; i++) {
      for (let j = 0; j <= n; j++) {
        if (i === 0 && j === 0) continue;
        const k = i + j - 1, need = s3[k], last = i === m && j === n;
        const P1 = s1.slice(0, i), P2 = s2.slice(0, j), P3 = s3.slice(0, k + 1);
        const up = i > 0 ? { cell: dp[i - 1][j], ch: s1[i - 1] } : null;
        const lf = j > 0 ? { cell: dp[i][j - 1], ch: s2[j - 1] } : null;
        const ok = o => !!o && o.cell && o.ch === need;
        const status = o => (!o ? 'none' : !o.cell ? 'cellF' : o.ch !== need ? 'letter' : 'yes');
        const v = ok(up) || ok(lf);
        dp[i][j] = v;

        const say = (o, name, where, restA, restB) => {
          if (!o) return '';
          if (!o.cell) return `<p><b>From ${name}?</b> <span class="no">No.</span> The cell ${where} is F: ${pre(restA)} and ${pre(restB)} could not even build ${pre(s3.slice(0, k))}, so there is nothing to extend.</p>`;
          if (o.ch !== need) return `<p><b>From ${name}?</b> <span class="no">No.</span> The cell ${where} is T, but the letter ${name} offers is ${q(o.ch)}, not ${q(need)}.</p>`;
          return `<p><b>From ${name}?</b> <span class="eq">Yes.</span> The cell ${where} is T${k === 0 ? ' (nothing used and nothing built yet)' : `, so ${pre(restA)} and ${pre(restB)} build ${pre(s3.slice(0, k))}`}, and the letter ${name} offers next is ${q(o.ch)}, exactly what s3 needs.</p>`;
        };
        const only = i === 0 ? `<p>Row ∅ uses no letters of s1, so the letter can only come from s2.</p>` : j === 0 ? `<p>Column ∅ uses no letters of s2, so the letter can only come from s1.</p>` : '';
        const why = first ? `<p>Why two checks are enough: the last letter of a mix was taken either from the end of the s1 prefix (then the rest is the cell <span class="rd">above</span>, one letter of s1 fewer) or from the end of the s2 prefix (then the rest is the cell on the <span class="rd">left</span>). Letter number <code>i + j</code> of s3 is read with <code>${L('charAt(i + j - 1)', 's3[i + j - 1]')}</code> because ${L('Java', 'Python')} counts positions from 0; the same offset applies to <code>${L('charAt(i - 1)', 's1[i - 1]')}</code> and <code>${L('charAt(j - 1)', 's2[j - 1]')}</code>.</p>` : '';
        first = false;
        const part = (o, where) => `(${where} ${tf(o.cell)} and '${esc(o.ch)}' == '${esc(need)}')`;
        const terms = [up && part(up, 'above'), lf && part(lf, 'left')].filter(Boolean);
        const vals = [up && tf(ok(up)), lf && tf(ok(lf))].filter(Boolean);
        const calc = `dp[${i}][${j}] = ${terms.join(' or ')}${vals.length > 1 ? ` = ${vals.join(' or ')}` : ''} = <b>${tf(v)}</b>`;

        const lines = [];
        if (up) { lines.push(9); if (ok(up)) lines.push(10); }
        if (lf) { lines.push(12); if (ok(lf)) lines.push(13); }
        if (!up) lines.unshift(9);          /* the test i > 0 still runs and fails */
        if (!lf) lines.push(12);
        const extra = { [i + ',' + j]: last ? (v ? 'match' : 'bad') : 'cur' };
        if (up) extra[(i - 1) + ',' + j] = 'read';
        if (lf) extra[i + ',' + (j - 1)] = 'read';
        const kind = status(up) + '|' + status(lf);
        const again = repeat(kind);
        const recap = v
          ? (ok(up) && ok(lf) ? 'cell is T: both neighbours could be extended' : ok(up) ? 'cell is T: extended the cell above with a letter of s1' : 'cell is T: extended the cell on the left with a letter of s2')
          : 'cell is F: no T neighbour offered the letter s3 needs';
        r.step({
          phase: 1, lines, views: views(i, j, extra, ['i', 'j']),
          routine: again && j !== 0 && !(i === 0 && j === 1) && !last, recap,
          html: `<p>Cell <code>dp[${i}][${j}]</code>: can ${pre(P1)} from s1 and ${pre(P2)} from s2 be mixed into ${pre(P3)}? The last letter to place is ${q(need)}.</p>${only}${say(up, 's1', 'above', s1.slice(0, i - 1), P2)}${say(lf, 's2', 'on the left', P1, s2.slice(0, j - 1))}${why}
                 <div class="calc">${calc}</div>`,
        });
      }
    }

    const ans = dp[m][n];
    r.step({
      lines: [17], done: true, answer: { label: 'Interleaving', text: L(String(ans), ans ? 'True' : 'False') },
      views: views(m, n, { [m + ',' + n]: ans ? 'match' : 'bad' }),
      html: ans
        ? `<p>The bottom-right cell uses all of ${pre(s1)} and all of ${pre(s2)}, and it is T: <span class="eq">${pre(s3)} is an interleaving. The answer is <b>${L('true', 'True')}</b>.</span></p><p>It is correct because a cell is T only when a T neighbour was extended by the right letter, so a chain of T cells leads from <code>dp[0][0]</code> to the corner, placing the letters of s3 one by one.</p><div class="calc">dp[${m}][${n}] = <b>T</b></div>`
        : `<p>The bottom-right cell uses all of ${pre(s1)} and all of ${pre(s2)}, and it is F: <span class="no">${pre(s3)} is not an interleaving. The answer is <b>${L('false', 'False')}</b>.</span></p><p>It is correct because every way of taking letters in order was tried through the T cells, and none of them reaches the corner.</p><div class="calc">dp[${m}][${n}] = <b>F</b></div>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'interleaving-string',
    category: '2-D DP',
    title: 'Interleaving String',
    subtitle: 'Can two strings be shuffled into a third?',
    goal: 'Decide whether a third string is the first two shuffled together, with each one keeping its own letter order.',
    complexity: 'O(m·n) time · O(m·n) space',
    idea: 'Decide whether s3 is s1 and s2 woven together with each string keeping its order. Trying every weave is exponential: at each letter you could take from either string. The trick: all that matters is <em>how many</em> letters of each string have been used, so there are only (m+1)·(n+1) situations, and each one is answered from two neighbours.',
    insight: both(...['true', 'True'].map(yes => `<span class="k">dp[i][j] = first i letters of s1 + first j letters of s2 can build the first i+j letters of s3</span>
dp[0][0] = ${yes}
dp[i][j] = dp[i-1][j] and s1[i-1] == s3[i+j-1]     <span class="k">last letter taken from s1 (cell above)</span>
        or dp[i][j-1] and s2[j-1] == s3[i+j-1]     <span class="k">last letter taken from s2 (cell on the left)</span>`)),
    code: {
      lang: 'Java',
      lines: [
        'static boolean isInterleave(String s1, String s2, String s3) {',
        '    int m = s1.length(), n = s2.length();',
        '    if (m + n != s3.length()) return false;',
        '    boolean[][] dp = new boolean[m + 1][n + 1];',
        '    dp[0][0] = true;',
        '',
        '    for (int i = 0; i <= m; i++) {',
        '        for (int j = 0; j <= n; j++) {',
        '            if (i > 0 && dp[i - 1][j] && s1.charAt(i - 1) == s3.charAt(i + j - 1)) {',
        '                dp[i][j] = true;',
        '            }',
        '            if (j > 0 && dp[i][j - 1] && s2.charAt(j - 1) == s3.charAt(i + j - 1)) {',
        '                dp[i][j] = true;',
        '            }',
        '        }',
        '    }',
        '    return dp[m][n];',
        '}',
      ],
    },
    inputs: [
      { id: 's1', label: 's1 (rows, up to 6)', type: 'text', max: 6, value: 'aabcc' },
      { id: 's2', label: 's2 (columns, up to 6)', type: 'text', max: 6, value: 'dbbca' },
      { id: 's3', label: 's3 (up to 12)', type: 'text', max: 12, value: 'aadbbcbcac' },
    ],
    presets: [
      { label: both('true', 'True'), values: { s1: 'aabcc', s2: 'dbbca', s3: 'aadbbcbcac' } },
      { label: both('false', 'False'), values: { s1: 'aabcc', s2: 'dbbca', s3: 'aadbbbaccc' } },
      { label: 's2 empty', values: { s1: 'abc', s2: '', s3: 'abc' } },
      { label: 'lengths differ', values: { s1: 'ab', s2: 'cd', s3: 'abc' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the cell being written' },
      { tone: 'read', label: 'comparing: the neighbour cells it reads, and the letter of s3 being placed' },
      { tone: 'match', label: 'accepted: T, these prefixes can build the start of s3' },
      { tone: 'bad', label: 'rejected: F, these prefixes cannot' },
      { label: 'shaded band = the part of s3 being built' },
    ],
    answerHint: 'The answer is the bottom-right cell, once the table is full.',
    openAt: 3, /* dp[0][1]: the first cell that applies the rule */
    build,
  });
})();
