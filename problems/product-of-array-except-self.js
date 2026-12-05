/* Product of Array Except Self: a prefix pass writes "product of everything on my left", a suffix pass multiplies in the right side. */
(function () {
  const { recorder } = AlgoLab;

  function build({ nums }) {
    const n = nums.length;
    if (n < 2) throw new Error('nums needs at least two numbers.');
    const r = recorder(['Left to right: products of the left side', 'Right to left: multiply in the right side']);
    const res = Array(n).fill(null);
    let prefix = 1, suffix = null;
    const shown = {};
    const repeat = (kind, keep) => (shown[kind] = (shown[kind] || 0) + 1) > keep;
    const p = v => (v < 0 ? `(${v})` : String(v));          /* negative numbers in brackets inside a calc */
    const list = a => '[' + a.join(', ') + ']';
    const mul = a => (a.length ? a.map(p).join(' × ') : 'nothing');

    /* o: i, window, numMarks, resMarks, hot */
    const views = (o = {}) => [
      { type: 'array', label: 'nums', items: nums, marks: o.numMarks || {}, pointers: { i: o.i ?? null }, window: o.window },
      { type: 'array', label: 'res', items: res.map(v => (v == null ? '' : v)), marks: o.resMarks || {}, pointers: { i: o.i ?? null } },
      { type: 'vars', items: { prefix, suffix: suffix ?? '–' }, hot: o.hot || [] },
    ];

    r.step({
      phase: 0, lines: [2, 3, 4], views: views(),
      html: `<p><b>Goal:</b> for every position in ${list(nums)}, work out the product (the result of multiplying) of all the <i>other</i> numbers, leaving out the number at that position. Division is not allowed.</p>`
        + `<p><b>The plan:</b> multiplying all the others afresh for every position repeats the same work again and again (n × n steps). The trick: "all the others" is everything on the left times everything on the right. One walk left to right collects the left products, one walk right to left multiplies in the right products.</p>`,
    });
    r.step({
      lines: [2, 3, 4], views: views(),
      html: `<p><b>Reading the picture:</b> the row <code>nums</code> is the input, with positions (indices) counted from 0, and <code>res</code> below it is the answer being filled, one cell per position. <code>i</code> marks the position being worked on. The chip <code>prefix</code> is a running product of the numbers left of <code>i</code>, shown as a shaded band on <code>nums</code>; <code>suffix</code> will do the same for the numbers right of <code>i</code>. Both start at 1, because multiplying by 1 changes nothing.</p>`,
    });

    /* Pass 1 */
    let sawZero = false;
    for (let i = 0; i < n; i++) {
      const left = nums.slice(0, i);
      res[i] = prefix;
      const win = i > 0 ? [0, i - 1] : undefined;
      r.step({
        phase: 0, lines: [5, 6], routine: repeat('w1', 2) && i !== n - 1, recap: `res[${i}] = ${prefix}, the product of everything left of index ${i}`,
        views: views({ i, window: win, numMarks: { [i]: 'cur' }, resMarks: { [i]: 'cur' } }),
        html: (i === 0
          ? `<p>Start at index 0. Nothing is to the left of it, and <code>prefix</code> is still its starting value 1. Write that into <code>res[0]</code>.</p>`
          : `<p>Index ${i}. <code>prefix</code> holds the product of everything to the left, the shaded cells: ${left.length === 1 ? 'just ' + left[0] : mul(left) + ' = ' + prefix}. Write it into <code>res[${i}]</code>. The number at index ${i} itself, ${nums[i]}, is left out.</p>`)
          + `<div class="calc">res[${i}] = prefix = <b>${prefix}</b></div>`,
      });
      const old = prefix;
      prefix = prefix * nums[i];
      const zero = nums[i] === 0 && !sawZero;
      if (zero) sawZero = true;
      r.step({
        phase: 0, lines: [7], routine: repeat('p1', 2) && !zero, recap: `prefix = ${p(old)} × ${p(nums[i])} = ${prefix}`,
        views: views({ i, window: [0, i], numMarks: { [i]: 'cur' }, hot: ['prefix'] }),
        html: `<p>Now take ${nums[i]} into <code>prefix</code>, ready for the next position, which has ${nums[i]} on its left.</p>`
          + `<div class="calc">prefix = ${p(old)} × ${p(nums[i])} = <b>${prefix}</b></div>`
          + (zero ? `<p>A zero. From here on <code>prefix</code> is 0 and stays 0, so every position to the right of index ${i} gets 0. That is correct: each of them has this zero among its "other" numbers.</p>` : ''),
      });
    }

    /* Pass 2 */
    suffix = 1;
    r.step({
      phase: 1, lines: [9, 10], views: views({ hot: ['suffix'], resMarks: {} }),
      html: `<p>The first walk is over. Each <code>res[i]</code> now holds the product of everything <b>left</b> of <code>i</code>: ${list(res)}. Half of the answer is in place.</p>`
        + `<p>Now walk back from the last index to the first, carrying <code>suffix = 1</code>: the product of everything <b>right</b> of <code>i</code>. Multiplying each cell by it completes the answer.</p>`,
    });
    const final = {};
    let sawZero2 = false;
    for (let i = n - 1; i >= 0; i--) {
      const right = nums.slice(i + 1);
      const oldRes = res[i];
      res[i] = oldRes * suffix;
      if (Object.is(res[i], -0)) res[i] = 0;
      final[i] = 'match';
      const win = i < n - 1 ? [i + 1, n - 1] : undefined;
      r.step({
        phase: 1, lines: [10, 11],
        views: views({ i, window: win, numMarks: { [i]: 'cur' }, resMarks: { ...final, [i]: 'cur' } }),
        html: (i === n - 1
          ? `<p>Start at the last index, ${i}. Nothing is to the right of it, so <code>suffix</code> is 1 and <code>res[${i}]</code> keeps its value.</p>`
          : `<p>Index ${i}. <code>res[${i}]</code> holds the left side, ${oldRes}. <code>suffix</code> holds the right side, the shaded cells: ${right.length === 1 ? 'just ' + right[0] : mul(right) + ' = ' + suffix}. Left times right is every number except ${nums[i]} itself.</p>`)
          + `<div class="calc">res[${i}] = ${p(oldRes)} × ${p(suffix)} = <b>${res[i]}</b></div>`,
      });
      if (i > 0) {
        const old = suffix;
        suffix = suffix * nums[i];
        if (Object.is(suffix, -0)) suffix = 0;
        const zero = nums[i] === 0 && !sawZero2;
        if (zero) sawZero2 = true;
        r.step({
          phase: 1, lines: [12], routine: repeat('p2', 2) && !zero, recap: `suffix = ${p(old)} × ${p(nums[i])} = ${suffix}`,
          views: views({ i, window: [i, n - 1], numMarks: { [i]: 'cur' }, resMarks: { ...final }, hot: ['suffix'] }),
          html: `<p>Take ${nums[i]} into <code>suffix</code>, ready for the next position to the left, which has ${nums[i]} on its right.</p>`
            + `<div class="calc">suffix = ${p(old)} × ${p(nums[i])} = <b>${suffix}</b></div>`
            + (zero ? `<p>The zero again, this time from the right: every position left of index ${i} will be multiplied by 0.</p>` : ''),
        });
      }
    }

    r.step({
      phase: 1, lines: [14], done: true, answer: { label: 'Products except self', slots: res.map(String) },
      views: views({ resMarks: final }),
      html: `<p><span class="eq">The answer is ${list(res)}.</span> For example ${n > 2 ? `res[1] = ${mul(nums.filter((_, j) => j !== 1))} = ${res[1]}` : `res[0] = ${p(nums[1])} = ${res[0]}`}.</p>`
        + `<p>This is correct because each cell was first given the product of everything on its left and then multiplied by the product of everything on its right, and those two groups together are exactly all the other numbers. Two walks over the list, and no division.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'product-of-array-except-self',
    category: 'Arrays & Hashing',
    title: 'Product of Array Except Self',
    subtitle: 'Left products in one pass, right products in a second pass',
    goal: 'For every position in a list, find the product of all the other numbers, without dividing.',
    complexity: 'O(n) time · O(1) extra space',
    idea: 'For each position, multiply together every number except the one there, without using division. Doing that from scratch for each position takes n × n steps. Instead notice that "all the others" is the product of everything on the left times the product of everything on the right: a first pass writes the left products, a second pass, going backwards, multiplies in the right products.',
    insight: `res[i] = (product of nums[0..i-1]) × (product of nums[i+1..n-1])
pass 1: res[i] = prefix;        prefix *= nums[i]   <span class="k">left → right</span>
pass 2: res[i] *= suffix;       suffix *= nums[i]   <span class="k">right → left</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int[] productExceptSelf(int[] nums) {',
        '    int n = nums.length;',
        '    int[] res = new int[n];',
        '    int prefix = 1;',
        '    for (int i = 0; i < n; i++) {',
        '        res[i] = prefix;',
        '        prefix = prefix * nums[i];',
        '    }',
        '    int suffix = 1;',
        '    for (int i = n - 1; i >= 0; i--) {',
        '        res[i] = res[i] * suffix;',
        '        suffix = suffix * nums[i];',
        '    }',
        '    return res;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (2 to 8, each from -9 to 9)', type: 'ints', max: 8, min: 2, lo: -9, hi: 9, value: [1, 2, 3, 4] },
    ],
    presets: [
      { label: '[1, 2, 3, 4]', values: { nums: [1, 2, 3, 4] } },
      { label: 'one zero, negatives', values: { nums: [-1, 1, 0, -3, 3] } },
      { label: 'two zeros', values: { nums: [2, 0, 4, 0, 5] } },
      { label: 'two numbers', values: { nums: [3, 7] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: position i, and the cell of res being written' },
      { tone: 'match', label: 'accepted: a finished cell of the answer' },
      { label: 'shaded band = the numbers already multiplied into prefix (pass 1) or suffix (pass 2)' },
    ],
    answerHint: 'Complete after the second pass',
    openAt: 4,
    build,
  });
})();
