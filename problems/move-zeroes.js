/* Move Zeroes: a read pointer scans, a write pointer marks the first zero; non-zeros are swapped forward. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ nums }, L) {
    const a = nums.slice(), n = a.length;
    const r = recorder(['Scan']);
    let k = 0, i = null;
    const seen = { zero: 0, same: 0, swap: 0 };       /* how often each kind of move has been shown */
    const fmt = () => `[${a.join(', ')}]`;

    /* Cells 0..k-1 are the settled non-zeros: green. */
    const views = (extra) => {
      const marks = {};
      for (let j = 0; j < k; j++) marks[j] = 'match';
      return [
        { type: 'array', label: 'nums', items: a, marks: { ...marks, ...extra }, pointers: { i: i == null ? null : i, k } },
        { type: 'vars', items: { i: i == null ? '–' : i, k, 'zeros passed so far': i == null ? 0 : i + 1 - k }, hot: i == null ? [] : ['k'] },
      ];
    };
    const v = views;

    r.step({
      lines: [1, 2], views: v(),
      html: `<p><b>Goal:</b> move every <b>0</b> in this list to the end, keeping the other numbers in their original order, without making a second list.</p>`
        + `<p><b>The plan:</b> pulling each 0 out and sliding everything after it one place left costs up to n moves per zero. Instead read the list once, and each time a non-zero number is read, swap it into the first place that is not settled yet. The zeros drift to the back on their own.</p>`,
    });
    r.step({
      lines: [1, 2], views: v(),
      html: `<p><b>Reading the picture:</b> the row <code>nums</code> is the list, with positions (indices) counted from 0. Two pointers, markers that each remember one position, sit under it: <code>i</code> is the cell being read, and <code>k</code> is the place where the next non-zero number belongs. Green cells, everything left of <code>k</code>, are non-zero numbers already in their final place. The chips show <code>i</code>, <code>k</code>, and how many zeros <code>i</code> has passed.</p>`,
    });

    for (i = 0; i < n; i++) {
      const x = a[i];
      if (x === 0) {
        const routine = seen.zero >= 2; seen.zero++;
        r.step({
          routine, recap: `passed the 0 at index ${i}, k stays ${k}`, lines: [3, 4], views: v({ [i]: 'cur' }),
          html: `<p><code>nums[${i}]</code> is <b>0</b>. Do nothing: <code>k</code> stays at ${k} and only <code>i</code> moves on.`
            + (seen.zero === 1 ? ` From now on <code>k</code> lags behind <code>i</code>, and the cells from <code>k</code> up to <code>i</code> are all zeros. So <code>k</code> points at the first zero, which is exactly where the next non-zero number should go.` : ` The cells from index ${k} to ${i} are all zeros.`) + `</p>`
            + `<div class="calc">nums[${i}] != 0 ? ${x} != 0 is <b>${L('false', 'False')}</b></div>`,
        });
        continue;
      }
      const kind = k === i ? 'same' : 'swap';
      const routine = seen[kind] >= 2; seen[kind]++;
      const at = k;
      a[i] = a[k]; a[k] = x; k++;
      if (kind === 'same') {
        r.step({
          routine, recap: `${x} stayed at index ${i}, k = ${k}`, lines: [3, 4, 5, 6, 7, 8], views: v({ [i]: 'match' }),
          html: `<p><span class="eq">nums[${i}] = ${x} is not 0.</span> Swap it with the cell under <code>k</code>, then move <code>k</code> one step right.`
            + (seen.same === 1 ? ` Here <code>k</code> and <code>i</code> are the same position, so the number is swapped with itself and nothing moves. That happens as long as no zero has been passed yet.` : ` <code>k</code> and <code>i</code> were the same position, so nothing moved.`) + `</p>`
            + `<div class="calc">k = ${at} + 1 = <b>${k}</b></div>`,
        });
      } else {
        r.step({
          routine, recap: `swapped ${x} (index ${i}) with the 0 at index ${at}, k = ${k}`, lines: [3, 4, 5, 6, 7, 8], views: v({ [i]: 'cur' }),
          html: `<p><span class="eq">nums[${i}] = ${x} is not 0.</span> Swap it with the 0 under <code>k = ${at}</code>: ${x} lands in its final place and the 0 moves back to index ${i}. Then <code>k</code> moves one step right.`
            + (seen.swap === 1 ? ` ${L('A swap needs a spare variable: <code>tmp</code> holds the old <code>nums[k]</code> while it is overwritten, then puts it into <code>nums[i]</code>.', 'Python swaps the two cells in one line: <code>nums[k], nums[i] = nums[i], nums[k]</code>. The right side is read first, so no spare variable is needed.')} Order is kept because ${x} goes right behind the non-zeros settled before it.` : '') + `</p>`
            + `<div class="calc">nums[${at}] = <b>${x}</b>, nums[${i}] = <b>0</b>, k = ${at} + 1 = <b>${k}</b></div>`,
        });
      }
    }

    i = null;
    const zeros = n - k;
    const fin = {};
    for (let j = k; j < n; j++) fin[j] = 'done';
    const out = views(fin);
    out[1].items['zeros passed so far'] = zeros;
    out[1].hot = [];
    r.step({
      lines: [10], views: out, done: true,
      answer: { label: 'nums', text: fmt() },
      html: `<p><code>i</code> has passed the last cell, so every number was read once. <span class="eq">The list is now ${fmt()}.</span> `
        + (zeros === 0 ? `There was no 0, so nothing had to move.` : k === 0 ? `Every number was 0, so nothing had to move.` : `The ${k} non-zero number${k === 1 ? '' : 's'} sit${k === 1 ? 's' : ''} in front in the original order, followed by ${zeros} zero${zeros === 1 ? '' : 's'}.`)
        + ` This is correct because each non-zero number was placed at <code>k</code> in the order it was read, and everything from <code>k</code> to the end can only be zeros. ${L('The method is <code>void</code>: it returns nothing, because the list itself was changed.', 'The function has no <code>return</code> line: it gives back nothing (<code>None</code>), because the list itself was changed.')}</p>`,
    });
    return r.finish();
  }

  const insight = inc => `<span class="k">invariant: nums[0 .. k-1] are the non-zeros read so far, in order;</span>
<span class="k">           nums[k .. i-1] are all zeros</span>
nums[i] != 0   <span class="k">→ swap nums[k] and nums[i], ${inc}</span>
nums[i] == 0   <span class="k">→ skip it, k stays</span>`;

  AlgoLab.register({
    id: 'move-zeroes',
    category: 'Two Pointers',
    title: 'Move Zeroes',
    subtitle: 'Swap each non-zero number forward to the first zero',
    goal: 'Push every 0 in a list to the end, in place, keeping the other numbers in order.',
    complexity: 'O(n) time · O(1) space',
    idea: 'Move all zeros to the end of an array without a second array and without changing the order of the other numbers. Removing each zero by sliding the rest left costs up to n moves per zero. Instead keep two positions: <code>i</code> reads every number once, and <code>k</code> marks where the next non-zero number belongs. Each non-zero number is swapped to <code>k</code>.',
    insight: both(insight('k++'), insight('k += 1')),
    code: {
      lang: 'Java',
      lines: [
        'static void moveZeroes(int[] nums) {',
        '    int k = 0;',
        '    for (int i = 0; i < nums.length; i++) {',
        '        if (nums[i] != 0) {',
        '            int tmp = nums[k];',
        '            nums[k] = nums[i];',
        '            nums[i] = tmp;',
        '            k++;',
        '        }',
        '    }',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (1 to 12)', type: 'ints', max: 12, min: 1, lo: -99, hi: 99, value: [0, 1, 0, 3, 12] },
    ],
    presets: [
      { label: 'classic', values: { nums: [0, 1, 0, 3, 12] } },
      { label: 'zeros in the middle', values: { nums: [4, 0, 0, 7, 0, 2, 9, 0, 5] } },
      { label: 'no zeros', values: { nums: [4, 2, 7] } },
      { label: 'all zeros (edge)', values: { nums: [0, 0, 0] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the cell under i (after a swap it holds the 0 that moved back)' },
      { tone: 'match', label: 'accepted: non-zero numbers in their final place, nums[0 .. k-1]' },
      { tone: 'done', label: 'finished: the zeros gathered at the end' },
    ],
    answerHint: 'Still scanning',
    openAt: 3,
    build,
  });
})();
