/* Stone Game II: dp[i][m] = most stones the player to move can collect from piles i..end when M = m.
   Filled from the last pile back to the first, with suffix sums. */
(function () {
  const { recorder } = AlgoLab;

  function build({ piles }, L) {
    const p = piles.slice(), n = p.length;
    const r = recorder(['Suffix sums', 'Fill the table', 'Answer']);
    const suffix = Array(n + 1).fill(null);
    const dp = Array.from({ length: n }, () => Array(n + 1).fill(null));     /* dp[i][m], m = 1..n; column 0 is never used */
    const rowLabels = p.map((_, i) => 'i=' + i), colLabels = p.map((_, k) => 'm=' + (k + 1));
    const cell = (i, m) => i + ',' + (m - 1);

    /* o: { i, m, x, mine, take: [from, to] piles taken, sm: marks on suffix, gm: marks on the table, hot } */
    const views = (o = {}) => {
      const pm = {};
      if (o.take) for (let k = o.take[0]; k <= o.take[1]; k++) pm[k] = 'cur';
      return [
        { type: 'array', label: 'piles', items: p, marks: pm, pointers: { i: o.i ?? null },
          window: o.i != null ? [o.i, n - 1] : undefined },
        { type: 'array', label: 'suffix (suffix[i] = stones in piles i..end)', items: suffix.map(v => (v == null ? '' : v)), marks: o.sm || {} },
        { type: 'grid', label: 'dp[i][m] = most stones the player to move can still collect from piles i..end when M = m',
          cells: dp.map(row => row.slice(1).map(v => (v == null ? '' : v))), marks: o.gm || {}, rowLabels, colLabels },
        { type: 'vars', items: { i: o.i ?? '–', m: o.m ?? '–', x: o.x ?? '–', mine: o.mine ?? '–' }, hot: o.hot || [] },
      ];
    };

    r.step({
      phase: 0, lines: [2, 3], views: views(),
      html: `<p><b>Goal:</b> the piles [${p.join(', ')}] lie in a row, and Alice and Bob take turns, Alice first. A number M starts at 1; on a turn the player takes the first X piles that are left, for any X from 1 to 2 × M, and then M becomes the larger of M and X. How many stones does Alice collect if both <b>play optimally</b>, which means each player always picks the move that is best for themselves?</p>`
        + `<p><b>The plan:</b> for every starting pile and every value of M, work out the most stones the player to move can still collect, beginning at the end of the row where the answer is easy.</p>`,
    });
    r.step({
      lines: [2, 3], views: views(),
      html: `<p><b>Reading the picture:</b> the row <code>piles</code> is the input; pointer <code>i</code> will mark the first pile still on the table and the shaded band everything that is left. The row <code>suffix</code> will hold, for each position, the total of the piles from there to the end. In the table, row <code>i</code> means "piles i to the end are left" and column <code>m</code> is the current value of M. The chips show <code>i</code>, <code>m</code>, the number of piles tried <code>x</code>, and <code>mine</code>, the stones that try would give.</p>`,
    });

    /* Suffix sums. */
    suffix[n] = 0;
    for (let i = n - 1; i >= 0; i--) suffix[i] = suffix[i + 1] + p[i];
    const smAll = {};
    for (let i = 0; i <= n; i++) smAll[i] = 'cur';
    const ex = n - 1;
    r.step({
      lines: [3, 4, 5], views: views({ sm: smAll }),
      html: `<p>A <b>suffix sum</b> is the total of everything from one position to the end of the list. <code>suffix[i]</code> is how many stones are still on the table when piles i..${n - 1} are left. The loop runs backwards from the last pile, and each total is the one to its right plus one more pile. The extra cell <code>suffix[${n}]</code> = 0 stands for "no piles left".</p>`
        + `<div class="calc">suffix[${ex}] = suffix[${n}] + piles[${ex}] = 0 + ${p[ex]} = <b>${suffix[ex]}</b></div>`
        + (n > 1 ? `<div class="calc">suffix[${ex - 1}] = suffix[${ex}] + piles[${ex - 1}] = ${suffix[ex]} + ${p[ex - 1]} = <b>${suffix[ex - 1]}</b>${n > 2 ? `   and so on, down to suffix[0] = <b>${suffix[0]}</b>` : ''}</div>` : ''),
    });

    /* Table rows, from the last pile back to the first. */
    const shown = {};
    const repeat = (kind, keep = 2) => (shown[kind] = (shown[kind] || 0) + 1) > keep;
    let firstBlock = true, firstTry = true, saidZero = false;
    for (let i = n - 1; i >= 0; i--) {
      const left = n - i;                                    /* piles still on the table */
      const rest = p.slice(i).join(', ');
      let rowHasTries = false;
      for (let m = 1; m <= n; m++) {
        if (i + 2 * m >= n) {
          /* Every larger m can take everything too: one step for the whole block m..n. */
          const gm = {};
          for (let k = m; k <= n; k++) { dp[i][k] = suffix[i]; gm[cell(i, k)] = 'cur'; }
          const range = m === n ? `dp[${i}][${m}]` : `dp[${i}][${m}] to dp[${i}][${n}]`;
          r.step({
            phase: 1, lines: [8, 9, 10, 11, 12], routine: rowHasTries && repeat('block'),
            recap: `${range} = ${suffix[i]}, enough reach to take all the rest`,
            views: views({ i, m, take: [i, n - 1], sm: { [i]: 'read' }, gm }),
            html: (firstBlock
              ? `<p>What a cell means: <code>dp[i][m]</code> is the most stones the player whose turn it is can collect from now to the end of the game, when piles i..${n - 1} are left and M = m. Rows are filled from the bottom, because the end of the game is known first.</p>`
                + `<p>Row ${i}: ${left === 1 ? `only pile ${i} (${rest}) is left` : `piles ${i}..${n - 1} (${rest}) are left`}. With m = ${m} the player may take up to 2 × ${m} = ${2 * m} piles, which covers ${left === 1 ? 'the one pile left' : `all ${left} of them`}. Taking everything is the best possible move, so the cell is simply the stones left, <code>suffix[${i}]</code>. This is the <b>base case</b>: it needs no other table cell. ${m < n ? `A larger m allows even more piles, so the same holds for every column to the right, and one step fills them all.` : ''}</p>`
                + `<p>In the code, <code>continue</code> means "skip the rest of this round and go on to the next m".</p>`
              : `<p>Row ${i}, ${left === 1 ? `only pile ${i} (${rest}) left` : `piles ${i}..${n - 1} (${rest}) left`}. From m = ${m} on, the player may take 2 × ${m} = ${2 * m} piles or more, which covers ${left === 1 ? 'the one pile left' : `all ${left} that are left`}. So they take everything: ${m < n ? `every cell from m = ${m} to m = ${n}` : 'the cell'} gets <code>suffix[${i}]</code>.</p>`)
              + `<div class="calc">${i} + 2 × ${m} = ${i + 2 * m} ≥ ${n}, so ${range} = suffix[${i}] = <b>${suffix[i]}</b></div>`,
          });
          firstBlock = false;
          break;
        }
        /* Not enough reach to take everything: try each x. */
        rowHasTries = true;
        dp[i][m] = 0;
        for (let x = 1; x <= 2 * m; x++) {
          const nm = Math.max(m, x), other = dp[i + x][nm], mine = suffix[i] - other, old = dp[i][m];
          const better = mine > old;
          dp[i][m] = Math.max(old, mine);
          const taken = p.slice(i, i + x);
          const after = i + x === n - 1 ? `only pile ${n - 1}` : `piles ${i + x}..${n - 1}`;
          const takeText = x === 1 ? `pile ${i} (${taken[0]})` : `piles ${i}..${i + x - 1} (${taken.join(', ')})`;
          let zeroNote = '';
          if (x === 1 && !saidZero) { saidZero = true; zeroNote = `<p>The cell starts at 0, because ${L('Java fills a new <code>int</code> table with zeros', 'the code built the table full of zeros')}, and it keeps the best try seen so far.</p>`; }
          const routine = x > 1 && !better && repeat('no-gain');
          r.step({
            phase: 1, lines: x === 1 ? [8, 9, 10, 14, 15, 16, 17] : [14, 15, 16, 17], routine,
            recap: `x = ${x} for dp[${i}][${m}]: ${suffix[i]} - ${other} = ${mine}, no better than ${old}`,
            views: views({ i, m, x, mine, take: [i, i + x - 1], sm: { [i]: 'read' }, gm: { [cell(i + x, nm)]: 'read', [cell(i, m)]: 'cur' }, hot: ['x', 'mine'] }),
            html: (firstTry
              ? `<p>Row ${i}, m = ${m}: piles ${i}..${n - 1} (${rest}) are left, and the player may take at most 2 × ${m} = ${2 * m} of the ${left}. That is not everything, so the other player will get a turn, and each allowed x must be tried.</p>`
                + `<p>Try x = ${x}: take ${takeText}. Then the <i>other</i> player is the one to move, with ${after} left and M = max(${m}, ${x}) = ${nm}. Playing optimally they collect <code>dp[${i + x}][${nm}]</code> = ${other}, a cell that is already filled because its row is lower down. All ${suffix[i]} stones on the table end up with one of the two players, so what the other player does not get is mine.</p>`
              : `<p>Row ${i}, m = ${m}, piles ${i}..${n - 1} (${rest}) left${x === 1 ? `, at most 2 × ${m} = ${2 * m} may be taken` : ''}. Try x = ${x}: take ${takeText}. The other player then moves with ${after} left and M = max(${m}, ${x}) = ${nm}, and collects <code>dp[${i + x}][${nm}]</code> = ${other}. The rest of the ${suffix[i]} stones on the table is mine.</p>`)
              + `<div class="calc">mine = suffix[${i}] - dp[${i + x}][${nm}] = ${suffix[i]} - ${other} = <b>${mine}</b></div>`
              + `<div class="calc">dp[${i}][${m}] = max(${old}, ${mine}) = <b>${dp[i][m]}</b>  ${better ? '<span class="eq">best so far</span>' : '<span class="rd">no better</span>'}</div>`
              + zeroNote
              + (x === 2 * m ? `<p>That was the last allowed x, so <code>dp[${i}][${m}]</code> = ${dp[i][m]} is final.</p>` : ''),
          });
          firstTry = false;
        }
      }
    }

    const ans = dp[0][1];
    r.step({
      phase: 2, lines: [21], views: views({ i: 0, m: 1, gm: { [cell(0, 1)]: 'match' } }), done: true,
      answer: { label: 'Alice collects', text: ans },
      html: `<p>The game starts with all piles on the table (i = 0) and M = 1, and Alice moves first. That situation is the cell <code>dp[0][1]</code>.</p>`
        + `<div class="calc">dp[0][1] = <b>${ans}</b>  of ${suffix[0]} stones in total</div>`
        + `<p><span class="eq">Alice collects ${ans} stones.</span> It is correct because each cell tried every allowed number of piles and assumed the other player then also collects their best, so <code>dp[0][1]</code> is the most Alice can be sure of.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'stone-game-ii',
    category: '2-D DP',
    title: 'Stone Game II',
    subtitle: 'Most stones from pile i onward, for every M',
    goal: 'Two players take turns removing piles from the front of a row, up to twice the largest number taken so far; find how many stones the first player collects when both play their best.',
    complexity: 'O(n³) time · O(n²) space',
    idea: 'On each turn a player takes the first X piles left, with X from 1 to 2 × M, and M then grows to X if X is larger. Playing out every game is far too slow. But what happens next depends on only two things, called the <b>state</b>: the first pile still on the table, <code>i</code>, and the current <code>M</code>. So solve each state once. Whatever the other player does not collect is yours, so one subtraction from the stones left gives your share.',
    insight: `dp[i][m] = most stones the player to move collects from piles i..end
i + 2m ≥ n        <span class="k">→ can take everything: dp[i][m] = suffix[i]</span>
otherwise         <span class="k">→ try every x from 1 to 2m:</span>
dp[i][m] = max( suffix[i] - dp[i + x][max(m, x)] )
<span class="k">suffix[i] = stones left · subtracted = the other player's share</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int stoneGameII(int[] piles) {',
        '    int n = piles.length;',
        '    int[] suffix = new int[n + 1];',
        '    for (int i = n - 1; i >= 0; i--) {',
        '        suffix[i] = suffix[i + 1] + piles[i];',
        '    }',
        '    int[][] dp = new int[n][n + 1];',
        '    for (int i = n - 1; i >= 0; i--) {',
        '        for (int m = 1; m <= n; m++) {',
        '            if (i + 2 * m >= n) {',
        '                dp[i][m] = suffix[i];',
        '                continue;',
        '            }',
        '            for (int x = 1; x <= 2 * m; x++) {',
        '                int nextM = Math.max(m, x);',
        '                int mine = suffix[i] - dp[i + x][nextM];',
        '                dp[i][m] = Math.max(dp[i][m], mine);',
        '            }',
        '        }',
        '    }',
        '    return dp[0][1];',
        '}',
      ],
    },
    inputs: [
      { id: 'piles', label: 'piles (1 to 99, up to 6)', type: 'ints', max: 6, min: 1, lo: 1, hi: 99, value: [2, 7, 9, 4, 4] },
    ],
    presets: [
      { label: 'five piles', values: { piles: [2, 7, 9, 4, 4] } },
      { label: 'big pile at the end', values: { piles: [1, 2, 3, 4, 5, 60] } },
      { label: 'two piles: take both', values: { piles: [3, 1] } },
      { label: 'a single pile', values: { piles: [5] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the cell being written, and the piles this try takes' },
      { tone: 'read', label: 'looked at: the stones left (suffix) and the other player\'s cell' },
      { tone: 'match', label: 'accepted: the cell that holds the answer' },
      { label: 'shaded band = piles still on the table' },
    ],
    answerHint: 'Known once dp[0][1] is filled',
    openAt: 5,
    build,
  });
})();
