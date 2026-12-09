/* Ones and Zeroes: a knapsack with two budgets. dp[i][j] = most strings (of those seen so far) that fit in i zeros and j ones. */
(function () {
  const { recorder, esc } = AlgoLab;

  function build({ strs, m, n }, L) {
    const list = String(strs).split(',').filter(Boolean);
    if (!list.length || list.length > 5) throw new Error('Enter 1 to 5 strings separated by commas.');
    if (list.some(w => !/^[01]{1,5}$/.test(w))) throw new Error('Each string needs 1 to 5 characters, only 0 and 1.');

    const r = recorder(['Empty table', 'One string at a time', 'Answer']);
    const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
    const sets = Array.from({ length: m + 1 }, () => Array.from({ length: n + 1 }, () => []));   /* which strings give each cell's count */
    const rowLabels = Array.from({ length: m + 1 }, (_, k) => 'i=' + k), colLabels = Array.from({ length: n + 1 }, (_, k) => 'j=' + k);
    const qs = w => `"${esc(w)}"`;
    const plural = (k, word) => `${k} ${word}${k === 1 ? '' : 's'}`;

    /* o: { k: index of the string in hand, zeros, ones, i, j, gm, sm, hot } */
    const views = (o = {}) => {
      const sm = {};
      if (o.k != null) { for (let x = 0; x < o.k; x++) sm[x] = 'done'; sm[o.k] = 'cur'; }
      return [
        { type: 'array', label: 'strs', items: list, marks: o.sm || sm, pointers: { s: o.k ?? null } },
        { type: 'grid', label: 'dp[i][j] = most strings, among those looked at so far, that fit in i zeros and j ones',
          cells: dp, marks: o.gm || {}, rowLabels, colLabels },
        { type: 'vars', items: { m, n, zeros: o.zeros ?? '–', ones: o.ones ?? '–', i: o.i ?? '–', j: o.j ?? '–' }, hot: o.hot || [] },
      ];
    };

    r.step({
      phase: 0, lines: [1, 2], views: views(),
      html: `<p><b>Goal:</b> pick as many of the strings ${list.map(qs).join(', ')} as possible, so that the picked strings contain at most <b>${plural(m, 'zero')}</b> and at most <b>${plural(n, 'one')}</b> in total.</p>`
        + `<p><b>The plan:</b> trying every group of strings doubles the work with each string. Instead keep a small table with the best count for every possible budget of zeros and ones, and update it once for each string: either leave the string out, or take it and pay for its digits.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(),
      html: `<p><b>Reading the picture:</b> the row <code>strs</code> is the list of strings, and pointer <code>s</code> will mark the one in hand. The table has a row for every number of zeros you might be allowed, <code>i</code> = 0 to ${m}, and a column for every number of ones, <code>j</code> = 0 to ${n}. A pair (i, j) is a <b>budget</b>. The chips show the limits <code>m</code> and <code>n</code>, how many <code>zeros</code> and <code>ones</code> the string in hand has, and the cell being filled.</p>`,
    });
    r.step({
      lines: [2], views: views(),
      html: `<p>What a cell means: <code>dp[i][j]</code> is the largest number of strings, chosen only from the strings looked at so far, that together use at most i zeros and at most j ones.</p>`
        + `<p>No string has been looked at yet, so nothing can be picked whatever the budget: every cell is 0. This is the <b>base case</b>, the part known without any work, and ${L('Java fills a new <code>int</code> table with 0 for us', 'the code builds the table already full of 0')}. The bottom-right cell <code>dp[${m}][${n}]</code> is the full budget, so it will hold the answer at the end.</p>`,
    });

    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    let saidRule = false, saidOrder = false, saidCount = false;
    list.forEach((w, k) => {
      const zeros = [...w].filter(c => c === '0').length, ones = w.length - zeros;
      const fits = zeros <= m && ones <= n;
      const cellsHit = fits ? (m - zeros + 1) * (n - ones + 1) : 0;
      r.step({
        phase: 1, lines: [3, 4, 5, 6, 7], views: views({ k, zeros, ones, hot: ['zeros', 'ones'] }),
        html: `<p>${saidCount ? `Next string: ${qs(w)}.` : `Take the first string, ${qs(w)}. <code>${L('for (String s : strs)', 'for s in strs')}</code> means "do this for each string in turn", and the inner loop walks over its characters, adding 1 to <code>zeros</code> or to <code>ones</code> (<code>${L('++', '+= 1')}</code> means "add 1").`}</p>`
          + `<div class="calc">${qs(w)}: zeros = <b>${zeros}</b>, ones = <b>${ones}</b></div>`
          + (fits
            ? `<p>Only budgets of at least ${plural(zeros, 'zero')} and ${plural(ones, 'one')} can afford it: ${zeros === m ? `row i = ${m}` : `rows i = ${zeros} to ${m}`}, ${ones === n ? `column j = ${n}` : `columns j = ${ones} to ${n}`}, ${cellsHit} cell${cellsHit === 1 ? '' : 's'}. The loops visit just those; every other cell keeps its value.</p>`
            : `<p><span class="no">It does not fit even in the full budget</span> of ${plural(m, 'zero')} and ${plural(n, 'one')}, so the two loops do not run at all and no cell changes.</p>`),
      });
      saidCount = true;
      if (!fits) return;
      let firstCell = true;
      for (let i = m; i >= zeros; i--) {
        for (let j = n; j >= ones; j--) {
          const si = i - zeros, sj = j - ones, skip = dp[i][j], take = dp[si][sj] + 1, better = take > skip;
          const explainRule = !saidRule, explainOrder = saidRule && !saidOrder;
          if (explainRule) saidRule = true; else if (explainOrder) saidOrder = true;
          if (better) { dp[i][j] = take; sets[i][j] = sets[si][sj].concat(k); }
          r.step({
            phase: 1, lines: [9, 10, 11, 12],
            routine: repeat(better ? 'take' : 'skip') && !firstCell && !explainRule && !explainOrder,
            recap: better ? `dp[${i}][${j}] = ${take} by taking ${qs(w)}` : `taking ${qs(w)} did not beat a cell's current value`,
            views: views({ k, zeros, ones, i, j, gm: { [si + ',' + sj]: 'read', [i + ',' + j]: 'cur' }, hot: ['i', 'j'] }),
            html: (explainRule
              ? `<p>Budget i = ${i} zeros, j = ${j} ones, with ${qs(w)} in hand. There are two choices. <b>Leave it out:</b> the cell keeps what it had, <code>dp[${i}][${j}]</code> = ${skip}. <b>Take it:</b> it uses up ${plural(zeros, 'zero')} and ${plural(ones, 'one')}, which leaves a budget of ${si} and ${sj} for the earlier strings. The best they can do with that is <code>dp[${si}][${sj}]</code> = ${dp[si][sj]}, and this string adds 1.</p><p>Keep the larger. <code>${L('Math.max(a, b)', 'max(a, b)')}</code> gives the larger of two numbers. The rule is right because any choice of strings either contains this string or does not, and both cases are covered.</p>`
              : `<p>${firstCell ? `${qs(w)} needs ${plural(zeros, 'zero')} and ${plural(ones, 'one')}. Start at the full budget. ` : ''}Budget i = ${i}, j = ${j}: leave ${qs(w)} out and keep ${skip}, or take it and add 1 to <code>dp[${i} - ${zeros}][${j} - ${ones}]</code> = <code>dp[${si}][${sj}]</code> = ${dp[si][sj]}.</p>`)
              + `<div class="calc">dp[${i}][${j}] = max(${skip}, dp[${si}][${sj}] + 1) = max(${skip}, ${take}) = <b>${dp[i][j]}</b>  ${better ? '<span class="eq">take it</span>' : '<span class="rd">no gain, cell unchanged</span>'}</div>`
              + (explainOrder ? `<p>Notice the order: <code>i</code> and <code>j</code> count <i>down</i> from the largest budget. The cell that is read lies up and to the left of the cell being written, so it has not been visited yet for ${qs(w)} and still describes the earlier strings only. Counting upwards would read cells that already include ${qs(w)}, and the same string could be taken twice.</p>` : ''),
          });
          firstCell = false;
        }
      }
    });

    const ans = dp[m][n], chosen = sets[m][n];
    const sm = {};
    list.forEach((_, x) => { sm[x] = chosen.includes(x) ? 'match' : 'done'; });
    const z = chosen.reduce((a, x) => a + [...list[x]].filter(c => c === '0').length, 0);
    const o = chosen.reduce((a, x) => a + [...list[x]].filter(c => c === '1').length, 0);
    r.step({
      phase: 2, lines: [16], views: views({ sm, gm: { [m + ',' + n]: 'match' } }), done: true,
      answer: { label: 'Most strings', text: ans },
      html: `<p>Every string has had its turn. The cell for the full budget is <code>dp[${m}][${n}]</code> = <b>${ans}</b>.</p>`
        + (ans > 0
          ? `<p><span class="eq">At most ${plural(ans, 'string')} can be picked.</span> One such choice is shown in green: ${chosen.map(x => qs(list[x])).join(', ')}, using ${plural(z, 'zero')} (limit ${m}) and ${plural(o, 'one')} (limit ${n}).</p>`
          : `<p><span class="no">No string fits in the budget, so the answer is 0.</span></p>`)
        + `<p>It is correct because each string was either left out or taken in every budget, and taking it always built on a count that used only the earlier strings.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'ones-and-zeroes',
    category: '2-D DP',
    title: 'Ones and Zeroes',
    subtitle: 'A knapsack with two budgets: zeros and ones',
    goal: 'Pick as many strings of 0s and 1s as possible without using more than m zeros and n ones in total.',
    complexity: 'O(strings × m × n) time · O(m × n) space',
    idea: 'Each string costs some zeros and some ones, and you have a budget of m zeros and n ones. Trying every group of strings doubles the work with each string. Instead keep a table with one cell per budget (i zeros, j ones) holding the best count so far. For each new string, every cell asks one question: is it better to leave this string out, or to take it and use the best count of the smaller budget that remains? Filling the table from the largest budget downwards makes sure a string is taken at most once.',
    insight: `dp[i][j] = most strings so far within i zeros and j ones
for each string with (zeros, ones):
  dp[i][j] = max(dp[i][j],                      <span class="k">leave it out</span>
                 dp[i-zeros][j-ones] + 1)       <span class="k">take it</span>
<span class="k">i and j run downwards, so each string is used once</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int findMaxForm(String[] strs, int m, int n) {',
        '    int[][] dp = new int[m + 1][n + 1];',
        '    for (String s : strs) {',
        '        int zeros = 0, ones = 0;',
        '        for (char ch : s.toCharArray()) {',
        '            if (ch == \'0\') zeros++;',
        '            else ones++;',
        '        }',
        '        for (int i = m; i >= zeros; i--) {',
        '            for (int j = n; j >= ones; j--) {',
        '                dp[i][j] = Math.max(dp[i][j],',
        '                        dp[i - zeros][j - ones] + 1);',
        '            }',
        '        }',
        '    }',
        '    return dp[m][n];',
        '}',
      ],
    },
    inputs: [
      { id: 'strs', label: 'strs (up to 5 strings of 0 and 1, comma separated)', type: 'text', max: 30, min: 1, value: '10,0001,1,0' },
      { id: 'm', label: 'm (zeros allowed)', type: 'int', lo: 1, hi: 3, value: 3 },
      { id: 'n', label: 'n (ones allowed)', type: 'int', lo: 1, hi: 3, value: 2 },
    ],
    presets: [
      { label: 'four strings, m = 3, n = 2', values: { strs: '10,0001,1,0', m: 3, n: 2 } },
      { label: 'tiny budget, m = 1, n = 1', values: { strs: '10,0,1', m: 1, n: 1 } },
      { label: 'five strings, m = 2, n = 3', values: { strs: '110,01,0,10,1', m: 2, n: 3 } },
      { label: 'nothing fits', values: { strs: '000,111,0011', m: 2, n: 1 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the string in hand and the cell being written' },
      { tone: 'read', label: 'looked at: the cell for the budget left after taking the string' },
      { tone: 'match', label: 'accepted: the answer cell and one best choice of strings' },
      { tone: 'done', label: 'finished: strings already handled' },
      { label: 'row i = zeros allowed · column j = ones allowed' },
    ],
    answerHint: 'The bottom-right cell, once every string is handled',
    openAt: 4,
    build,
  });
})();
