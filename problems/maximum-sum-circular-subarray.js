/* Maximum Sum Circular Subarray: best plain run, or the total minus the smallest run (the wrap-around case). */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ nums }, L) {
    /* the names each language's code uses for the four running values */
    const N = { curMax: L('curMax', 'cur_max'), maxSum: L('maxSum', 'max_sum'), curMin: L('curMin', 'cur_min'), minSum: L('minSum', 'min_sum') };
    const a = nums.slice();
    const n = a.length;
    const r = recorder(['Scan', 'Decide']);
    let curMax = 0, curMin = 0, total = 0, maxSum = a[0], minSum = a[0];
    let maxStart = 0, minStart = 0, maxRange = [0, 0], minRange = [0, 0];
    let maxSeen = 0, minSeen = 0;
    const list = (l, h) => a.slice(l, h + 1).join(', ');
    const p = v => (v < 0 ? `(${v})` : `${v}`);

    const views = (i, o = {}) => [
      { type: 'array', label: 'nums: the run tracked for the largest sum', items: a, marks: o.topMarks || {},
        pointers: { x: i != null && i < n ? i : null }, window: o.topWin || undefined },
      { type: 'array', label: 'nums again: the run tracked for the smallest sum', items: a, marks: o.botMarks || {},
        pointers: { x: i != null && i < n ? i : null }, window: o.botWin || undefined },
      { type: 'vars', items: { [N.curMax]: curMax, [N.maxSum]: maxSum, [N.curMin]: curMin, [N.minSum]: minSum, total }, hot: o.hot || [] },
    ];

    r.step({
      lines: [2, 3], views: views(null),
      html: `<p><b>Goal:</b> the list [${a.join(', ')}] is a circle: after the last number comes the first again. Find the block of neighbouring numbers with the largest sum. The block may wrap around the end, but it may use each number only once and must hold at least one.</p>`
        + `<p><b>The plan:</b> trying every start and every length is about n × n work. Instead make one pass that finds two things: the largest sum of a plain block (no wrap), and the smallest sum of a plain block. A block that wraps is the whole circle with one plain block cut out of the middle, so the best wrapping block is <code>total</code> minus the smallest block.</p>`,
    });
    r.step({
      lines: [2, 3], views: views(null),
      html: `<p><b>Reading the picture:</b> the same list is drawn twice. On the top row a shaded band will show the run being grown for the largest sum, and on the bottom row the run being grown for the smallest sum. Pointer <code>x</code> marks the number being read. The chips: <code>${N.curMax}</code> and <code>${N.curMin}</code> are the totals of those two runs, <code>${N.maxSum}</code> and <code>${N.minSum}</code> are the largest and smallest run totals seen so far (both start as the first number, ${a[0]}), and <code>total</code> is the sum of everything read.</p>`,
    });

    for (let i = 0; i < n; i++) {
      const x = a[i];
      /* largest side */
      const oCur = curMax, oMax = maxSum;
      const fresh = curMax + x < x;
      if (fresh || i === 0) maxStart = i;
      curMax = Math.max(curMax + x, x);
      maxSum = Math.max(maxSum, curMax);
      if (maxSum > oMax || i === 0) maxRange = [maxStart, i];
      maxSeen++;
      r.step({
        phase: 0, lines: [4, 5, 6],
        views: views(i, { topMarks: { [i]: 'cur' }, botMarks: { [i]: 'cur' }, topWin: [maxStart, i], botWin: i > 0 ? [minStart, i - 1] : undefined, hot: maxSum > oMax ? [N.curMax, N.maxSum] : [N.curMax] }),
        html: (maxSeen === 1
          ? `<p>Read ${x}. For the largest sum there are two choices: extend the run so far with ${x}, or start a new run at ${x} alone. No run exists yet (its total is 0), so both give ${x} this time. Keep whichever total is larger. <code>${L('Math.max', 'max')}</code> gives the larger of two numbers.</p>`
          : fresh
            ? `<p>Read ${x}. The run so far totals ${oCur}, below zero, so it would only pull ${x} down. <span class="rd">Start a new run</span> at index ${i}.</p>`
            : `<p>Read ${x}. The run so far totals ${oCur}, which is not negative, so extending it is at least as good as starting over. The top run is now [${list(maxStart, i)}].</p>`)
          + `<div class="calc">${N.curMax} = max(${oCur} + ${p(x)}, ${x}) = max(${oCur + x}, ${x}) = <b>${curMax}</b></div><div class="calc">${N.maxSum} = max(${oMax}, ${curMax}) = <b>${maxSum}</b>  ${maxSum > oMax ? '<span class="eq">new largest</span>' : '<span class="rd">stays</span>'}</div>`,
      });
      /* smallest side + total */
      const oCurMin = curMin, oMin = minSum, oTotal = total;
      const freshMin = curMin + x > x;
      if (freshMin || i === 0) minStart = i;
      curMin = Math.min(curMin + x, x);
      minSum = Math.min(minSum, curMin);
      if (minSum < oMin || i === 0) minRange = [minStart, i];
      total += x;
      minSeen++;
      r.step({
        lines: [7, 8, 9],
        views: views(i, { topMarks: { [i]: 'cur' }, botMarks: { [i]: 'cur' }, topWin: [maxStart, i], botWin: [minStart, i], hot: minSum < oMin ? [N.curMin, N.minSum, 'total'] : [N.curMin, 'total'] }),
        html: (minSeen === 1
          ? `<p>The same number, ${x}, mirrored for the smallest sum: extend the run so far or start a new run at ${x}, and keep whichever total is smaller (again both give ${x} this first time). <code>${L('Math.min', 'min')}</code> gives the smaller of two numbers. Also add ${x} to <code>total</code>.</p>`
          : freshMin
            ? `<p>Now the smallest side. The run so far totals ${oCurMin}, above zero, so it would only push ${x} up. <span class="rd">Start a new run</span> at index ${i}.</p>`
            : `<p>Now the smallest side. The run so far totals ${oCurMin}, which is not positive, so extending it is at least as small as starting over. The bottom run is now [${list(minStart, i)}].</p>`)
          + `<div class="calc">${N.curMin} = min(${oCurMin} + ${p(x)}, ${x}) = min(${oCurMin + x}, ${x}) = <b>${curMin}</b></div><div class="calc">${N.minSum} = min(${oMin}, ${curMin}) = <b>${minSum}</b>  ${minSum < oMin ? '<span class="eq">new smallest</span>' : '<span class="rd">stays</span>'}</div><div class="calc">total = ${oTotal} + ${p(x)} = <b>${total}</b></div>`,
      });
    }

    const topBest = {}, botBest = {};
    for (let k = 0; k < n; k++) {
      if (k >= maxRange[0] && k <= maxRange[1]) topBest[k] = 'match';
      if (k >= minRange[0] && k <= minRange[1]) botBest[k] = 'path';
    }
    const wrap = total - minSum;
    const greedy = `<p>The pass is greedy: at each number it takes the choice that looks best right now (extend the run or start over) and never goes back. That is safe because a run that already hurts (negative for the largest, positive for the smallest) makes every block continuing from it worse, so the best block never begins with it.</p>`;

    if (maxSum < 0) {
      r.step({
        phase: 1, lines: [11], views: views(n, { topMarks: topBest, botMarks: botBest, topWin: maxRange, botWin: minRange, hot: [N.maxSum] }), done: true,
        answer: { label: 'Largest circular sum', text: maxSum },
        html: `<p>The loop has ended. <code>${N.maxSum}</code> = ${maxSum} is below zero, which means <span class="rd">every number is negative</span>. Then the smallest block is the whole list, and total − ${N.minSum} = ${total} − (${minSum}) = ${wrap} would be the sum of a block with nothing in it, which is not allowed.</p>`
          + `<p><span class="eq">Return ${N.maxSum} = ${maxSum}</span>, the single least negative number, shown in green.</p>${greedy}`,
      });
      return r.finish();
    }

    r.step({
      phase: 1, lines: [11, 12], views: views(n, { topMarks: topBest, botMarks: botBest, topWin: maxRange, botWin: minRange, hot: [N.maxSum, N.minSum, 'total'] }),
      html: `<p>The loop has ended, and <code>${N.maxSum}</code> = ${maxSum} is not negative, so ${L('line 11', 'line 13')} does not return. Two candidates remain.</p>`
        + `<p><b>No wrap:</b> the best plain block, [${list(maxRange[0], maxRange[1])}] in green on the top row, with sum ${maxSum}.</p>`
        + `<p><b>Wrap around:</b> a wrapping block takes a piece from the end of the list and a piece from the start. What it leaves out is one plain block in between. So its sum is <code>total</code> minus the left-out block, and that is largest when the left-out block is the smallest one: [${list(minRange[0], minRange[1])}] in purple on the bottom row, with sum ${minSum}.</p>`
        + `<div class="calc">wrap-around best = total − ${N.minSum} = ${total} − ${p(minSum)} = <b>${wrap}</b></div>`,
    });

    const useWrap = wrap > maxSum;
    const ans = Math.max(maxSum, wrap);
    const fTop = {}, fBot = {};
    for (let k = 0; k < n; k++) {
      const inMin = k >= minRange[0] && k <= minRange[1];
      const inMax = k >= maxRange[0] && k <= maxRange[1];
      fTop[k] = useWrap ? (inMin ? 'dim' : 'match') : (inMax ? 'match' : 'dim');
      fBot[k] = fTop[k];
    }
    const wrapCells = a.slice(minRange[1] + 1).concat(a.slice(0, minRange[0])).join(', ');
    r.step({
      lines: [12], views: views(n, { topMarks: fTop, botMarks: fBot, hot: [useWrap ? 'total' : N.maxSum] }), done: true,
      answer: { label: 'Largest circular sum', text: ans },
      html: `<div class="calc">max(${N.maxSum}, total − ${N.minSum}) = max(${maxSum}, ${wrap}) = <b>${ans}</b></div>`
        + (useWrap
          ? `<p><span class="eq">The wrapping block wins: return ${ans}.</span> It is [${wrapCells}], shown in green: it runs off the right end and continues from the left, and the smallest block [${list(minRange[0], minRange[1])}] is the faded part it leaves out.</p>`
          : `<p><span class="eq">The plain block wins${wrap === maxSum ? ' (a tie counts as plain)' : ''}: return ${ans}.</span> It is [${list(maxRange[0], maxRange[1])}], shown in green. No wrap-around can beat it.</p>`)
        + `<p>This is correct because every block either does not wrap (covered by <code>${N.maxSum}</code>) or wraps (covered by <code>total − ${N.minSum}</code>).</p>${greedy}`,
    });
    return r.finish();
  }

  const idea = (maxSum, minSum) => `The list is circular, so a block may wrap from the end to the start. Trying every start and length is O(n²). A block that wraps leaves out one plain block in the middle, so its sum is total minus that block. One pass finds the largest plain block and the smallest plain block, and the answer is the larger of ${maxSum} and total − ${minSum}.`;
  const insight = (maxSum, minSum) => `<span class="k">no wrap:   answer = ${maxSum} (largest plain block)</span>
<span class="k">wrap:      answer = total − ${minSum} (cut out the smallest block)</span>
<span class="k">all negative: total − ${minSum} would be an empty block → return ${maxSum}</span>`;

  AlgoLab.register({
    id: 'maximum-sum-circular-subarray',
    category: 'Greedy',
    title: 'Maximum Sum Circular Subarray',
    subtitle: 'Best plain run, or total minus the smallest run',
    goal: 'Find the largest sum of a block of neighbouring numbers when the list is a circle, so a block may run off the end and continue from the start.',
    complexity: 'O(n) time · O(1) space',
    idea: both(idea('maxSum', 'minSum'), idea('max_sum', 'min_sum')),
    insight: both(insight('maxSum', 'minSum'), insight('max_sum', 'min_sum')),
    code: {
      lang: 'Java',
      lines: [
        'static int maxSubarraySumCircular(int[] nums) {',
        '    int curMax = 0, curMin = 0, total = 0;',
        '    int maxSum = nums[0], minSum = nums[0];',
        '    for (int x : nums) {',
        '        curMax = Math.max(curMax + x, x);',
        '        maxSum = Math.max(maxSum, curMax);',
        '        curMin = Math.min(curMin + x, x);',
        '        minSum = Math.min(minSum, curMin);',
        '        total += x;',
        '    }',
        '    if (maxSum < 0) return maxSum;',
        '    return Math.max(maxSum, total - minSum);',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (-20 to 20, up to 8)', type: 'ints', max: 8, min: 1, lo: -20, hi: 20, value: [5, -3, 5] },
    ],
    presets: [
      { label: 'wrap wins', values: { nums: [5, -3, 5] } },
      { label: 'no wrap needed', values: { nums: [1, -2, 3, -2] } },
      { label: 'longer wrap', values: { nums: [3, -1, 2, -1] } },
      { label: 'all negative', values: { nums: [-3, -2, -3] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the number being read' },
      { tone: 'match', label: 'accepted: the block with the largest sum' },
      { tone: 'path', label: 'remembered: the block with the smallest sum, to cut out' },
      { tone: 'dim', label: 'not in play: numbers outside the winning block' },
      { label: 'shaded bands = the two runs being grown (top: largest, bottom: smallest)' },
    ],
    answerHint: 'Not decided yet',
    openAt: 5,
    build,
  });
})();
