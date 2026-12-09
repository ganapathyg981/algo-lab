/* Minimum Size Subarray Sum: grow the window until the sum is large enough, then shrink it while it stays so. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ nums, target }, L) {
    const SUM = L('sum', 'total'), WL = L('window length', 'window size');
    const a = nums.slice(), n = a.length;
    if (a.some(x => x < 1)) throw new Error('All numbers must be positive.');
    const r = recorder(['Slide the window']);
    let left = 0, sum = 0, best = Infinity, bestStart = 0;
    let saidSafe = false;
    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    const rng = (lo, hi) => `[${a.slice(lo, hi + 1).join(', ')}]`;
    const at = (lo, hi) => (lo === hi ? `index ${lo}` : `indices ${lo}..${hi}`);
    const soFar = () => (best < Infinity ? { label: 'Shortest so far', text: `${best} (${rng(bestStart, bestStart + best - 1)})` } : undefined);

    const views = (right, o = {}) => {
      const m = {};
      for (let i = 0; i < left && i < n; i++) m[i] = 'dim';
      if (o.final) for (let i = 0; i < n; i++) m[i] = best < Infinity && i >= bestStart && i < bestStart + best ? 'match' : best < Infinity ? 'dim' : undefined;
      Object.assign(m, o.marks);
      Object.keys(m).forEach(key => { if (!m[key]) delete m[key]; });
      const live = right != null && !o.final && right >= left;
      return [
        { type: 'array', label: 'nums', items: a, marks: m,
          pointers: { left: o.final ? null : left, right: o.final ? null : right }, window: live ? [left, right] : undefined },
        { type: 'vars', items: { target, [SUM]: o.final ? '–' : sum, [WL]: live ? right - left + 1 : right != null && !o.final ? 0 : '–', best: best < Infinity ? best : 'none yet' }, hot: o.hot || [] },
      ];
    };

    r.step({
      lines: [1, 2], views: views(null),
      html: `<p><b>Goal:</b> find the shortest stretch of neighbouring numbers in this list whose sum is at least <b>${target}</b>, and report its length (0 if there is none). All the numbers are positive.</p>`
        + `<p><b>The plan:</b> adding up every stretch takes about n² sums. Instead keep one window and its running sum. Grow it to the right until the sum reaches ${target}, then drop numbers from the left for as long as the sum stays at least ${target}, measuring each time.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(null),
      html: `<p><b>Reading the picture:</b> the row <code>nums</code> is the list, with positions (indices) counted from 0. <code>left</code> and <code>right</code> are pointers, markers on the two ends of the window, which is drawn as a shaded band. ${L('<code>sum</code> is the total', '<code>total</code> is the sum')} of the numbers inside the band, and <code>best</code> is the shortest good window found so far. In the code <code>best</code> starts as ${L('<code>Integer.MAX_VALUE</code>, the largest number an <code>int</code> can hold,', '<code>float("inf")</code>, infinity, which is larger than every number and')} ${L('which ', '')}stands for "none yet".</p>`,
    });

    for (let right = 0; right < n; right++) {
      const before = sum;
      sum += a[right];
      const reach = sum >= target;
      r.step({
        routine: repeat(reach ? 'reach' : 'grow'), recap: `${a[right]} at index ${right} joined: ${SUM} = ${sum}, ${reach ? `at least ${target}` : `still below ${target}`}`,
        lines: [3, 4, 5], views: views(right, { marks: { [right]: 'cur' }, hot: [SUM] }), answer: soFar(),
        html: `<p>Take in <code>nums[${right}] = ${a[right]}</code>. The window is ${rng(left, right)}.</p><div class="calc">${SUM} = ${before} + ${a[right]} = <b>${sum}</b> ${reach ? `≥ ${target}  <span class="eq">large enough</span>` : `&lt; ${target}  <span class="rd">too small</span>`}</div>`
          + (reach ? '' : `<p>Every number is positive, so the only way to raise the sum is to take in more numbers on the right.</p>`),
      });
      while (sum >= target) {
        const len = right - left + 1;
        const isBest = len < best, old = best;
        if (isBest) { best = len; bestStart = left; }
        r.step({
          routine: !isBest && repeat('measure'), recap: `window ${rng(left, right)} sums to ${sum}, length ${len}, not shorter than ${best}`,
          lines: [5, 6], views: views(right, { marks: isBest ? Object.fromEntries(a.map((_, i) => [i, 'match']).filter(e => e[0] >= left && e[0] <= right)) : { [right]: 'cur' }, hot: isBest ? [WL, 'best'] : [WL] }), answer: soFar(),
          html: `<p>The window ${rng(left, right)} at ${at(left, right)} sums to ${sum}, which is at least ${target}, so it counts. Measure it.</p><div class="calc">${L('length', 'size')} = ${right} - ${left} + 1 = <b>${len}</b>${isBest ? (old < Infinity ? ` &lt; ${old}  <span class="eq">new best</span>` : `  <span class="eq">first good window, best = ${len}</span>`) : `, not shorter than ${best}  <span class="rd">best stays</span>`}</div>`,
        });
        const d = a[left], oldLeft = left, s0 = sum;
        sum -= d; left++;
        const still = sum >= target;
        const safe = saidSafe ? '' : `<p>Dropping it is safe: any longer window that starts at index ${oldLeft} would only be longer than the one just measured, so index ${oldLeft} is finished as a starting point.</p>`;
        saidSafe = true;
        r.step({
          routine: repeat(still ? 'drop-still' : 'drop-under'), recap: `${d} at index ${oldLeft} left the window: ${SUM} = ${sum}, ${still ? `still at least ${target}` : `below ${target} again`}`,
          lines: [7, 8, 5], views: views(right, { marks: left <= right ? { [right]: 'cur' } : {}, hot: [SUM] }), answer: soFar(),
          html: `<p>Now try a shorter window: drop <code>nums[${oldLeft}] = ${d}</code> from the left and move <code>left</code> to ${left}.</p><div class="calc">${SUM} = ${s0} - ${d} = <b>${sum}</b> ${still ? `≥ ${target}  <span class="eq">still large enough</span>` : `&lt; ${target}  <span class="rd">too small</span>`}</div>`
            + (still ? `<p>The shorter window ${rng(left, right)} still reaches ${target}, so measure it too.</p>` : `<p>${left <= right ? `The window ${rng(left, right)} is too small now` : 'The window is empty now'}, so stop shrinking${right < n - 1 ? ' and grow to the right again' : ''}.</p>`) + safe,
        });
      }
    }

    const ok = best < Infinity;
    r.step({
      lines: [11], views: views(null, { final: true }), done: true,
      answer: { label: 'Minimum length', text: ok ? `${best} (${rng(bestStart, bestStart + best - 1)})` : '0 (no such subarray)' },
      html: (ok
        ? `<p><span class="eq">Done.</span> The shortest stretch with a sum of at least ${target} is ${rng(bestStart, bestStart + best - 1)} at ${at(bestStart, bestStart + best - 1)}: length <b>${best}</b>. It is correct because each starting index was dropped only after its shortest good window had been measured.</p>`
        : `<p><span class="no">No window ever reached ${target}.</span> Even the whole list sums to only ${a.reduce((x, y) => x + y, 0)}, so <code>best</code> was never set and the answer is <b>0</b>.</p>`)
        + `<p>The last line reads: if <code>best</code> is still <code>${L('Integer.MAX_VALUE', 'float("inf")')}</code> return 0, otherwise return <code>best</code>. <code>${L('condition ? x : y', 'x if condition else y')}</code> is a short way to write that choice.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'minimum-size-subarray-sum',
    category: 'Sliding Window',
    title: 'Minimum Size Subarray Sum',
    subtitle: 'Grow until the sum is enough, then shrink',
    goal: 'Find the shortest run of neighbouring numbers whose sum is at least a target.',
    complexity: 'O(n) time · O(1) space',
    idea: 'Find the shortest stretch of neighbouring positive numbers that adds up to at least the target. Summing every stretch takes about n² work. Because all numbers are positive, adding on the right only raises the sum and dropping on the left only lowers it, so one window that grows until the sum is enough and then shrinks while it stays enough visits every useful stretch in a single pass.',
    insight: both(`<span class="k">sum = total of nums[left .. right]</span>
sum &lt; target    <span class="k">→ too small: grow right</span>
sum &gt;= target   <span class="k">→ measure, then drop nums[left]</span>`,
      `<span class="k">total = sum of nums[left .. right]</span>
total &lt; target    <span class="k">→ too small: grow right</span>
total &gt;= target   <span class="k">→ measure, then drop nums[left]</span>`),
    code: {
      lang: 'Java',
      lines: [
        'static int minSubArrayLen(int target, int[] nums) {',
        '    int left = 0, sum = 0, best = Integer.MAX_VALUE;',
        '    for (int right = 0; right < nums.length; right++) {',
        '        sum += nums[right];',
        '        while (sum >= target) {',
        '            best = Math.min(best, right - left + 1);',
        '            sum -= nums[left];',
        '            left++;',
        '        }',
        '    }',
        '    return best == Integer.MAX_VALUE ? 0 : best;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums, positive (up to 10)', type: 'ints', max: 10, min: 1, lo: 1, hi: 99, value: [2, 3, 1, 2, 4, 3] },
      { id: 'target', label: 'target', type: 'int', lo: 1, hi: 999, value: 7 },
    ],
    presets: [
      { label: 'target 7', values: { nums: [2, 3, 1, 2, 4, 3], target: 7 } },
      { label: 'one number is enough', values: { nums: [1, 4, 4], target: 4 } },
      { label: 'needs the whole list', values: { nums: [1, 2, 3, 4, 5], target: 15 } },
      { label: 'target out of reach (edge)', values: { nums: [1, 1, 1, 1, 1, 1], target: 11 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the number under right' },
      { tone: 'match', label: 'accepted: a new shortest window, and the answer at the end' },
      { tone: 'dim', label: 'ruled out: dropped from the left, finished as a starting point' },
      { label: 'shaded band = current window' },
    ],
    answerHint: 'No window has reached the target yet',
    openAt: 6,
    build,
  });
})();
