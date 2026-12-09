/* Sort Colors: Dutch national flag. Three pointers split the array into 0s | 1s | unknown | 2s. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ nums }, L) {
    const a = nums.slice(), n = a.length;
    const start = a.slice();
    const r = recorder(['Partition']);
    let low = 0, mid = 0, high = n - 1;
    const seen = { zeroSelf: 0, zeroSwap: 0, one: 0, two: 0, twoSelf: 0 };

    /* 0s zone and 2s zone are settled (grey); the 1s zone waits in the middle (purple); band = not looked at yet. */
    const views = (extra) => {
      const marks = {};
      for (let j = 0; j < low; j++) marks[j] = 'done';
      for (let j = low; j < mid; j++) marks[j] = 'path';
      for (let j = high + 1; j < n; j++) marks[j] = 'done';
      return [
        { type: 'array', label: 'nums', items: a, marks: { ...marks, ...extra }, pointers: { low, mid, high },
          window: mid <= high ? [mid, high] : undefined },
        { type: 'vars', items: { low, mid, high, 'unknown cells': Math.max(0, high - mid + 1) } },
      ];
    };
    const ans = () => ({ label: L('Array so far', 'List so far'), text: `[${a.join(', ')}]` });

    r.step({
      lines: [1, 2], views: views(),
      html: `<p><b>Goal:</b> sort this list of 0s, 1s and 2s (three "colours") so that all 0s come first, then all 1s, then all 2s, without using a second list.</p>`
        + `<p><b>The plan:</b> a general sort does far more comparing than needed, and counting each colour then rewriting the list takes two passes. With only three values one pass is enough: look at each number once, throw every 0 to the left end and every 2 to the right end, and the 1s are left in the middle.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(),
      html: `<p><b>Reading the picture:</b> the row <code>nums</code> has three pointers, markers that each remember one position. <code>mid</code> is the cell being looked at. <code>low</code> is where the next 0 goes, and <code>high</code> is where the next 2 goes. The shaded band from <code>mid</code> to <code>high</code> is the part not looked at yet, here all ${n} cell${n === 1 ? '' : 's'}. Left of <code>low</code> will be finished 0s, right of <code>high</code> finished 2s, and between <code>low</code> and <code>mid</code> the 1s seen so far.</p>`,
    });

    while (mid <= high) {
      const m = mid, v = a[mid];
      if (v === 0) {
        const kind = low === mid ? 'zeroSelf' : 'zeroSwap';
        const routine = seen[kind] >= 2; seen[kind]++;
        const other = a[low], l = low;
        a[mid] = other; a[low] = 0; low++; mid++;
        if (kind === 'zeroSelf') {
          r.step({
            routine, recap: `0 at index ${m} was already in place, low = ${low}, mid = ${mid}`,
            lines: [3, 4, 5, 6, 7], views: views({ [l]: 'cur' }), answer: ans(),
            html: `<p><code>mid</code> was on index ${m}, which holds <b>0</b>. A 0 belongs at <code>low</code>, and <code>low</code> was the same cell, so the swap changes nothing. The 0 is in its final place: move both <code>low</code> and <code>mid</code> one step right.</p>`
              + `<div class="calc">swap nums[${l}] with nums[${m}] (same cell), low = <b>${low}</b>, mid = <b>${mid}</b></div>`,
          });
        } else {
          r.step({
            routine, recap: `0 at index ${m} swapped with the 1 at index ${l}, low = ${low}, mid = ${mid}`,
            lines: [3, 4, 5, 6, 7], views: views({ [l]: 'cur', [m]: 'read' }), answer: ans(),
            html: `<p><code>mid</code> was on index ${m}, which held <b>0</b>. A 0 belongs at <code>low</code>, so it was swapped with the ${other} at index ${l}. Then both <code>low</code> and <code>mid</code> moved one step right.`
              + (seen.zeroSwap === 1 ? ` <code>mid</code> may move on at once because the number that came back, the amber ${other}, is the first of the 1s already looked at, so there is nothing new to check.` : '') + `</p>`
              + `<div class="calc">swap nums[${l}] ↔ nums[${m}]: ${other}, 0 → 0, ${other}   low = <b>${low}</b>, mid = <b>${mid}</b></div>`,
          });
        }
      } else if (v === 1) {
        const routine = seen.one >= 2; seen.one++;
        mid++;
        r.step({
          routine, recap: `1 at index ${m} stayed in the middle, mid = ${mid}`,
          lines: [3, 8, 9], views: views({ [m]: 'cur' }), answer: ans(),
          html: `<p><code>mid</code> was on index ${m}, which holds <b>1</b>. A 1 belongs in the middle, and that is where it already is. Leave it and move <code>mid</code> one step right.`
            + (seen.one === 1 ? ` It joins the purple group of 1s. They are kept aside, not finished: a later 0 may still swap with the first of them.` : '') + `</p>`
            + `<div class="calc">mid = ${m} + 1 = <b>${mid}</b></div>`,
        });
      } else {
        const other = a[high], h = high;
        const tk = m === h ? 'twoSelf' : 'two';
        const routine = seen[tk] >= 2; seen[tk]++;
        a[mid] = other; a[high] = 2; high--;
        r.step({
          routine, recap: m === h ? `2 at index ${m} was already in place, high = ${high}` : `2 at index ${m} swapped with the ${other} at index ${h}, high = ${high}`,
          lines: [3, 10, 11, 12], views: views(m === h ? { [h]: 'cur' } : { [h]: 'cur', [m]: 'read' }), answer: ans(),
          html: (m === h
            ? `<p><code>mid</code> was on index ${m}, which holds <b>2</b>. A 2 belongs at <code>high</code>, and <code>high</code> was the same cell, so the swap changes nothing. <code>high</code> moves one step left and the 2 is in its final place.</p>`
            : `<p><code>mid</code> was on index ${m}, which held <b>2</b>. A 2 belongs at <code>high</code>, so it was swapped with the ${other} at index ${h}, and <code>high</code> moved one step left.`
              + (seen.two === 1 || (other === 2 && !seen.twoTwo) ? ` <span class="rd">mid does not move this time.</span> The amber ${other} that came back from the right end has never been looked at, so it must be checked next.` : ` <code>mid</code> stays: the amber ${other} has not been looked at yet.`) + `</p>`)
            + `<div class="calc">swap nums[${m}] ↔ nums[${h}]: ${m === h ? '(same cell)' : `2, ${other} → ${other}, 2`}   high = ${h} - 1 = <b>${high}</b></div>`,
        });
        if (other === 2 && m !== h) seen.twoTwo = true;
      }
    }

    const final = {};
    a.forEach((_, j) => { final[j] = 'match'; });
    r.step({
      lines: [3, 15], views: [
        { type: 'array', label: 'nums', items: a, marks: final, pointers: { low, mid, high } },
        { type: 'vars', items: { low, mid, high, 'unknown cells': 0 } },
      ], done: true,
      answer: { label: 'Sorted', text: `[${a.join(', ')}]` },
      html: `<p><code>mid = ${mid}</code> has passed <code>high = ${high}</code>, so no cell is left to look at and the loop ends. <span class="eq">The list is sorted: [${a.join(', ')}].</span></p>`
        + `<p>Why this is correct: at every step, everything left of <code>low</code> was 0, everything from <code>low</code> up to <code>mid</code> was 1, and everything right of <code>high</code> was 2. Now that the unknown part is empty, those three groups are the whole list.</p>`,
    });
    return r.finish();
  }

  const idea = what => `Sort ${what} of 0s, 1s and 2s in place. A general sort takes n log n steps, and counting the colours then rewriting takes two passes. Because there are only three values, one pass with three pointers is enough: send each 0 to the left end, each 2 to the right end, and the 1s collect in the middle.`;
  const insight = (lowUp, midUp, highDown) => `<span class="k">left of low: 0s · low to mid-1: 1s · mid to high: unknown · right of high: 2s</span>
nums[mid] == 0   <span class="k">→ swap with low, ${lowUp}, ${midUp}</span>
nums[mid] == 1   <span class="k">→ ${midUp}</span>
nums[mid] == 2   <span class="k">→ swap with high, ${highDown} (mid stays)</span>`;

  AlgoLab.register({
    id: 'sort-colors',
    category: 'Arrays & Hashing',
    title: 'Sort Colors',
    subtitle: 'Dutch national flag: three pointers, one pass',
    goal: 'Sort a list that holds only 0s, 1s and 2s, in place and in one pass.',
    complexity: 'O(n) time · O(1) space',
    idea: both(idea('an array'), idea('a list')),
    insight: both(insight('low++', 'mid++', 'high--'), insight('low += 1', 'mid += 1', 'high -= 1')),
    code: {
      lang: 'Java',
      lines: [
        'static void sortColors(int[] nums) {',
        '    int low = 0, mid = 0, high = nums.length - 1;',
        '    while (mid <= high) {',
        '        if (nums[mid] == 0) {',
        '            swap(nums, low, mid);',
        '            low++;',
        '            mid++;',
        '        } else if (nums[mid] == 1) {',
        '            mid++;',
        '        } else {',
        '            swap(nums, mid, high);',
        '            high--;',
        '        }',
        '    }',
        '}',
        'static void swap(int[] a, int i, int j) {',
        '    int t = a[i]; a[i] = a[j]; a[j] = t;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (only 0, 1, 2; up to 12)', type: 'ints', max: 12, min: 1, lo: 0, hi: 2, value: [2, 0, 2, 1, 1, 0] },
    ],
    presets: [
      { label: 'typical', values: { nums: [2, 0, 2, 1, 1, 0] } },
      { label: 'longer mix', values: { nums: [1, 2, 0, 2, 1, 0, 2, 0, 1] } },
      { label: 'already sorted', values: { nums: [0, 0, 1, 1, 2, 2] } },
      { label: 'one colour', values: { nums: [1, 1, 1] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the cell the 0, 1 or 2 was just put in' },
      { tone: 'read', label: 'comparing: the number that came back from a swap' },
      { tone: 'match', label: 'accepted: the sorted list (final step)' },
      { tone: 'path', label: 'kept aside: 1s seen so far, between low and mid' },
      { tone: 'done', label: 'finished: 0s left of low, 2s right of high' },
      { label: 'shaded band = cells not looked at yet (mid to high)' },
    ],
    openAt: 2,
    build,
  });
})();
