/* Search Insert Position: ordinary binary search; when it fails, lo is left on the place the target belongs. */
(function () {
  const { recorder } = AlgoLab;

  function build({ nums, target }, L) {
    const a = [...new Set(nums)].sort((x, y) => x - y);   /* the problem gives distinct numbers in sorted order */
    const n = a.length;
    const r = recorder(['Search']);
    let lo = 0, hi = n - 1, found = -1;
    let saidRounding = false;
    const marks = {};

    const views = (mid, extra) => [
      { type: 'array', label: 'nums (sorted, no repeats)', items: a, marks: { ...marks, ...extra },
        pointers: { lo, hi: hi >= 0 ? hi : null, mid }, window: lo <= hi ? [lo, hi] : undefined },
      { type: 'vars', items: { target, lo, hi, mid: mid ?? '–' }, hot: mid == null ? [] : ['mid'] },
    ];

    r.step({
      lines: [2], views: views(null),
      html: `<p><b>Goal:</b> find the position of <b>${target}</b> in this sorted list. If ${target} is not in the list, give the position where it would have to be put in so the list stays sorted.</p>`
        + `<p><b>The plan:</b> walking through the list from the left can take as many looks as there are numbers. Instead, compare the middle number with ${target} and throw away the half that cannot matter. If ${target} never turns up, the marker <code>lo</code> ends up standing exactly on the place where it belongs.</p>`,
    });
    r.step({
      lines: [2], views: views(null),
      html: `<p><b>Reading the picture:</b> the row <code>nums</code> is the list, smallest to largest, with positions (indices) counted from 0 under each cell. <code>lo</code> and <code>hi</code> are pointers: markers on the first and last position still being searched, and the shaded band between them is that window. <code>mid</code> will mark the middle of the window, the one number looked at each round. The chips repeat <code>target</code>, <code>lo</code>, <code>hi</code> and <code>mid</code> as numbers.</p>`,
    });

    while (lo <= hi) {
      const mid = lo + Math.floor((hi - lo) / 2);
      const rounds = (hi - lo) % 2 === 1 && !saidRounding;
      if (rounds) saidRounding = true;
      r.step({
        lines: [3, 4], views: views(mid, { [mid]: 'read' }),
        html: `<p>${lo === hi ? `The window is down to position ${lo}. Look at it.` : `The window is positions ${lo} to ${hi}. Look at its middle.`}</p><div class="calc">${L(`mid = ${lo} + (${hi} - ${lo}) / 2`, `mid = (${lo} + ${hi}) // 2`)} = <b>${mid}</b>${rounds ? L(' (integer division rounds down)', ' (// rounds down)') : ''}, nums[${mid}] = <b>${a[mid]}</b></div>`
          + (rounds ? L(`<p>${hi - lo} / 2 is ${(hi - lo) / 2}, but dividing two <code>int</code> values in Java drops the fraction, so it counts as ${Math.floor((hi - lo) / 2)}.</p>`,
            `<p>${lo + hi} / 2 is ${(lo + hi) / 2}, but <code>//</code> is Python's floor division: it drops the fraction, so the result is ${mid}.</p>`) : ''),
      });
      if (a[mid] === target) {
        found = mid;
        r.step({
          lines: [5], views: views(mid, { [mid]: 'match' }), done: true, answer: { label: 'Found at index', text: mid },
          html: `<p><span class="eq">nums[${mid}] = ${a[mid]} is the target, so the answer is index ${mid}.</span> This is correct because the number itself was found there, so no inserting is needed.</p>`,
        });
        break;
      }
      if (a[mid] < target) {
        for (let k = lo; k <= mid; k++) marks[k] = 'dim';
        lo = mid + 1;
        r.step({
          lines: [5, 6], views: views(mid, { [mid]: 'read' }),
          html: `<p>${a[mid]} is smaller than ${target}. The list is sorted, so everything left of <code>mid</code> is smaller too. ${target} must sit to the right of all of them: <code>lo = ${mid} + 1 = ${lo}</code>.</p>`
            + `<p>Notice what <code>lo</code> now means: every number left of <code>lo</code> is known to be smaller than ${target}.</p>`,
        });
      } else {
        for (let k = mid; k <= hi; k++) marks[k] = 'dim';
        hi = mid - 1;
        r.step({
          lines: [5, 6, 7], views: views(mid, { [mid]: 'read' }),
          html: `<p>${a[mid]} is larger than ${target}. The list is sorted, so everything right of <code>mid</code> is larger too. ${target} must sit to the left of all of them: <code>hi = ${mid} - 1 = ${hi}</code>.</p>`
            + `<p>Notice what <code>hi</code> now means: every number right of <code>hi</code> is known to be larger than ${target}.</p>`
            + (hi < 0 ? `<p><code>hi</code> is now -1, one step before the first cell, so it has no cell to stand under.</p>` : ''),
        });
      }
    }
    if (found < 0) {
      const left = a.slice(0, lo), right = a.slice(lo);
      const where = lo === n ? `That is one past the last cell (the dashed box): ${target} goes at the very end.`
        : lo === 0 ? `That is the very front: ${target} goes before everything.`
          : `${target} goes between ${a[lo - 1]} and ${a[lo]}, and ${a[lo]} and everything after it shift one place to the right.`;
      r.step({
        lines: [9], views: views(null), done: true, answer: { label: 'Insert at index', text: lo },
        html: `<p><span class="no">The window is empty</span> (<code>lo = ${lo}</code> has passed <code>hi = ${hi}</code>), so ${target} is not in the list. <span class="eq">Return <code>lo = ${lo}</code>.</span> ${where}</p>`
          + `<p>This is correct because the search only ever moved <code>lo</code> past numbers smaller than ${target} (${left.length ? left.join(', ') : 'none here'}) and <code>hi</code> past numbers larger than it (${right.length ? right.join(', ') : 'none here'}), so index ${lo} is exactly where the smaller ones end.</p>`,
      });
    }
    return r.finish();
  }

  AlgoLab.register({
    id: 'search-insert-position',
    category: 'Binary Search',
    title: 'Search Insert Position',
    subtitle: 'When the search fails, lo marks where the target belongs',
    goal: 'Find where a number sits in a sorted list, or where it would have to be inserted to keep the list sorted.',
    complexity: 'O(log n) time · O(1) space',
    idea: 'Given a sorted list with no repeats and a target, return the target\'s index, or the index where it should be inserted. Scanning from the left takes n looks. Binary search halves the window each round, and when it ends without a hit, <code>lo</code> has stepped past every smaller number and nothing else, so <code>lo</code> is the insert position.',
    insight: `<span class="k">everything left of lo is smaller than target</span>
<span class="k">everything right of hi is larger than target</span>
window empty (lo &gt; hi)   <span class="k">→ target belongs at index lo</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int searchInsert(int[] nums, int target) {',
        '    int lo = 0, hi = nums.length - 1;',
        '    while (lo <= hi) {',
        '        int mid = lo + (hi - lo) / 2;',
        '        if (nums[mid] == target) return mid;',
        '        if (nums[mid] < target) lo = mid + 1;',
        '        else hi = mid - 1;',
        '    }',
        '    return lo;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (sorted for you, repeats removed, up to 12)', type: 'ints', max: 12, value: [1, 3, 5, 6, 8, 10, 12] },
      { id: 'target', label: 'target', type: 'int', value: 7 },
    ],
    presets: [
      { label: 'insert in the middle', values: { nums: [1, 3, 5, 6, 8, 10, 12], target: 7 } },
      { label: 'found', values: { nums: [1, 3, 5, 6], target: 5 } },
      { label: 'insert at the end', values: { nums: [1, 3, 5, 6], target: 7 } },
      { label: 'insert at the front', values: { nums: [1, 3, 5, 6], target: 0 } },
    ],
    legend: [
      { tone: 'read', label: 'comparing: the middle number, checked against the target (outside the band = just ruled out)' },
      { tone: 'match', label: 'accepted: the target, found' },
      { tone: 'dim', label: 'ruled out: numbers known to be smaller or larger than the target' },
      { label: 'shaded band = current window · dashed box = one past the end' },
    ],
    openAt: 3,
    build,
  });
})();
