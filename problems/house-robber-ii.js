/* House Robber II: houses in a circle. Run the straight-street method twice: once without the last house, once without the first. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ nums }, L) {
    const a = nums.slice(), n = a.length;
    const r = recorder(['Pass 1: leave out the last house', 'Pass 2: leave out the first house', 'Compare']);
    /* one dp row per pass; '?' = not computed yet, '–' = the house this pass leaves out */
    const rows = [Array(n).fill('?'), Array(n).fill('?')];
    if (n > 1) { rows[0][n - 1] = '–'; rows[1][0] = '–'; }
    const N0 = L('withoutLast', 'without_last'), N1 = L('withoutFirst', 'without_first');
    const res = ['–', '–'];                         /* withoutLast, withoutFirst */
    let lo = '–', hi = '–', skip = '–', take = '–';
    const span = (x, y) => (x === y ? `house ${x} alone` : `houses ${x} to ${y}`);
    const kept = [{}, {}];                          /* marks that stay on a finished pass (its result cell) */

    /* p = pass being worked on (0 or 1), or null */
    const views = (p, i, o = {}) => {
      const dim = [n > 1 ? { [n - 1]: 'dim' } : {}, n > 1 ? { 0: 'dim' } : {}];
      const numsMarks = p == null ? {} : { ...(p === 0 ? dim[0] : dim[1]) };
      Object.assign(numsMarks, o.nums);
      return [
        { type: 'array', label: 'nums (money in each house; the last house is next to the first)', items: a, marks: numsMarks,
          window: p != null && typeof lo === 'number' ? [lo, hi] : undefined },
        { type: 'array', label: `dp, pass 1 (houses 0 to ${Math.max(n - 2, 0)} only)`, items: rows[0],
          marks: { ...dim[0], ...kept[0], ...(p === 0 ? o.dp : {}), ...o.dp0 }, pointers: { i: p === 0 ? i ?? null : null } },
        { type: 'array', label: `dp, pass 2 (houses ${Math.min(1, n - 1)} to ${n - 1} only)`, items: rows[1],
          marks: { ...dim[1], ...kept[1], ...(p === 1 ? o.dp : {}), ...o.dp1 }, pointers: { i: p === 1 ? i ?? null : null } },
        { type: 'vars', items: { lo, hi, i: i ?? '–', skip, take, [N0]: res[0], [N1]: res[1] }, hot: o.hot || [] },
      ];
    };

    r.step({
      phase: 0, lines: [1, 2], views: views(null),
      html: `<p><b>Goal:</b> the houses [${a.join(', ')}] stand in a <b>circle</b>, so the last house is a neighbour of the first. Collect as much money as possible without taking from two neighbouring houses.</p>`
        + `<p><b>The plan:</b> break the circle in two ways, once ignoring the last house and once ignoring the first, solve each as a straight street with a table, and keep the better result.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(null),
      html: `<p><b>Reading the picture:</b> the row <code>nums</code> shows the money in each house, with positions (indices) counted from 0. Below it are two tables, one per pass: in each, <code>dp[i]</code> will hold the most money possible using the houses of that pass up to house <code>i</code>. A <b>?</b> means "not computed yet" (${L('Java really stores 0 there', 'the Python list really holds 0 there')}), a faded cell with <b>–</b> is the house that pass leaves out, and a shaded band on <code>nums</code> will show the houses the current pass may use. The chips show the range <code>lo</code> to <code>hi</code>, the loop position <code>i</code>, the two totals being compared (<code>skip</code>, <code>take</code>) and the result of each pass.</p>`,
    });

    if (n === 1) {
      r.step({
        phase: 2, lines: [2, 3], views: views(null, null, { nums: { 0: 'match' } }), done: true, answer: { label: 'Most money', text: a[0] },
        html: `<p><code>${L('nums.length', 'len(nums)')}</code> is the number of houses, so <code>n = 1</code> and the check <code>n == 1</code> is true. The ${L('method', 'function')} answers at once, and neither table is needed.</p>`
          + `<p><span class="eq">The most money is ${a[0]}.</span> A single house has no neighbour, so taking it is the best that can be done.</p>`,
      });
      return r.finish();
    }

    const seen = {};
    let explained = false;                          /* the recurrence is explained in full the first time it runs */

    const pass = (p) => {
      const Lo = p === 0 ? 0 : 1, H = p === 0 ? n - 2 : n - 1;
      const dp = rows[p];
      const callLine = p === 0 ? 4 : 5;
      const name = p === 0 ? N0 : N1;
      lo = Lo; hi = H; skip = '–'; take = '–';

      r.step({
        phase: p, lines: [callLine, 9], views: views(p, null, { hot: ['lo', 'hi'] }),
        html: p === 0
          ? `<p><code>n = ${n}</code>, which is not 1, so ${L('line 3 is skipped', 'the <code>return</code> on line 4 is skipped')}. Now the key idea. House 0 and house ${n - 1} are neighbours, so no allowed plan takes both. That means every plan either does not use house ${n - 1}, or does not use house 0.</p>`
            + `<p>Pass 1 covers the first group: line ${L(4, 5)} calls the helper ${L('method <code>robLine</code>', 'function <code>rob_line</code>')} with <code>lo = 0</code> and <code>hi = n - 2 = ${H}</code>. Inside that range the houses form a plain straight street, shown by the shaded band, and house ${n - 1} is faded out.</p>`
          : `<p>Pass 2 covers the other group of plans, the ones that do not use house 0. Line ${L(5, 6)} calls <code>${L('robLine', 'rob_line')}</code> again with <code>lo = 1</code> and <code>hi = n - 1 = ${H}</code>. The shaded band moves to ${span(1, H)}, house 0 is faded out, and a fresh table is filled.</p>`,
      });

      if (Lo === H) {
        dp[Lo] = a[Lo]; res[p] = a[Lo];
        kept[p] = { [Lo]: 'path' };
        r.step({
          lines: [10, callLine], views: views(p, null, { nums: { [Lo]: 'read' }, hot: [name] }),
          html: `<p><code>lo</code> and <code>hi</code> are both ${Lo}, so this street is the single house ${Lo}. Line ${L(10, 12)} returns its money at once.</p>`
            + `<div class="calc">${name} = nums[${Lo}] = <b>${a[Lo]}</b></div>`
            + `<p>The purple cell is this pass's result, kept for the final comparison.</p>`,
        });
        return;
      }

      dp[Lo] = a[Lo];
      r.step({
        lines: [10, 11, 12], views: views(p, null, { nums: { [Lo]: 'read' }, dp: { [Lo]: 'cur' } }),
        html: (p === 0
          ? `<p><code>lo</code> (${Lo}) is not equal to <code>hi</code> (${H}), so ${L('line 10 is skipped and line 11 makes a table with one whole number per house', 'the <code>return</code> on line 12 is skipped and line 13 makes a table, a list with one whole number per house')}. Solving small cases first and reusing their answers from a table is called <b>dynamic programming</b>, or DP.</p>`
            + `<p>A <b>base case</b> is an answer we know without any calculation. First base case: if house ${Lo} were the only house of the street, the best is to take it.</p>`
          : `<p>First base case of pass 2: if house ${Lo} were the only house of this street, the best is to take it.</p>`)
          + `<div class="calc">dp[${Lo}] = nums[${Lo}] = <b>${a[Lo]}</b></div>`,
      });
      dp[Lo + 1] = Math.max(a[Lo], a[Lo + 1]);
      r.step({
        lines: [13], views: views(p, null, { nums: { [Lo]: 'read', [Lo + 1]: 'read' }, dp: { [Lo + 1]: 'cur' } }),
        html: `<p>Second base case${p === 1 ? ' of pass 2' : ''}: houses ${Lo} and ${Lo + 1} are neighbours, so only one of them can be taken. Take the richer one.${p === 0 ? ` <code>${L('Math.max(a, b)', 'max(a, b)')}</code> gives the larger of two numbers.` : ''}</p>`
          + `<div class="calc">dp[${Lo + 1}] = max(nums[${Lo}], nums[${Lo + 1}]) = max(${a[Lo]}, ${a[Lo + 1]}) = <b>${dp[Lo + 1]}</b></div>`,
      });

      for (let i = Lo + 2; i <= H; i++) {
        skip = dp[i - 1];
        take = dp[i - 2] + a[i];
        dp[i] = Math.max(skip, take);
        const kind = take > skip ? 'take' : skip > take ? 'skip' : 'tie';
        seen[kind] = (seen[kind] || 0) + 1;
        const calc = `<div class="calc">skip = dp[${i - 1}] = <b>${skip}</b></div>`
          + `<div class="calc">take = dp[${i - 2}] + nums[${i}] = ${dp[i - 2]} + ${a[i]} = <b>${take}</b></div>`
          + `<div class="calc">dp[${i}] = max(${skip}, ${take}) = <b>${dp[i]}</b></div>`;
        const verdict = kind === 'take' ? `<span class="eq">Taking house ${i} wins</span>: ${take} is more than ${skip}.`
          : kind === 'skip' ? `<span class="rd">Leaving house ${i} wins</span>: ${skip} is more than ${take}, so the best total stays ${skip}.`
            : `Both choices give ${dp[i]}, so it does not matter which one is used.`;
        let html;
        if (!explained) {
          html = `<p>The loop starts at <code>i = lo + 2 = ${i}</code>, the first cell of this pass without a value. What is the most money possible using houses ${Lo} to ${i}?</p>`
            + `<p>There are only two choices for house ${i}. <b>Leave it</b>: then the best is whatever ${span(Lo, i - 1)} can give, which is <code>dp[${i - 1}]</code>. <b>Take it</b>: then house ${i - 1} is forbidden, so add house ${i}'s money to the best of ${span(Lo, i - 2)}, which is <code>dp[${i - 2}]</code>. Every plan does one or the other, so the larger of the two is the best possible.</p>`
            + calc
            + `<p>${verdict} A rule like this, which builds a new answer from earlier answers, is called a <b>recurrence</b>. Amber cells are read, the blue cell is written.</p>`;
        } else {
          html = `<p>Pass ${p + 1}, <code>i</code> is ${i}${i === H ? ', the last house of this pass' : ''}. Leave house ${i} and keep the best of ${span(Lo, i - 1)}, or take its ${a[i]} and add the best of ${span(Lo, i - 2)}, since house ${i - 1} is then forbidden.</p>`
            + calc + `<p>${verdict}</p>`;
        }
        const routine = explained && i < H && seen[kind] > 2;
        explained = true;
        r.step({
          lines: [14, 15, 16, 17], routine,
          recap: kind === 'take' ? `pass ${p + 1}, house ${i} taken: dp[${i}] = ${dp[i - 2]} + ${a[i]} = ${dp[i]}`
            : kind === 'skip' ? `pass ${p + 1}, house ${i} left out: dp[${i}] stays ${dp[i]}`
              : `pass ${p + 1}, house ${i}: both choices give dp[${i}] = ${dp[i]}`,
          views: views(p, i, { nums: { [i]: 'read' }, dp: { [i - 1]: 'read', [i - 2]: 'read', [i]: 'cur' }, hot: ['i', 'skip', 'take'] }),
          html,
        });
      }

      res[p] = dp[H];
      kept[p] = { [H]: 'path' };
      r.step({
        lines: [19, callLine], views: views(p, null, { hot: [name] }),
        html: `<p>${H - Lo >= 2 ? L(`<code>i</code> would now be ${H + 1}, past <code>hi = ${H}</code>, so the loop ends.`, `<code>range(lo + 2, hi + 1)</code> stops after <code>hi = ${H}</code>, so the loop ends.`) : `This street has only 2 houses, so the loop, which starts at <code>i = lo + 2 = ${Lo + 2}</code>, has nothing to do.`} Line ${L(19, 20)} returns <code>dp[${H}]</code>, the cell that covers the whole range, and line ${L(callLine, callLine + 1)} stores it.</p>`
          + `<div class="calc">${name} = dp[${H}] = <b>${dp[H]}</b></div>`
          + `<p>The purple cell is this pass's result, kept for the final comparison.${p === 0 ? ` It is the best plan that does not use house ${n - 1}.` : ' It is the best plan that does not use house 0.'}</p>`,
      });
    };

    pass(0);
    pass(1);

    const best = Math.max(res[0], res[1]);
    const w0 = res[0] >= res[1], w1 = res[1] >= res[0];
    const cell0 = n - 2, cell1 = n - 1;              /* result cell of each pass (lo == hi passes use the same indices) */
    lo = '–'; hi = '–';
    r.step({
      phase: 2, lines: [6], done: true, answer: { label: 'Most money', text: best },
      views: views(null, null, { dp0: w0 ? { [cell0]: 'match' } : {}, dp1: w1 ? { [cell1]: 'match' } : {}, hot: [N0, N1] }),
      html: `<p>Line ${L(6, 7)} compares the two results and returns the larger one.</p>`
        + `<div class="calc">max(${N0}, ${N1}) = max(${res[0]}, ${res[1]}) = <b>${best}</b></div>`
        + `<p><span class="eq">The most money is ${best}.</span> This is correct because no allowed plan takes both house 0 and house ${n - 1}, so every plan was covered by pass 1 or by pass 2, and each pass found the best plan of its group${res[0] === res[1] ? '. Here both passes reach the same total' : ''}.</p>`,
    });
    return r.finish();
  }

  const insight = fn => `<span class="k">first and last are neighbours → no plan uses both</span>
answer = max( ${fn}(0 .. n-2), ${fn}(1 .. n-1) )
<span class="k">inside ${fn}, dp[i] = most money using houses lo..i</span>
dp[i] = max(dp[i-1], dp[i-2] + nums[i])   <span class="k">leave house i, or take it</span>`;

  AlgoLab.register({
    id: 'house-robber-ii',
    category: '1-D DP',
    title: 'House Robber II',
    subtitle: 'Houses in a circle: solve the street twice',
    goal: 'Pick houses standing in a circle to collect the most money, never picking two houses that stand next to each other.',
    complexity: 'O(n) time · O(n) space',
    idea: 'Same rule as House Robber, no two neighbouring houses, but now the street is a circle, so the first and last house are neighbours too. The straight-street table cannot remember whether house 0 was taken when it reaches the last house. The trick: no plan can use both the first and the last house, so solve two straight streets, one without the last house and one without the first, and take the better answer.',
    insight: both(insight('robLine'), insight('rob_line')),
    code: {
      lang: 'Java',
      lines: [
        'static int rob(int[] nums) {',
        '    int n = nums.length;',
        '    if (n == 1) return nums[0];',
        '    int withoutLast = robLine(nums, 0, n - 2);',
        '    int withoutFirst = robLine(nums, 1, n - 1);',
        '    return Math.max(withoutLast, withoutFirst);',
        '}',
        '',
        'static int robLine(int[] nums, int lo, int hi) {',
        '    if (lo == hi) return nums[lo];',
        '    int[] dp = new int[nums.length];',
        '    dp[lo] = nums[lo];',
        '    dp[lo + 1] = Math.max(nums[lo], nums[lo + 1]);',
        '    for (int i = lo + 2; i <= hi; i++) {',
        '        int skip = dp[i - 1];',
        '        int take = dp[i - 2] + nums[i];',
        '        dp[i] = Math.max(skip, take);',
        '    }',
        '    return dp[hi];',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (0 to 99, up to 9 houses)', type: 'ints', max: 9, min: 1, lo: 0, hi: 99, value: [2, 7, 9, 3, 1] },
    ],
    presets: [
      { label: 'five houses', values: { nums: [2, 7, 9, 3, 1] } },
      { label: 'first and last clash', values: { nums: [9, 1, 1, 9] } },
      { label: 'three houses', values: { nums: [1, 2, 3] } },
      { label: 'one house', values: { nums: [5] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the dp cell being written' },
      { tone: 'read', label: 'looked at: the house being decided and the two earlier dp cells' },
      { tone: 'match', label: 'accepted: the answer, the better of the two pass results' },
      { tone: 'path', label: 'remembered for later: the result of a finished pass' },
      { tone: 'dim', label: 'not in play: the house this pass leaves out' },
      { label: 'shaded band = houses the current pass may use · ? = not computed yet' },
    ],
    answerHint: 'Not computed yet',
    openAt: 5,
    build,
  });
})();
