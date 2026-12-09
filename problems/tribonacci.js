/* N-th Tribonacci Number: dp[i] = dp[i-1] + dp[i-2] + dp[i-3]. */
(function () {
  const { recorder } = AlgoLab;

  function build({ n }, L) {
    const r = recorder(['Start values', 'Fill the table']);
    const dp = Array(Math.max(n + 1, 3)).fill('?');   /* '?' = not computed yet; at least the three start cells are drawn */

    const views = (i, marks = {}, hot = []) => [
      { type: 'array', label: 'dp (dp[i] = the Tribonacci number at position i)', items: dp, marks,
        pointers: { i: i ?? null } },
      { type: 'vars', items: { n, i: i ?? '–' }, hot },
    ];

    r.step({
      phase: 0, lines: [1], views: views(null),
      html: `<p><b>Goal:</b> find the Tribonacci number at position <b>${n}</b>. The Tribonacci numbers are a list that starts 0, 1, 1, and after that every number is the sum of the three numbers just before it.</p>`
        + `<p><b>The plan:</b> write the list into a table from left to right, so the three numbers each new one needs are always already there.</p>`,
    });
    r.step({
      lines: [1], views: views(null),
      html: `<p><b>Reading the picture:</b> the row <code>dp</code> is the table, and <code>dp[i]</code> will hold the Tribonacci number at position <code>i</code>, with positions counted from 0. A <b>?</b> means "not computed yet" (${L('Java', 'the list')} really stores 0 there until we write). The pointer and chip <code>i</code> show which cell the loop is filling, and the chip <code>n</code> is the position we were asked for.</p>`,
    });

    if (n <= 2) {
      const ans = n === 0 ? 0 : 1;
      r.step({
        lines: n === 0 ? [2] : [2, 3], views: views(null), done: true, answer: { label: 'Tribonacci number', text: ans },
        html: (n === 0
          ? `<p><code>n</code> is 0, so the check <code>n == 0</code> on line 2 is ${L('true and the method', '<code>True</code> and the function')} answers at once.</p>`
          : `<p><code>n</code> is ${n}, so the check on line 2 is ${L('false', '<code>False</code>')}, but <code>n &lt;= 2</code> on ${L('line 3 is true and the method', 'line 4 is <code>True</code> and the function')} answers at once.</p>`)
          + `<p><span class="eq">The answer is ${ans}.</span> Positions 0, 1 and 2 are the three given start values 0, 1, 1, so nothing has to be added up and the table in the picture stays unused.</p>`,
      });
      return r.finish();
    }

    r.step({
      lines: [2, 3, 4], views: views(null),
      html: `<p><code>n</code> is ${n}. It is not 0 and it is larger than 2, so both early <code>return</code> lines are skipped.</p>`
        + `<p>${L(`Line 4 makes the table: <code>new int[n + 1]</code> is a row of ${n} + 1 = ${n + 1} whole numbers`, `Line 6 makes the table: <code>[0] * (n + 1)</code> is a list of ${n} + 1 = ${n + 1} zeros`)}, one for each position from 0 to ${n}.</p>`
        + `<p>Solving the small cases first and reusing their answers from a table is called <b>dynamic programming</b>, or DP. That is why the table is named <code>dp</code>.</p>`,
    });

    dp[0] = 0; dp[1] = 1; dp[2] = 1;
    r.step({
      lines: [5, 6, 7], views: views(null, { 0: 'cur', 1: 'cur', 2: 'cur' }),
      html: `<p>A <b>base case</b> is an answer we know without any calculation. Here the problem hands us three of them: the list starts 0, 1, 1. Every later cell is built from these.</p>`
        + `<div class="calc">dp[0] = <b>0</b>   dp[1] = <b>1</b>   dp[2] = <b>1</b></div>`,
    });

    for (let i = 3; i <= n; i++) {
      const a = dp[i - 1], b = dp[i - 2], c = dp[i - 3];
      dp[i] = a + b + c;
      const calc = `dp[${i}] = dp[${i - 1}] + dp[${i - 2}] + dp[${i - 3}] = ${a} + ${b} + ${c} = <b>${dp[i]}</b>`;
      let html;
      if (i === 3) {
        html = `<p>The loop starts at <code>i = 3</code>, the first cell without a value. The definition says: add the three numbers just before it. Those are the three amber cells, and the result goes into the blue cell.</p>`
          + `<div class="calc">${calc}</div>`
          + `<p>A rule that builds a new answer from earlier answers is called a <b>recurrence</b>. Here the recurrence is right simply because it is the definition of the list. Filling left to right guarantees the three cells it reads are ready.</p>`;
      } else if (i === 4) {
        html = `<p>${L('<code>i++</code> adds 1 to <code>i</code>', 'The <code>for</code> loop takes the next number from <code>range(3, n + 1)</code>')}, so <code>i</code> is now 4. The three cells just before it have moved one place to the right.</p>`
          + `<div class="calc">${calc}</div>`
          + `<p>Notice that <code>dp[3]</code> is not worked out again. It is read straight from the table. That reuse is what makes this fast.</p>`;
      } else {
        html = `<p><code>i</code> is now ${i}${i === n ? ', the position we were asked for' : ''}. Add the three cells just before it: positions ${i - 1}, ${i - 2} and ${i - 3}.</p>`
          + `<div class="calc">${calc}</div>`;
      }
      r.step({
        phase: 1, lines: [8, 9], routine: i >= 5 && i < n, recap: `dp[${i}] = ${a} + ${b} + ${c} = ${dp[i]}`,
        views: views(i, { [i - 1]: 'read', [i - 2]: 'read', [i - 3]: 'read', [i]: 'cur' }, ['i']),
        html,
      });
    }

    r.step({
      lines: [8, 11], views: views(null, { [n]: 'match' }), done: true, answer: { label: 'Tribonacci number', text: dp[n] },
      html: `<p>${L(`<code>i</code> would now be ${n + 1}, which is no longer <code>&lt;= n</code>, so the loop ends and line 11`, `<code>range(3, n + 1)</code> stops after ${n}, so there is no next <code>i</code>. The loop ends and line 12`)} returns <code>dp[${n}]</code>.</p>`
        + `<p><span class="eq">The Tribonacci number at position ${n} is ${dp[n]}.</span> This is correct because every cell was filled by the exact rule in the definition, the sum of the three cells before it, starting from the given 0, 1, 1.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'tribonacci',
    category: '1-D DP',
    title: 'N-th Tribonacci Number',
    subtitle: 'Each number is the sum of the three before it',
    goal: 'Find the number at a given position in the list 0, 1, 1, 2, 4, 7, 13, ... where each number is the sum of the three before it.',
    complexity: 'O(n) time · O(n) space',
    idea: 'The Tribonacci list starts 0, 1, 1 and every later number is the sum of the three numbers just before it. Following that rule straight in code, by asking for each of the three earlier numbers from scratch, repeats the same work over and over and the time triples with each position. The trick: write the numbers into a table from left to right, so each one is worked out once and then only read.',
    insight: `<span class="k">dp[i] = the Tribonacci number at position i</span>
dp[0] = 0, dp[1] = 1, dp[2] = 1         <span class="k">base cases, given</span>
dp[i] = dp[i-1] + dp[i-2] + dp[i-3]     <span class="k">the definition, read from the table</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int tribonacci(int n) {',
        '    if (n == 0) return 0;',
        '    if (n <= 2) return 1;',
        '    int[] dp = new int[n + 1];',
        '    dp[0] = 0;',
        '    dp[1] = 1;',
        '    dp[2] = 1;',
        '    for (int i = 3; i <= n; i++) {',
        '        dp[i] = dp[i - 1] + dp[i - 2] + dp[i - 3];',
        '    }',
        '    return dp[n];',
        '}',
      ],
    },
    inputs: [
      { id: 'n', label: 'n = position (0 to 12)', type: 'int', lo: 0, hi: 12, value: 8 },
    ],
    presets: [
      { label: 'n = 8', values: { n: 8 } },
      { label: 'n = 12', values: { n: 12 } },
      { label: 'n = 4', values: { n: 4 } },
      { label: 'n = 0 (no table)', values: { n: 0 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the cell being written' },
      { tone: 'read', label: 'looked at: the three earlier cells being added' },
      { tone: 'match', label: 'accepted: the answer, dp[n]' },
      { label: '? = not computed yet' },
    ],
    answerHint: 'Not computed yet',
    openAt: 4,
    build,
  });
})();
