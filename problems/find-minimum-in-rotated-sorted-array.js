/* Find Minimum In Rotated Sorted Array: binary search that compares the middle with the right end. */
(function () {
  const { recorder } = AlgoLab;

  function build({ nums }, L) {
    const a = nums.slice(), n = a.length;
    let drops = 0;
    for (let k = 0; k + 1 < n; k++) {
      if (a[k] === a[k + 1]) throw new Error('nums: every number must be different.');
      if (a[k] > a[k + 1]) drops++;
    }
    if (drops > 1 || (drops === 1 && a[n - 1] > a[0])) throw new Error('nums: enter a sorted list that was rotated, for example 4, 5, 6, 1, 2, 3.');

    const r = recorder(['Search']);
    let lo = 0, hi = n - 1;
    let saidRounding = false, bigSeen = 0, smallSeen = 0;
    const marks = {};

    const views = (mid, extra) => [
      { type: 'array', label: 'nums (sorted, then rotated)', items: a, marks: { ...marks, ...extra },
        pointers: { lo, hi, mid }, window: [lo, hi] },
      { type: 'vars', items: { lo, hi, mid: mid ?? '–' }, hot: mid == null ? [] : ['mid'] },
    ];

    r.step({
      lines: [2], views: views(null),
      html: `<p><b>Goal:</b> find the smallest number in <code>[${a.join(', ')}]</code>. The list was sorted smallest to largest and then <b>rotated</b>: some numbers were taken off the front and put on the back, in the same order.</p>`
        + `<p><b>The plan:</b> reading every number takes n looks. Instead, compare the middle number with the last number of the window. That one comparison tells which half holds the smallest number, so the other half is thrown away each round.</p>`,
    });
    r.step({
      lines: [2], views: views(null),
      html: `<p><b>Reading the picture:</b> the row <code>nums</code> is the list, with positions (indices) counted from 0. <code>lo</code> and <code>hi</code> are pointers, markers on the first and last position that could still hold the smallest number, and the shaded band between them is the window still being searched. <code>mid</code> will mark the middle of the window. The chips repeat <code>lo</code>, <code>hi</code> and <code>mid</code> as numbers.</p>`,
    });

    while (lo < hi) {
      const mid = lo + Math.floor((hi - lo) / 2);
      const rounds = (hi - lo) % 2 === 1 && !saidRounding;
      if (rounds) saidRounding = true;
      const big = a[mid] > a[hi];
      const first = big ? bigSeen === 0 : smallSeen === 0;
      r.step({
        lines: [3, 4], views: views(mid, { [mid]: 'read', [hi]: 'read' }),
        html: `<p>The window still holds ${hi - lo + 1} numbers, so look at its middle and compare it with the number under <code>hi</code>.</p>`
          + `<div class="calc">mid = ${L(`${lo} + (${hi} - ${lo}) / 2`, `(${lo} + ${hi}) // 2`)} = <b>${mid}</b>${rounds ? ' (integer division rounds down)' : ''}, nums[${mid}] = <b>${a[mid]}</b>, nums[${hi}] = <b>${a[hi]}</b></div>`
          + (rounds ? L(`<p>${hi - lo} / 2 is ${(hi - lo) / 2}, but dividing two <code>int</code> values in Java drops the fraction, so it counts as ${Math.floor((hi - lo) / 2)}.</p>`, `<p>${lo + hi} / 2 is ${(lo + hi) / 2}, but <code>//</code> is Python's integer division: it drops the fraction, so the result is ${Math.floor((lo + hi) / 2)}.</p>`) : ''),
      });
      if (big) {
        bigSeen++;
        for (let k = lo; k <= mid; k++) marks[k] = 'dim';
        const oldLo = lo;
        lo = mid + 1;
        r.step({
          lines: [5], views: views(mid, { [mid]: 'read', [hi]: 'read' }),
          html: `<p>${a[mid]} is larger than ${a[hi]}. `
            + (first ? `In a sorted stretch the numbers only go up, so a middle that is larger than the end means the numbers <b>drop</b> somewhere to the right of <code>mid</code>. The smallest number sits right after that drop. ` : `So the drop, and the smallest number, are to the right of <code>mid</code>. `)
            + `Positions ${oldLo} to ${mid} cannot hold it: <code>lo = ${mid} + 1 = ${lo}</code>.</p>`,
        });
      } else {
        smallSeen++;
        for (let k = mid + 1; k <= hi; k++) marks[k] = 'dim';
        const oldHi = hi;
        hi = mid;
        r.step({
          lines: [5, 6], views: views(mid, { [mid]: 'read' }),
          html: `<p>${a[mid]} is smaller than ${a[oldHi]}. `
            + (first ? `So there is no drop between <code>mid</code> and <code>hi</code>: that stretch only goes up, and nothing in it is smaller than ${a[mid]}. ` : `So positions ${mid} to ${oldHi} only go up. `)
            + `Drop everything right of <code>mid</code>, but keep <code>mid</code> itself, because ${a[mid]} might be the smallest: <code>hi = mid = ${hi}</code>.</p>`,
        });
      }
    }
    r.step({
      lines: [8], views: views(null, { [lo]: 'match' }), done: true, answer: { label: 'Minimum', text: a[lo] },
      html: n === 1
        ? `<p><span class="eq">The list has one number, so ${a[lo]} is the smallest.</span> <code>lo</code> and <code>hi</code> start on the same position, the loop never runs, and the code returns <code>nums[${lo}] = ${a[lo]}</code>.</p>`
        : `<p><span class="eq">The minimum is ${a[lo]}, at index ${lo}.</span> <code>lo</code> and <code>hi</code> now sit on the same position, so the window holds one number. Every round threw away only numbers that could not be the smallest, so the one that is left must be it.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'find-minimum-in-rotated-sorted-array',
    category: 'Binary Search',
    title: 'Find Minimum In Rotated Sorted Array',
    subtitle: 'Compare the middle with the right end',
    goal: 'Find the smallest number in a sorted list whose front part was moved to the back.',
    complexity: 'O(log n) time · O(1) space',
    idea: 'A sorted list of different numbers was rotated: a few numbers from the front were moved to the back. Find the smallest one. Reading every number takes n steps. Comparing the middle number with the last number of the window shows which half contains the drop from large to small, and the smallest number sits right after that drop.',
    insight: `<span class="k">invariant: the minimum is always inside [lo, hi]</span>
nums[mid] &gt; nums[hi]   <span class="k">→ the drop is right of mid: lo = mid + 1</span>
nums[mid] &lt; nums[hi]   <span class="k">→ mid..hi only rises: hi = mid (keep mid)</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int findMin(int[] nums) {',
        '    int lo = 0, hi = nums.length - 1;',
        '    while (lo < hi) {',
        '        int mid = lo + (hi - lo) / 2;',
        '        if (nums[mid] > nums[hi]) lo = mid + 1;',
        '        else hi = mid;',
        '    }',
        '    return nums[lo];',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (rotated sorted list, all different, up to 12)', type: 'ints', max: 12, value: [4, 5, 6, 7, 0, 1, 2] },
    ],
    presets: [
      { label: 'rotated by 4', values: { nums: [4, 5, 6, 7, 0, 1, 2] } },
      { label: 'minimum near the end', values: { nums: [12, 15, 18, 21, 24, 27, 30, 33, 3, 6, 9] } },
      { label: 'not rotated', values: { nums: [11, 13, 15, 17] } },
      { label: 'one number', values: { nums: [5] } },
    ],
    legend: [
      { tone: 'read', label: 'comparing: the middle number and the number under hi' },
      { tone: 'match', label: 'accepted: the smallest number' },
      { tone: 'dim', label: 'ruled out: the part that cannot hold the smallest number' },
      { label: 'shaded band = current window' },
    ],
    openAt: 2,
    build,
  });
})();
