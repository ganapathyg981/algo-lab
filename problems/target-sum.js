/* Target Sum: count the ways to put + or - before each number. Table: rows = numbers used, columns = sums. */
(function () {
  const { recorder } = AlgoLab;

  function build({ nums, target }, L) {
    const a = nums.slice(), n = a.length;
    const total = a.reduce((x, y) => x + y, 0);
    if (total > 6) throw new Error('Keep the sum of the numbers at 6 or less, so the table fits on the page.');
    const r = recorder(['Set up', 'Fill the table', 'Answer']);
    const W = 2 * total + 1;
    const dp = Array.from({ length: n + 1 }, () => Array(W).fill(null));
    const sums = Array.from({ length: W }, (_, c) => String(c - total));
    const rowLabels = ['0:\u00a0none'].concat(a.map((x, k) => `${k + 1}:\u00a0±${x}`));
    const col = s => s + total;
    const sg = v => (v < 0 ? `(${v})` : String(v));
    let showTotal = false;

    const views = (i, s, marks = {}, hot = []) => [
      { type: 'array', label: 'nums', items: a, pointers: { x: i != null && i >= 1 && i <= n ? i - 1 : null },
        marks: i != null && i >= 1 && i <= n ? { [i - 1]: 'cur' } : {} },
      { type: 'grid', label: 'dp: rows = how many numbers are used (and the newest one), columns = the sum reached, value = number of ways',
        cells: dp.map(row => row.map(v => (v == null ? '' : v))), marks, rowLabels, colLabels: sums },
      { type: 'vars', items: { target, total: showTotal ? total : '–', i: i ?? '–', x: i != null && i >= 1 ? a[i - 1] : '–', s: s ?? '–' }, hot },
    ];
    const expr = a.map(x => `±${x}`).join(' ');

    r.step({
      phase: 0, lines: [1], views: views(null, null),
      html: `<p><b>Goal:</b> put a + or a - in front of every number of [${a.join(', ')}] and add them up. In how many different ways can the result be exactly <b>${target}</b>?</p>`
        + `<p><b>The plan:</b> add the numbers one at a time, and for every sum that could be reached so far, keep a count of the ways to reach it.</p>`,
    });
    r.step({
      lines: [1], views: views(null, null),
      html: `<p><b>Reading the picture:</b> the row <code>nums</code> is the input, and pointer <code>x</code> will mark the number being added. In the table, each row stands for "the first so many numbers have been given a sign" and each column for one possible sum, from the lowest to the highest. A cell will hold the number of ways to reach that column's sum using exactly that row's numbers. The chips show <code>target</code>, <code>total</code> (all numbers added up), the row <code>i</code>, its number <code>x</code> and the sum <code>s</code> being filled.</p>`,
    });

    showTotal = true;
    if (Math.abs(target) > total) {
      r.step({
        phase: 2, lines: [2, 3, 4], views: views(null, null, {}, ['total']), done: true, answer: { label: 'Ways', text: 0 },
        html: `<p>First add up all the numbers. The line <code>${L('for (int x : nums)', 'for x in nums')}</code> means "for each number x in nums".</p><div class="calc">total = ${a.join(' + ')} = <b>${total}</b></div>`
          + `<p>With every sign set to + the sum is ${total}, and with every sign set to - it is ${-total}. No choice of signs can leave that range. <code>${L('Math.abs(target)', 'abs(target)')}</code> is the target without its sign, ${Math.abs(target)}, and it is larger than ${total}.</p>`
          + `<p><span class="no">${target} is out of reach, so there are 0 ways.</span> This is correct because every result of ${expr} lies between ${-total} and ${total}, and the table is not even needed.</p>`,
      });
      return r.finish();
    }
    r.step({
      lines: [2, 3, 4], views: views(null, null, {}, ['total']),
      html: `<p>First add up all the numbers. The line <code>${L('for (int x : nums)', 'for x in nums')}</code> means "for each number x in nums".</p><div class="calc">total = ${a.join(' + ')} = <b>${total}</b></div>`
        + `<p>With every sign set to + the sum is ${total}, with every sign set to - it is ${-total}. So every possible sum lies from ${-total} to ${total}, and those are the table's columns. The target ${target} is inside that range, so the code goes on.</p>`
        + `<p>${L('A Java array cannot have a negative position', 'In a Python list a negative position counts back from the end, which is not what is wanted here')}, so the code stores sum <code>s</code> at position <code>s + total</code>. The picture labels each column with the sum itself.</p>`,
    });

    for (let c = 0; c < W; c++) dp[0][c] = 0;
    dp[0][col(0)] = 1;
    r.step({
      lines: [5, 6, 7], views: views(0, null, { ['0,' + col(0)]: 'cur' }),
      html: `<p>Row 0 is the <b>base case</b>: a row filled directly, without looking at other cells, because nothing comes before it. With no numbers used yet, the sum is 0, and there is exactly one way to have that: write nothing. No other sum is possible, so the rest of row 0 is 0. ${L('Java fills a new <code>int</code> table with zeros by itself.', 'The code built the table already full of zeros.')}</p>`
        + `<div class="calc">dp[0][0] = <b>1</b></div>`,
    });

    /* Pacing: a kind of cell (0 ways, one source, two sources) is routine once shown in full twice, except the
       first cell of each row that gets a count above 0, and the target cell of the last row. */
    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    let saidOutside = false, firstCell = true;
    for (let i = 1; i <= n; i++) {
      const x = a[i - 1];
      let rowAlive = false;
      const used = a.slice(0, i).join(', ');
      const firstN = i === 1 ? 'the first number' : `the first ${i} numbers`;
      for (let s = -total; s <= total; s++) {
        const lo = s - x, hi = s + x;
        const loIn = lo >= -total, hiIn = hi <= total;
        const vLo = loIn ? dp[i - 1][col(lo)] : 0, vHi = hiIn ? dp[i - 1][col(hi)] : 0;
        const ways = vLo + vHi;
        dp[i][col(s)] = ways;
        const marks = {};
        if (loIn) marks[(i - 1) + ',' + col(lo)] = 'read';
        if (hiIn) marks[(i - 1) + ',' + col(hi)] = 'read';
        marks[i + ',' + col(s)] = 'cur';
        const outside = !loIn || !hiIn;
        const kind = ways === 0 ? 'zero' : (vLo > 0 && vHi > 0 ? 'two' : 'one');
        let routine = repeat(kind);
        if (ways > 0 && !rowAlive) { routine = false; rowAlive = true; }
        if (i === n && s === target) routine = false;
        if (outside && !saidOutside) routine = false;
        if (firstCell) routine = false;
        const part = (inside, to, v, word) => inside
          ? `${word}, so the numbers before it made ${s} ${word === 'added' ? '-' : '+'} ${x} = ${to}: <code>dp[${i - 1}][${to}]</code> = ${v} way${v === 1 ? '' : 's'}`
          : `${word}, so the numbers before it made ${s} ${word === 'added' ? '-' : '+'} ${x} = ${to}, which is outside the table: 0 ways`;
        let why = '';
        if (firstCell) {
          why = `<p>Now the rule for every other cell. Row ${i} asks: after giving a sign to ${firstN} (${used}), in how many ways is the sum ${s}? Look only at the last number, ${x}. It was either added or subtracted. If it was added, the sum before it was ${x} smaller. If it was subtracted, the sum before it was ${x} larger. Each way to reach one of those two earlier sums becomes one way to reach ${s}, and no way is counted twice because the last sign differs. So the cell is the two cells of the row above added together.</p>`;
        }
        let outNote = '';
        if (outside && !saidOutside) {
          saidOutside = true;
          outNote = `<p>A sum outside ${-total} to ${total} can never happen, so the <code>if</code> on that line skips it and nothing is added for it.</p>`;
        }
        const zeroNote = x === 0 && ways > 0 ? `<p>The number is 0, so +0 and -0 both leave the sum at ${s}. They are still two different ways to write it, so the count doubles.</p>` : '';
        r.step({
          phase: 1, lines: [8, 9, 10, 11, 12, 13, 14], views: views(i, s, marks, ['s']), routine,
          recap: ways === 0 ? 'a sum that no choice of signs reaches: 0 ways' : `dp[${i}][${s}] = ${ways}, from ${vLo} + ${vHi}`,
          html: why
            + `<p>Row ${i}, sum ${s}: in how many ways ${i === 1 ? 'does' : 'do'} ${firstN} (${used}) give ${s}? The last number, ${x}, was either ${part(loIn, lo, vLo, 'added')}. Or it was ${part(hiIn, hi, vHi, 'subtracted')}.</p>`
            + `<div class="calc">dp[${i}][${s}] = ${vLo} + ${vHi} = <b>${ways}</b>  ${ways > 0 ? `<span class="eq">${ways} way${ways === 1 ? '' : 's'}</span>` : '<span class="rd">cannot be reached</span>'}</div>`
            + outNote + zeroNote,
        });
        firstCell = false;
      }
    }

    const ans = dp[n][col(target)];
    r.step({
      phase: 2, lines: [17], views: views(n, target, { [n + ',' + col(target)]: 'match' }), done: true, answer: { label: 'Ways', text: ans },
      html: `<p>The last row has used all ${n} number${n > 1 ? 's' : ''}, so its cell in column ${target} is the answer.</p><div class="calc">dp[${n}][${target}] = <b>${ans}</b></div>`
        + `<p><span class="${ans > 0 ? 'eq' : 'no'}">There ${ans === 1 ? 'is 1 way' : `are ${ans} ways`} to make ${sg(target)} from ${expr}.</span> It is correct because every choice of signs is counted exactly once: it walks down the table one row per number and ends in the column of its own final sum.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'target-sum',
    category: '2-D DP',
    title: 'Target Sum',
    subtitle: 'Count sign choices by the sum they reach',
    goal: 'Count the ways to put a plus or a minus in front of every number so that they add up to a given target.',
    complexity: 'O(n · total) time · O(n · total) space',
    idea: 'Every number gets a + or a - in front, and you want to know how many of those choices add up to the target. Trying every choice means 2 × 2 × 2 … combinations, which doubles with each number. But many different choices land on the same sum, and from there on they behave the same. So count ways per sum: one row per number added, one column per sum.',
    insight: `dp[i][s] = ways the first i numbers can make sum s
dp[0][0] = 1                      <span class="k">no numbers: one way to make 0</span>
dp[i][s] = dp[i-1][s - x]         <span class="k">last number x was added</span>
         + dp[i-1][s + x]         <span class="k">last number x was subtracted</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int findTargetSumWays(int[] nums, int target) {',
        '    int total = 0;',
        '    for (int x : nums) total += x;',
        '    if (Math.abs(target) > total) return 0;',
        '    int n = nums.length;',
        '    int[][] dp = new int[n + 1][2 * total + 1];',
        '    dp[0][total] = 1;',
        '    for (int i = 1; i <= n; i++) {',
        '        int x = nums[i - 1];',
        '        for (int s = -total; s <= total; s++) {',
        '            int ways = 0;',
        '            if (s - x >= -total) ways += dp[i - 1][s - x + total];',
        '            if (s + x <= total) ways += dp[i - 1][s + x + total];',
        '            dp[i][s + total] = ways;',
        '        }',
        '    }',
        '    return dp[n][target + total];',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (0 to 6, up to 5, sum at most 6)', type: 'ints', max: 5, min: 1, lo: 0, hi: 6, value: [1, 1, 1, 1, 1] },
      { id: 'target', label: 'target', type: 'int', lo: -20, hi: 20, value: 3 },
    ],
    presets: [
      { label: 'five ones, target 3', values: { nums: [1, 1, 1, 1, 1], target: 3 } },
      { label: 'mixed numbers, target 0', values: { nums: [1, 2, 1], target: 0 } },
      { label: 'a zero doubles the count', values: { nums: [0, 1], target: 1 } },
      { label: 'target out of reach', values: { nums: [2, 1], target: 5 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the cell being written, and the number being added' },
      { tone: 'read', label: 'looked at: the two cells of the row above that feed this cell' },
      { tone: 'match', label: 'accepted: the cell that holds the answer' },
      { label: 'row label "2: ±1" = two numbers used, the second one is 1' },
    ],
    answerHint: 'Known once the last row is filled',
    openAt: 4,
    build,
  });
})();
