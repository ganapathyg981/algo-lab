/* Burst Balloons: interval DP. dp[left][right] = most coins from bursting every balloon in left..right,
   found by choosing which balloon of the interval is burst LAST. */
(function () {
  const { recorder } = AlgoLab;

  function build({ nums }, L) {
    const n = nums.length;
    const a = [1, ...nums, 1];                               /* a[1..n] are the balloons, a[0] and a[n+1] the added 1s */
    const r = recorder(['Single balloons', 'Longer intervals', 'Answer']);
    const dp = Array.from({ length: n + 2 }, () => Array(n + 2).fill(0));
    const filled = Array.from({ length: n + 2 }, () => Array(n + 2).fill(false));
    const ids = nums.map((_, k) => String(k + 1));
    const rowLabels = ids.map(k => 'left=' + k), colLabels = ids.map(k => 'right=' + k);
    const cell = (l, rt) => (l - 1) + ',' + (rt - 1);
    const grey = {};
    for (let l = 1; l <= n; l++) for (let rt = 1; rt < l; rt++) grey[cell(l, rt)] = 'done';

    /* o: { len, left, right, k, coins, gm, hot } */
    const views = (o = {}) => {
      const am = {};
      if (o.left != null) { am[o.left - 1] = 'read'; am[o.right + 1] = 'read'; }
      if (o.k != null) am[o.k] = 'cur';
      const cells = [];
      for (let l = 1; l <= n; l++) cells.push(ids.map((_, c) => (filled[l][c + 1] ? dp[l][c + 1] : '')));
      return [
        { type: 'array', label: 'a = nums with a 1 added at each end', items: a, marks: am,
          pointers: { left: o.left ?? null, right: o.right ?? null, k: o.k ?? null },
          window: o.left != null ? [o.left, o.right] : undefined },
        { type: 'grid', label: 'dp[left][right] = most coins from bursting every balloon in left..right',
          cells, marks: { ...grey, ...(o.gm || {}) }, rowLabels, colLabels },
        { type: 'vars', items: { [L('len', 'length')]: o.len ?? '–', left: o.left ?? '–', right: o.right ?? '–', k: o.k ?? '–', coins: o.coins ?? '–' }, hot: o.hot || [] },
      ];
    };

    r.step({
      phase: 0, lines: [2, 3, 4, 5, 6, 7], views: views(),
      html: `<p><b>Goal:</b> the balloons [${nums.join(', ')}] stand in a row. Bursting one earns its number × the number on its left neighbour × the number on its right neighbour, where a missing neighbour counts as 1, and then the row closes up. Burst them all in the order that earns the most coins.</p>`
        + `<p><b>The plan:</b> for every stretch of neighbouring balloons, decide which one should be burst <b>last</b>, starting with stretches of one balloon and growing to the whole row.</p>`,
    });
    r.step({
      lines: [2, 3, 4, 5, 6, 7], views: views(),
      html: `<p><b>Reading the picture:</b> the row <code>a</code> is the input with an extra 1 at each end, so that the first and last balloon also have two neighbours; the real balloons sit at positions 1 to ${n}. Pointers <code>left</code> and <code>right</code> with the shaded band will mark the stretch being solved, called an <b>interval</b>, and <code>k</code> the balloon tried as the last one to burst. In the table, row <code>left</code> and column <code>right</code> give the cell for the interval left..right; the grey cells have right smaller than left, which is not an interval, so they are never filled. The chips show the interval length <code>${L('len', 'length')}</code>, its ends, <code>k</code>, and the <code>coins</code> that choice earns.</p>`,
    });

    /* Pacing: single balloons are routine from the third one; a try that does not improve the cell is routine once
       that has been shown in full twice. The first try of every cell and every improvement stay on screen. */
    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    let firstSingle = true, firstLong = true, saidZero = false, saidEmpty = false;
    for (let len = 1; len <= n; len++) {
      for (let left = 1; left + len - 1 <= n; left++) {
        const right = left + len - 1;
        const inside = a.slice(left, right + 1).join(', ');
        const lo = a[left - 1], hi = a[right + 1];
        for (let k = left; k <= right; k++) {
          const hasL = k > left, hasR = k < right;
          const Lv = hasL ? dp[left][k - 1] : 0, R = hasR ? dp[k + 1][right] : 0;
          const burst = lo * a[k] * hi, coins = Lv + burst + R, old = dp[left][right];
          const better = coins > old;
          dp[left][right] = Math.max(old, coins);
          filled[left][right] = true;
          const gm = { [cell(left, right)]: 'cur' };
          if (hasL) gm[cell(left, k - 1)] = 'read';
          if (hasR) gm[cell(k + 1, right)] = 'read';
          const whole = len === n;

          if (len === 1) {
            r.step({
              phase: 0, lines: [8, 9, 10, 11, 12, 13, 14, 15, 16], routine: repeat('single') && !whole,
              recap: `dp[${left}][${left}] = ${lo} × ${a[k]} × ${hi} = ${coins}, a single balloon`,
              views: views({ len, left, right, k, coins, gm, hot: ['coins'] }),
              html: (firstSingle
                ? `<p>What a cell means: <code>dp[left][right]</code> is the most coins you can earn by bursting every balloon in positions left..right, while the balloons just outside, at left - 1 and right + 1, are still standing.</p>`
                  + `<p>Start with intervals of length 1. Interval ${left}..${right} holds one balloon, ${a[k]}. It is burst while its outside neighbours <code>a[${left - 1}]</code> = ${lo} and <code>a[${right + 1}]</code> = ${hi} still stand, so it earns the three numbers multiplied. This is the <b>base case</b>: it needs no other table cell.</p>`
                : `<p>Interval ${left}..${right} holds one balloon, ${a[k]}. It is burst while its outside neighbours <code>a[${left - 1}]</code> = ${lo} and <code>a[${right + 1}]</code> = ${hi} still stand.</p>`)
                + `<div class="calc">dp[${left}][${right}] = a[${left - 1}] × a[${k}] × a[${right + 1}] = ${lo} × ${a[k]} × ${hi} = <b>${coins}</b></div>`
                + (firstSingle ? `<p>The code uses the same lines as for longer intervals. The two <code>dp</code> cells it adds stand for the empty stretches beside the balloon. They were never filled, and ${L('Java starts every <code>int</code> at 0', 'the table was created full of 0s')}, so they add nothing.</p>` : ''),
            });
            firstSingle = false;
            continue;
          }

          const leftPart = hasL
            ? `the balloon${k - left > 1 ? 's' : ''} on its left inside the interval (${left === k - 1 ? `position ${left}` : `positions ${left}..${k - 1}`}) ${k - left > 1 ? 'are' : 'is'} burst for <code>dp[${left}][${k - 1}]</code> = ${Lv} coins`
            : `there is nothing on its left inside the interval, 0 coins`;
          const rightPart = hasR
            ? `the balloon${right - k > 1 ? 's' : ''} on its right (${k + 1 === right ? `position ${right}` : `positions ${k + 1}..${right}`}) ${right - k > 1 ? 'are' : 'is'} burst for <code>dp[${k + 1}][${right}]</code> = ${R} coins`
            : `there is nothing on its right inside the interval, 0 coins`;
          let zeroNote = '';
          if (k === left && !saidZero) { saidZero = true; zeroNote = `<p>The cell starts at 0 and keeps the best choice of <code>k</code> seen so far. <code>${L('Math.max(a, b)', 'max(a, b)')}</code> gives the larger of two numbers.</p>`; }
          let emptyNote = '';
          if (!saidEmpty && hasL && hasR) { saidEmpty = true; emptyNote = `<p>Both sides of <code>k</code> are real intervals here, and the two amber cells are their answers, filled earlier because they are shorter.</p>`; }
          const routine = k > left && !better && !whole && repeat('no-gain');
          r.step({
            phase: 1, lines: k === left ? [8, 9, 10, 11, 12, 13, 14, 15, 16] : [11, 12, 13, 14, 15, 16], routine,
            recap: `k = ${k} last in ${left}..${right}: ${Lv} + ${burst} + ${R} = ${coins}, no better than ${old}`,
            views: views({ len, left, right, k, coins, gm, hot: ['k', 'coins'] }),
            html: (firstLong
              ? `<p>Now intervals of length ${len}, where there is a real choice. The key idea: do not ask which balloon to burst first, ask which one is burst <b>last</b>. If you burst one first, its two neighbours become neighbours of each other and the two sides get tangled. But the balloon burst last in an interval is still standing while everything else inside is burst, so it keeps the left side and the right side apart: each side is a smaller interval, already solved. And when the last balloon finally goes, everything else inside is gone, so its neighbours are the two balloons just <i>outside</i> the interval.</p>`
              : '')
              + `<p>Interval ${left}..${right} (balloons ${inside})${whole ? ', the whole row' : ''}. Suppose the balloon at k = ${k}, value ${a[k]}, is burst last. Before that, ${leftPart}, and ${rightPart}. Then it bursts, standing between the outside neighbours <code>a[${left - 1}]</code> = ${lo} and <code>a[${right + 1}]</code> = ${hi}.</p>`
              + `<div class="calc">coins = ${Lv} + ${lo} × ${a[k]} × ${hi} + ${R} = ${Lv} + ${burst} + ${R} = <b>${coins}</b></div>`
              + `<div class="calc">dp[${left}][${right}] = max(${old}, ${coins}) = <b>${dp[left][right]}</b>  ${better ? '<span class="eq">best so far</span>' : '<span class="rd">no better</span>'}</div>`
              + zeroNote + emptyNote
              + (k === right ? `<p>Every balloon of the interval has been tried as the last one, so <code>dp[${left}][${right}]</code> = ${dp[left][right]} is final.</p>` : ''),
          });
          firstLong = false;
        }
      }
    }

    const ans = dp[1][n];
    r.step({
      phase: 2, lines: [20], views: views({ len: n, left: 1, right: n, gm: { [cell(1, n)]: 'match' } }), done: true,
      answer: { label: 'Max coins', text: ans },
      html: `<p>The interval 1..${n} is the whole row, and its outside neighbours are the two added 1s, exactly as the problem says.</p>`
        + `<div class="calc">dp[1][${n}] = <b>${ans}</b></div>`
        + `<p><span class="eq">The most coins is ${ans}.</span> It is correct because in any order of bursting some balloon of each interval is burst last, every such choice was tried, and each side of it was already solved in the best way.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'burst-balloons',
    category: '2-D DP',
    title: 'Burst Balloons',
    subtitle: 'Choose the last balloon to burst in every interval',
    goal: 'Burst every balloon in a row, each one earning its number times its two current neighbours, in the order that earns the most coins.',
    complexity: 'O(n³) time · O(n²) space',
    idea: 'Bursting a balloon earns its number × its left neighbour × its right neighbour, and then the neighbours close up. Trying every order means n × (n-1) × (n-2) … orders. Thinking about the <b>first</b> balloon to burst does not help, because afterwards the two sides touch and depend on each other. Think about the <b>last</b> one in a stretch instead: until it goes it keeps the two sides apart, so each side is a smaller problem of the same kind.',
    insight: `dp[left][right] = most coins from bursting all of left..right
for each k in left..right, burst LAST:
  dp[left][k-1] + a[left-1] × a[k] × a[right+1] + dp[k+1][right]
<span class="k">k's neighbours are OUTSIDE the interval: the inside is gone</span>
<span class="k">an empty side counts 0 · answer is dp[1][n]</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int maxCoins(int[] nums) {',
        '    int n = nums.length;',
        '    int[] a = new int[n + 2];',
        '    a[0] = 1;',
        '    a[n + 1] = 1;',
        '    for (int i = 0; i < n; i++) a[i + 1] = nums[i];',
        '    int[][] dp = new int[n + 2][n + 2];',
        '    for (int len = 1; len <= n; len++) {',
        '        for (int left = 1; left + len - 1 <= n; left++) {',
        '            int right = left + len - 1;',
        '            for (int k = left; k <= right; k++) {',
        '                int coins = dp[left][k - 1]',
        '                        + a[left - 1] * a[k] * a[right + 1]',
        '                        + dp[k + 1][right];',
        '                dp[left][right] =',
        '                        Math.max(dp[left][right], coins);',
        '            }',
        '        }',
        '    }',
        '    return dp[1][n];',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (0 to 20, up to 5 balloons)', type: 'ints', max: 5, min: 1, lo: 0, hi: 20, value: [3, 1, 5, 8] },
    ],
    presets: [
      { label: 'four balloons', values: { nums: [3, 1, 5, 8] } },
      { label: 'two balloons', values: { nums: [1, 5] } },
      { label: 'a single balloon', values: { nums: [7] } },
      { label: 'five balloons', values: { nums: [2, 4, 1, 3, 5] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the cell being written, and balloon k, tried as the last to burst' },
      { tone: 'read', label: 'looked at: the two outside neighbours, and the cells for the left and right side of k' },
      { tone: 'match', label: 'accepted: the cell for the whole row, the answer' },
      { tone: 'done', label: 'will not change: unused cells, where right is before left' },
      { label: 'shaded band = the interval left..right being solved' },
    ],
    answerHint: 'Known once the cell for the whole row is filled',
    openAt: 2,
    build,
  });
})();
