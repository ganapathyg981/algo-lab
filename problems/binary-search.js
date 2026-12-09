/* Binary Search. Reference problem for the recorder API: copy this file to start a new one. */
(function () {
  const { recorder, esc, both } = AlgoLab;

  function build({ nums, target }, L) {
    const a = nums.slice().sort((x, y) => x - y);   /* the algorithm needs sorted input */
    const r = recorder(['Search']);
    let lo = 0, hi = a.length - 1, found = -1;
    let saidRounding = false;                       /* explain integer division once, the first time it changes the result */
    const marks = {};                               /* index -> tone; ruled-out cells stay dimmed */

    /* One helper builds the views from current state, so every step shows the same layout. */
    const views = (mid, extra) => [
      { type: 'array', label: 'nums (sorted)', items: a, marks: { ...marks, ...extra },
        pointers: { lo, hi, mid }, window: lo <= hi ? [lo, hi] : undefined },
      { type: 'vars', items: { target, lo, hi, mid: mid ?? '–' }, hot: mid == null ? [] : ['mid'] },
    ];

    r.step({
      lines: [2], views: views(null),
      html: `<p><b>Goal:</b> find the position of the target, <b>${target}</b>, in this sorted list, or report that it is not there.</p>`
        + `<p><b>The plan:</b> compare the middle number with ${target} and throw away the half that cannot contain it, until ${target} is found or nothing is left.</p>`,
    });
    r.step({
      lines: [2], views: views(null),
      html: `<p><b>Reading the picture:</b> the row <code>nums</code> is the list, smallest to largest, with positions (indices) counted from 0. <code>lo</code> and <code>hi</code> are pointers, markers on the first and last position that could still hold ${target}, and the shaded band between them is the window still being searched. <code>mid</code> will mark the middle of the window, the one number checked each round. The chips show <code>target</code>, <code>lo</code>, <code>hi</code> and <code>mid</code> as numbers.</p>`,
    });

    while (lo <= hi) {
      const mid = lo + Math.floor((hi - lo) / 2);
      const rounds = (hi - lo) % 2 === 1 && !saidRounding;
      if (rounds) saidRounding = true;
      r.step({
        lines: [3, 4], views: views(mid, { [mid]: 'read' }),
        html: `<p>Look at the middle of the window.</p><div class="calc">mid = ${L(`${lo} + (${hi} - ${lo}) / 2`, `(${lo} + ${hi}) // 2`)} = <b>${mid}</b>${rounds ? ' (integer division rounds down)' : ''}, nums[${mid}] = <b>${a[mid]}</b></div>`
          + (rounds ? L(`<p>${hi - lo} / 2 is ${(hi - lo) / 2}, but dividing two <code>int</code> values in Java drops the fraction, so it counts as ${Math.floor((hi - lo) / 2)}.</p>`, `<p>${lo + hi} / 2 is ${(lo + hi) / 2}, but <code>//</code> is Python's integer division: it drops the fraction, so the result is ${Math.floor((lo + hi) / 2)}.</p>`) : ''),
      });
      if (a[mid] === target) {
        found = mid;
        r.step({
          lines: [5], views: views(mid, { [mid]: 'match' }), done: true, answer: { label: 'Found at index', text: mid },
          html: `<p><span class="eq">nums[${mid}] = ${a[mid]} is the target.</span> Return its index.</p>`,
        });
        break;
      }
      if (a[mid] < target) {
        for (let k = lo; k <= mid; k++) marks[k] = 'dim';
        lo = mid + 1;
        r.step({
          lines: [5, 6], views: views(mid, { [mid]: 'read' }),
          html: `<p>${a[mid]} is smaller than ${target}. Everything left of <code>mid</code> is smaller too, so drop <code>mid</code> and everything left of it: <code>lo = ${mid} + 1 = ${lo}</code>. The cell under <code>mid</code> is now outside the band: it was just ruled out.</p>`,
        });
      } else {
        for (let k = mid; k <= hi; k++) marks[k] = 'dim';
        hi = mid - 1;
        r.step({
          lines: [5, 6, 7], views: views(mid, { [mid]: 'read' }),
          html: `<p>${a[mid]} is larger than ${target}. Everything right of <code>mid</code> is larger too, so drop <code>mid</code> and everything right of it: <code>hi = ${mid} - 1 = ${hi}</code>. The cell under <code>mid</code> is now outside the band: it was just ruled out.</p>`,
        });
      }
    }
    if (found < 0) {
      r.step({
        lines: [9], views: views(null), done: true, answer: { label: 'Result', text: '-1 (not found)' },
        html: `<p><span class="no">The window is empty</span> (<code>lo = ${lo}</code> passed <code>hi = ${hi}</code>), so ${esc(target)} is not in the ${L('array', 'list')}.</p>`,
      });
    }
    return r.finish();
  }

  const idea = arr => `Find a target in a sorted ${arr}. Checking every element takes n steps. Because the ${arr} is sorted, comparing the target with the middle element tells you which half cannot contain it.`;

  AlgoLab.register({
    id: 'binary-search',
    category: 'Binary Search',
    title: 'Binary Search',
    subtitle: 'Halve the search window each step',
    goal: 'Find where a number sits in a sorted list, or learn that it is not there.',
    complexity: 'O(log n) time · O(1) space',
    idea: both(idea('array'), idea('list')),
    insight: `<span class="k">invariant: if target exists, it is inside [lo, hi]</span>
nums[mid] &lt; target   <span class="k">→ answer is right of mid</span>
nums[mid] &gt; target   <span class="k">→ answer is left of mid</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int search(int[] nums, int target) {',
        '    int lo = 0, hi = nums.length - 1;',
        '    while (lo <= hi) {',
        '        int mid = lo + (hi - lo) / 2;',
        '        if (nums[mid] == target) return mid;',
        '        if (nums[mid] < target) lo = mid + 1;',
        '        else hi = mid - 1;',
        '    }',
        '    return -1;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (sorted for you, up to 12)', type: 'ints', max: 12, value: [1, 3, 5, 7, 9, 11, 13, 15, 17, 19] },
      { id: 'target', label: 'target', type: 'int', value: 13 },
    ],
    presets: [
      { label: 'found', values: { nums: [1, 3, 5, 7, 9, 11, 13, 15, 17, 19], target: 13 } },
      { label: 'not found', values: { nums: [2, 4, 6, 8, 10, 12, 14], target: 5 } },
      { label: 'first element', values: { nums: [-8, -3, 0, 4, 9, 21, 30, 42], target: -8 } },
    ],
    legend: [
      { tone: 'read', label: 'comparing: the middle element, checked against the target (outside the band = just ruled out)' },
      { tone: 'match', label: 'accepted: the target, found' },
      { tone: 'dim', label: 'ruled out: the half that cannot hold the target' },
      { label: 'shaded band = current window' },
    ],
    openAt: 3,
    build,
  });
})();
