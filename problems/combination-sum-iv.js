/* Combination Sum IV: count the ordered ways to reach every total from 0 up to the target. */
(function () {
  const { recorder } = AlgoLab;

  function build({ nums, target }, L) {
    const a = nums.slice();
    if (new Set(a).size !== a.length) throw new Error('The numbers must all be different.');
    const dp = Array(target + 1).fill(0);
    const ways = Array.from({ length: target + 1 }, () => []);   /* the actual sequences, to show small cells in full */
    const r = recorder(['Set up', 'Fill the table', 'Answer']);
    const seen = {}, fitted = {};
    let created = false, saidRule = false, saidEach = false, saidOrder = false;
    const seq = w => '(' + w.join(', ') + ')';
    const plural = (k, one, many) => `${k} ${k === 1 ? one : many}`;

    const views = (o = {}) => {
      const marks = {};
      if (o.i != null) for (let k = 0; k < o.i; k++) marks[k] = 'done';
      Object.assign(marks, o.marks);
      return [
        { type: 'array', label: 'nums (each may be used any number of times)', items: a, showIndex: false,
          marks: o.c != null ? { [o.c]: 'cur' } : {}, pointers: { num: o.c ?? null } },
        { type: 'array', label: 'dp (index = a total, value = number of ordered ways to reach it)', items: created ? dp : [],
          emptyText: '(not created yet)', marks, pointers: { i: o.i ?? null, 'i - num': o.from ?? null } },
        { type: 'vars', items: { target, i: o.i ?? '–', num: o.c != null ? a[o.c] : '–', 'dp[i]': o.i != null ? dp[o.i] : '–' }, hot: o.hot || [] },
      ];
    };

    r.step({
      phase: 0, lines: [1], views: views(),
      html: `<p><b>Goal:</b> count the ways to write numbers from [${a.join(', ')}] in a row so that they add up to <b>${target}</b>. A number may be repeated, and the order matters: (1, 2) and (2, 1) count as two different ways.</p>`
        + `<p><b>The plan:</b> count the ways for the small totals 0, 1, 2, ... first and store them in a table, then get each bigger total by adding up counts already stored.</p>`,
    });
    r.step({
      lines: [1], views: views(),
      html: `<p><b>Reading the picture:</b> the row <code>nums</code> shows the numbers allowed, and the pointer <code>num</code> will mark the one being tried. The row <code>dp</code> will appear below it: one cell per total from 0 to ${target}, where cell <code>i</code> holds how many ordered ways add up to <code>i</code>. Pointer <code>i</code> marks the cell being filled and <code>i - num</code> the earlier cell it reads. The chips show <code>target</code>, <code>i</code>, <code>num</code> and the current value of <code>dp[i]</code>.</p>`,
    });
    created = true; dp[0] = 1; ways[0] = [[]];
    r.step({
      lines: [2, 3], views: views({ marks: { 0: 'cur' } }),
      html: `<p>Create the table <code>dp</code> with ${target + 1} cells, one for each total 0 to ${target}. <b><code>dp[i]</code> means: the number of different ordered ways to add up to exactly <code>i</code>.</b> Solving a problem by storing answers to smaller versions of it in a table is called dynamic programming (DP). ${L('A new <code>int</code> array in Java starts full of zeros.', '<code>[0] * (target + 1)</code> makes a list full of zeros.')}</p>`
        + `<p>Total 0 can be reached in exactly one way: write nothing at all. A cell we can fill without any calculation is called a <b>base case</b>, and all other cells build on it.</p><div class="calc">dp[0] = <b>1</b>  (base case: the empty row)</div>`,
    });

    for (let i = 1; i <= target; i++) {
      let keep = a.length - 1;
      for (let c = 0; c < a.length; c++) if (a[c] <= i && dp[i - a[c]] > 0) { keep = c; break; }
      for (let c = 0; c < a.length; c++) {
        const num = a[c], lastNum = c === a.length - 1;
        const head = c === 0
          ? `<p><b>Total ${i}.</b> Fill <code>dp[${i}]</code>, the number of ways to reach ${i}, by trying each number as the last one in the row. It starts at 0.${saidEach ? '' : ` The line <code>${L('for (int num : nums)', 'for num in nums')}</code> takes the numbers one at a time, in the order given.`}</p>` : '';
        if (c === 0) saidEach = true;
        let kind, html, marks = { [i]: 'cur' }, from = null, lines, recap, changed = false;
        if (num > i) {
          kind = 'nofit'; lines = [5, 6];
          recap = 'a number larger than the total was skipped';
          html = `${head}<p>Total ${i}, number ${num}: ${num} is larger than ${i}, so no row that adds up to ${i} can contain it. Skip it.</p>`
            + `<div class="calc">num &lt;= i ?  ${num} &lt;= ${i} is <span class="no">${L('false', 'False')}</span>, dp[${i}] stays <b>${dp[i]}</b></div>`;
        } else {
          from = i - num; lines = [5, 6, 7];
          const old = dp[i], add = dp[from];
          const rule = saidRule ? '' : `<p>Why this works: every row that adds up to ${i} has a last number. If that last number is ${num}, the part before it is a row adding up to ${i} - ${num} = ${from}, and the table already knows there are <code>dp[${from}]</code> of those. Rows with different last numbers are different rows, so the counts for each choice of last number are simply added. A rule like this, which fills a cell from cells filled earlier, is called a <b>recurrence</b>.</p>`;
          saidRule = true;
          if (add === 0) {
            kind = 'zero'; marks[from] = 'bad';
            recap = 'a number whose leftover total has 0 ways was tried, nothing added';
            html = `${head}<p>Total ${i}, number ${num}: with ${num} last, the part before it must add up to ${i} - ${num} = ${from}. But <code>dp[${from}]</code> is 0: <span class="no">${from} cannot be reached</span>, so no row for ${i} ends with ${num}.</p>${rule}`
              + `<div class="calc">dp[${i}] = dp[${i}] + dp[${from}] = ${old} + 0 = <b>${old}</b></div>`;
          } else {
            kind = old === 0 ? 'first' : 'add'; marks[from] = 'read'; changed = true;
            const fresh = ways[from].map(w => [...w, num]);
            ways[i].push(...fresh);
            dp[i] = old + add;
            recap = `dp[${i}] = ${dp[i]} after adding dp[${from}] = ${add} (last number ${num})`;
            const list = add <= 3 ? ` New: ${fresh.map(seq).join(', ')}.` : '';
            let order = '';
            if (!saidOrder && old > 0) {
              saidOrder = true;
              order = `<p>This is where order gets counted: rows ending in ${num} are added on top of rows ending in an earlier number, even when they use the same numbers in a different order.</p>`;
            }
            html = `${head}<p>Total ${i}, number ${num}: with ${num} last, the part before it adds up to ${i} - ${num} = ${from}, and <code>dp[${from}]</code> = ${add} says there ${add === 1 ? 'is 1 such row' : `are ${add} such rows`}. Putting ${num} at the end of each gives ${plural(add, 'row', 'rows')} for ${i}.${list}</p>${rule}`
              + `<div class="calc">dp[${i}] = dp[${i}] + dp[${from}] = ${old} + ${add} = <b>${dp[i]}</b></div>${order}`;
          }
        }
        if (lastNum) {
          html += dp[i] === 0
            ? `<p>All numbers tried: <code>dp[${i}]</code> is 0, so total ${i} cannot be reached.</p>`
            : `<p>All numbers tried: <code>dp[${i}]</code> = ${dp[i]} is final.${dp[i] <= 4 && dp[i] > 1 ? ` The ${dp[i]} rows: ${ways[i].map(seq).join(', ')}.` : ''}</p>`;
        }
        seen[kind] = (seen[kind] || 0) + 1;
        const firstFit = num <= i && !fitted[c];
        if (num <= i) fitted[c] = true;
        const routine = !(seen[kind] <= 2 || firstFit || c === keep || (i === target && (changed || lastNum)));
        r.step({
          phase: 1, lines, routine, recap, html,
          views: views({ i, c, from, marks, hot: changed ? ['dp[i]'] : [] }),
        });
      }
    }

    const ans = dp[target];
    const allDone = {};
    for (let k = 0; k <= target; k++) allDone[k] = 'done';
    r.step({
      phase: 2, lines: [11], done: true,
      views: views({ marks: { ...allDone, [target]: ans > 0 ? 'match' : 'bad' } }),
      answer: { label: 'Ordered ways', text: ans },
      html: (ans > 0
        ? `<p><span class="eq">dp[${target}] = ${ans}</span>: there ${ans === 1 ? 'is 1 ordered way' : `are ${ans} ordered ways`} to add up to ${target}.${ans <= 8 ? ` ${ans === 1 ? 'It is' : 'They are'}: ${ways[target].map(seq).join(', ')}.` : ''} Return ${ans}.</p>`
        : `<p><span class="no">dp[${target}] = 0</span>: no row of these numbers adds up to ${target}. Return 0.</p>`)
        + `<div class="calc">return dp[target] = dp[${target}] = <b>${ans}</b></div>`
        + (ans > 0
          ? `<p>This is correct because every row that adds up to ${target} is counted exactly once, under the number it ends with.</p>`
          : `<p>This is correct because a row adding up to ${target} would have to end with one of the numbers, and each was tried as the last one: none left a total that can be reached.</p>`),
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'combination-sum-iv',
    category: '1-D DP',
    title: 'Combination Sum IV',
    subtitle: 'Count ordered ways to reach a total',
    goal: 'Count how many different rows of the given numbers add up to a target, where the same numbers in a different order count again.',
    complexity: 'O(target × n) time · O(target) space',
    idea: 'Count the ordered ways to add up to a target using numbers you may repeat. Writing out every row one by one takes far too long, because the count grows very fast. The trick: every row ends with some last number, and what comes before it is a row for a smaller total, which has already been counted and stored.',
    insight: `<span class="k">dp[i] = number of ordered ways to add up to exactly i</span>
dp[0] = 1                          <span class="k">base case: the empty row</span>
dp[i] = sum over nums of dp[i - num]   <span class="k">num = the last number in the row</span>
<span class="k">different last number → different row, so order is counted</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int combinationSum4(int[] nums, int target) {',
        '    int[] dp = new int[target + 1];',
        '    dp[0] = 1;',
        '    for (int i = 1; i <= target; i++) {',
        '        for (int num : nums) {',
        '            if (num <= i) {',
        '                dp[i] += dp[i - num];',
        '            }',
        '        }',
        '    }',
        '    return dp[target];',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (different, 1 to 9, up to 4)', type: 'ints', max: 4, min: 1, lo: 1, hi: 9, value: [1, 2, 3] },
      { id: 'target', label: 'target (1 to 10)', type: 'int', lo: 1, hi: 10, value: 4 },
    ],
    presets: [
      { label: 'nums 1, 2, 3 → 4', values: { nums: [1, 2, 3], target: 4 } },
      { label: 'gaps: nums 2, 3 → 7', values: { nums: [2, 3], target: 7 } },
      { label: 'nums 1, 2 → 6', values: { nums: [1, 2], target: 6 } },
      { label: 'impossible', values: { nums: [9], target: 3 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the cell dp[i] being filled, and the number being tried' },
      { tone: 'read', label: 'looked at: dp[i - num], the ways to reach what comes before the last number' },
      { tone: 'match', label: 'accepted: the answer cell' },
      { tone: 'bad', label: 'rejected: a total that cannot be reached (0 ways)' },
      { tone: 'done', label: 'finished: totals already counted' },
    ],
    answerHint: 'Not known until dp[target] is filled',
    openAt: 3,
    build,
  });
})();
