/* House Robber: dp[i] = most money from houses 0..i = max(dp[i-1], dp[i-2] + nums[i]). */
(function () {
  const { recorder } = AlgoLab;

  function build({ nums }, L) {
    const a = nums.slice(), n = a.length;
    const r = recorder(['Start values', 'Fill the table']);
    const dp = Array(n).fill('?');                  /* '?' = not computed yet */
    let skip = '–', take = '–';
    const span = (x, y) => (x === y ? `house ${x} alone` : `houses ${x} to ${y}`);

    const views = (i, o = {}) => [
      { type: 'array', label: 'nums (money in each house)', items: a, marks: o.nums || {} },
      { type: 'array', label: 'dp (dp[i] = most money possible using only houses 0 to i)', items: dp, marks: o.dp || {},
        pointers: { i: i ?? null } },
      { type: 'vars', items: { i: i ?? '–', skip, take }, hot: o.hot || [] },
    ];

    r.step({
      phase: 0, lines: [1, 2], views: views(null),
      html: `<p><b>Goal:</b> the houses on a street hold [${a.join(', ')}]. Collect as much money as possible without ever taking from two houses that stand next to each other.</p>`
        + `<p><b>The plan:</b> for each house, work out the best total using only the houses up to it and keep it in a table, so each new house needs just one comparison: leave it, or take it.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(null),
      html: `<p><b>Reading the picture:</b> the row <code>nums</code> shows the money in each house, with positions (indices) counted from 0. The row <code>dp</code> is the table: <code>dp[i]</code> will hold the most money possible using only houses 0 to <code>i</code>, and a <b>?</b> means "not computed yet" (${L('Java really stores 0 there until we write', 'the Python list really holds 0 there until we write')}). The pointer and chip <code>i</code> show the house being decided. The chips <code>skip</code> and <code>take</code> will show the two totals being compared.</p>`,
    });

    if (n === 1) {
      r.step({
        lines: [2, 3], views: views(null, { nums: { 0: 'match' } }), done: true, answer: { label: 'Most money', text: a[0] },
        html: `<p><code>${L('nums.length', 'len(nums)')}</code> is the number of houses, so <code>n = 1</code> and the check <code>n == 1</code> is true. The ${L('method', 'function')} answers at once, before making any table.</p>`
          + `<p><span class="eq">The most money is ${a[0]}.</span> With a single house there is no neighbour to worry about, so taking it is the best that can be done.</p>`,
      });
      return r.finish();
    }

    r.step({
      lines: [2, 3, 4], views: views(null),
      html: `<p><code>${L('nums.length', 'len(nums)')}</code> is the number of houses, so <code>n = ${n}</code>. That is not 1, so the early <code>return</code> on line ${L(3, 4)} is skipped.</p>`
        + `<p>Line ${L(4, 5)} makes the table: ${L(`<code>new int[n]</code> is a row of ${n} whole numbers, one per house.`, `<code>[0] * n</code> is a list of ${n} zeros, one per house.`)} Solving small cases first and reusing their answers from a table is called <b>dynamic programming</b>, or DP. That is why the table is named <code>dp</code>.</p>`,
    });

    dp[0] = a[0];
    r.step({
      lines: [5], views: views(null, { nums: { 0: 'read' }, dp: { 0: 'cur' } }),
      html: `<p>A <b>base case</b> is an answer we know without any calculation. First base case: if house 0 were the only house, the best is to take it.</p>`
        + `<div class="calc">dp[0] = nums[0] = <b>${a[0]}</b></div>`,
    });
    dp[1] = Math.max(a[0], a[1]);
    r.step({
      lines: [6], views: views(null, { nums: { 0: 'read', 1: 'read' }, dp: { 1: 'cur' } }),
      html: `<p>Second base case: with only houses 0 and 1, they are neighbours, so just one of them can be taken. Take the richer one. <code>${L('Math.max(a, b)', 'max(a, b)')}</code> gives the larger of two numbers.</p>`
        + `<div class="calc">dp[1] = max(nums[0], nums[1]) = max(${a[0]}, ${a[1]}) = <b>${dp[1]}</b></div>`,
    });

    const seen = {};
    let first = true;
    for (let i = 2; i < n; i++) {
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
      if (first) {
        html = `<p>The loop starts at <code>i = 2</code>, the first cell without a value. What is the most money possible using houses 0 to 2?</p>`
          + `<p>There are only two choices for house 2. <b>Leave it</b>: then the best is whatever houses 0 to 1 can give, which is <code>dp[1]</code>. <b>Take it</b>: then house 1 is forbidden, so add house 2's money to the best of house 0 alone, which is <code>dp[0]</code>. Every plan does one or the other, so the larger of the two is the best possible.</p>`
          + calc
          + `<p>${verdict} A rule like this, which builds a new answer from earlier answers, is called a <b>recurrence</b>. Amber cells are read, the blue cell is written.</p>`;
      } else {
        html = `<p><code>i</code> is now ${i}${i === n - 1 ? ', the last house' : ''}. Leave house ${i} and keep the best of houses 0 to ${i - 1}, or take its ${a[i]} and add the best of ${span(0, i - 2)}, since house ${i - 1} is then forbidden.</p>`
          + calc + `<p>${verdict}</p>`
          + (i === 3 ? `<p>Notice that the earlier cells were read from the table, not worked out again. That reuse is what makes this fast.</p>` : '');
      }
      first = false;
      r.step({
        phase: 1, lines: [7, 8, 9, 10], routine: i >= 4 && i < n - 1 && seen[kind] > 2,
        recap: kind === 'take' ? `house ${i} taken: dp[${i}] = ${dp[i - 2]} + ${a[i]} = ${dp[i]}`
          : kind === 'skip' ? `house ${i} left out: dp[${i}] stays ${dp[i]}`
            : `house ${i}: both choices give dp[${i}] = ${dp[i]}`,
        views: views(i, { nums: { [i]: 'read' }, dp: { [i - 1]: 'read', [i - 2]: 'read', [i]: 'cur' }, hot: ['i', 'skip', 'take'] }),
        html,
      });
    }

    r.step({
      lines: n > 2 ? [7, 12] : [12], views: views(null, { dp: { [n - 1]: 'match' } }), done: true,
      answer: { label: 'Most money', text: dp[n - 1] },
      html: (n > 2
        ? `<p>${L(`<code>i</code> would now be ${n}, which is no longer <code>&lt; n</code>, so the loop ends.`, `<code>range(2, n)</code> stops after ${n - 1}, so the loop ends.`)}`
        : `<p>There are only 2 houses, so the loop, which starts at <code>i = 2</code>, has nothing to do.`)
        + ` Line 12 returns <code>dp[${n - 1}]</code>, the cell that covers all the houses.</p>`
        + `<p><span class="eq">The most money is ${dp[n - 1]}.</span> This is correct because at every house the table kept the better of the only two choices, leave it or take it, and each choice was built on a total that was already the best possible.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'house-robber',
    category: '1-D DP',
    title: 'House Robber',
    subtitle: 'At each house: leave it, or take it and skip its neighbour',
    goal: 'Pick houses along a street to collect the most money, never picking two houses that stand next to each other.',
    complexity: 'O(n) time · O(n) space',
    idea: 'Each house holds some money, and taking from two neighbouring houses is not allowed. What is the most you can collect? Trying every allowed set of houses takes far too long, because the number of sets roughly doubles every two houses. The trick: for the newest house there are only two choices, leave it or take it, and both can be priced from totals already in the table.',
    insight: `<span class="k">dp[i] = most money possible using only houses 0..i</span>
dp[0] = nums[0], dp[1] = max(nums[0], nums[1])   <span class="k">base cases</span>
dp[i] = max(dp[i-1], dp[i-2] + nums[i])
<span class="k">leave house i, or take it and build on the houses before its neighbour</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int rob(int[] nums) {',
        '    int n = nums.length;',
        '    if (n == 1) return nums[0];',
        '    int[] dp = new int[n];',
        '    dp[0] = nums[0];',
        '    dp[1] = Math.max(nums[0], nums[1]);',
        '    for (int i = 2; i < n; i++) {',
        '        int skip = dp[i - 1];',
        '        int take = dp[i - 2] + nums[i];',
        '        dp[i] = Math.max(skip, take);',
        '    }',
        '    return dp[n - 1];',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (0 to 99, up to 10 houses)', type: 'ints', max: 10, min: 1, lo: 0, hi: 99, value: [2, 7, 9, 3, 1] },
    ],
    presets: [
      { label: 'five houses', values: { nums: [2, 7, 9, 3, 1] } },
      { label: 'skip two in a row', values: { nums: [2, 1, 1, 2] } },
      { label: 'longer street', values: { nums: [6, 3, 10, 8, 2, 10, 3, 5, 10, 5] } },
      { label: 'one house', values: { nums: [5] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the dp cell being written' },
      { tone: 'read', label: 'looked at: the house being decided and the two earlier dp cells' },
      { tone: 'match', label: 'accepted: the answer, the best total' },
      { label: '? = not computed yet' },
    ],
    answerHint: 'Not computed yet',
    openAt: 5,
    build,
  });
})();
