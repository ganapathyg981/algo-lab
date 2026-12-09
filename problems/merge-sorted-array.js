/* Merge Sorted Array: three pointers, fill nums1 from the back so nothing unread is overwritten. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ nums1, nums2 }, L) {
    const srt = xs => xs.slice().sort((x, y) => x - y);
    const A = srt(nums1), B = srt(nums2), m = A.length, n = B.length;
    if (m + n === 0) throw new Error('Give at least one number in nums1 or nums2.');
    const a = A.concat(B.map(() => 0));              /* nums1 with n empty slots, shown as 0 like LeetCode */
    const r = recorder(['Fill from the back']);
    let i = m - 1, j = n - 1, k = m + n - 1;
    const used = {};                                 /* nums2 cells already copied */

    const views = (e1, e2, hot, fin) => {
      const marks = {};
      for (let x = i + 1; x <= k; x++) marks[x] = 'dim';        /* free slots: the value there does not matter */
      for (let x = fin ? 0 : k + 1; x < m + n; x++) marks[x] = 'match';   /* final values */
      return [
        { type: 'array', label: `nums1 (length m + n = ${m + n})`, items: a, marks: { ...marks, ...e1 },
          pointers: { i: i >= 0 ? i : null, k: k >= 0 ? k : null } },
        { type: 'array', label: 'nums2', items: B, marks: { ...used, ...e2 }, pointers: { j: j >= 0 ? j : null }, emptyText: '(empty)' },
        { type: 'vars', items: { m, n, i, j, k }, hot: hot || [] },
      ];
    };

    r.step({
      lines: [2], views: views(),
      html: `<p><b>Goal:</b> merge the two sorted lists into one sorted list stored inside <code>nums1</code>. <code>nums1</code> holds ${m} real number${m === 1 ? '' : 's'} followed by ${n} empty slot${n === 1 ? '' : 's'}, exactly enough room for <code>nums2</code>.</p>`
        + `<p><b>The plan:</b> filling from the front fails: writing the smallest number at index 0 would erase a <code>nums1</code> number that has not been read yet, unless everything is shifted right first, which is slow. The empty room is at the back, so work from the back: repeatedly put the larger of the two last numbers into the last free slot.</p>`,
    });
    r.step({
      lines: [2], views: views(),
      html: `<p><b>Reading the picture:</b> <code>nums1</code> and <code>nums2</code> are the two lists, with positions (indices) counted from 0. Faded cells are free slots: whatever they show (0 at the start) does not matter. Three pointers, markers that each remember one position: <code>i</code> is on the last unread number of <code>nums1</code>${m ? '' : ' (here −1, because nums1 has no real numbers, so it is not drawn)'}, <code>j</code> on the last unread number of <code>nums2</code>${n ? '' : ' (here −1, because nums2 is empty, so it is not drawn)'}, and <code>k</code> on the last free slot, where the next number will be written. The chips show <code>m</code>, <code>n</code> and the three positions.</p>`,
    });

    const seen = { one: 0, two: 0, out: 0 };
    let saidFree = false;
    while (j >= 0) {
      const takeOne = i >= 0 && a[i] > B[j];
      const kind = takeOne ? 'one' : i < 0 ? 'out' : 'two';
      seen[kind]++;
      const routine = seen[kind] > 2;
      const I = i, J = j, K = k;
      const cmpHtml = i < 0 && seen.out > 1
        ? `<p><code>i</code> is still −1, so <code>nums1</code> has nothing left to compare and the <code>else</code> branch runs again: <code>nums2[${j}] = ${B[j]}</code> goes into slot <code>k = ${k}</code>.</p>`
        : i < 0
        ? `<p><code>i = −1</code>: <code>nums1</code> has no unread numbers left to compare. ${L('<code>&amp;&amp;</code> means "and", and Java stops at the first false part, so it never tries to read <code>nums1[−1]</code>.', '<code>and</code> needs both parts to hold, and Python stops at the first false part, so it never reads <code>nums1[−1]</code>. (In Python that would mean the last cell of the list, the wrong number.)')} The <code>else</code> branch runs: the next number comes from <code>nums2</code>.</p>`
        : `<p>Which is larger, the last unread number of <code>nums1</code> or of <code>nums2</code>? The larger one is the biggest number not yet placed, so it belongs in slot <code>k = ${k}</code>.</p>`
          + `<div class="calc">nums1[${i}] = <b>${a[i]}</b> ${a[i] > B[j] ? '&gt;' : a[i] === B[j] ? '=' : '&lt;'} nums2[${j}] = <b>${B[j]}</b></div>`
          + (a[i] === B[j] && takeOne === false ? `<p>They are equal, so either may go first; the code takes the one from <code>nums2</code>.</p>` : '');
      r.step({
        lines: [3, 4], views: views(i >= 0 ? { [i]: 'read', [k]: 'cur' } : { [k]: 'cur' }, { [j]: 'read' }), routine,
        recap: routine ? (i < 0 ? `nums1 is used up, so nums2[${J}] = ${B[J]} is next` : `compared ${a[I]} with ${B[J]}`) : undefined,
        html: cmpHtml,
      });
      let html;
      if (takeOne) {
        const v = a[i];
        a[k] = v; i--; k--;
        html = `<p><span class="eq">${v} is larger</span>, so it goes into the free slot: <code>nums1[${K}] = ${v}</code> (green, final). Its old copy at index ${I} is now a free slot itself (faded). <code>i</code> moves left to ${i < 0 ? '−1 (no numbers left in nums1)' : i}, and <code>k</code> to ${k}.</p>`;
      } else {
        const v = B[j];
        a[k] = v; used[j] = 'done'; j--; k--;
        html = `<p><span class="eq">${i < 0 ? `${v} is the largest number left` : `${v} is at least as large`}</span>, so it goes into the free slot: <code>nums1[${K}] = ${v}</code> (green, final). That number of <code>nums2</code> is used (grey). <code>j</code> moves left to ${j < 0 ? '−1 (nums2 is used up)' : j}, and <code>k</code> to ${k < 0 ? '−1' : k}.</p>`;
      }
      if (!saidFree) {
        saidFree = true;
        html += `<p><b>Why the back is safe:</b> the free slots are exactly the cells after <code>i</code> up to <code>k</code>, and there are always as many of them as numbers left in <code>nums2</code>. So <code>k</code> can never reach an unread <code>nums1</code> number before <code>nums2</code> is finished.</p>`
          + `<div class="calc">free slots = k − i = ${k} − ${i < 0 ? '(−1)' : i} = <b>${k - i}</b>, numbers left in nums2 = j + 1 = <b>${j + 1}</b></div>`;
      }
      r.step({
        lines: takeOne ? [5, 6, 11] : [8, 9, 11], views: views(null, null, takeOne ? ['i', 'k'] : ['j', 'k']), routine,
        recap: routine ? `wrote ${a[K]} from ${takeOne ? 'nums1' : 'nums2'} into nums1[${K}]` : undefined,
        html,
      });
    }
    const left = i + 1;
    const tail = n === 0
      ? `<code>nums2</code> is empty, so <code>j = −1</code> from the start and the loop never runs.`
      : `<code>j = −1</code>: every number of <code>nums2</code> has been placed, so the loop stops.`;
    const stay = left > 0
      ? ` The ${left} number${left === 1 ? '' : 's'} still unread in <code>nums1</code> (index 0${left > 1 ? ` to ${left - 1}` : ''}) ${left === 1 ? 'is' : 'are'} already sorted and already where ${left === 1 ? 'it belongs' : 'they belong'}, so nothing more has to move.`
      : '';
    const iWas = i;
    r.step({
      lines: [3], views: views(null, null, null, true), done: true, answer: { label: 'nums1', text: `[${a.join(', ')}]` },
      html: `<p>${tail}${stay}</p><p><span class="eq">nums1 is now [${a.join(', ')}].</span> It is correct because each step placed the largest number not yet placed into the last free slot, so the slots were filled from largest to smallest${iWas >= 0 ? ', and the untouched front numbers are smaller than all of them' : ''}.</p>`,
    });
    return r.finish();
  }

  const insight = (di, dj) => `<span class="k">k = next free slot, i = last unread of nums1, j = last unread of nums2</span>
nums1[i] &gt; nums2[j]   <span class="k">→ nums1[k] = nums1[i], ${di}</span>
otherwise (or i &lt; 0)  <span class="k">→ nums1[k] = nums2[j], ${dj}</span>
<span class="k">free slots (k − i) always equal numbers left in nums2 (j + 1)</span>`;

  AlgoLab.register({
    id: 'merge-sorted-array',
    category: 'Two Pointers',
    title: 'Merge Sorted Array',
    subtitle: 'Fill the free space from the back',
    goal: 'Combine two sorted lists into one sorted list, stored inside the first list, which has spare room at its end.',
    complexity: 'O(m + n) time · O(1) space',
    idea: 'nums1 has m sorted numbers followed by n empty slots; nums2 has n sorted numbers. Merging from the front would overwrite nums1 numbers before they are read. The empty slots are at the back, so compare the two largest unread numbers and write the bigger one into the last free slot, moving backwards.',
    insight: both(insight('i--', 'j--'), insight('i -= 1', 'j -= 1')),
    code: {
      lang: 'Java',
      lines: [
        'static void merge(int[] nums1, int m, int[] nums2, int n) {',
        '    int i = m - 1, j = n - 1, k = m + n - 1;',
        '    while (j >= 0) {',
        '        if (i >= 0 && nums1[i] > nums2[j]) {',
        '            nums1[k] = nums1[i];',
        '            i--;',
        '        } else {',
        '            nums1[k] = nums2[j];',
        '            j--;',
        '        }',
        '        k--;',
        '    }',
        '}',
      ],
    },
    inputs: [
      { id: 'nums1', label: 'nums1 real numbers (sorted for you, 0 to 6)', type: 'ints', max: 6, min: 0, lo: -99, hi: 99, value: [1, 2, 3] },
      { id: 'nums2', label: 'nums2 (sorted for you, 0 to 5)', type: 'ints', max: 5, min: 0, lo: -99, hi: 99, value: [2, 5, 6] },
    ],
    presets: [
      { label: 'classic', values: { nums1: [1, 2, 3], nums2: [2, 5, 6] } },
      { label: 'nums1 runs out first', values: { nums1: [4, 5, 6], nums2: [1, 2, 3] } },
      { label: 'nums2 fits in the middle', values: { nums1: [1, 3, 7, 9], nums2: [4, 5] } },
      { label: 'nums1 has no numbers', values: { nums1: [], nums2: [2, 5] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the free slot k about to be written' },
      { tone: 'read', label: 'comparing: the two last unread numbers' },
      { tone: 'match', label: 'accepted: written in its final position' },
      { tone: 'done', label: 'finished: a nums2 number already copied' },
      { tone: 'dim', label: 'ruled out: a free slot, its value no longer matters' },
    ],
    answerHint: 'Not merged yet',
    openAt: 3,
    build,
  });
})();
