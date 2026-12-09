/* Maximum Subarray (Kadane): keep a running sum, drop it whenever it turns negative. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ nums }, L) {
    const S = L('sum', 'cur_sum'), SC = `${S} (current run)`, BC = L('best (largest sum seen)', 'best (largest total seen)');
    const a = nums.slice();
    const n = a.length;
    const r = recorder(['Scan']);
    let sum = 0, best = a[0], start = 0;
    let bestRange = [0, 0];
    let drops = 0, adds = 0;
    const list = (l, h) => a.slice(l, h + 1).join(', ');

    /* the band is the current run; cells left of it were dropped or passed */
    const views = (i, o = {}) => {
      const marks = {};
      const runStart = o.empty ? i : start;
      for (let k = 0; k < n; k++) if (i != null && k < runStart) marks[k] = 'dim';
      Object.assign(marks, o.marks);
      return [
        { type: 'array', label: 'nums', items: a, marks,
          pointers: { i: i != null && i < n ? i : null },
          window: o.win || undefined },
        { type: 'vars', items: { [SC]: sum, [BC]: best }, hot: o.hot || [] },
      ];
    };

    r.step({
      lines: [2], views: views(null),
      html: `<p><b>Goal:</b> a subarray is a block of neighbouring numbers with no gaps. Find the block of [${a.join(', ')}] with the largest sum and return that sum. The block must hold at least one number.</p>`
        + `<p><b>The plan:</b> adding up every possible block takes about n × n work. Instead walk left to right once, keeping the sum of the run that ends at the current number. If that running sum ever drops below zero, throw the run away and start a new one. This is called Kadane's algorithm.</p>`,
    });
    r.step({
      lines: [2], views: views(null),
      html: `<p><b>Reading the picture:</b> the row <code>nums</code> is the list, with positions (indices) counted from 0. Pointer <code>i</code> will mark the number being added, and the shaded band will cover the current run. The chip <code>${S}</code> is the total of that run, 0 before anything is added. The chip <code>best</code> is the largest run total seen so far. It starts as the first number, ${a[0]}, so that it is a real block's sum even if every number is negative.</p>`,
    });

    let saidKeep = false;
    for (let i = 0; i < n; i++) {
      const dropped = sum < 0;
      if (sum < 0) {
        const old = sum, oldStart = start;
        sum = 0; start = i;
        drops++;
        r.step({
          lines: [3, 4], views: views(i, { empty: true, marks: { [i]: 'cur' }, hot: [SC] }),
          html: drops === 1
            ? `<p>Before adding <code>nums[${i}]</code> = ${a[i]}, look at the run so far: [${list(oldStart, i - 1)}] sums to <span class="rd">${old}, below zero</span>.</p><p>A negative run can only pull down whatever comes after it: ${a[i]} on its own is larger than ${old} + ${a[i] < 0 ? `(${a[i]})` : a[i]} = ${old + a[i]}. So drop the run and start fresh from index ${i}. The dropped cells fade.</p><div class="calc">${S} = ${old} &lt; 0  →  ${S} = <b>0</b></div>`
            : `<p>The run [${list(oldStart, i - 1)}] sums to <span class="rd">${old}, below zero</span>, so it would only make the next block smaller. Drop it and start fresh from index ${i}.</p><div class="calc">${S} = ${old} &lt; 0  →  ${S} = <b>0</b></div>`,
        });
      }
      const oldSum = sum, oldBest = best;
      sum += a[i];
      best = Math.max(best, sum);
      const grew = best > oldBest;
      if (grew || i === 0) bestRange = [start, i];
      adds++;
      const first = adds === 1
        ? `<p><code>${S} += nums[i]</code> means "add nums[i] to ${S}". <code>${L('Math.max', 'max')}</code> gives the larger of two numbers.</p>` : '';
      const keep = i > 0 && !dropped && !saidKeep
        ? `<p>The run so far was not negative (${oldSum}), so it helps or at least does no harm: keep it and extend it.</p>` : '';
      if (keep) saidKeep = true;
      r.step({
        lines: [5, 6], views: views(i, { marks: { [i]: 'cur' }, win: [start, i], hot: grew ? [SC, BC] : [SC] }),
        html: `<p>Add <code>nums[${i}]</code> = ${a[i]} to the run. The run is now [${list(start, i)}].</p>${keep}`
          + `<div class="calc">${S} = ${oldSum} + ${a[i] < 0 ? `(${a[i]})` : a[i]} = <b>${sum}</b></div><div class="calc">best = max(${oldBest}, ${sum}) = <b>${best}</b>  ${grew ? '<span class="eq">new best</span>' : i === 0 ? '<span class="rd">same as the starting value</span>' : '<span class="rd">best stays</span>'}</div>${first}`,
      });
    }

    const m = {};
    for (let k = 0; k < n; k++) m[k] = k >= bestRange[0] && k <= bestRange[1] ? 'match' : 'dim';
    r.step({
      lines: [3, 8], views: views(n, { marks: m, win: bestRange }), done: true,
      answer: { label: 'Largest subarray sum', text: best },
      html: `<p>${L(`<code>i</code> is now ${n}, the length of the list, so the loop has ended.`, `<code>range(len(nums))</code> has given its last index, ${n - 1}, so the loop has ended.`)} <span class="eq">Return best = ${best}</span>, the sum of [${list(bestRange[0], bestRange[1])}], shown in green.</p>`
        + `<p>This is a greedy method: at each number it takes the choice that looks best right now (keep the run or drop it) and never goes back. That is safe because a run with a negative sum makes every block that continues from it smaller, so no best block can ever begin with it. Dropping it loses nothing, and <code>best</code> has already recorded every run total along the way.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'maximum-subarray',
    category: 'Greedy',
    title: 'Maximum Subarray',
    subtitle: 'Kadane: drop the running sum when it turns negative',
    goal: 'Find the block of neighbouring numbers in a list whose sum is the largest, and return that sum.',
    complexity: 'O(n) time · O(1) space',
    idea: 'A subarray is a block of neighbouring numbers. Summing every possible block is O(n²). Kadane\'s algorithm walks the list once with a running sum: a running sum below zero can only hurt what follows, so it is thrown away and a new run starts at the current number.',
    insight: both(`<span class="k">sum = total of the run that ends at index i</span>
sum &lt; 0   <span class="k">→ the run only hurts: sum = 0, start fresh</span>
sum += nums[i]; best = max(best, sum)`,
      `<span class="k">cur_sum = total of the run that ends at index i</span>
cur_sum &lt; 0   <span class="k">→ the run only hurts: cur_sum = 0, start fresh</span>
cur_sum += nums[i]
best = max(best, cur_sum)`),
    code: {
      lang: 'Java',
      lines: [
        'static int maxSubArray(int[] nums) {',
        '    int sum = 0, best = nums[0];',
        '    for (int i = 0; i < nums.length; i++) {',
        '        if (sum < 0) sum = 0;',
        '        sum += nums[i];',
        '        best = Math.max(best, sum);',
        '    }',
        '    return best;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (-20 to 20, up to 10)', type: 'ints', max: 10, min: 1, lo: -20, hi: 20, value: [-2, 1, -3, 4, -1, 2, 1, -5, 4] },
    ],
    presets: [
      { label: 'mixed signs', values: { nums: [-2, 1, -3, 4, -1, 2, 1, -5, 4] } },
      { label: 'dip worth keeping', values: { nums: [5, 4, -1, 7, 8] } },
      { label: 'all negative', values: { nums: [-3, -1, -4, -2] } },
      { label: 'single number', values: { nums: [-7] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the number being added to the run' },
      { tone: 'match', label: 'accepted: the block with the largest sum' },
      { tone: 'dim', label: 'not in play: numbers left of the current run' },
      { label: both('shaded band = the current run, whose total is sum', 'shaded band = the current run, whose total is cur_sum') },
    ],
    answerHint: 'Not decided yet',
    openAt: 6,
    build,
  });
})();
