/* Peak Index in a Mountain Array: binary search on the slope. Rising at mid means the peak is to the right. */
(function () {
  const { recorder } = AlgoLab;

  function build({ nums }, L) {
    const a = nums.slice(), n = a.length;
    let p = 0;
    while (p + 1 < n && a[p] < a[p + 1]) p++;
    let q = p;
    while (q + 1 < n && a[q] > a[q + 1]) q++;
    if (n < 3 || p === 0 || p === n - 1 || q !== n - 1) throw new Error('arr: enter a mountain: at least 3 numbers that strictly rise to one peak and then strictly fall, for example 1, 4, 6, 3, 2.');

    const r = recorder(['Search']);
    let lo = 0, hi = n - 1;
    const marks = {};
    let saidRounding = false, upSeen = 0, downSeen = 0;
    const range = (x, y) => x === y ? `position ${x}` : `positions ${x} to ${y}`;

    const views = (mid, extra) => [
      { type: 'array', kind: 'bars', label: 'arr (the mountain: a taller bar is a larger number)', items: a, marks: { ...marks, ...extra },
        pointers: { lo, hi, mid }, window: [lo, hi] },
      { type: 'vars', items: { lo, hi, mid: mid ?? '–', 'arr[mid]': mid == null ? '–' : a[mid], 'arr[mid + 1]': mid == null ? '–' : a[mid + 1] }, hot: mid == null ? [] : ['mid'] },
    ];

    r.step({
      lines: [1, 2], views: views(null),
      html: `<p><b>Goal:</b> this list is a <b>mountain array</b>: the numbers only rise up to one highest number, the peak, and then only fall. Find the position (index) of the peak.</p>`
        + `<p><b>The plan:</b> walking from the left until the numbers stop rising can take ${n} looks. Instead, look at one number in the middle and its right neighbour. If the ground is going up there, the peak is to the right. If it is going down, the peak is there or to the left. Either way half of the list is thrown away.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(null),
      html: `<p><b>Reading the picture:</b> each bar is one number of <code>arr</code>, with the number and its position (counted from 0) printed under it. <code>lo</code> and <code>hi</code> are pointers, markers on the first and last position where the peak could still be, and the shaded band between them is the window being searched. <code>mid</code> will mark the middle of the window. The chips show the same values as numbers.</p>`,
    });

    while (lo < hi) {
      const mid = lo + Math.floor((hi - lo) / 2);
      const rounds = (hi - lo) % 2 === 1 && !saidRounding;
      if (rounds) saidRounding = true;
      r.step({
        lines: [3, 4, 5], views: views(mid, { [mid]: 'read', [mid + 1]: 'read' }),
        html: `<p>The peak is somewhere in ${range(lo, hi)}. Compare the middle number with its right neighbour to see which way the ground slopes there.</p>`
          + `<div class="calc">${L(`mid = ${lo} + (${hi} - ${lo}) / 2`, `mid = (${lo} + ${hi}) // 2`)} = <b>${mid}</b>${rounds ? ' (integer division rounds down)' : ''}, arr[${mid}] = <b>${a[mid]}</b>, arr[${mid + 1}] = <b>${a[mid + 1]}</b></div>`
          + (rounds ? `<p>${L(`${hi - lo} / 2 is ${(hi - lo) / 2}, but dividing two <code>int</code> values in Java drops the fraction, so it counts as ${Math.floor((hi - lo) / 2)}.`, `${lo + hi} / 2 is ${(lo + hi) / 2}, but <code>//</code> is Python's integer division: it drops the fraction, so the result is ${mid}.`)} Rounding down also means <code>mid</code> is always left of <code>hi</code>, so the neighbour <code>mid + 1</code> always exists.</p>` : ''),
      });
      if (a[mid] < a[mid + 1]) {
        upSeen++;
        for (let k = lo; k <= mid; k++) marks[k] = 'dim';
        const oldLo = lo;
        lo = mid + 1;
        r.step({
          lines: [5], views: views(mid, { [mid]: 'read', [mid + 1]: 'read' }),
          html: `<p>${a[mid]} is smaller than ${a[mid + 1]}: the ground is still going <b>up</b> at <code>mid</code>. `
            + (upSeen === 1 ? `The peak is the highest point, so it cannot be <code>mid</code> or anything left of it. It must be to the right. ` : `So the peak is to the right of <code>mid</code>. `)
            + `Drop ${range(oldLo, mid)}: <code>lo = ${mid} + 1 = ${lo}</code>.</p>`,
        });
      } else {
        downSeen++;
        for (let k = mid + 1; k <= hi; k++) marks[k] = 'dim';
        const oldHi = hi;
        hi = mid;
        r.step({
          lines: [5, 6], views: views(mid, { [mid]: 'read' }),
          html: `<p>${a[mid]} is larger than ${a[mid + 1]}: the ground is going <b>down</b> after <code>mid</code>. `
            + (downSeen === 1 ? `Once a mountain starts falling it never rises again, so the peak is at <code>mid</code> or to its left. Keep <code>mid</code>, because it may be the peak itself, and drop everything right of it` : `So the peak is at <code>mid</code> or left of it. Drop everything right of <code>mid</code>`)
            + ` (${range(mid + 1, oldHi)}): <code>hi = mid = ${hi}</code>.</p>`,
        });
      }
    }
    marks[lo] = 'match';
    r.step({
      lines: [8], views: views(null), done: true, answer: { label: 'Peak at index', text: lo },
      html: `<p><code>lo</code> and <code>hi</code> meet at position ${lo}, so the window holds a single position and the loop stops.</p>`
        + `<p><span class="eq">Return ${lo}: the peak, with value ${a[lo]}.</span> This is correct because every dropped position was either on a stretch that was still rising (so not the top) or to the right of a place where the ground was already falling. The peak was never dropped, so it is the one position left.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'peak-index-in-a-mountain-array',
    category: 'Binary Search',
    title: 'Peak Index in a Mountain Array',
    subtitle: 'Follow the slope uphill, half a window at a time',
    goal: 'Find the position of the highest number in a list that rises to one peak and then falls.',
    complexity: 'O(log n) time · O(1) space',
    idea: 'A mountain array rises to a single peak and then falls. Scanning for the largest number takes n looks. Comparing one middle number with its right neighbour tells you which side of the peak you are on: rising means the peak is to the right, falling means it is here or to the left. So half of the window can be dropped each time.',
    insight: `<span class="k">invariant: the peak is inside [lo, hi]</span>
arr[mid] &lt; arr[mid + 1]   <span class="k">→ still climbing: lo = mid + 1</span>
arr[mid] &gt; arr[mid + 1]   <span class="k">→ already falling: hi = mid</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int peakIndexInMountainArray(int[] arr) {',
        '    int lo = 0, hi = arr.length - 1;',
        '    while (lo < hi) {',
        '        int mid = lo + (hi - lo) / 2;',
        '        if (arr[mid] < arr[mid + 1]) lo = mid + 1;',
        '        else hi = mid;',
        '    }',
        '    return lo;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'arr (rises to one peak, then falls; 3 to 12 numbers)', type: 'ints', max: 12, min: 3, lo: 0, hi: 99, value: [1, 3, 5, 8, 12, 17, 23, 20, 14, 6, 2] },
    ],
    presets: [
      { label: 'peak right of the middle', values: { nums: [1, 3, 5, 8, 12, 17, 23, 20, 14, 6, 2] } },
      { label: 'peak near the left end', values: { nums: [4, 30, 26, 21, 17, 12, 9, 5, 3, 1] } },
      { label: 'peak near the right end', values: { nums: [0, 2, 5, 9, 14, 20, 27, 35, 11] } },
      { label: 'smallest mountain', values: { nums: [0, 10, 5] } },
    ],
    legend: [
      { tone: 'read', label: 'comparing: the middle number and its right neighbour' },
      { tone: 'match', label: 'accepted: the peak' },
      { tone: 'dim', label: 'ruled out: positions that cannot be the peak' },
      { label: 'shaded band = current window' },
    ],
    openAt: 2,
    build,
  });
})();
