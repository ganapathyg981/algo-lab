/* Maximum Average Subarray I: a fixed-size window whose sum is updated with one number in, one number out. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ nums, k }, L) {
    const SUM = L('sum', 'total');
    const a = nums.slice(), n = a.length;
    if (k > n) throw new Error('k must be at most the number of values in nums.');
    const r = recorder(['First window', 'Slide the window']);
    let sum = null, best = null, bestStart = 0;
    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    const p = v => (v < 0 ? `(${v})` : `${v}`);
    const avg = v => String(Math.round((v / k) * 1e5) / 1e5);
    const at = lo => (k === 1 ? `index ${lo}` : `indices ${lo}..${lo + k - 1}`);
    const soFar = () => (best == null ? undefined : { label: 'Best sum so far', text: `${best} (${at(bestStart)})` });

    /* lo..hi = the window drawn; o.final = the answer picture */
    const views = (lo, hi, o = {}) => {
      const m = {};
      if (o.final) for (let j = 0; j < n; j++) m[j] = j >= bestStart && j < bestStart + k ? 'match' : 'dim';
      else if (lo != null) for (let j = 0; j < lo; j++) m[j] = 'dim';
      Object.assign(m, o.marks);
      return [
        { type: 'array', label: 'nums', items: a, marks: m,
          pointers: { 'right-k': o.out ?? null, right: o.right ?? null },
          window: lo != null && !o.final ? [lo, hi] : undefined },
        { type: 'vars', items: { k, right: o.right ?? '–', [SUM]: sum ?? '–', best: best ?? '–' }, hot: o.hot || [] },
      ];
    };

    r.step({
      phase: 0, lines: [1], views: views(null, null),
      html: `<p><b>Goal:</b> among all stretches of exactly <b>${k}</b> neighbouring number${k === 1 ? '' : 's'} in this list, find the one with the largest average, and return that average.</p>`
        + `<p><b>The plan:</b> adding up every stretch from scratch costs ${k} additions each time. Two neighbouring stretches share all but two numbers, so slide a window of ${k} along the list and fix its sum with one number in and one number out. Every stretch has the same length, so the largest sum also has the largest average.</p>`,
    });
    r.step({
      lines: [1], views: views(null, null),
      html: `<p><b>Reading the picture:</b> the row <code>nums</code> is the list, with positions (indices) counted from 0. The shaded band will be the window, the ${k} number${k === 1 ? '' : 's'} being added up. <code>right</code> is a pointer, a marker on the number that just entered the window, and <code>right-k</code> marks the number that just left it. The chips show <code>k</code>, <code>right</code>, the window's ${L('<code>sum</code>', 'sum <code>total</code>')}, and <code>best</code>, the largest sum seen so far.</p>`,
    });

    sum = 0;
    for (let i = 0; i < k; i++) sum += a[i];
    best = sum;
    const fm = {};
    for (let i = 0; i < k; i++) fm[i] = 'cur';
    r.step({
      lines: [2, 3, 4], views: views(0, k - 1, { marks: fm, hot: [SUM, 'best'] }), answer: soFar(),
      html: `<p>Add up the first ${k} number${k === 1 ? '' : 's'}, one at a time. That is the first window, ${at(0)}.</p>`
        + `<div class="calc">${SUM} = ${a.slice(0, k).map(p).join(' + ')} = <b>${sum}</b></div>`
        + `<p>It is the only window seen so far, so it is also the best: <code>best = ${best}</code>.</p>`,
    });

    let first = true;
    for (let right = k; right < n; right++) {
      const out = a[right - k], old = sum, lo = right - k + 1;
      sum += a[right] - out;
      const better = sum > best, oldBest = best;
      if (better) { best = sum; bestStart = lo; }
      r.step({
        phase: 1, routine: !better && repeat('slide'),
        recap: `window slid to ${at(lo)}: ${a[right]} in, ${out} out, sum ${sum}, best stays ${best}`,
        lines: [5, 6, 7], views: views(lo, right, { right, out: right - k, marks: { [right]: 'cur' }, hot: better ? [SUM, 'best'] : [SUM] }),
        answer: soFar(),
        html: `<p>Slide the window one place right, to ${at(lo)}: <code>nums[${right}] = ${a[right]}</code> comes in and <code>nums[${right - k}] = ${out}</code> drops out.`
          + (first ? ` ${k > 1 ? `Everything in between stays in the window, so the` : 'The'} old sum is reused: add the newcomer and subtract the one that left.` : '') + `</p>`
          + `<div class="calc">${SUM} = ${old} + ${p(a[right])} - ${p(out)} = <b>${sum}</b></div>`
          + (better
            ? `<div class="calc">best = max(${oldBest}, ${sum}) = <b>${best}</b>  <span class="eq">new best</span></div>`
            : `<div class="calc">best = max(${oldBest}, ${sum}) = <b>${best}</b>  <span class="rd">best stays</span></div>`)
          + (first ? `<p><code>${L('Math.max(x, y)', 'max(x, y)')}</code> gives the larger of two numbers, so <code>best</code> only ever goes up.</p>` : ''),
      });
      first = false;
    }

    const res = avg(best);
    r.step({
      phase: n > k ? 1 : 0, lines: [9], views: views(null, null, { final: true }), done: true,
      answer: { label: 'Maximum average', text: `${res} (sum ${best}, ${at(bestStart)})` },
      html: `<p>${n > k ? '<code>right</code> has passed the last number, so every window was measured once.' : `The list has only ${k} number${k === 1 ? '' : 's'}, so the first window is the only one.`} The largest sum is <b>${best}</b>, from the green window.</p>`
        + `<div class="calc">best / k = ${best} / ${k} = <b>${res}</b></div>`
        + `<p><span class="eq">Return ${res}.</span> ${L('In the code, <code>(double)</code> turns <code>best</code> into a number with a fraction first, so the division does not drop what comes after the decimal point.', 'In the code, <code>/</code> always gives a number with a fraction (a <code>float</code>), so the division does not drop what comes after the decimal point.')} This is correct because every window has ${k} number${k === 1 ? '' : 's'}: dividing each sum by the same ${k} keeps their order, so the largest sum gives the largest average.</p>`,
    });
    return r.finish();
  }

  const insight = sum => `<span class="k">the window always holds exactly k numbers: nums[right-k+1 .. right]</span>
slide right by one   <span class="k">→ ${sum} += nums[right] - nums[right - k]</span>
same length k        <span class="k">→ largest sum = largest average</span>`;

  AlgoLab.register({
    id: 'maximum-average-subarray-i',
    category: 'Sliding Window',
    title: 'Maximum Average Subarray I',
    subtitle: 'A fixed window: one number in, one number out',
    goal: 'Find the stretch of exactly k neighbouring numbers with the largest average.',
    complexity: 'O(n) time · O(1) space',
    idea: 'Find the largest average of any <code>k</code> neighbouring numbers. Adding every stretch from scratch costs n · k additions. Neighbouring stretches overlap in all but two numbers, so keep one running sum: add the number that enters, subtract the one that leaves, and divide only once at the end.',
    insight: both(insight('sum'), insight('total')),
    code: {
      lang: 'Java',
      lines: [
        'static double findMaxAverage(int[] nums, int k) {',
        '    int sum = 0;',
        '    for (int i = 0; i < k; i++) sum += nums[i];',
        '    int best = sum;',
        '    for (int right = k; right < nums.length; right++) {',
        '        sum += nums[right] - nums[right - k];',
        '        best = Math.max(best, sum);',
        '    }',
        '    return (double) best / k;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (1 to 10)', type: 'ints', max: 10, min: 1, lo: -99, hi: 99, value: [1, 12, -5, -6, 50, 3] },
      { id: 'k', label: 'k (window size)', type: 'int', lo: 1, hi: 10, value: 4 },
    ],
    presets: [
      { label: 'classic, k = 4', values: { nums: [1, 12, -5, -6, 50, 3], k: 4 } },
      { label: 'best window is the first', values: { nums: [9, 8, 1, 2, 3, 1, 4, 2], k: 2 } },
      { label: 'all negative', values: { nums: [-3, -1, -4, -2, -6], k: 2 } },
      { label: 'k = whole list (edge)', values: { nums: [4, 2, 9], k: 3 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the number that just entered the window' },
      { tone: 'match', label: 'accepted: the window with the largest sum' },
      { tone: 'dim', label: 'ruled out: numbers the window has already left behind' },
      { label: 'shaded band = current window of k numbers' },
    ],
    answerHint: 'No window added up yet',
    openAt: 3,
    build,
  });
})();
