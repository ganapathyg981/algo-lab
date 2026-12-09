/* Climbing Stairs: dp[i] = number of ways to reach step i = dp[i-1] + dp[i-2]. */
(function () {
  const { recorder } = AlgoLab;

  function build({ n }, L) {
    const r = recorder(['Start values', 'Fill the table']);
    const dp = Array(n + 1).fill('?');              /* '?' = not computed yet */

    /* One helper draws every step, so the layout never jumps. */
    const views = (i, marks = {}, hot = []) => [
      { type: 'array', label: 'dp (dp[i] = number of different ways to reach step i)', items: dp, marks,
        pointers: { i: i ?? null } },
      { type: 'vars', items: { n, i: i ?? '–' }, hot },
    ];

    r.step({
      phase: 0, lines: [1], views: views(null),
      html: `<p><b>Goal:</b> count the different orders of 1-step and 2-step moves that climb a staircase of <b>${n}</b> step${n === 1 ? '' : 's'} and land exactly on the top.</p>`
        + `<p><b>The plan:</b> count the ways to reach every lower step first and keep each count in a table, so every new count is one small addition of counts already written.</p>`,
    });
    r.step({
      lines: [1], views: views(null),
      html: `<p><b>Reading the picture:</b> the row <code>dp</code> is the table, with one cell per step: cell 0 is the floor and cell ${n} is the top. <code>dp[i]</code> will hold the number of different ways to reach step <code>i</code>. A <b>?</b> means "not computed yet" (${L('Java really stores 0 there until we write', 'the Python list really holds 0 there until we write')}). The pointer and chip <code>i</code> show which cell the loop is filling, and the chip <code>n</code> is the step we want.</p>`,
    });

    if (n <= 1) {
      r.step({
        lines: [2], views: views(null), done: true, answer: { label: 'Ways to climb', text: 1 },
        html: `<p><code>n</code> is ${n}, so the check <code>n &lt;= 1</code> is true and the ${L('method', 'function')} answers at once, before making any table. The table in the picture stays unused.</p>`
          + `<p><span class="eq">There is 1 way.</span> With a single step the only possible order of moves is one 1-step, so the answer 1 is correct.</p>`,
      });
      return r.finish();
    }

    r.step({
      lines: [2, 3], views: views(null),
      html: `<p><code>n</code> is ${n}, which is larger than 1, so the early <code>return</code> on line ${L(2, 3)} is skipped.</p>`
        + `<p>Line ${L(3, 4)} makes the table: ${L(`<code>new int[n + 1]</code> is a row of ${n} + 1 = ${n + 1} whole numbers.`, `<code>[0] * (n + 1)</code> is a list of ${n} + 1 = ${n + 1} zeros.`)} One extra cell is needed because the cells are numbered 0 to ${n}, floor included.</p>`
        + `<p>Solving the small cases first and reusing their answers from a table is called <b>dynamic programming</b>, or DP. That is why the table is named <code>dp</code>.</p>`,
    });

    dp[0] = 1;
    r.step({
      lines: [4], views: views(null, { 0: 'cur' }),
      html: `<p>A <b>base case</b> is an answer so small that we know it without any calculation. Every other cell is built from the base cases.</p>`
        + `<p>First base case: you already stand on the floor, step 0. There is exactly one way to be there: make no move at all.</p><div class="calc">dp[0] = <b>1</b></div>`,
    });
    dp[1] = 1;
    r.step({
      lines: [5], views: views(null, { 1: 'cur' }),
      html: `<p>Second base case: step 1 can only be reached by one 1-step from the floor. A 2-step would jump over it.</p><div class="calc">dp[1] = <b>1</b></div>`,
    });

    for (let i = 2; i <= n; i++) {
      const a = dp[i - 1], b = dp[i - 2];
      dp[i] = a + b;
      const calc = `dp[${i}] = dp[${i - 1}] + dp[${i - 2}] = ${a} + ${b} = <b>${dp[i]}</b>`;
      let html;
      if (i === 2) {
        html = `<p>The loop starts at <code>i = 2</code>, the first cell without a value. How many ways lead to step 2?</p>`
          + `<p>Think about the <b>last move</b>. It is either a 1-step, which must start on step 1, or a 2-step, which must start on step 0. Every way to reach step 1 becomes a way to reach step 2 by adding a 1-step, and every way to reach step 0 becomes one by adding a 2-step. The two groups end with different moves, so nothing is counted twice, and there is no third kind of last move, so nothing is missed.</p>`
          + `<div class="calc">${calc}</div>`
          + `<p>A rule like this, which builds a new answer from earlier answers, is called a <b>recurrence</b>. The amber cells are the ones it reads, the blue cell is the one it writes.</p>`;
      } else if (i === 3) {
        html = `<p>${L('<code>i++</code> adds 1 to <code>i</code>, so <code>i</code> is now 3.', '<code>range(2, n + 1)</code> hands the loop its next number, so <code>i</code> is now 3.')} The same rule works again: the last move onto step 3 comes from step 2 or from step 1.</p>`
          + `<div class="calc">${calc}</div>`
          + `<p>Notice that <code>dp[2]</code> is not worked out again. It is simply read from the table. That reuse is what makes this fast.</p>`;
      } else if (i === n) {
        html = `<p><code>i</code> is now ${i}, the top step, and every cell before it is filled. The last move onto step ${i} comes from step ${i - 1} (${a} ways) or from step ${i - 2} (${b} ways).</p>`
          + `<div class="calc">${calc}</div>`;
      } else {
        html = `<p><code>i</code> is now ${i}. The last move onto step ${i} comes from step ${i - 1} (${a} ways) or from step ${i - 2} (${b} ways).</p>`
          + `<div class="calc">${calc}</div>`;
      }
      r.step({
        phase: 1, lines: [6, 7], routine: i >= 4 && i < n, recap: `dp[${i}] = dp[${i - 1}] + dp[${i - 2}] = ${a} + ${b} = ${dp[i]}`,
        views: views(i, { [i - 1]: 'read', [i - 2]: 'read', [i]: 'cur' }, ['i']),
        html,
      });
    }

    r.step({
      lines: [6, 9], views: views(null, { [n]: 'match' }), done: true, answer: { label: 'Ways to climb', text: dp[n] },
      html: `<p>${L(`<code>i</code> would now be ${n + 1}, which is no longer <code>&lt;= n</code>, so the loop ends`, `<code>range(2, n + 1)</code> stops after ${n}, so the loop ends`)} and line 9 returns <code>dp[${n}]</code>.</p>`
        + `<p><span class="eq">There are ${dp[n]} ways to climb ${n} steps.</span> This is correct because every way to the top ends with a 1-step or a 2-step, and the table counted each of those two groups exactly once, all the way up from the floor.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'climbing-stairs',
    category: '1-D DP',
    title: 'Climbing Stairs',
    subtitle: 'Ways to a step = ways to the two steps below it',
    goal: 'Count the different ways to climb a staircase when each move goes up 1 step or 2 steps.',
    complexity: 'O(n) time · O(n) space',
    idea: 'You climb <code>n</code> steps, 1 or 2 at a time. In how many different orders can you do it? Listing every order one by one takes far too long, because the count roughly doubles every two steps. The trick: the last move onto a step comes from one of the two steps below it, so the count for a step is the sum of the counts for those two, and each count is worked out only once.',
    insight: `<span class="k">dp[i] = number of ways to reach step i</span>
dp[0] = 1, dp[1] = 1          <span class="k">base cases, known without calculation</span>
dp[i] = dp[i-1] + dp[i-2]     <span class="k">last move was a 1-step or a 2-step</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int climbStairs(int n) {',
        '    if (n <= 1) return 1;',
        '    int[] dp = new int[n + 1];',
        '    dp[0] = 1;',
        '    dp[1] = 1;',
        '    for (int i = 2; i <= n; i++) {',
        '        dp[i] = dp[i - 1] + dp[i - 2];',
        '    }',
        '    return dp[n];',
        '}',
      ],
    },
    inputs: [
      { id: 'n', label: 'n = number of steps (1 to 12)', type: 'int', lo: 1, hi: 12, value: 6 },
    ],
    presets: [
      { label: '6 steps', values: { n: 6 } },
      { label: '10 steps', values: { n: 10 } },
      { label: '2 steps', values: { n: 2 } },
      { label: '1 step (no table)', values: { n: 1 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the cell being written' },
      { tone: 'read', label: 'looked at: the two earlier cells being added' },
      { tone: 'match', label: 'accepted: the answer, dp[n]' },
      { label: '? = not computed yet' },
    ],
    answerHint: 'Not counted yet',
    openAt: 5,
    build,
  });
})();
