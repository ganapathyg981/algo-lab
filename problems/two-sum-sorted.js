/* Two Sum II (sorted input): two pointers moving inward from both ends. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ nums, target }, L) {
    if (nums.length < 2) throw new Error('Give at least two numbers.');
    const a = nums.slice().sort((x, y) => x - y);   /* the algorithm needs sorted input */
    const r = recorder(['Search']);
    let lo = 0, hi = a.length - 1;
    const marks = {};                               /* ruled-out cells stay dimmed */

    const SUM = L('sum', 'total');   /* the variable holding the sum: sum in Java, total in Python */
    const views = (sum, extra) => [
      { type: 'array', label: 'nums (sorted, 0-based indices)', items: a, marks: { ...marks, ...extra },
        pointers: { l: lo, r: hi }, window: lo <= hi ? [lo, hi] : undefined },
      { type: 'vars', items: { target, l: lo, r: hi, [SUM]: sum ?? '–' }, hot: sum == null ? [] : [SUM] },
    ];

    r.step({
      lines: [2], views: views(null),
      html: `<p><b>Goal:</b> find two numbers in this sorted list that add up to the target, <b>${target}</b>.</p>`
        + `<p><b>The plan:</b> add the smallest and the largest number still in play. If the sum is too small, drop the smallest; if it is too big, drop the largest.</p>`,
    });
    r.step({
      lines: [2], views: views(null),
      html: `<p><b>Reading the picture:</b> the row <code>nums</code> is the list, smallest to largest, with positions (indices) counted from 0. <code>l</code> and <code>r</code> are pointers, markers that each remember one position: <code>l</code> starts on the smallest number, ${a[lo]}, and <code>r</code> on the largest, ${a[hi]}. The shaded band covers the numbers still in play. The chips show <code>target</code>, the positions <code>l</code> and <code>r</code>, and <code>${SUM}</code>, the two marked numbers added together.</p>`,
    });

    let found = false;
    while (lo < hi) {
      const sum = a[lo] + a[hi];
      const calc = `${a[lo]} + ${a[hi]} = ${sum}`;   /* the chip names the pair, so it stays clear after a pointer moves */
      const was = `${calc} (just computed, before the move)`;
      r.step({
        lines: [3, 4], views: views(calc, { [lo]: 'read', [hi]: 'read' }),
        html: `<p>Add the two numbers under the pointers and compare with the target.</p><div class="calc">${SUM} = nums[${lo}] + nums[${hi}] = ${a[lo]} + ${a[hi]} = <b>${sum}</b></div>`,
      });
      if (sum === target) {
        found = true;
        r.step({
          lines: [5], views: views(calc, { [lo]: 'match', [hi]: 'match' }), done: true,
          answer: { label: 'Indices', text: `[${lo}, ${hi}] (${a[lo]} + ${a[hi]} = ${target})` },
          html: `<p><span class="eq">${a[lo]} + ${a[hi]} = ${target}, exactly the target.</span> Return the two indices <code>[${lo}, ${hi}]</code>. They are 0-based positions in the sorted ${L('array', 'list')}.</p>`,
        });
        break;
      }
      if (sum < target) {
        const v = a[lo], partner = a[hi];
        lo++;
        /* both compared cells stay marked while the text argues about them; the dropped one dims on the next step */
        r.step({
          lines: [6], views: views(was, { [lo - 1]: 'read', [hi]: 'read' }),
          html: `<p><span class="rd">${sum} is smaller than ${target}.</span> ${v} was paired with ${partner}, the largest number still in play, and it was still too small. So ${v} cannot be part of any answer. Drop it: <code>l</code> moves right to <code>l = ${lo}</code>, and ${v} is now outside the band.</p>`,
        });
        marks[lo - 1] = 'dim';
      } else {
        const v = a[hi], partner = a[lo];
        hi--;
        r.step({
          lines: [6, 7], views: views(was, { [lo]: 'read', [hi + 1]: 'read' }),
          html: `<p><span class="rd">${sum} is larger than ${target}.</span> ${v} was paired with ${partner}, the smallest number still in play, and it was still too big. So ${v} cannot be part of any answer. Drop it: <code>r</code> moves left to <code>r = ${hi}</code>, and ${v} is now outside the band.</p>`,
        });
        marks[hi + 1] = 'dim';
      }
    }
    if (!found) {
      r.step({
        lines: [3, 9], views: views(null, { [lo]: 'bad' }), done: true, answer: { label: 'Indices', text: '[-1, -1] (no pair)' },
        html: `<p><span class="no">The pointers met at index ${lo}.</span> A pair needs two different positions, and every other number was ruled out with a reason. No two numbers add up to ${target}.</p>`,
      });
    }
    return r.finish();
  }

  const insight = (inc, dec, sum) => `<span class="k">invariant: if a pair exists, both numbers are inside [l, r]</span>
${sum} &lt; target   <span class="k">→ nums[l] is too small even with the largest: ${inc}</span>
${sum} &gt; target   <span class="k">→ nums[r] is too big even with the smallest: ${dec}</span>`;

  AlgoLab.register({
    id: 'two-sum-sorted',
    category: 'Two Pointers',
    title: 'Two Sum II',
    subtitle: 'Sorted input: squeeze two pointers inward',
    goal: 'Find two numbers in a sorted list that add up to a target.',
    complexity: 'O(n) time · O(1) space',
    idea: 'Find two numbers in a sorted array that add up to a target. Trying every pair takes n² checks. Because the array is sorted, start with the smallest and largest: each comparison proves one of the two can never be in the answer, so one pointer moves inward every step.',
    insight: both(insight('l++', 'r--', 'sum'), insight('l += 1', 'r -= 1', 'total')),
    code: {
      lang: 'Java',
      lines: [
        'static int[] twoSum(int[] nums, int target) {',
        '    int l = 0, r = nums.length - 1;',
        '    while (l < r) {',
        '        int sum = nums[l] + nums[r];',
        '        if (sum == target) return new int[] {l, r};',
        '        if (sum < target) l++;',
        '        else r--;',
        '    }',
        '    return new int[] {-1, -1};',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (sorted for you, 2 to 10)', type: 'ints', max: 10, min: 2, lo: -99, hi: 99, value: [1, 3, 4, 6, 8, 10, 13, 17, 20] },
      { id: 'target', label: 'target', type: 'int', lo: -198, hi: 198, value: 19 },
    ],
    presets: [
      { label: 'found', values: { nums: [1, 3, 4, 6, 8, 10, 13, 17, 20], target: 19 } },
      { label: 'both ends move in', values: { nums: [1, 2, 4, 7, 9, 12, 15, 18, 22, 30], target: 21 } },
      { label: 'no solution', values: { nums: [1, 2, 5, 9, 12, 16], target: 20 } },
    ],
    legend: [
      { tone: 'read', label: both('comparing: the two numbers being added (sum chip)', 'comparing: the two numbers being added (total chip)') },
      { tone: 'match', label: 'accepted: the answer pair' },
      { tone: 'bad', label: 'rejected: the last number left, with no partner to pair with' },
      { tone: 'dim', label: 'ruled out: cannot be part of any answer' },
      { label: 'shaded band = numbers still in play · amber outside the band = just ruled out' },
    ],
    answerHint: 'No pair found yet',
    openAt: 5,
    build,
  });
})();
