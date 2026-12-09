/* Min Cost Climbing Stairs: dp[i] = cheapest total paid to arrive on step i. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ cost }, L) {
    const c = cost.slice(), n = c.length;
    if (n < 2) throw new Error('The staircase needs at least 2 steps.');
    const r = recorder(['Start values', 'Fill the table']);
    const dp = Array(n + 1).fill('?');              /* '?' = not computed yet */
    const costRow = [...c, 'top'];                  /* a last cell for the top, so both rows line up */
    let viaOne = '–', viaTwo = '–';
    const one = L('viaOne', 'via_one'), two = L('viaTwo', 'via_two');   /* the two totals, as each language names them */

    const views = (i, o = {}) => [
      { type: 'array', label: 'cost (price to pay when you step off that step)', items: costRow, marks: o.cost || {} },
      { type: 'array', label: 'dp (dp[i] = cheapest total paid to arrive on step i)', items: dp, marks: o.dp || {},
        pointers: { i: i ?? null } },
      { type: 'vars', items: { i: i ?? '–', [one]: viaOne, [two]: viaTwo }, hot: o.hot || [] },
    ];

    r.step({
      phase: 0, lines: [1, 2], views: views(null),
      html: `<p><b>Goal:</b> climb past the last step of a staircase with prices [${c.join(', ')}] while paying as little as possible. You may start on step 0 or step 1, and each time you leave a step you pay its price and move up 1 or 2 steps.</p>`
        + `<p><b>The plan:</b> for every step, work out the cheapest total needed to arrive there and keep it in a table, so each new total only compares the two steps just below it.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(null),
      html: `<p><b>Reading the picture:</b> the row <code>cost</code> shows the price of each step, with positions (indices) counted from 0, and its last cell marks the <b>top</b>, the floor above step ${n - 1}, which has no price. The row <code>dp</code> is the table: <code>dp[i]</code> will hold the cheapest total paid to arrive on step <code>i</code>, and a <b>?</b> means "not computed yet" (${L('Java', 'the list')} really stores 0 there until we write). The pointer and chip <code>i</code> show the cell being filled. The chips <code>${one}</code> and <code>${two}</code> will show the two totals being compared.</p>`,
    });

    r.step({
      lines: [2, 3], views: views(null),
      html: `<p><code>${L('cost.length', 'len(cost)')}</code> is the number of steps, so <code>n = ${n}</code>. Line 3 makes the table: ${L(`<code>new int[n + 1]</code> is a row of ${n} + 1 = ${n + 1} whole numbers`, `<code>[0] * (n + 1)</code> is a list of ${n} + 1 = ${n + 1} zeros`)}, one for each step and one more for the top, which is position ${n}.</p>`
        + `<p>Solving small cases first and reusing their answers from a table is called <b>dynamic programming</b>, or DP. That is why the table is named <code>dp</code>.</p>`,
    });

    dp[0] = 0; dp[1] = 0;
    r.step({
      lines: [4, 5], views: views(null, { dp: { 0: 'cur', 1: 'cur' } }),
      html: `<p>A <b>base case</b> is an answer we know without any calculation. You are allowed to start on step 0 or on step 1 for free, and a price is paid only when you <b>leave</b> a step. So arriving on either of them costs nothing.</p>`
        + `<div class="calc">dp[0] = <b>0</b>   dp[1] = <b>0</b></div>`,
    });

    const seen = {};
    for (let i = 2; i <= n; i++) {
      viaOne = dp[i - 1] + c[i - 1];
      viaTwo = dp[i - 2] + c[i - 2];
      dp[i] = Math.min(viaOne, viaTwo);
      const kind = viaOne < viaTwo ? 'one' : viaTwo < viaOne ? 'two' : 'tie';
      seen[kind] = (seen[kind] || 0) + 1;
      const where = i === n ? 'the top' : `step ${i}`;
      const calc = `<div class="calc">${one} = dp[${i - 1}] + cost[${i - 1}] = ${dp[i - 1]} + ${c[i - 1]} = <b>${viaOne}</b></div>`
        + `<div class="calc">${two} = dp[${i - 2}] + cost[${i - 2}] = ${dp[i - 2]} + ${c[i - 2]} = <b>${viaTwo}</b></div>`
        + `<div class="calc">dp[${i}] = min(${viaOne}, ${viaTwo}) = <b>${dp[i]}</b></div>`;
      const verdict = kind === 'one' ? `Coming from step ${i - 1} is cheaper, so <code>dp[${i}]</code> is ${dp[i]}.`
        : kind === 'two' ? `Coming from step ${i - 2} is cheaper, so <code>dp[${i}]</code> is ${dp[i]}.`
          : `Both ways cost the same, ${dp[i]}, so it does not matter which one is used.`;
      let html;
      if (i === 2) {
        html = `<p>The loop starts at <code>i = 2</code>, the first cell without a value. What is the cheapest way to arrive on ${where}?</p>`
          + `<p>Think about the <b>last move</b>. It is either a 1-step up from step 1 or a 2-step up from step 0. To leave a step you must first arrive on it as cheaply as possible, which the table already knows, and then pay that step's price. So each choice costs "cheapest arrival there" plus "price of that step", and we keep the smaller of the two. <code>${L('Math.min(a, b)', 'min(a, b)')}</code> gives the smaller of two numbers.</p>`
          + calc
          + `<p>${verdict} A rule like this, which builds a new answer from earlier answers, is called a <b>recurrence</b>. Amber cells are read, the blue cell is written.</p>`;
      } else {
        html = `<p><code>i</code> is now ${i}${i === n ? `, one past the last step: this cell is the top` : ''}. The last move onto ${where} comes from step ${i - 1} (arrive for ${dp[i - 1]}, then pay ${c[i - 1]}) or from step ${i - 2} (arrive for ${dp[i - 2]}, then pay ${c[i - 2]}).</p>`
          + calc + `<p>${verdict}</p>`
          + (i === 3 ? `<p>Notice that <code>dp[2]</code> was read from the table, not worked out again. That reuse is what makes this fast.</p>` : '');
      }
      r.step({
        phase: 1, lines: [6, 7, 8, 9], routine: i >= 4 && i < n && seen[kind] > 2,
        recap: `dp[${i}] = min(${dp[i - 1]} + ${c[i - 1]}, ${dp[i - 2]} + ${c[i - 2]}) = ${dp[i]}`,
        views: views(i, { cost: { [i - 1]: 'read', [i - 2]: 'read' }, dp: { [i - 1]: 'read', [i - 2]: 'read', [i]: 'cur' }, hot: ['i', one, two] }),
        html,
      });
    }

    r.step({
      lines: [6, 11], views: views(null, { cost: { [n]: 'match' }, dp: { [n]: 'match' } }), done: true,
      answer: { label: 'Cheapest climb', text: dp[n] },
      html: `<p>${L(`<code>i</code> would now be ${n + 1}, which is no longer <code>&lt;= n</code>, so the loop ends and line 11`, `<code>range(2, n + 1)</code> stops after ${n}, so there is no next <code>i</code>. The loop ends and line 10`)} returns <code>dp[${n}]</code>, the cell for the top.</p>`
        + `<p><span class="eq">The cheapest climb costs ${dp[n]}.</span> This is correct because any climb must reach the top from one of the two steps below it, and for each of those the table already held the cheapest possible total, so the smaller of the two choices cannot be beaten.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'min-cost-climbing-stairs',
    category: '1-D DP',
    title: 'Min Cost Climbing Stairs',
    subtitle: 'Cheapest arrival = the cheaper of the two steps below',
    goal: 'Find the smallest total price to climb past the top of a staircase where leaving each step has a price and each move goes up 1 or 2 steps.',
    complexity: 'O(n) time · O(n) space',
    idea: 'Every step has a price that you pay when you leave it, and you may go up 1 or 2 steps at a time, starting on step 0 or step 1. What is the cheapest way to get past the last step? Trying every possible route takes far too long, because the number of routes roughly doubles every two steps. The trick: the cheapest way to arrive on a step must come through one of the two steps below it, so one comparison per step is enough.',
    insight: `<span class="k">dp[i] = cheapest total paid to arrive on step i (the top is i = n)</span>
dp[0] = 0, dp[1] = 0    <span class="k">base cases: starting there is free</span>
dp[i] = min(dp[i-1] + cost[i-1], dp[i-2] + cost[i-2])
<span class="k">arrive below as cheaply as possible, pay that step, move up</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int minCostClimbingStairs(int[] cost) {',
        '    int n = cost.length;',
        '    int[] dp = new int[n + 1];',
        '    dp[0] = 0;',
        '    dp[1] = 0;',
        '    for (int i = 2; i <= n; i++) {',
        '        int viaOne = dp[i - 1] + cost[i - 1];',
        '        int viaTwo = dp[i - 2] + cost[i - 2];',
        '        dp[i] = Math.min(viaOne, viaTwo);',
        '    }',
        '    return dp[n];',
        '}',
      ],
    },
    inputs: [
      { id: 'cost', label: 'cost (0 to 100, 2 to 10 steps)', type: 'ints', max: 10, min: 2, lo: 0, hi: 100, value: [10, 15, 20] },
    ],
    presets: [
      { label: 'three steps', values: { cost: [10, 15, 20] } },
      { label: 'dodge the 100s', values: { cost: [1, 100, 1, 1, 1, 100, 1, 1, 100, 1] } },
      { label: 'all equal (ties)', values: { cost: [5, 5, 5, 5] } },
      { label: 'two free steps', values: { cost: [0, 0] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the dp cell being written' },
      { tone: 'read', label: 'looked at: the two steps below, their dp value and their price' },
      { tone: 'match', label: 'accepted: the answer, the cheapest total to the top' },
      { label: '? = not computed yet' },
    ],
    answerHint: 'Not computed yet',
    openAt: 4,
    build,
  });
})();
