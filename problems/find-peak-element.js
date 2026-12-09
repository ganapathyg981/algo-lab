/* Find Peak Element: binary search without a sorted list. Step towards the higher neighbour; a peak must lie that way. */
(function () {
  const { recorder } = AlgoLab;

  function build({ nums }, L) {
    const a = nums.slice(), n = a.length;
    for (let i = 0; i + 1 < n; i++) if (a[i] === a[i + 1]) throw new Error('nums: two neighbours may not be equal (the problem promises this).');

    const r = recorder(['Search']);
    let lo = 0, hi = n - 1;
    const marks = {};
    let saidRounding = false, upSeen = 0, downSeen = 0;
    const range = (x, y) => x === y ? `position ${x}` : `positions ${x} to ${y}`;

    const views = (mid, extra) => [
      { type: 'array', kind: 'bars', label: 'nums (a taller bar is a larger number; beyond both ends counts as lower than everything)', items: a, marks: { ...marks, ...extra },
        pointers: { lo, hi, mid }, window: [lo, hi] },
      { type: 'vars', items: { lo, hi, mid: mid ?? '–', 'nums[mid]': mid == null ? '–' : a[mid], 'nums[mid + 1]': mid == null ? '–' : a[mid + 1] }, hot: mid == null ? [] : ['mid'] },
    ];

    r.step({
      lines: [1, 2], views: views(null),
      html: `<p><b>Goal:</b> find the position of <b>a peak</b>: a number larger than both of its neighbours. A number at an end of the list has only one neighbour to beat, because beyond the ends counts as lower than everything. If there are several peaks, any one of them is a correct answer.</p>`
        + `<p><b>The plan:</b> checking every number takes ${n} look${n > 1 ? 's' : ''}. The list is not sorted, but halving still works: compare a middle number with its right neighbour and move towards the <b>higher</b> of the two. Walking uphill must end at a peak, so that side is sure to contain one, and the other half can be thrown away.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(null),
      html: `<p><b>Reading the picture:</b> each bar is one number of <code>nums</code>, with the number and its position (counted from 0) printed under it. <code>lo</code> and <code>hi</code> are pointers, markers on the first and last position of the part that is sure to contain a peak, and the shaded band between them is that window. <code>mid</code> will mark the middle of the window. The chips show the same values as numbers.</p>`,
    });

    while (lo < hi) {
      const mid = lo + Math.floor((hi - lo) / 2);
      const rounds = (hi - lo) % 2 === 1 && !saidRounding;
      if (rounds) saidRounding = true;
      r.step({
        lines: [3, 4, 5], views: views(mid, { [mid]: 'read', [mid + 1]: 'read' }),
        html: `<p>A peak is somewhere in ${range(lo, hi)}. Compare the middle number with its right neighbour to see which of the two is higher.</p>`
          + `<div class="calc">mid = ${L(`${lo} + (${hi} - ${lo}) / 2`, `(${lo} + ${hi}) // 2`)} = <b>${mid}</b>${rounds ? ' (integer division rounds down)' : ''}, nums[${mid}] = <b>${a[mid]}</b>, nums[${mid + 1}] = <b>${a[mid + 1]}</b></div>`
          + (rounds ? L(`<p>${hi - lo} / 2 is ${(hi - lo) / 2}, but dividing two <code>int</code> values in Java drops the fraction, so it counts as ${Math.floor((hi - lo) / 2)}. Rounding down also means <code>mid</code> is always left of <code>hi</code>, so the neighbour <code>mid + 1</code> always exists.</p>`, `<p>${lo + hi} / 2 is ${(lo + hi) / 2}, but <code>//</code> is Python's integer division: it drops the fraction, so the result is ${Math.floor((lo + hi) / 2)}. Rounding down also means <code>mid</code> is always left of <code>hi</code>, so the neighbour <code>mid + 1</code> always exists.</p>`) : ''),
      });
      if (a[mid] < a[mid + 1]) {
        upSeen++;
        for (let k = lo; k <= mid; k++) marks[k] = 'dim';
        const oldLo = lo;
        lo = mid + 1;
        r.step({
          lines: [5], views: views(mid, { [mid]: 'read', [mid + 1]: 'read' }),
          html: `<p>${a[mid]} is smaller than ${a[mid + 1]}: the ground goes <b>up</b> to the right, so <code>mid</code> is not a peak. `
            + (upSeen === 1 ? `Imagine walking uphill from position ${mid + 1}. Either the numbers turn downwards somewhere, and the last number before the turn is a peak, or they keep rising to the end of the list, and then the last number is a peak. Either way a peak lies to the right. ` : `Walking uphill from position ${mid + 1} must reach a peak, so one lies to the right. `)
            + `Drop ${range(oldLo, mid)}: <code>lo = ${mid} + 1 = ${lo}</code>.</p>`,
        });
      } else {
        downSeen++;
        for (let k = mid + 1; k <= hi; k++) marks[k] = 'dim';
        const oldHi = hi;
        hi = mid;
        r.step({
          lines: [5, 6], views: views(mid, { [mid]: 'read' }),
          html: `<p>${a[mid]} is larger than ${a[mid + 1]}: the ground goes <b>down</b> to the right, so <code>mid</code> already beats its right neighbour. `
            + (downSeen === 1 ? `Now the uphill direction is to the left: either <code>mid</code> also beats its left neighbour and is a peak itself, or walking uphill to the left reaches one. So a peak is at <code>mid</code> or left of it. Keep <code>mid</code> and drop everything right of it` : `So a peak is at <code>mid</code> or left of it. Drop everything right of <code>mid</code>`)
            + ` (${range(mid + 1, oldHi)}): <code>hi = mid = ${hi}</code>.</p>`,
        });
      }
    }
    marks[lo] = 'match';
    const left = lo > 0 ? `its left neighbour ${a[lo - 1]}` : 'the empty space left of the list';
    const right = lo < n - 1 ? `its right neighbour ${a[lo + 1]}` : 'the empty space right of the list';
    r.step({
      lines: [8], views: views(null), done: true, answer: { label: 'Peak at index', text: lo },
      html: (n === 1
        ? `<p>The list has one number, so <code>lo</code> and <code>hi</code> both start at 0 and the loop <code>${L('while (lo &lt; hi)', 'while lo &lt; hi')}</code> never runs.</p>`
        : `<p><code>lo</code> and <code>hi</code> meet at position ${lo}, so the window holds a single position and the loop stops.</p>`)
        + `<p><span class="eq">Return ${lo}: the number ${a[lo]} is a peak.</span> This is correct because ${a[lo]} is larger than ${left} and larger than ${right}. The window was only ever moved towards the higher neighbour, so the numbers just outside it were always lower than the numbers just inside.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'find-peak-element',
    category: 'Binary Search',
    title: 'Find Peak Element',
    subtitle: 'Step towards the higher neighbour',
    goal: 'Find the position of any number that is larger than the numbers on both sides of it.',
    complexity: 'O(log n) time · O(1) space',
    idea: 'A peak is a number larger than both neighbours, where beyond the ends counts as lower than everything. Checking every number takes n looks. Compare a middle number with its right neighbour: walking uphill always ends at a peak, so the side with the higher number is sure to contain one and the other half can be dropped, even though the list is not sorted.',
    insight: `<span class="k">invariant: some peak is inside [lo, hi]</span>
nums[mid] &lt; nums[mid + 1]   <span class="k">→ uphill is to the right: lo = mid + 1</span>
nums[mid] &gt; nums[mid + 1]   <span class="k">→ mid or uphill to the left: hi = mid</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int findPeakElement(int[] nums) {',
        '    int lo = 0, hi = nums.length - 1;',
        '    while (lo < hi) {',
        '        int mid = lo + (hi - lo) / 2;',
        '        if (nums[mid] < nums[mid + 1]) lo = mid + 1;',
        '        else hi = mid;',
        '    }',
        '    return lo;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (neighbours must differ; up to 12)', type: 'ints', max: 12, min: 1, lo: 0, hi: 99, value: [1, 2, 1, 3, 5, 6, 4] },
    ],
    presets: [
      { label: 'two peaks (either is fine)', values: { nums: [1, 2, 1, 3, 5, 6, 4] } },
      { label: 'many ups and downs', values: { nums: [5, 9, 4, 7, 12, 8, 3, 6, 10, 15, 11, 2] } },
      { label: 'rising to the end', values: { nums: [2, 4, 7, 11, 16, 22] } },
      { label: 'a single number', values: { nums: [7] } },
    ],
    legend: [
      { tone: 'read', label: 'comparing: the middle number and its right neighbour' },
      { tone: 'match', label: 'accepted: a peak' },
      { tone: 'dim', label: 'ruled out: the half that is dropped (it may hold other peaks, but it is not needed)' },
      { label: 'shaded band = current window' },
    ],
    openAt: 2,
    build,
  });
})();
