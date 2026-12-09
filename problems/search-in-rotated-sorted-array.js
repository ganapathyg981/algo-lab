/* Search In Rotated Sorted Array: one half of every window is sorted; use it to decide where the target can be. */
(function () {
  const { recorder } = AlgoLab;

  function build({ nums, target }, L) {
    const a = nums.slice(), n = a.length;
    let drops = 0;
    for (let k = 0; k + 1 < n; k++) {
      if (a[k] === a[k + 1]) throw new Error('nums: every number must be different.');
      if (a[k] > a[k + 1]) drops++;
    }
    if (drops > 1 || (drops === 1 && a[n - 1] > a[0])) throw new Error('nums: enter a sorted list that was rotated, for example 4, 5, 6, 1, 2, 3.');

    const r = recorder(['Search']);
    let lo = 0, hi = n - 1, found = -1;
    let saidRounding = false, leftSeen = 0, rightSeen = 0;
    const marks = {};

    const views = (mid, extra) => [
      { type: 'array', label: 'nums (sorted, then rotated)', items: a, marks: { ...marks, ...extra },
        pointers: { lo, hi, mid }, window: lo <= hi ? [lo, hi] : undefined },
      { type: 'vars', items: { target, lo, hi, mid: mid ?? '–' }, hot: mid == null ? [] : ['mid'] },
    ];
    const range = (x, y) => x === y ? `position ${x}` : `positions ${x} to ${y}`;

    r.step({
      lines: [2], views: views(null),
      html: `<p><b>Goal:</b> find the position of <b>${target}</b> in <code>[${a.join(', ')}]</code>, or report -1 if it is not there. The list was sorted and then <b>rotated</b>: some numbers were taken off the front and put on the back, in the same order.</p>`
        + `<p><b>The plan:</b> checking every number takes n looks. Plain binary search does not work because the whole list is not sorted. But when a rotated list is cut in the middle, at least one of the two halves is fully sorted. In a sorted half the first and last number tell at once whether ${target} can be inside, so half of the window is thrown away each round.</p>`,
    });
    r.step({
      lines: [2], views: views(null),
      html: `<p><b>Reading the picture:</b> the row <code>nums</code> is the list, with positions (indices) counted from 0. <code>lo</code> and <code>hi</code> are pointers, markers on the first and last position that could still hold ${target}, and the shaded band between them is the window still being searched. <code>mid</code> will mark the middle of the window. The chips show <code>target</code>, <code>lo</code>, <code>hi</code> and <code>mid</code> as numbers.</p>`,
    });

    while (lo <= hi) {
      const mid = lo + Math.floor((hi - lo) / 2);
      const rounds = (hi - lo) % 2 === 1 && !saidRounding;
      if (rounds) saidRounding = true;
      if (a[mid] === target) {
        found = mid;
        r.step({
          lines: [3, 4, 5], views: views(mid, { [mid]: 'match' }), done: true, answer: { label: 'Found at index', text: mid },
          html: `<div class="calc">${L(`mid = ${lo} + (${hi} - ${lo}) / 2`, `mid = (${lo} + ${hi}) // 2`)} = <b>${mid}</b>, nums[${mid}] = <b>${a[mid]}</b></div>`
            + `<p><span class="eq">nums[${mid}] = ${a[mid]} is the target, so the answer is index ${mid}.</span> It is correct because the code read this exact cell and saw ${target} in it.</p>`,
        });
        break;
      }
      r.step({
        lines: [3, 4, 5], views: views(mid, { [mid]: 'read' }),
        html: `<p>Look at the middle of the window.</p><div class="calc">${L(`mid = ${lo} + (${hi} - ${lo}) / 2`, `mid = (${lo} + ${hi}) // 2`)} = <b>${mid}</b>${rounds ? ' (integer division rounds down)' : ''}, nums[${mid}] = <b>${a[mid]}</b></div>`
          + `<p>${a[mid]} is not ${target}, so the search goes on.</p>`
          + (rounds ? L(`<p>${hi - lo} / 2 is ${(hi - lo) / 2}, but dividing two <code>int</code> values in Java drops the fraction, so it counts as ${Math.floor((hi - lo) / 2)}.</p>`,
            `<p>${lo + hi} / 2 is ${(lo + hi) / 2}, but <code>//</code> is Python's integer division: it drops the fraction, so the result is ${mid}.</p>`) : ''),
      });

      if (a[lo] <= a[mid]) {
        leftSeen++;
        const single = lo === mid;
        r.step({
          lines: [6], views: views(mid, { [lo]: 'read', [mid]: 'read' }),
          html: `<p><b>Which half is sorted?</b> Compare the first number of the window with the middle one.</p>`
            + `<div class="calc">nums[lo] = nums[${lo}] = <b>${a[lo]}</b> ${single ? '=' : '≤'} nums[mid] = nums[${mid}] = <b>${a[mid]}</b></div>`
            + (single
              ? `<p><code>lo</code> and <code>mid</code> are the same position, so the left half is the single number ${a[lo]}. One number is always sorted, so the code treats the <b>left half</b> as the sorted one.</p>`
              : leftSeen === 1
                ? `<p>The list has only one place where the numbers drop from large to small. If that drop were between <code>lo</code> and <code>mid</code>, the number at <code>lo</code> would be larger than the one at <code>mid</code>. It is not, so the <b>left half</b>, ${range(lo, mid)}, climbs from ${a[lo]} to ${a[mid]} with no drop: it is sorted.</p>`
                : `<p>${a[lo]} is not larger than ${a[mid]}, so there is no drop between them: the <b>left half</b>, ${range(lo, mid)}, is sorted from ${a[lo]} up to ${a[mid]}.</p>`),
        });
        const inside = a[lo] <= target && target < a[mid];
        if (inside) {
          for (let k = mid; k <= hi; k++) marks[k] = 'dim';
          const oldHi = hi;
          hi = mid - 1;
          r.step({
            lines: [7], views: views(mid, { [mid]: 'read' }),
            html: `<p><b>Can ${target} be in the sorted left half?</b></p><div class="calc">is ${a[lo]} ≤ ${target} and ${target} &lt; ${a[mid]}? <b>yes</b></div>`
              + `<p>A sorted stretch holds every one of its numbers between its first and its last, so ${target} can only be in the left half. Drop <code>mid</code> and everything right of it (${range(mid, oldHi)}): <code>hi = ${mid} - 1 = ${hi}</code>.</p>`,
          });
        } else {
          for (let k = lo; k <= mid; k++) marks[k] = 'dim';
          const oldLo = lo;
          lo = mid + 1;
          r.step({
            lines: [7, 8], views: views(mid, { [mid]: 'read' }),
            html: `<p><b>Can ${target} be in the sorted left half?</b></p><div class="calc">is ${a[oldLo]} ≤ ${target} and ${target} &lt; ${a[mid]}? <b>no</b> (${target < a[oldLo] ? `${target} is smaller than ${a[oldLo]}` : `${target} is larger than ${a[mid]}`})</div>`
              + (oldLo === mid
                ? `<p>The left half is only the number ${a[mid]}, and that is not ${target}. So drop it (position ${mid}): <code>lo = ${mid} + 1 = ${lo}</code>.</p>`
                : `<p>The left half holds only numbers from ${a[oldLo]} to ${a[mid]}, and ${target} is outside that range. So drop the whole left half (${range(oldLo, mid)}): <code>lo = ${mid} + 1 = ${lo}</code>.</p>`),
          });
        }
      } else {
        rightSeen++;
        r.step({
          lines: [6, 9], views: views(mid, { [lo]: 'read', [mid]: 'read' }),
          html: `<p><b>Which half is sorted?</b> Compare the first number of the window with the middle one.</p>`
            + `<div class="calc">nums[lo] = nums[${lo}] = <b>${a[lo]}</b> &gt; nums[mid] = nums[${mid}] = <b>${a[mid]}</b></div>`
            + (rightSeen === 1
              ? `<p>${a[lo]} is larger than ${a[mid]}, so the numbers drop somewhere between <code>lo</code> and <code>mid</code>: the left half is not sorted. The list has only one drop, so the <b>right half</b>, ${range(mid, hi)}, has none: it climbs from ${a[mid]} to ${a[hi]} and is sorted.</p>`
              : `<p>The one drop is between <code>lo</code> and <code>mid</code>, so the <b>right half</b>, ${range(mid, hi)}, is sorted from ${a[mid]} up to ${a[hi]}.</p>`),
        });
        const inside = a[mid] < target && target <= a[hi];
        if (inside) {
          for (let k = lo; k <= mid; k++) marks[k] = 'dim';
          const oldLo = lo;
          lo = mid + 1;
          r.step({
            lines: [10], views: views(mid, { [mid]: 'read' }),
            html: `<p><b>Can ${target} be in the sorted right half?</b></p><div class="calc">is ${a[mid]} &lt; ${target} and ${target} ≤ ${a[hi]}? <b>yes</b></div>`
              + `<p>A sorted stretch holds every one of its numbers between its first and its last, so ${target} can only be in the right half. Drop <code>mid</code> and everything left of it (${range(oldLo, mid)}): <code>lo = ${mid} + 1 = ${lo}</code>.</p>`,
          });
        } else {
          for (let k = mid; k <= hi; k++) marks[k] = 'dim';
          const oldHi = hi;
          hi = mid - 1;
          r.step({
            lines: [10, 11], views: views(mid, { [mid]: 'read' }),
            html: `<p><b>Can ${target} be in the sorted right half?</b></p><div class="calc">is ${a[mid]} &lt; ${target} and ${target} ≤ ${a[oldHi]}? <b>no</b> (${target < a[mid] ? `${target} is smaller than ${a[mid]}` : `${target} is larger than ${a[oldHi]}`})</div>`
              + `<p>The right half holds only numbers from ${a[mid]} to ${a[oldHi]}, and ${target} is outside that range. So drop the whole right half (${range(mid, oldHi)}): <code>hi = ${mid} - 1 = ${hi}</code>.</p>`,
          });
        }
      }
    }
    if (found < 0) {
      r.step({
        lines: [14], views: views(null), done: true, answer: { label: 'Result', text: '-1 (not found)' },
        html: `<p><span class="no">The window is empty</span> (<code>lo = ${lo}</code> passed <code>hi = ${hi}</code>), so ${target} is not in the list and the code returns -1. This is correct because every round dropped only a part that could not hold ${target}, and now nothing is left.</p>`,
      });
    }
    return r.finish();
  }

  AlgoLab.register({
    id: 'search-in-rotated-sorted-array',
    category: 'Binary Search',
    title: 'Search In Rotated Sorted Array',
    subtitle: 'One half is always sorted: use it to decide',
    goal: 'Find where a number sits in a sorted list whose front part was moved to the back, or learn that it is not there.',
    complexity: 'O(log n) time · O(1) space',
    idea: 'A sorted list of different numbers was rotated, and you must find a target in it. Checking every number takes n steps. Cut the window in the middle: the list has only one drop from large to small, so at least one half has no drop and is sorted. The first and last number of that sorted half tell whether the target is inside it.',
    insight: `<span class="k">invariant: if target exists, it is inside [lo, hi]</span>
nums[lo] &lt;= nums[mid]  <span class="k">→ left half lo..mid is sorted</span>
otherwise             <span class="k">→ right half mid..hi is sorted</span>
target inside the sorted half? <span class="k">keep it, else keep the other</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int search(int[] nums, int target) {',
        '    int lo = 0, hi = nums.length - 1;',
        '    while (lo <= hi) {',
        '        int mid = lo + (hi - lo) / 2;',
        '        if (nums[mid] == target) return mid;',
        '        if (nums[lo] <= nums[mid]) {          // left half is sorted',
        '            if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;',
        '            else lo = mid + 1;',
        '        } else {                              // right half is sorted',
        '            if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;',
        '            else hi = mid - 1;',
        '        }',
        '    }',
        '    return -1;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (rotated sorted list, all different, up to 12)', type: 'ints', max: 12, value: [4, 5, 6, 7, 0, 1, 2] },
      { id: 'target', label: 'target', type: 'int', value: 0 },
    ],
    presets: [
      { label: 'found after the drop', values: { nums: [4, 5, 6, 7, 0, 1, 2], target: 0 } },
      { label: 'found before the drop', values: { nums: [15, 18, 21, 24, 27, 30, 3, 6, 9, 12], target: 18 } },
      { label: 'not found', values: { nums: [4, 5, 6, 7, 0, 1, 2], target: 3 } },
      { label: 'one number', values: { nums: [1], target: 0 } },
    ],
    legend: [
      { tone: 'read', label: 'comparing: the numbers read to make this decision' },
      { tone: 'match', label: 'accepted: the target, found' },
      { tone: 'dim', label: 'ruled out: the half that cannot hold the target' },
      { label: 'shaded band = current window' },
    ],
    openAt: 3,
    build,
  });
})();
