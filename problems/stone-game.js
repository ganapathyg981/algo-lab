/* Stone Game: interval DP. dp[i][j] = best score difference the player to move can force on piles i..j. */
(function () {
  const { recorder } = AlgoLab;

  function build({ piles }, L) {
    const p = piles.slice(), n = p.length;
    const LEN = L('len', 'length'), TL = L('takeLeft', 'take_left'), TR = L('takeRight', 'take_right');   /* the names each language's code uses */
    const r = recorder(['One pile', 'Longer rows of piles', 'Answer']);
    const dp = Array.from({ length: n }, () => Array(n).fill(null));
    const idx = p.map((_, k) => String(k));
    const rowLabels = idx.map(k => 'i=' + k), colLabels = idx.map(k => 'j=' + k);
    const span = (x, y) => (x === y ? `pile ${x} alone` : `piles ${x}..${y}`);
    const par = v => (v < 0 ? `(${v})` : String(v));
    const grey = {};
    for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) grey[i + ',' + j] = 'done';

    /* o: { i, j, len, pm: marks on piles, gm: marks on the table, hot } */
    const views = (o = {}) => [
      { type: 'array', label: 'piles', items: p, marks: o.pm || {}, pointers: { i: o.i ?? null, j: o.j ?? null },
        window: o.i != null ? [o.i, o.j] : undefined },
      { type: 'grid', label: 'dp[i][j] = best lead for the player to move when piles i..j are left',
        cells: dp.map(row => row.map(v => (v == null ? '' : v))), marks: { ...grey, ...(o.gm || {}) }, rowLabels, colLabels },
      { type: 'vars', items: { [LEN]: o.len ?? '–', i: o.i ?? '–', j: o.j ?? '–', [TL]: o.tl ?? '–', [TR]: o.tr ?? '–' }, hot: o.hot || [] },
    ];

    r.step({
      phase: 0, lines: [2, 3], views: views(),
      html: `<p><b>Goal:</b> the piles [${p.join(', ')}] lie in a row. Alice and Bob take turns, Alice first, and each turn a player takes the whole pile at the left end or at the right end. Does Alice finish with more stones than Bob, if both <b>play optimally</b>, which means each player always picks the move that is best for themselves?</p>`
        + `<p><b>The plan:</b> for every stretch of neighbouring piles, work out by how many stones the player whose turn it is can beat the other, starting with single piles and growing to the whole row.</p>`,
    });
    r.step({
      lines: [2, 3], views: views(),
      html: `<p><b>Reading the picture:</b> the row <code>piles</code> is the input, and pointers <code>i</code> and <code>j</code> with the shaded band will mark the stretch of piles being solved, called an <b>interval</b>. In the table, the cell in row <code>i</code>, column <code>j</code> belongs to the interval from pile i to pile j. The grey cells have j smaller than i, which is not an interval, so they are never used; the chips show the interval length <code>${LEN}</code>, its ends, and the two choices <code>${TL}</code> and <code>${TR}</code>.</p>`,
    });

    /* Base cases: one pile. */
    const gm0 = {}, pm0 = {};
    for (let i = 0; i < n; i++) { dp[i][i] = p[i]; gm0[i + ',' + i] = 'cur'; pm0[i] = 'read'; }
    r.step({
      lines: [4], views: views({ gm: gm0, pm: pm0, len: 1 }),
      html: `<p>What a cell means: <code>dp[i][j]</code> is the best <b>score difference</b> for the player whose turn it is when only piles i..j are left. Score difference means "stones I collect from here on, minus stones the other player collects from here on". Positive means the player to move comes out ahead.</p>`
        + `<p>Start with the <b>base case</b>, the cells that need no other cell: intervals of one pile, where i = j. The player to move takes that pile and the other player gets nothing, so the difference is the pile itself. These are the cells on the diagonal.</p>`
        + `<div class="calc">${p.map((v, k) => `dp[${k}][${k}] = ${v}`).join('   ')}</div>`,
    });

    /* Longer intervals. The first two cells are shown choice by choice (three steps each), later cells in one step.
       From the third cell of a length on, a one-step cell is routine, except the final cell. */
    let expanded = 0, firstRule = true, singles = 0;
    for (let len = 2; len <= n; len++) {
      let inLen = 0;
      for (let i = 0; i + len - 1 < n; i++) {
        const j = i + len - 1;
        const tl = p[i] - dp[i + 1][j], tr = p[j] - dp[i][j - 1];
        const best = Math.max(tl, tr);
        const pick = tl > tr ? 'left' : tr > tl ? 'right' : 'either';
        const cur = i + ',' + j, below = (i + 1) + ',' + j, leftc = i + ',' + (j - 1);
        const list = p.slice(i, j + 1).join(', ');
        const pickText = pick === 'left' ? `taking the left pile, ${p[i]}` : pick === 'right' ? `taking the right pile, ${p[j]}` : 'either end, a tie';
        if (expanded < 2) {
          expanded++;
          r.step({
            phase: 1, lines: [5, 6, 7, 8], views: views({ i, j, len, pm: { [i]: 'read' }, gm: { [below]: 'read', [cur]: 'cur' }, tl, hot: [TL] }),
            html: (firstRule
              ? `<p>Now intervals of length ${len}, shortest first, so that every cell we need is already filled. Interval ${i}..${j} holds the piles ${list}. The player to move has two choices. First choice: take the <b>left</b> pile, ${p[i]}.</p><p>After that the <i>other</i> player is the one to move, on ${span(i + 1, j)}, and playing optimally they will beat me by <code>dp[${i + 1}][${j}]</code> = ${dp[i + 1][j]} from there on. So my difference is the pile I took, minus the lead the other player then gets. The minus sign is the whole trick: the other player's best lead is my loss.</p>`
              : `<p>Interval ${i}..${j}, piles ${list}. First choice: take the <b>left</b> pile, ${p[i]}. Then the other player moves on ${span(i + 1, j)} and gets a lead of <code>dp[${i + 1}][${j}]</code> = ${dp[i + 1][j]}, which counts against me.</p>`)
              + `<div class="calc">${TL} = piles[${i}] - dp[${i + 1}][${j}] = ${p[i]} - ${par(dp[i + 1][j])} = <b>${tl}</b></div>`,
          });
          r.step({
            lines: [9], views: views({ i, j, len, pm: { [j]: 'read' }, gm: { [leftc]: 'read', [cur]: 'cur' }, tl, tr, hot: [TR] }),
            html: `<p>Same interval ${i}..${j}, second choice: take the <b>right</b> pile, ${p[j]}. Then the other player moves on ${span(i, j - 1)} and gets a lead of <code>dp[${i}][${j - 1}]</code> = ${dp[i][j - 1]}.</p>`
              + `<div class="calc">${TR} = piles[${j}] - dp[${i}][${j - 1}] = ${p[j]} - ${par(dp[i][j - 1])} = <b>${tr}</b></div>`,
          });
          dp[i][j] = best;
          r.step({
            lines: [10], views: views({ i, j, len, pm: { [i]: 'read', [j]: 'read' }, gm: { [cur]: 'cur' }, tl, tr }),
            html: `<p>${firstRule ? `The player to move picks whichever choice is better for them. <code>${L('Math.max(a, b)', 'max(a, b)')}</code> gives the larger of two numbers.` : `Interval ${i}..${j}: the player to move picks the better of the two choices.`}</p>`
              + `<div class="calc">dp[${i}][${j}] = max(${tl}, ${tr}) = <b>${best}</b>  <span class="eq">${pickText}</span></div>`
              + `<p>${best > 0 ? `So with piles ${list} left, the player to move ends ${best} ahead.` : best === 0 ? `So with piles ${list} left, the two players end level.` : `So with piles ${list} left, even the best move leaves the player to move ${-best} behind.`}${firstRule ? ' This is right because the two ends are the only legal moves, and each was scored assuming the other player then plays their best.' : ''}</p>`,
          });
          firstRule = false;
        } else {
          dp[i][j] = best;
          const whole = len === n;
          r.step({
            phase: 1, lines: [5, 6, 7, 8, 9, 10], routine: inLen >= 2 && singles++ >= 1 && !whole,
            recap: `dp[${i}][${j}] = ${best}, ${pickText}`,
            views: views({ i, j, len, pm: { [i]: 'read', [j]: 'read' }, gm: { [below]: 'read', [leftc]: 'read', [cur]: 'cur' }, tl, tr }),
            html: `<p>Interval ${i}..${j}, length ${len}, piles ${list}${whole ? ', the whole row' : ''}. Take the left pile, ${p[i]}, and the other player then leads by <code>dp[${i + 1}][${j}]</code> = ${dp[i + 1][j]} on what is left. Or take the right pile, ${p[j]}, and the other player then leads by <code>dp[${i}][${j - 1}]</code> = ${dp[i][j - 1]}. The two cells read are the one below and the one to the left.</p>`
              + `<div class="calc">${TL} = ${p[i]} - ${par(dp[i + 1][j])} = ${tl}</div><div class="calc">${TR} = ${p[j]} - ${par(dp[i][j - 1])} = ${tr}</div><div class="calc">dp[${i}][${j}] = max(${tl}, ${tr}) = <b>${best}</b>  <span class="eq">${pickText}</span></div>`,
          });
        }
        inLen++;
      }
    }

    const d = dp[0][n - 1], win = d > 0;
    r.step({
      phase: 2, lines: [13], views: views({ i: 0, j: n - 1, len: n, gm: { ['0,' + (n - 1)]: 'match' } }), done: true,
      answer: { label: 'Alice wins', text: L(String(win), win ? 'True' : 'False') },
      html: `<p>The cell for the whole row, piles 0..${n - 1}, is <code>dp[0][${n - 1}]</code> = ${d}. Alice moves first, so she is "the player to move" for that cell.</p>`
        + `<div class="calc">dp[0][${n - 1}] = ${d}  ${win ? '&gt; 0' : d === 0 ? '= 0, not above 0' : '&lt; 0'}</div>`
        + `<p><span class="${win ? 'eq' : 'no'}">${win ? `Alice finishes ${d} stone${d === 1 ? '' : 's'} ahead: return ${L('true', 'True')}.` : d === 0 ? `The game ends level, so Alice does not have more stones: return ${L('false', 'False')}.` : `Alice finishes ${-d} stone${d === -1 ? '' : 's'} behind: return ${L('false', 'False')}.`}</span> It is correct because this cell is Alice's best possible lead over the whole row when Bob also plays his best, and she wins exactly when that lead is above 0.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'stone-game',
    category: '2-D DP',
    title: 'Stone Game',
    subtitle: 'Best lead on every stretch of piles, shortest first',
    goal: 'Two players take turns removing a pile from either end of a row; decide whether the first player ends with more stones when both play their best.',
    complexity: 'O(n²) time · O(n²) space',
    idea: 'Alice and Bob take turns taking the pile at the left or right end of a row, Alice first, and the one with more stones wins. Playing out every game doubles the work with each turn. But whatever happened before, the piles still on the table are always a stretch i..j of the row, and only that stretch matters for what comes next. So solve every stretch once: how far ahead can the player to move get on it?',
    insight: `dp[i][j] = best (my stones - your stones) on piles i..j, my turn
dp[i][i] = piles[i]                    <span class="k">one pile: take it</span>
dp[i][j] = max(piles[i] - dp[i+1][j],  <span class="k">take left, you move next</span>
               piles[j] - dp[i][j-1])  <span class="k">take right, you move next</span>
<span class="k">minus, because the next cell is the other player's lead</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static boolean stoneGame(int[] piles) {',
        '    int n = piles.length;',
        '    int[][] dp = new int[n][n];',
        '    for (int i = 0; i < n; i++) dp[i][i] = piles[i];',
        '    for (int len = 2; len <= n; len++) {',
        '        for (int i = 0; i + len - 1 < n; i++) {',
        '            int j = i + len - 1;',
        '            int takeLeft = piles[i] - dp[i + 1][j];',
        '            int takeRight = piles[j] - dp[i][j - 1];',
        '            dp[i][j] = Math.max(takeLeft, takeRight);',
        '        }',
        '    }',
        '    return dp[0][n - 1] > 0;',
        '}',
      ],
    },
    inputs: [
      { id: 'piles', label: 'piles (1 to 99, up to 6)', type: 'ints', max: 6, min: 1, lo: 1, hi: 99, value: [5, 3, 4, 5] },
    ],
    presets: [
      { label: 'four piles', values: { piles: [5, 3, 4, 5] } },
      { label: 'six piles', values: { piles: [3, 9, 1, 2, 7, 4] } },
      { label: 'two piles', values: { piles: [2, 1] } },
      { label: 'three piles: Alice loses', values: { piles: [1, 5, 1] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the cell being written' },
      { tone: 'read', label: 'looked at: the end pile being taken and the cell for what is left' },
      { tone: 'match', label: 'accepted: the cell for the whole row, the answer' },
      { tone: 'done', label: 'will not change: unused cells, where j is left of i' },
      { label: 'shaded band = the interval i..j being solved' },
    ],
    answerHint: 'Known once the cell for the whole row is filled',
    openAt: 3,
    build,
  });
})();
