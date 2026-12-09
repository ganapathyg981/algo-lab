/* Search In Rotated Sorted Array II: duplicates can hide which half is sorted; then shrink the window by one. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ nums, target }, L) {
    const a = nums.slice(), n = a.length, INC = L('lo++', 'lo += 1');
    let drops = 0;
    for (let k = 0; k + 1 < n; k++) if (a[k] > a[k + 1]) drops++;
    if (drops > 1 || (drops === 1 && a[n - 1] > a[0])) throw new Error('nums: enter a sorted list that was rotated, for example 2, 5, 6, 0, 0, 1, 2.');

    const r = recorder(['Search']);
    let lo = 0, hi = n - 1, found = -1;
    let saidRounding = false, leftSeen = 0, rightSeen = 0, tieSeen = 0, midSeen = 0;
    const marks = {};

    const views = (mid, extra) => [
      { type: 'array', label: 'nums (sorted, then rotated; repeats allowed)', items: a, marks: { ...marks, ...extra },
        pointers: { lo, hi, mid }, window: lo <= hi ? [lo, hi] : undefined },
      { type: 'vars', items: { target, lo, hi, mid: mid ?? '–' }, hot: mid == null ? [] : ['mid'] },
    ];
    const range = (x, y) => x === y ? `position ${x}` : `positions ${x} to ${y}`;

    r.step({
      lines: [2], views: views(null),
      html: `<p><b>Goal:</b> decide whether <b>${target}</b> is in <code>[${a.join(', ')}]</code>. The list was sorted and then <b>rotated</b> (some numbers were moved from the front to the back, in the same order), and the same number may appear more than once.</p>`
        + `<p><b>The plan:</b> checking every number takes n looks. Instead, cut the window in the middle and find a half that is sorted: its first and last number tell whether ${target} can be inside. With repeated numbers there is one new case: the first and middle number can be equal, and then the code cannot tell which half is sorted. It then drops just one number and tries again.</p>`,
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
          lines: [3, 4, 5], views: views(mid, { [mid]: 'match' }), done: true, answer: { label: 'Target present', text: L('true', 'True') },
          html: `<div class="calc">${L(`mid = ${lo} + (${hi} - ${lo}) / 2`, `mid = (${lo} + ${hi}) // 2`)} = <b>${mid}</b>, nums[${mid}] = <b>${a[mid]}</b></div>`
            + `<p><span class="eq">nums[${mid}] = ${a[mid]} is the target, so the answer is ${L('true', 'True')}.</span> It is correct because the code read this exact cell and saw ${target} in it.</p>`,
        });
        break;
      }
      const tie = a[lo] === a[mid];
      midSeen++;
      /* Repeats of the "look at mid" move are folded away only inside a run of tie rounds, where nothing else changes. */
      const quiet = tie && tieSeen >= 2 && lo !== mid;
      r.step({
        lines: [3, 4, 5], views: views(mid, { [mid]: 'read' }),
        routine: quiet, recap: quiet ? `looked at mid = ${mid}: nums[${mid}] = ${a[mid]}, not ${target}` : '',
        html: `<p>Look at the middle of the window (${range(lo, hi)}).</p><div class="calc">${L(`mid = ${lo} + (${hi} - ${lo}) / 2`, `mid = (${lo} + ${hi}) // 2`)} = <b>${mid}</b>${rounds ? ' (integer division rounds down)' : ''}, nums[${mid}] = <b>${a[mid]}</b></div>`
          + `<p>${a[mid]} is not ${target}, so the search goes on.</p>`
          + (rounds ? L(`<p>${hi - lo} / 2 is ${(hi - lo) / 2}, but dividing two <code>int</code> values in Java drops the fraction, so it counts as ${Math.floor((hi - lo) / 2)}.</p>`,
            `<p>${lo + hi} / 2 is ${(lo + hi) / 2}, but <code>//</code> is Python's integer division: it drops the fraction, so the result is ${mid}.</p>`) : ''),
      });

      if (a[lo] < a[mid]) {
        leftSeen++;
        r.step({
          lines: [6], views: views(mid, { [lo]: 'read', [mid]: 'read' }),
          html: `<p><b>Which half is sorted?</b> Compare the first number of the window with the middle one.</p>`
            + `<div class="calc">nums[lo] = nums[${lo}] = <b>${a[lo]}</b> &lt; nums[mid] = nums[${mid}] = <b>${a[mid]}</b></div>`
            + (leftSeen === 1
              ? `<p>The list has only one place where the numbers drop from large to small. If that drop were between <code>lo</code> and <code>mid</code>, the number at <code>lo</code> could not be smaller than the one at <code>mid</code>. So the <b>left half</b>, ${range(lo, mid)}, has no drop: it is sorted from ${a[lo]} up to ${a[mid]}.</p>`
              : `<p>${a[lo]} is smaller than ${a[mid]}, so there is no drop between them: the <b>left half</b>, ${range(lo, mid)}, is sorted from ${a[lo]} up to ${a[mid]}.</p>`),
        });
        if (a[lo] <= target && target < a[mid]) {
          for (let k = mid; k <= hi; k++) marks[k] = 'dim';
          const oldHi = hi;
          hi = mid - 1;
          r.step({
            lines: [7], views: views(mid, { [mid]: 'read' }),
            html: `<p><b>Can ${target} be in the sorted left half?</b></p><div class="calc">is ${a[lo]} ≤ ${target} and ${target} &lt; ${a[mid]}? <b>yes</b></div>`
              + `<p>${target} lies between the first and last number of the sorted left half. If ${target} is in the list at all, a copy of it is there. Drop <code>mid</code> and everything right of it (${range(mid, oldHi)}): <code>hi = ${mid} - 1 = ${hi}</code>.</p>`,
          });
        } else {
          for (let k = lo; k <= mid; k++) marks[k] = 'dim';
          const oldLo = lo;
          lo = mid + 1;
          r.step({
            lines: [7, 8], views: views(mid, { [mid]: 'read' }),
            html: `<p><b>Can ${target} be in the sorted left half?</b></p><div class="calc">is ${a[oldLo]} ≤ ${target} and ${target} &lt; ${a[mid]}? <b>no</b> (${target < a[oldLo] ? `${target} is smaller than ${a[oldLo]}` : `${target} is larger than ${a[mid]}`})</div>`
              + `<p>The left half holds only numbers from ${a[oldLo]} to ${a[mid]}, and ${target} is outside that range. So drop the whole left half (${range(oldLo, mid)}): <code>lo = ${mid} + 1 = ${lo}</code>.</p>`,
          });
        }
      } else if (a[lo] > a[mid]) {
        rightSeen++;
        r.step({
          lines: [6, 9], views: views(mid, { [lo]: 'read', [mid]: 'read' }),
          html: `<p><b>Which half is sorted?</b> Compare the first number of the window with the middle one.</p>`
            + `<div class="calc">nums[lo] = nums[${lo}] = <b>${a[lo]}</b> &gt; nums[mid] = nums[${mid}] = <b>${a[mid]}</b></div>`
            + (rightSeen === 1
              ? `<p>${a[lo]} is larger than ${a[mid]}, so the numbers drop somewhere between <code>lo</code> and <code>mid</code>: the left half is not sorted. The list has only one drop, so the <b>right half</b>, ${range(mid, hi)}, has none: it is sorted from ${a[mid]} up to ${a[hi]}.</p>`
              : `<p>The one drop is between <code>lo</code> and <code>mid</code>, so the <b>right half</b>, ${range(mid, hi)}, is sorted from ${a[mid]} up to ${a[hi]}.</p>`),
        });
        if (a[mid] < target && target <= a[hi]) {
          for (let k = lo; k <= mid; k++) marks[k] = 'dim';
          const oldLo = lo;
          lo = mid + 1;
          r.step({
            lines: [10], views: views(mid, { [mid]: 'read' }),
            html: `<p><b>Can ${target} be in the sorted right half?</b></p><div class="calc">is ${a[mid]} &lt; ${target} and ${target} ≤ ${a[hi]}? <b>yes</b></div>`
              + `<p>${target} lies between the first and last number of the sorted right half. If ${target} is in the list at all, a copy of it is there. Drop <code>mid</code> and everything left of it (${range(oldLo, mid)}): <code>lo = ${mid} + 1 = ${lo}</code>.</p>`,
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
      } else {
        tieSeen++;
        const single = lo === mid;
        const oldLo = lo;
        marks[lo] = 'dim';
        lo++;
        const routine = !single && tieSeen > 2;
        r.step({
          lines: [6, 9, 12, 13], views: views(mid, { [oldLo]: 'read', [mid]: 'read' }),
          routine, recap: routine ? `nums[${oldLo}] = nums[${mid}] = ${a[mid]}: cannot tell, dropped position ${oldLo}, lo = ${lo}` : '',
          html: single
            ? `<p><b>Which half is sorted?</b> <code>lo</code> and <code>mid</code> are the same position (${mid}), so the two numbers compared are the same cell, ${a[mid]}. Neither "smaller" nor "larger" is true, and the code lands in the last branch.</p>`
              + `<p>That cell was already checked and is not ${target}, so dropping it is safe: <code>${INC}</code> makes <code>lo = ${lo}</code>.</p>`
            : `<p><b>Which half is sorted?</b> Compare the first number of the window with the middle one.</p>`
              + `<div class="calc">nums[lo] = nums[${oldLo}] = <b>${a[oldLo]}</b> = nums[mid] = nums[${mid}] = <b>${a[mid]}</b></div>`
              + (tieSeen === 1
                ? `<p><b>Cannot tell.</b> When the two are equal, the drop could be on either side. For example <code>[1, 0, 1, 1, 1]</code> and <code>[1, 1, 1, 0, 1]</code> both start with 1 and have 1 in the middle, but the 0 is on different sides. So neither half can be trusted to be sorted.</p>`
                  + `<p>One thing is still certain: <code>nums[${oldLo}]</code> equals <code>nums[${mid}]</code>, and that value, ${a[mid]}, was just found not to be ${target}. So position ${oldLo} can be dropped without losing the target. <code>${INC}</code> shrinks the window by one: <code>lo = ${lo}</code>.</p>`
                : `<p><b>Cannot tell</b> which half is sorted, because the two numbers are equal. But ${a[mid]} is not ${target}, so position ${oldLo} is safe to drop: <code>${INC}</code> makes <code>lo = ${lo}</code>.</p>`),
        });
      }
    }
    if (found < 0) {
      r.step({
        lines: [16], views: views(null), done: true, answer: { label: 'Target present', text: L('false', 'False') },
        html: `<p><span class="no">The window is empty</span> (<code>lo = ${lo}</code> passed <code>hi = ${hi}</code>), so ${target} is not in the list and the answer is ${L('false', 'False')}. This is correct because every round dropped only numbers that could not be ${target}, and now nothing is left.</p>`
          + (tieSeen > 2 ? `<p>Notice the cost: the "cannot tell" case removed one number at a time, ${tieSeen} times. With many repeats this search can take n steps instead of log n.</p>` : ''),
      });
    }
    return r.finish();
  }

  const insight = inc => `<span class="k">invariant: if target exists, a copy is inside [lo, hi]</span>
nums[lo] &lt; nums[mid]   <span class="k">→ left half is sorted</span>
nums[lo] &gt; nums[mid]   <span class="k">→ right half is sorted</span>
nums[lo] == nums[mid]  <span class="k">→ cannot tell: drop nums[lo], ${inc}</span>`;

  AlgoLab.register({
    id: 'search-in-rotated-sorted-array-ii',
    category: 'Binary Search',
    title: 'Search In Rotated Sorted Array II',
    subtitle: 'Repeats can hide the sorted half: then shrink by one',
    goal: 'Decide whether a number is in a rotated sorted list that may contain the same number several times.',
    complexity: 'O(log n) time usually, O(n) with many repeats · O(1) space',
    idea: 'The same search as in a rotated sorted list, but numbers may repeat. Checking every number takes n steps. Cutting the window in the middle still works when the first and middle numbers differ: they show which half is sorted. When they are equal the code cannot tell, so it drops one number that is known not to be the target and tries again.',
    insight: both(insight('lo++'), insight('lo += 1')),
    code: {
      lang: 'Java',
      lines: [
        'static boolean search(int[] nums, int target) {',
        '    int lo = 0, hi = nums.length - 1;',
        '    while (lo <= hi) {',
        '        int mid = lo + (hi - lo) / 2;',
        '        if (nums[mid] == target) return true;',
        '        if (nums[lo] < nums[mid]) {           // left half is sorted',
        '            if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;',
        '            else lo = mid + 1;',
        '        } else if (nums[lo] > nums[mid]) {    // right half is sorted',
        '            if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;',
        '            else hi = mid - 1;',
        '        } else {                              // equal: cannot tell',
        '            lo++;',
        '        }',
        '    }',
        '    return false;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (rotated sorted list, repeats allowed, up to 12)', type: 'ints', max: 12, value: [1, 0, 1, 1, 1, 1, 1] },
      { id: 'target', label: 'target', type: 'int', value: 0 },
    ],
    presets: [
      { label: 'cannot tell, then found', values: { nums: [1, 0, 1, 1, 1, 1, 1], target: 0 } },
      { label: 'sorted halves only', values: { nums: [2, 5, 6, 0, 0, 1, 2], target: 1 } },
      { label: 'not found', values: { nums: [2, 5, 6, 0, 0, 1, 2], target: 3 } },
      { label: 'all equal (slow case)', values: { nums: [1, 1, 1, 1, 1, 1, 1, 1], target: 2 } },
    ],
    legend: [
      { tone: 'read', label: 'comparing: the numbers read to make this decision' },
      { tone: 'match', label: 'accepted: the target, found' },
      { tone: 'dim', label: 'ruled out: numbers that cannot be the target' },
      { label: 'shaded band = current window' },
    ],
    openAt: 3,
    build,
  });
})();
